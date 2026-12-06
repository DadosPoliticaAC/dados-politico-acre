
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type ProfileData = {
  role: string;
  active: boolean;
};

type CkanDataset = {
  id: string;
  name: string;
  title: string;
  notes: string | null;
  organization?: {
    title?: string;
  } | null;
  metadata_modified?: string | null;
  resources?: Array<{
    id: string;
    name: string;
    format: string;
    url: string;
  }>;
};

export async function POST(request: Request) {
  let supabase: ReturnType<typeof createClient> | null = null;
  let runId: string | null = null;
  let sourceId: string | null = null;

  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Autenticação necessária." },
        { status: 401 }
      );
    }

    const token = authorization.replace("Bearer ", "");

    supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const db = supabase as any;

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Sessão inválida." },
        { status: 401 }
      );
    }

    const { data: profileData, error: profileError } =
      await db
        .from("profiles")
        .select("role, active")
        .eq("id", authData.user.id)
        .single();

    const profile = profileData as ProfileData | null;

    if (
      profileError ||
      !profile ||
      profile.role !== "primary" ||
      profile.active !== true
    ) {
      return NextResponse.json(
        { error: "Acesso restrito ao administrador principal." },
        { status: 403 }
      );
    }

    const registeredUrl =
      "https://www.dados.ac.gov.br/api/3/action/package_search";

    const { data: source, error: sourceError } = await db
      .from("data_sources")
      .select("id")
      .eq("source_url", registeredUrl)
      .limit(1)
      .single();

    if (sourceError || !source) {
      return NextResponse.json(
        {
          error: "Fonte do Portal de Dados Abertos não cadastrada.",
        },
        { status: 404 }
      );
    }

    sourceId = source.id;

    const { data: run, error: runError } = await db
      .from("data_import_runs")
      .insert({
        source_id: source.id,
        status: "running",
      })
      .select("id")
      .single();

    if (runError || !run) {
      throw new Error(
        "Não foi possível iniciar o registro da consulta: " +
          (runError?.message || "erro desconhecido")
      );
    }

    runId = run.id;

    const apiBase = "https://dados.ac.gov.br/api/3/action";

    const listResponse = await fetch(
      `${apiBase}/package_list`,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      }
    );

    if (!listResponse.ok) {
      throw new Error(
        `Portal respondeu com HTTP ${listResponse.status}.`
      );
    }

    const listResult = await listResponse.json();

    if (
      !listResult.success ||
      !Array.isArray(listResult.result)
    ) {
      throw new Error(
        "A API não retornou uma lista válida de conjuntos."
      );
    }

    const packageNames: string[] = listResult.result;

    const selectedPackageNames = packageNames.slice(0, 250);
    const detailResults: (CkanDataset | null)[] = [];
    for (let offset = 0; offset < selectedPackageNames.length; offset += 8) {
      const batch = await Promise.all(
        selectedPackageNames.slice(offset, offset + 8).map(async (packageName) => {
        try {
          const detailResponse = await fetch(
            `${apiBase}/package_show?id=${encodeURIComponent(packageName)}`,
            {
              headers: {
                Accept: "application/json",
              },
              cache: "no-store",
              signal: AbortSignal.timeout(15000),
            }
          );

          if (!detailResponse.ok) {
            return null;
          }

          const detailResult = await detailResponse.json();

          if (
            !detailResult.success ||
            !detailResult.result
          ) {
            return null;
          }

          return detailResult.result as CkanDataset;
        } catch {
          return null;
        }
      })
      );
      detailResults.push(...batch);
    }

    const catalog = detailResults
      .filter(
        (dataset): dataset is CkanDataset =>
          dataset !== null
      )
      .map((dataset) => ({
        id: dataset.id,
        name: dataset.name,
        title: dataset.title,
        notes: dataset.notes,
        organization: dataset.organization?.title || null,
        metadata_modified: dataset.metadata_modified || null,
        resources: (dataset.resources || []).map((resource) => ({
          id: resource.id,
          name: resource.name,
          format: resource.format,
          url: resource.url,
        })),
      }));

    if (catalog.length === 0) {
      throw new Error(
        "Nenhum conjunto de dados foi recuperado. O catálogo não foi atualizado."
      );
    }

    const collectedAt = new Date().toISOString();

    const catalogRecords = catalog.map((dataset) => ({
      source_id: sourceId,
      ckan_id: dataset.id,
      dataset_name: dataset.name,
      title: dataset.title,
      notes: dataset.notes,
      organization: dataset.organization,
      metadata_modified: dataset.metadata_modified,
      resources: dataset.resources,
      collected_at: collectedAt,
      updated_at: collectedAt,
    }));

    const { data: savedCatalog, error: catalogError } = await db
      .from("data_catalog_datasets")
      .upsert(catalogRecords, {
        onConflict: "ckan_id",
      })
      .select("ckan_id");

    if (catalogError) {
      throw new Error(
        "Não foi possível salvar o catálogo no banco: " +
          catalogError.message
      );
    }

    const savedCount = savedCatalog?.length || 0;
    const isPartial = catalog.length < packageNames.length;

    const { error: updateRunError } = await db
      .from("data_import_runs")
      .update({
        status: isPartial ? "partial" : "success",
        finished_at: new Date().toISOString(),
        records_read: packageNames.length,
        records_inserted: savedCount,
      })
      .eq("id", runId);

    if (updateRunError) {
      throw new Error(
        "Catálogo salvo, mas houve erro ao registrar a consulta: " +
          updateRunError.message
      );
    }

    const { error: updateSourceError } = await db
      .from("data_sources")
      .update({
        last_sync_at: new Date().toISOString(),
        sync_status: isPartial ? "partial" : "success",
        last_error: isPartial
          ? `${packageNames.length - catalog.length} conjuntos não puderam ser consultados.`
          : null,
      })
      .eq("id", sourceId);

    if (updateSourceError) {
      throw new Error(
        "Catálogo salvo, mas não foi possível atualizar a fonte: " +
          updateSourceError.message
      );
    }

    return NextResponse.json({
      success: true,
      message: isPartial
        ? "Catálogo atualizado parcialmente."
        : "Catálogo consultado e salvo com sucesso.",
      total_identificados: packageNames.length,
      total_recuperados: catalog.length,
      total_salvos: savedCount,
      datasets: catalog,
    });

  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Erro desconhecido na integração.";

    if (supabase && runId) {
      await (supabase as any)
        .from("data_import_runs")
        .update({
          status: "failed",
          finished_at: new Date().toISOString(),
          error_message: errorMessage,
        })
        .eq("id", runId);
    }

    if (supabase && sourceId) {
      await (supabase as any)
        .from("data_sources")
        .update({
          sync_status: "failed",
          last_error: errorMessage,
        })
        .eq("id", sourceId);
    }

    return NextResponse.json(
      {
        success: false,
        error: "Não foi possível concluir a consulta. Tente novamente mais tarde.",
      },
      { status: 500 }
    );
  }
}
