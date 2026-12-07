import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import workspace from "@/assets/technology_neon_workspace.jpg";
import activeWorkspace from "@/assets/technology_workspace_active.jpg";
import { contactPhones, whatsappUrl } from "@/lib/whatsapp";

export function TechnologyShowcase() {
  const [screen, setScreen] = useState(false);
  const [screenHover, setScreenHover] = useState(false);
  const [printing, setPrinting] = useState(0);
  const [lights, setLights] = useState(false);
  const [lightsHover, setLightsHover] = useState(false);
  const [tools, setTools] = useState(0);
  const [circuit, setCircuit] = useState(0);
  return (
    <section id="universo" aria-labelledby="universe-title" className="relative isolate overflow-hidden border-y border-brand-green/20 bg-surface">
      <div className="workspace-scene">
        <img src={workspace} alt="Composición ilustrativa de una computadora, una impresora y luces neón" loading="lazy" width={1536} height={1024} className="workspace-base" />
        <img src={activeWorkspace} alt="" aria-hidden className={`workspace-photo-effect workspace-display ${screen || screenHover ? "is-active" : ""}`} />
        <Button variant="ghost" aria-label="Mostrar logo en la pantalla" aria-pressed={screen} title="Mostrar logo en la pantalla" className="workspace-hotspot screen-hotspot"
          onMouseEnter={() => setScreenHover(true)} onMouseLeave={() => setScreenHover(false)} onFocus={() => setScreenHover(true)} onBlur={() => setScreenHover(false)} onClick={() => setScreen(value => !value)} />
        {printing > 0 && <img key={printing} src={activeWorkspace} alt="" aria-hidden className="workspace-photo-effect printer-page" />}
        <Button variant="ghost" aria-label="Imprimir una hoja" title="Imprimir una hoja" className="workspace-hotspot printer-hotspot" onClick={() => setPrinting(value => value + 1)} />
        <img src={workspace} alt="" aria-hidden className={`workspace-photo-effect workspace-neon ${lights || lightsHover ? "is-lit" : ""}`} />
        <Button variant="ghost" aria-label="Encender iluminación" aria-pressed={lights} title="Encender iluminación" className="workspace-hotspot neon-hotspot" onMouseEnter={() => setLightsHover(true)} onMouseLeave={() => setLightsHover(false)} onFocus={() => setLightsHover(true)} onBlur={() => setLightsHover(false)} onClick={() => setLights(value => !value)} />
        {circuit > 0 && <img key={circuit} src={workspace} alt="" aria-hidden className="workspace-photo-effect circuit-energy" />}
        <Button variant="ghost" aria-label="Activar circuito" title="Activar circuito" className="workspace-hotspot circuit-hotspot" onClick={() => setCircuit(value => value + 1)} onMouseEnter={() => setCircuit(value => value + 1)} />
        {tools > 0 && <img key={tools} src={workspace} alt="" aria-hidden className="workspace-photo-effect tool-spark" />}
        <Button variant="ghost" aria-label="Activar herramientas" title="Activar herramientas" className="workspace-hotspot tools-hotspot" onClick={() => setTools(value => value + 1)} onMouseEnter={() => setTools(value => value + 1)} />
      </div>
      <div className="workspace-copy pointer-events-none text-workspace-ink">
        <div className="reveal max-w-md">
          <p className="mb-5 text-sm font-bold uppercase text-brand-coral">Lumen Lab</p>
          <h2 id="universe-title" className="text-4xl font-extrabold leading-tight sm:text-5xl">
            <span className="block transition-transform duration-500 hover:translate-x-2">Tecnología</span>
            <span className="mt-2 block text-brand-green transition-transform duration-500 hover:translate-x-2">y creación.</span>
          </h2>
          <div className="mb-8 mt-6 h-px w-16 bg-brand-coral transition-all duration-700 group-hover:w-32" />
          <p className="max-w-xs text-base leading-relaxed text-workspace-ink/80">Mantenimiento de equipos, desarrollo web y móvil e impresiones 3D.</p>
          <Button asChild className="pointer-events-auto mt-8 h-12 gap-4 rounded-md bg-brand-coral px-6 font-bold text-primary-foreground transition-transform hover:-translate-y-1 hover:bg-brand-coral/90">
            <a href={whatsappUrl(contactPhones[0])} target="_blank" rel="noopener noreferrer">WhatsApp <MessageCircle className="size-5" /></a>
          </Button>
        </div>
      </div>
    </section>
  );
}