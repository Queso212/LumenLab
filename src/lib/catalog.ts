import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type CatalogModel = Tables<"catalog_models">;
export type CatalogModelWithUrls = CatalogModel & { imageUrls: string[] };

export const CATALOG_BUCKET = "catalog";

export function formatPrice(price: number) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);
}

// Photos are served by the published site, which has permission to read the private storage.
const IMAGE_ORIGIN = (import.meta.env.VITE_CATALOG_IMAGE_ORIGIN as string | undefined) ?? "https://tecnopro-digital-care.lovable.app";

export function publicImageUrl(path: string) {
  return `${IMAGE_ORIGIN}/api/public/catalog-image?path=${encodeURIComponent(path)}`;
}

// Public catalog: only available models (enforced by database rules); photos go through an
// availability-checking route, so hiding a model revokes its photos immediately.
export async function fetchCatalog(): Promise<CatalogModelWithUrls[]> {
  const { data, error } = await supabase
    .from("catalog_models")
    .select("*")
    .eq("available", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map((m) => ({ ...m, imageUrls: m.images.map(publicImageUrl) }));
}

// Admin panel: all models, short-lived signed links readable only by admins.
export async function fetchAdminCatalog(): Promise<CatalogModelWithUrls[]> {
  const { data, error } = await supabase
    .from("catalog_models")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  const paths = Array.from(new Set(data.flatMap((m) => m.images)));
  const urlMap = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(CATALOG_BUCKET).createSignedUrls(paths, 60 * 10);
    signed?.forEach((s) => { if (s.path && s.signedUrl) urlMap.set(s.path, s.signedUrl); });
  }
  return data.map((m) => ({ ...m, imageUrls: m.images.map((p) => urlMap.get(p)).filter((u): u is string => !!u) }));
}

export const catalogQuery = { queryKey: ["catalog"], queryFn: fetchCatalog } as const;
export const adminCatalogQuery = { queryKey: ["catalog", "admin"], queryFn: fetchAdminCatalog } as const;
