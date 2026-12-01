
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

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
          headers: { Authorization: `Bearer ${token}` },
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Sessão inválida." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, active")
      .eq("id", authData.user.id)
      .single();

    if (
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

    const { data: source, error: sourceError } = await supabase
      .from("data_sources")
      .select("id")
      .eq("source_url", registeredUrl)
      .limit(1)
      .single();

    if (sourceError || !source) {
      return NextResponse.json(
        { error: "Fonte do Portal de Dados Abertos não cadastrada." },
        { status: 404 }
      );
    }

    sourceId = source.id;

    const { data: run, error: runError } = await supabase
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
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      }
    );

    if (!listResponse.ok) {
      throw new Error(
        `Portal respondeu com HTTP ${listResponse.status}`
      );
    }

    const listResult = await listResponse.json();

    if (!listResult.success || !Array.isArray(listResult.result)) {
      throw new Error("A API não retornou uma lista válida de conjuntos.");
    }

    const packageNames: string[] = listResult.result;

    const catalog = [];

    for (const packageName of packageNames) {
      const detailResponse = await fetch(
        `${apiBase}/package_show?id=${encodeURIComponent(packageName)}`,
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(20000),
        }
      );

      if (!detailResponse.ok) {
        continue;
      }

      const detailResult = await detailResponse.json();

      if (!detailResult.success || !detailResult.result) {
        continue;
      }

      const dataset = detailResult.result;

      catalog.push({
        id: dataset.id,
        name: dataset.name,
        title: dataset.title,
        notes: dataset.notes,
        organization: dataset.organization?.title || null,
        metadata_modified: dataset.metadata_modified || null,
        resources: (dataset.resources || []).map((resource: any) => ({
          id: resource.id,
          name: resource.name,
          format: resource.format,
          url: resource.url,
        })),
      });
    }

    const { error: updateRunError } = await supabase
      .from("data_import_runs")
      .update({
        status: "success",
        finished_at: new Date().toISOString(),
        records_read: catalog.length,
      })
      .eq("id", runId);

    if (updateRunError) {
      throw new Error(
        "Consulta realizada, mas houve erro ao registrar o resultado: " +
        updateRunError.message
      );
    }

    await supabase
      .from("data_sources")
      .update({
        last_sync_at: new Date().toISOString(),
        sync_status: "success",
        last_error: null,
      })
      .eq("id", sourceId);

    return NextResponse.json({
      success: true,
      message: "Catálogo consultado com sucesso.",
      total: catalog.length,
      datasets: catalog,
    });

  } catch (error: any) {
    if (supabase && runId) {
      await supabase
        .from("data_import_runs")
        .update({
          status: "failed",
          finished_at: new Date().toISOString(),
          error_message: error.message || "Erro na integração.",
        })
        .eq("id", runId);
    }

    if (supabase && sourceId) {
      await supabase
        .from("data_sources")
        .update({
          sync_status: "failed",
          last_error: error.message || "Erro na integração.",
        })
        .eq("id", sourceId);
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Erro na integração.",
      },
      { status: 500 }
    );
  }
}
