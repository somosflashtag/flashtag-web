"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Monta `children` recién cuando el bloque se acerca a la pantalla.
 * Mientras tanto reserva el alto (`reserva`: clases `min-h-*` por breakpoint)
 * para que nada salte. Es para demos interactivas pesadas de la home (el
 * juego, el simulador de Maps): así no se hidratan al cargar la página, que
 * en celular bloquea el hilo principal. Sin JS no funcionan de todos modos.
 */
export function AlVer({ children, reserva, className }: { children: ReactNode; reserva: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ver, setVer] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVer(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn(className, !ver && reserva)}>
      {ver ? children : null}
    </div>
  );
}
