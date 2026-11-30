import Image from "next/image";
import { capturas, type CapturaId } from "@/content/capturas";
import { cn } from "@/lib/cn";

/**
 * CAPTURAS REALES DE LA APP.
 *
 * Son pantallas de my.flashtag.tech fotografiadas con el comercio de
 * demostración ("Café Rivas", ficticio). No se sacan a mano: salen de
 * `scripts/capturas-web.mjs` en flashtag-app, que las deja en `public/app/`.
 * Si la app cambia una pantalla, se vuelve a correr ese script.
 *
 * Las de 780 px de ancho (teléfono y variante `-m`) van con `unoptimized`:
 * ya salen en WebP y al tamaño de un celular a 2x, así que recomprimirlas no
 * ahorra nada y le costaba al servidor generar cada variante en la primera
 * visita (el Lighthouse de la home en frío lo sentía).
 *
 * Tamaños fijos (los define `capturas-web.lista.mjs` allá, a 2x):
 *   teléfono  780 × 1648   va dentro de `PhoneFrame`
 *   panel     2240 × 1600  escritorio, con su variante `-m` (780 × 1120)
 *                          para cuando el sitio se ve en celular
 */

const src = (id: string) => `/app/${id}.webp`;

/** Pantalla de celular entera: llena el marco que la contiene. */
export function CapturaTelefono({
  id,
  sizes = "300px",
  priority = false,
  className,
}: {
  id: CapturaId;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src(id)}
      alt={capturas[id]}
      width={780}
      height={1648}
      sizes={sizes}
      priority={priority}
      unoptimized
      className={cn("h-full w-full object-cover object-top", className)}
    />
  );
}

/**
 * Pantalla del panel. En celular se muestra la captura hecha en celular: la
 * de escritorio achicada a 350 px no se lee.
 */
export function CapturaPanel({
  id,
  sizes = "(min-width: 1024px) 660px, 92vw",
  priority = false,
  className,
}: {
  id: CapturaId;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <>
      <Image
        src={src(id)}
        alt={capturas[id]}
        width={2240}
        height={1600}
        sizes={sizes}
        priority={priority}
        className={cn("hidden h-auto w-full sm:block", className)}
      />
      <Image
        src={src(`${id}-m`)}
        alt={capturas[id]}
        width={780}
        height={1120}
        unoptimized
        className={cn("h-auto w-full sm:hidden", className)}
      />
    </>
  );
}
