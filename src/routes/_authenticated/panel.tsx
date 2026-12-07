import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Box, LogOut, Pencil, Plus, Trash2, X, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { CATALOG_BUCKET, adminCatalogQuery, formatPrice, type CatalogModelWithUrls } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Panel de administración | Lumen Lab" },
      { name: "description", content: "Administra el catálogo de modelos 3D de Lumen Lab." },
      { property: "og:title", content: "Panel de administración | Lumen Lab" },
      { property: "og:description", content: "Administra el catálogo de Lumen Lab." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PanelPage,
});

type Form = { name: string; description: string; price: string; material: string; dimensions: string; print_time: string; colors: string; category: string; available: boolean; sort_order: string; images: string[] };
const empty: Form = { name: "", description: "", price: "", material: "", dimensions: "", print_time: "", colors: "", category: "", available: true, sort_order: "0", images: [] };

function useIsAdmin() {
  return useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      return !!data;
    },
  });
}

function PanelPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const admin = useIsAdmin();
  const catalog = useQuery(adminCatalogQuery);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/auth" }); }

  function openNew() { setForm(empty); setPreviews({}); setEditing("new"); setMsg(""); }
  function openEdit(m: CatalogModelWithUrls) {
    setForm({ name: m.name, description: m.description, price: String(m.price), material: m.material, dimensions: m.dimensions, print_time: m.print_time, colors: m.colors, category: m.category, available: m.available, sort_order: String(m.sort_order), images: m.images });
    setPreviews(Object.fromEntries(m.images.map((p, i) => [p, m.imageUrls[i] ?? ""])));
    setEditing(m.id); setMsg("");
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      const path = `${crypto.randomUUID()}.${file.name.split(".").pop() ?? "jpg"}`;
      const { error } = await supabase.storage.from(CATALOG_BUCKET).upload(path, file, { contentType: file.type });
      if (error) { setMsg(`No se pudo subir ${file.name}`); continue; }
      setPreviews((p) => ({ ...p, [path]: URL.createObjectURL(file) }));
      setForm((f) => ({ ...f, images: [...f.images, path] }));
    }
    setBusy(false);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const row = { name: form.name.trim(), description: form.description, price: Number(form.price) || 0, material: form.material, dimensions: form.dimensions, print_time: form.print_time, colors: form.colors, category: form.category, available: form.available, sort_order: Number(form.sort_order) || 0, images: form.images };
    const { error } = editing === "new"
      ? await supabase.from("catalog_models").insert(row)
      : await supabase.from("catalog_models").update(row).eq("id", editing!);
    setBusy(false);
    if (error) { setMsg("No se pudo guardar."); return; }
    await qc.invalidateQueries({ queryKey: ["catalog"] });
    setEditing(null);
  }

  async function remove(m: CatalogModelWithUrls) {
    if (!confirm(`¿Borrar «${m.name}»?`)) return;
    const { error } = await supabase.from("catalog_models").delete().eq("id", m.id);
    if (error) { alert("No se pudo borrar."); return; }
    if (m.images.length) await supabase.storage.from(CATALOG_BUCKET).remove(m.images);
    await qc.invalidateQueries({ queryKey: ["catalog"] });
  }

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (admin.isLoading) return <main className="p-10 text-center text-muted-foreground">Cargando…</main>;
  if (!admin.data) return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
      <p>Esta cuenta no tiene permiso para administrar Lumen Lab.</p>
      <Button variant="outline" onClick={signOut}>Cerrar sesión</Button>
    </main>
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/20 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <h1 className="text-xl font-extrabold">Panel <span className="text-brand-green">Lumen Lab</span></h1>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/catalogo"><ExternalLink className="size-4" /> Ver catálogo</Link></Button>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="size-4" /> Salir</Button>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Catálogo de modelos 3D</h2>
          <Button onClick={openNew} className="bg-brand-coral text-primary-foreground hover:bg-brand-coral/90"><Plus className="size-4" /> Agregar modelo</Button>
        </div>
        {catalog.isLoading && <p className="text-muted-foreground">Cargando…</p>}
        <div className="space-y-3">
          {catalog.data?.map((m) => (
            <div key={m.id} className="flex items-center gap-4 rounded-lg border border-border/20 bg-surface p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded bg-background">
                {m.imageUrls[0] ? <img src={m.imageUrls[0]} alt="" className="size-full object-cover" /> : <Box className="m-4 size-8 text-muted-foreground" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{m.name}</p>
                <p className="text-sm text-muted-foreground">{formatPrice(Number(m.price))} · {m.images.length} fotos {m.available ? "" : "· Oculto como no disponible"}</p>
              </div>
              <Button variant="outline" size="icon" aria-label={`Editar ${m.name}`} onClick={() => openEdit(m)}><Pencil className="size-4" /></Button>
              <Button variant="outline" size="icon" aria-label={`Borrar ${m.name}`} onClick={() => remove(m)}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          ))}
          {catalog.data?.length === 0 && <p className="text-muted-foreground">Aún no hay modelos.</p>}
        </div>
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-background/80 p-4 backdrop-blur">
          <form onSubmit={save} className="my-8 w-full max-w-2xl space-y-4 rounded-lg border border-brand-green/30 bg-surface p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{editing === "new" ? "Nuevo modelo" : "Editar modelo"}</h3>
              <Button type="button" variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setEditing(null)}><X className="size-4" /></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2"><Label htmlFor="name">Nombre</Label><Input id="name" required value={form.name} onChange={set("name")} /></div>
              <div className="space-y-1 sm:col-span-2"><Label htmlFor="desc">Descripción</Label><Textarea id="desc" rows={4} value={form.description} onChange={set("description")} /></div>
              <div className="space-y-1"><Label htmlFor="price">Precio (MXN)</Label><Input id="price" type="number" min="0" step="0.01" required value={form.price} onChange={set("price")} /></div>
              <div className="space-y-1"><Label htmlFor="cat">Categoría</Label><Input id="cat" value={form.category} onChange={set("category")} /></div>
              <div className="space-y-1"><Label htmlFor="mat">Material</Label><Input id="mat" value={form.material} onChange={set("material")} /></div>
              <div className="space-y-1"><Label htmlFor="dim">Medidas</Label><Input id="dim" value={form.dimensions} onChange={set("dimensions")} /></div>
              <div className="space-y-1"><Label htmlFor="time">Tiempo de impresión</Label><Input id="time" value={form.print_time} onChange={set("print_time")} /></div>
              <div className="space-y-1"><Label htmlFor="col">Colores</Label><Input id="col" value={form.colors} onChange={set("colors")} /></div>
              <div className="space-y-1"><Label htmlFor="ord">Orden en el catálogo</Label><Input id="ord" type="number" value={form.sort_order} onChange={set("sort_order")} /></div>
              <div className="flex items-center gap-3 pt-6"><Switch id="av" checked={form.available} onCheckedChange={(v) => setForm((f) => ({ ...f, available: v }))} /><Label htmlFor="av">Disponible</Label></div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="photos">Fotos</Label>
              <Input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
              <div className="flex flex-wrap gap-2">
                {form.images.map((p) => (
                  <div key={p} className="relative size-20 overflow-hidden rounded border border-border/30">
                    {previews[p] && <img src={previews[p]} alt="" className="size-full object-cover" />}
                    <button type="button" aria-label="Quitar foto" onClick={() => setForm((f) => ({ ...f, images: f.images.filter((x) => x !== p) }))}
                      className="absolute right-1 top-1 rounded-full bg-background/80 p-0.5"><X className="size-3" /></button>
                  </div>
                ))}
              </div>
            </div>
            {msg && <p className="text-sm text-brand-coral">{msg}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button type="submit" disabled={busy} className="bg-brand-coral text-primary-foreground hover:bg-brand-coral/90">{busy ? "Guardando…" : "Guardar"}</Button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
