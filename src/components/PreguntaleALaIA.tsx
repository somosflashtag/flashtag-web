import { Glifo } from "./ui/Glifo";
import { asistentes } from "@/content/asistentes";

/**
 * Fila del footer: un logo por asistente, cada uno abre el chat con el prompt
 * de `content/asistentes.ts` ya escrito. Los logos son `public/ia/*.svg`
 * (fondo de marca + glifo, como los usa cada empresa); excepción a §7
 * documentada en `content/asistentes.ts`.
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
          Contale tu negocio y te explica cómo FlashTag te puede ayudar a crecer.
        </p>
      </div>
      <ul className="flex flex-wrap gap-3 md:justify-end">
        {asistentes.map((a) => {
          // El de ChatGPT es redondo, como en su marca; el resto, cuadrado redondeado.
          const forma =
            a.id === "chatgpt" ? "rounded-full" : "rounded-[0.95rem]";
          return (
            <li key={a.id}>
              <a
                href={a.href}
                target="_blank"
                rel="noopener noreferrer"
                data-asistente={a.id}
                title={`Preguntarle a ${a.nombre}`}
                aria-label={`Preguntarle a ${a.nombre} por FlashTag (se abre en otra pestaña)`}
                className={`block ${forma} ring-1 ring-paper/15 transition-[translate,box-shadow] duration-500 ease-fluida hover:-translate-y-1 hover:ring-2 hover:ring-gold`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/ia/${a.id}.svg`}
                  alt=""
                  width={52}
                  height={52}
                  loading="lazy"
                  decoding="async"
                  className={`size-13 ${forma}`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
