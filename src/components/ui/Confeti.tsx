import { cn } from "@/lib/cn";

/**
 * Formas de marca que flotan despacio alrededor de un bloque. Son los
 * «elementos gráficos» del Manual de Marca (p. 22): el destello de rayos
 * (el "flash"), la chispa de cuatro puntas, la onda, la media luna y la
 * píldora, en los acentos de la paleta. Puro adorno (aria-hidden), sin JS;
 * el movimiento es `.forma` en globals.css y se apaga con reduced-motion.
 *
 * Cada pieza: qué forma es, posición en clases (`left-[4%] top-10`), tamaño
 * en px, color por token y giro inicial.
 */
export type Forma = "destello" | "chispa" | "onda" | "media" | "pildora";

export type Pieza = {
  forma: Forma;
  pos: string;
  lado: number;
  tono: "gold" | "coral" | "teal" | "brand" | "paper";
  giro?: number;
  /** Solo desde tablet: en el celular estorba al texto. */
  soloMd?: boolean;
};

const tonos: Record<Pieza["tono"], string> = {
  gold: "text-gold",
  coral: "text-coral",
  teal: "text-teal",
  brand: "text-brand",
  paper: "text-paper",
};

/** Doce diámetros: los 24 rayos del destello. */
const RAYOS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 12;
  const x = +(Math.cos(a) * 48).toFixed(2);
  const y = +(Math.sin(a) * 48).toFixed(2);
  return `M${50 - x} ${50 - y}L${50 + x} ${50 + y}`;
}).join("");

function Dibujo({ forma }: { forma: Forma }) {
  switch (forma) {
    case "destello":
      return <path d={RAYOS} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />;
    case "chispa":
      return <path d="M50 0C50 30 70 50 100 50 70 50 50 70 50 100 50 70 30 50 0 50 30 50 50 30 50 0Z" fill="currentColor" />;
    case "onda":
      return (
        <path
          d="M6 74C24 74 26 26 40 26S46 78 60 78 72 30 94 30"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
      );
    case "media":
      return <path d="M0 62A50 50 0 0 1 100 62Z" fill="currentColor" />;
    case "pildora":
      return <rect x="0" y="27" width="100" height="46" rx="23" fill="currentColor" />;
  }
}

export function Confeti({ piezas }: { piezas: Pieza[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {piezas.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 100 100"
          width={p.lado}
          height={p.lado}
          className={cn("forma", tonos[p.tono], p.pos, p.soloMd && "max-md:hidden")}
          style={
            {
              "--giro": `${p.giro ?? 0}deg`,
              "--t": `${8 + (i % 4) * 1.7}s`,
              "--dy": `${i % 2 ? 12 : -14}px`,
              "--dx": `${i % 3 ? -6 : 10}px`,
            } as React.CSSProperties
          }
        >
          <Dibujo forma={p.forma} />
        </svg>
      ))}
    </div>
  );
}
