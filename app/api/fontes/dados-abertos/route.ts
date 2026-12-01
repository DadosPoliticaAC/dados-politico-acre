
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Autenticação necessária." },
        { status: 401 }
      );
    }

    const token = authorization.replace("Bearer ", "");

    const supabase = createClient(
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

    const sourceUrl =
      "https://www.dados.ac.gov.br/api/3/action/package_search";

    const { data: source, error: sourceError } = await supabase
      .from("data_sources")
      .select("id")
      .eq("source_url", sourceUrl)
      .limit(1)
      .single();

    if (sourceError || !source) {
      return NextResponse.json(
        { error: "Fonte do Portal de Dados Abertos não cadastrada." },
        { status: 404 }
      );
    }

    const { data: run, error: runError } = await supabase
      .from("data_import_runs")
      .insert({
        source_id: source.id,
        status: "running",
      })
      .select("id")
      .single();

    if (runError || !run) {
      return NextResponse.json(
        { error: "Não foi possível iniciar o registro da consulta." },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${sourceUrl}?q=*&rows=100`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      }
    );

    if (!response.ok) {
      throw new Error(`Portal respondeu com HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!result.success || !result.result) {
      throw new Error("Resposta inválida da API CKAN.");
    }

    const datasets = result.result.results || [];

    const catalog = datasets.map((dataset: any) => ({
      id: dataset.id,
      title: dataset.title,
      name: dataset.name,
      notes: dataset.notes,
      organization: dataset.organization?.title || null,
      resources: (dataset.resources || []).map((resource: any) => ({
        name: resource.name,
        format: resource.format,
        url: resource.url,
      })),
    }));

    const { error: updateRunError } = await supabase
      .from("data_import_runs")
      .update({
        status: "success",
        finished_at: new Date().toISOString(),
        records_read: datasets.length,
      })
      .eq("id", run.id);

    if (updateRunError) {
      throw new Error("Consulta realizada, mas não foi possível registrar o resultado.");
    }

    await supabase
      .from("data_sources")
      .update({
        last_sync_at: new Date().toISOString(),
        sync_status: "success",
        last_error: null,
      })
      .eq("id", source.id);

    return NextResponse.json({
      success: true,
      message: "Catálogo consultado com sucesso.",
      total: datasets.length,
      datasets: catalog,
    });

  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Erro na integração.",
      },
      { status: 500 }
    );
  }
}
