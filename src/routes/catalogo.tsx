import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Box, MessageCircle, Ruler, Clock, Palette, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { catalogQuery, formatPrice, type CatalogModelWithUrls } from "@/lib/catalog";
import { contactPhones } from "@/lib/whatsapp";

export const Route = createFileRoute("/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo de modelos 3D | Lumen Lab" },
      { name: "description", content: "Explora los modelos de impresión 3D de Lumen Lab con fotos, precios y detalles." },
      { property: "og:title", content: "Catálogo de modelos 3D | Lumen Lab" },
      { property: "og:description", content: "Modelos de impresión 3D con fotos, precios y detalles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

function modelWhatsapp(name: string) {
  const number = `52${contactPhones[0].replace(/\D/g, "")}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(`Hola, Lumen Lab. Me interesa el modelo 3D: ${name}.`)}`;
}

function CatalogPage() {
  const { data, isLoading, error } = useQuery(catalogQuery);
  const [selected, setSelected] = useState<CatalogModelWithUrls | null>(null);
  const [photo, setPhoto] = useState(0);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/10 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold hover:text-brand-green"><ArrowLeft className="size-4" /> Lumen Lab</Link>
          <span className="text-sm font-bold uppercase text-brand-coral">Impresiones 3D</span>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h1 className="mb-10 text-center font-display text-4xl sm:text-6xl"><span className="brand-green">Catálogo</span></h1>
        {isLoading && <p className="text-center text-muted-foreground">Cargando modelos…</p>}
        {error && <p className="text-center text-destructive">No se pudo cargar el catálogo.</p>}
        {data && data.length === 0 && <p className="text-center text-muted-foreground">Pronto agregaremos modelos.</p>}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {data?.map((m) => (
            <button key={m.id} type="button" onClick={() => { setSelected(m); setPhoto(0); }}
              className="group overflow-hidden rounded-lg border border-brand-green/30 bg-surface text-left transition-all duration-300 hover:-translate-y-1 hover:border-brand-green hover:shadow-[var(--shadow-green)]">
              <div className="aspect-square overflow-hidden bg-background">
                {m.imageUrls[0]
                  ? <img src={m.imageUrls[0]} alt={m.name} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  : <div className="flex size-full items-center justify-center"><Box className="size-12 text-brand-green/50" /></div>}
              </div>
              <div className="p-4">
                <h2 className="font-extrabold leading-tight">{m.name}</h2>
                <p className="mt-1 font-mono text-brand-coral">{formatPrice(Number(m.price))}</p>
                {!m.available && <p className="mt-1 text-xs text-muted-foreground">No disponible</p>}
              </div>
            </button>
          ))}
        </div>
      </section>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-brand-green/40 bg-surface sm:max-w-2xl">
          {selected && (
            <>
              <div className="aspect-square overflow-hidden rounded-md bg-background sm:aspect-video">
                {selected.imageUrls[photo]
                  ? <img src={selected.imageUrls[photo]} alt={selected.name} className="size-full object-contain" />
                  : <div className="flex size-full items-center justify-center"><Box className="size-16 text-brand-green/50" /></div>}
              </div>
              {selected.imageUrls.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {selected.imageUrls.map((u, i) => (
                    <button key={u} type="button" onClick={() => setPhoto(i)} aria-label={`Foto ${i + 1}`}
                      className={`size-16 shrink-0 overflow-hidden rounded border-2 ${i === photo ? "border-brand-coral" : "border-transparent"}`}>
                      <img src={u} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <DialogHeader>
                {selected.category && <p className="text-xs font-bold uppercase text-brand-coral">{selected.category}</p>}
                <DialogTitle className="text-2xl font-extrabold">{selected.name}</DialogTitle>
                <p className="font-mono text-xl text-brand-green">{formatPrice(Number(selected.price))}</p>
                <DialogDescription className="whitespace-pre-line text-base">{selected.description}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {[
                  [Layers, "Material", selected.material],
                  [Ruler, "Medidas", selected.dimensions],
                  [Clock, "Tiempo de impresión", selected.print_time],
                  [Palette, "Colores", selected.colors],
                ].filter(([, , v]) => v).map(([Icon, label, value]) => {
                  const I = Icon as typeof Layers;
                  return (
                    <div key={label as string} className="rounded-md border border-border/20 p-3">
                      <dt className="flex items-center gap-1 text-muted-foreground"><I className="size-4 text-brand-green" /> {label as string}</dt>
                      <dd className="mt-1 font-semibold">{value as string}</dd>
                    </div>
                  );
                })}
              </dl>
              <p className="text-sm">{selected.available ? "Disponible para pedido" : "Por el momento no disponible"}</p>
              <Button asChild className="gap-2 bg-brand-coral text-primary-foreground hover:bg-brand-coral/90">
                <a href={modelWhatsapp(selected.name)} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" /> Pedir por WhatsApp</a>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
