import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const siteUrl = "https://dados-politico-acre.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/consulta",
    "/ranking",
    "/vereadores",
    "/fiscalizacao",
    "/pessoal",
    "/metodologia",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) return staticRoutes;

  const db = createClient(supabaseUrl, supabaseAnonKey);
  const { data } = await db.from("politicians").select("id, updated_at");

  const politicianRoutes = (data ?? []).map((politician) => ({
    url: `${siteUrl}/politico/${politician.id}`,
    lastModified: politician.updated_at
      ? new Date(politician.updated_at)
      : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...politicianRoutes];
}
