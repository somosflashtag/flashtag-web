import { Glifo } from "./ui/Glifo";
import { asistentes } from "@/content/asistentes";

/**
 * Fila del footer: un botón por asistente, cada uno abre el chat con el prompt
 * de `content/asistentes.ts` ya escrito. Nombres, no logos (AGENTS.md §7).
 * `data-asistente` es para medir el clic desde GTM.
 */
export function PreguntaleALaIA() {
  return (
    <div className="flex flex-col gap-5 border-t border-paper/10 py-9 md:flex-row md:items-center md:justify-between md:gap-10 md:py-12">
      <div>
        <p className="flex items-center gap-2 font-display text-[1.5rem] font-bold tracking-[-0.03em]">
          <Glifo id="chispa" size={22} className="shrink-0 text-gold" />
          Preguntale a la IA
        </p>
        <p className="mt-1 max-w-[38ch] text-sm text-paper/60">
          Contale tu negocio y te explica cómo te ayuda FlashTag.
        </p>
      </div>
      <ul className="flex flex-wrap gap-2.5 md:justify-end">
        {asistentes.map((a) => (
          <li key={a.id}>
            <a
              href={a.href}
              target="_blank"
              rel="noopener noreferrer"
              data-asistente={a.id}
              aria-label={`Preguntarle a ${a.nombre} por FlashTag (se abre en otra pestaña)`}
              className="vidrio-claro inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-paper transition-[translate,background-color,color] duration-500 ease-fluida hover:-translate-y-1 hover:bg-gold hover:text-ink"
            >
              {a.nombre}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
