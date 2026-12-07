import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Printer, Monitor, FileText, Code2, Box, MessageCircle, Search, Wrench, CheckCircle2, Zap, ShieldCheck, Clock, Sparkles, ChevronDown } from "lucide-react";
import { serviceTitles } from "@/lib/services";
import logoUrl from "@/assets/lumen_logo_neon.png";
import { TechnologyShowcase } from "@/components/technology-showcase";
import { PrintingShowcase } from "@/components/printing-showcase";
import { Button } from "@/components/ui/button";
import { contactPhones as phones, whatsappUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen Lab | Tecnología e impresiones 3D" },
      {
        name: "description",
        content:
          "Lumen Lab: reparación de impresoras, mantenimiento de computadoras, Office, páginas web, apps e impresiones 3D.",
      },
      { property: "og:title", content: "Lumen Lab | Tecnología e impresiones 3D" },
      {
        property: "og:description",
        content: "Servicios de tecnología e impresiones 3D. Contacta a Lumen Lab.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const services = [
  { icon: Printer, title: serviceTitles[0], tone: "cyan" },
  { icon: Monitor, title: serviceTitles[1], tone: "amber" },
  { icon: FileText, title: serviceTitles[2], tone: "cyan" },
  { icon: Code2, title: serviceTitles[3], tone: "amber" },
  { icon: Box, title: serviceTitles[4], tone: "amber" },
] as const;

const stats = [
  { value: serviceTitles.length, suffix: "", label: "Servicios" },
  { value: 2, suffix: "", label: "Líneas de contacto" },
  { value: 100, suffix: "%", label: "Atención personal" },
  { value: 1, suffix: "", label: "Lugar para todo" },
];

const benefits = [
  { icon: Zap, title: "Rápido", text: "Diagnóstico claro y respuesta ágil." },
  { icon: ShieldCheck, title: "Confiable", text: "Trabajo cuidadoso con tus equipos." },
  { icon: Clock, title: "Puntual", text: "Te decimos tiempos y los cumplimos." },
  { icon: Sparkles, title: "Creativo", text: "Webs, apps e impresiones 3D." },
];

const steps = [
  { icon: MessageCircle, title: "Contacto", text: "Escríbenos por WhatsApp y cuéntanos qué necesitas." },
  { icon: Search, title: "Diagnóstico", text: "Revisamos y te damos opciones." },
  { icon: Wrench, title: "Trabajo", text: "Reparamos, instalamos o creamos." },
  { icon: CheckCircle2, title: "Entrega", text: "Probado y listo para usar." },
];

const faqs = [
  { q: "¿Qué impresoras reparan?", a: "Revisamos impresoras de casa y oficina. Escríbenos por WhatsApp y te orientamos." },
  { q: "¿Hacen páginas web y apps a la medida?", a: "Sí, diseñamos y desarrollamos según lo que necesita tu negocio." },
  { q: "¿Cómo pido una cotización?", a: "Escríbenos por WhatsApp a cualquiera de nuestros dos números." },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1200);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref} className="font-display text-5xl brand-green transition-transform duration-300 inline-block group-hover:scale-125">
      {n}
      {suffix}
    </span>
  );
}

function Faq({ q, a, delay }: { q: string; a: string; delay: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="reveal" style={{ transitionDelay: `${delay}ms` }}>
      <Button variant="ghost"
        onClick={(e) => {
          addRipple(e);
          setOpen((o) => !o);
        }}
        className={`flex-col items-stretch relative h-auto w-full justify-start whitespace-normal overflow-hidden rounded-lg border bg-surface px-5 py-4 text-left transition-all duration-300 hover:border-brand-green hover:shadow-[var(--shadow-green)] ${open ? "border-brand-coral" : "border-brand-green/30"}`}
      >
        <span className="flex w-full items-center justify-between gap-4 font-bold">
          {q}
          <ChevronDown className={`h-5 w-5 shrink-0 text-brand-coral transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </span>
        <span className={`grid transition-all duration-500 ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <span className="overflow-hidden text-sm text-muted-foreground">{a}</span>
        </span>
      </Button>
    </div>
  );
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function addRipple(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.className = "ripple-dot";
  dot.style.left = `${e.clientX - r.left}px`;
  dot.style.top = `${e.clientY - r.top}px`;
  el.appendChild(dot);
  setTimeout(() => dot.remove(), 700);
}

function Letters({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block whitespace-nowrap">
        {wordIndex > 0 ? "\u00A0" : ""}
        {word.split("").map((c, i) => (
        <span
          key={i}
          aria-hidden
          className="letter cursor-default"
          onClick={(e) => {
            const t = e.currentTarget;
            t.classList.remove("pop");
            void t.offsetWidth;
            t.classList.add("pop");
          }}
        >
          {c === " " ? "\u00A0" : c}
        </span>
        ))}
        </span>
      ))}
    </span>
  );
}

