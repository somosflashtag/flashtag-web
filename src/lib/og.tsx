import { ImageResponse } from "next/og";
import { QR_PATTERN } from "@/components/ui/QRCode";
import { LogoOG } from "@/components/ui/LogoOG";

/**
 * Imagen Open Graph (1200×630) generada en build.
 * Colores del manual escritos como literales porque Satori no lee
 * variables CSS — es el único lugar del sitio donde eso está permitido.
 * Tipografía: la del runtime de next/og. El isologotipo va en blanco,
 * con los vectores originales (LogoOG).
 */
const INK = "#2d014b";
const BRAND = "#613ec4";
const SAND = "#efe7d6";
const TEAL = "#0094a5";
const GOLD = "#ffc64a";
const CORAL = "#db4f45";

/** Las formas del sistema visual: chispas de cuatro puntas (Manual de Marca, p. 22) en los acentos. */
const CONFETI = [
  { left: 742, top: 64, lado: 56, color: GOLD, giro: 14 },
  { left: 1086, top: 474, lado: 84, color: CORAL, giro: -10 },
  { left: 690, top: 528, lado: 34, color: TEAL, giro: 22 },
  { left: 1104, top: 84, lado: 32, color: GOLD, giro: -18 },
];

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** La línea al pie de la tarjeta cuando la página no trae la suya. */
const PIE = "QR dinámicos · NFC · Reseñas con IA · Fidelidad";

export function ogImage({
  title,
  destacado,
  eyebrow = "FlashTag",
  kicker,
  pie = PIE,
}: {
  title: string;
  /** Segunda parte del titular, en dorado: la misma que resalta el hero de la página. */
  destacado?: string;
  eyebrow?: string;
  kicker?: string;
  /**
   * Línea al pie. Las páginas de rubro pasan sus tres claves (16/12/2026, pedido
   * de Tomás: que la tarjeta de gastronomía no sea igual a la de concesionarios).
   */
  pie?: string;
}) {
  const largo = title.length + (destacado ? destacado.length + 1 : 0);
  const cell = 220 / QR_PATTERN.length;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: INK,
          color: SAND,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -160,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: BRAND,
            opacity: 0.45,
            filter: "blur(80px)",
          }}
        />
        {CONFETI.map((c) => (
          <svg
            key={`${c.left}-${c.top}`}
            viewBox="0 0 100 100"
            width={c.lado}
            height={c.lado}
            style={{ position: "absolute", left: c.left, top: c.top, transform: `rotate(${c.giro}deg)` }}
          >
            <path d="M50 0C50 30 70 50 100 50 70 50 50 70 50 100 50 70 30 50 0 50 30 50 50 30 50 0Z" fill={c.color} />
          </svg>
        ))}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: 820,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, fontWeight: 600, color: "#b9a8cc" }}>
            <LogoOG height={64} />
            {eyebrow !== "FlashTag" && <span>{eyebrow.replace(/^FlashTag · /, "")}</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {kicker && (
              <div style={{ fontSize: 26, color: "#b9a8cc", fontWeight: 500 }}>{kicker}</div>
            )}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: largo > 60 ? 48 : 60,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: -1.5,
                color: "white",
              }}
            >
              <div>{title}</div>
              {destacado && <div style={{ color: GOLD }}>{destacado}</div>}
            </div>
          </div>
          {/* maxWidth: la línea corta antes de la chispa turquesa (x = 690), que si no la pisa. */}
          <div style={{ fontSize: 22, color: "#b9a8cc", maxWidth: 600, textWrap: "balance" }}>{pie}</div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 205,
            width: 220,
            height: 220,
            display: "flex",
            flexWrap: "wrap",
            padding: 18,
            background: "white",
            borderRadius: 24,
            boxSizing: "content-box",
          }}
        >
          {QR_PATTERN.flatMap((row, y) =>
            row.map((on, x) => (
              <div
                key={`${x}-${y}`}
                style={{
                  width: cell,
                  height: cell,
                  background: on ? INK : "transparent",
                }}
              />
            )),
          )}
        </div>
      </div>
    ),
    ogSize,
  );
}