function TiltCard({ children, tone }: { children: ReactNode; tone: "cyan" | "amber" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
      }}
      onMouseLeave={() => { if (ref.current) ref.current.style.transform = ""; }}
      onClick={(e) => {
        addRipple(e);
        setActive((a) => !a);
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-lg border bg-surface p-6 transition-[transform,box-shadow,border-color] duration-300 ${
        tone === "cyan"
          ? "border-brand-green/30 hover:border-brand-green hover:shadow-[var(--shadow-green)]"
          : "border-brand-coral/30 hover:border-brand-coral hover:shadow-[var(--shadow-coral)]"
      } ${active ? (tone === "cyan" ? "shadow-[var(--shadow-green)]" : "shadow-[var(--shadow-coral)]") : ""}`}
    >
      {children}
    </div>
  );
}

function Index() {
  useReveal();

  return (
    <main className="relative min-h-screen overflow-clip bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/10 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="#inicio" className="flex items-center gap-3">
            <img src={logoUrl} alt="Lumen Lab" width={620} height={233} className="h-auto w-28 object-contain transition-transform duration-500 hover:scale-110" />
          </a>
          <nav className="hidden gap-8 text-sm font-semibold sm:flex">
            {[
              ["Servicios", "#servicios"],
              ["Tecnología", "#universo"],
              ["Proceso", "#proceso"],
              ["Preguntas", "#preguntas"],
              ["Contacto", "#contacto"],
            ].map(([l, h]) => (
              <a key={h} href={h} className="group relative py-1 transition-colors hover:text-brand-green">
                {l}
                <span className="absolute -bottom-0.5 left-0 h-0.5 w-0 bg-brand-green shadow-[var(--shadow-green)] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>
          <Button asChild variant="outline" className="shrink-0 rounded-full border-brand-coral text-brand-coral hover:bg-brand-coral hover:text-background">
          <a
            href={whatsappUrl(phones[0])} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${phones[0]}`}
            onClick={addRipple}
            className="relative overflow-hidden rounded-full border border-brand-coral px-4 py-2 text-sm font-bold text-brand-coral transition-all hover:bg-brand-coral hover:text-background hover:shadow-[var(--shadow-coral)]"
          >
            <MessageCircle className="size-4 shrink-0" /> {phones[0]}
          </a>
          </Button>
        </div>
      </header>

      <section id="inicio" className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pb-20 pt-20 text-center">
        <img src={logoUrl} alt="" width={620} height={233} className="animate-floaty mb-8 h-auto w-80 max-w-full object-contain sm:w-96" />
        <h1 className="font-display text-5xl leading-tight sm:text-8xl">
          <Letters text="Lumen" className="brand-green animate-flicker" />{" "}
          <Letters text="Lab" className="brand-coral" />
        </h1>
        <p className="reveal mt-6 max-w-xl text-lg text-muted-foreground">
          {serviceTitles.join(" · ")}
        </p>
        <Button asChild className="reveal mt-10 h-auto rounded-full bg-brand-coral text-primary-foreground hover:bg-brand-coral/90">
        <a
          href={whatsappUrl(phones[0])} target="_blank" rel="noopener noreferrer"
          onClick={addRipple}
          className="reveal relative overflow-hidden rounded-full bg-brand-coral px-8 py-4 text-lg font-extrabold text-primary-foreground transition-transform hover:scale-110 active:scale-95"
        >
          <MessageCircle className="size-5 shrink-0" /> WhatsApp
        </a>
        </Button>
      </section>

      <section id="servicios" className="relative mx-auto max-w-6xl px-5 py-20">
        <h2 className="reveal mb-12 text-center font-display text-4xl sm:text-5xl">
          <Letters text="Servicios" className="brand-green" />
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <div key={s.title} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
              <TiltCard tone={s.tone}>
                <s.icon
                  className={`mb-5 h-12 w-12 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-125 ${
                    s.tone === "cyan" ? "text-brand-green" : "text-brand-coral"
                  }`}
                />
                <h3 className="text-xl font-extrabold">
                  <Letters text={s.title} />
                </h3>
                <span
                  className={`mt-4 block h-0.5 w-10 transition-all duration-500 group-hover:w-full ${
                    s.tone === "cyan" ? "bg-brand-green" : "bg-brand-coral"
                  }`}
                />
              </TiltCard>
            </div>
          ))}
        </div>
      </section>

      <TechnologyShowcase />
      <PrintingShowcase />

      <section className="relative border-y border-border/10 bg-surface/60 py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 text-center sm:grid-cols-4">
          {stats.map((st, i) => (
            <div key={st.label} className="reveal group" style={{ transitionDelay: `${i * 100}ms` }}>
              <Counter to={st.value} suffix={st.suffix} />
              <p className="mt-2 text-sm font-semibold text-muted-foreground transition-colors group-hover:text-brand-green">{st.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-6xl px-5 py-20">
        <h2 className="reveal mb-12 text-center font-display text-4xl sm:text-5xl">
          <Letters text="Por qué Lumen Lab" className="brand-coral" />
        </h2>
        <div className="grid gap-6 md:grid-cols-4">
          {benefits.map((b, i) => (
            <div key={b.title} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
              <TiltCard tone={i % 2 ? "amber" : "cyan"}>
                <b.icon className={`mb-4 h-10 w-10 transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-125 ${i % 2 ? "text-brand-coral" : "text-brand-green"}`} />
                <h3 className="text-lg font-extrabold"><Letters text={b.title} /></h3>
                <p className="mt-2 text-sm text-muted-foreground">{b.text}</p>
              </TiltCard>
            </div>
          ))}
        </div>
      </section>

      <section id="proceso" className="relative mx-auto max-w-5xl px-5 py-20">
        <h2 className="reveal mb-14 text-center font-display text-4xl sm:text-5xl">
          <Letters text="Cómo trabajamos" className="brand-green" />
        </h2>
        <ol className="relative grid gap-10 md:grid-cols-4">
          <span aria-hidden className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-brand-green via-brand-coral to-brand-green opacity-40 md:block" />
          {steps.map((st, i) => (
            <li key={st.title} className="reveal group relative text-center" style={{ transitionDelay: `${i * 140}ms` }}>
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-brand-green bg-background transition-all duration-300 group-hover:scale-125 group-hover:border-brand-coral group-hover:shadow-[var(--shadow-coral)]">
                <st.icon className="h-7 w-7 text-brand-green transition-colors group-hover:text-brand-coral" />
              </div>
              <p className="mt-4 text-xs font-bold text-brand-coral">PASO {i + 1}</p>
              <h3 className="mt-1 text-lg font-extrabold">{st.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{st.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="preguntas" className="relative mx-auto max-w-3xl px-5 py-20">
        <h2 className="reveal mb-10 text-center font-display text-4xl sm:text-5xl">
          <Letters text="Preguntas" className="brand-coral" />
        </h2>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <Faq key={f.q} q={f.q} a={f.a} delay={i * 80} />
          ))}
        </div>
      </section>

      <section id="contacto" className="relative mx-auto max-w-4xl px-5 py-24 text-center">
        <h2 className="reveal font-display text-4xl sm:text-6xl">
          <Letters text="¡Contáctanos!" className="brand-coral" />
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {phones.map((p, i) => (
            <Button asChild key={p} variant="outline" className="h-auto whitespace-normal rounded-lg border-brand-green/40 bg-surface hover:bg-surface">
            <a
              href={whatsappUrl(p)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${p}`}
              onClick={addRipple}
              className="reveal group relative flex items-center justify-center gap-4 overflow-hidden rounded-lg border border-brand-green/40 bg-surface px-6 py-8 transition-all duration-300 hover:-translate-y-2 hover:border-brand-green hover:shadow-[var(--shadow-green)] active:scale-95"
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <MessageCircle className="h-8 w-8 shrink-0 text-brand-green transition-transform duration-300 group-hover:rotate-[20deg] group-hover:scale-125" />
              <span className="min-w-0 text-left"><span className="block text-sm font-semibold text-brand-green">WhatsApp</span><span className="block text-xl font-extrabold group-hover:brand-green">{p}</span></span>
            </a>
            </Button>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/10 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Lumen Lab
      </footer>
    </main>
  );
}
