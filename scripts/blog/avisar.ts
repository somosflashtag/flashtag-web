/**
 * Le avisa a Tomás cada vez que una nota del blog lo necesita a él: nota nueva, versión corregida, respuesta a lo que
 * pidió, algo que falló o nota publicada. Las aprueba siempre él; la firma sólo varía quién aparece en la página
 * (22/12/2026). Sin esto no se enteraba: el PR lo abre la cuenta de FlashTag, y GitHub no avisa a una cuenta de lo que
 * hace ella misma.
 *
 * Lo corren blog-semanal.yml (nota nueva) y blog-cambios.yml (el resto). Secrets:
 *   RESEND_API_KEY    clave de Resend con permiso de envío desde flashtag.tech.
 *   BLOG_AVISO_MAIL   a qué dirección llega (varias, separadas por coma).
 * Este repo es público, y los logs de Actions también: el mail no va en el código ni se imprime.
 *
 * Variables: TIPO (ver `Aviso`; por defecto "nueva"), TITULO, NOTA_URL, PR_URL, AUTOR y MENSAJE_ARCHIVO (qué contestarle).
 *
 * `npm run blog:avisar -- --dry` muestra el mail sin mandarlo; `-- --comentario` imprime lo mismo para dejarlo en el PR.
 */
import fs from "node:fs";
import { firma } from "@/content/blog-autores";

const DE = "Blog de FlashTag <hola@flashtag.tech>";
const TIPOS = ["nueva", "cambiada", "contestada", "ok-viejo", "fallo", "publicada"] as const;
type Aviso = (typeof TIPOS)[number];

function pedir(nombre: string): string {
  const v = process.env[nombre]?.trim();
  if (!v) throw new Error(`Falta ${nombre}.`);
  return v;
}

const escapar = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const enComentario = process.argv.includes("--comentario");
const COMO_SEGUIR = [
  enComentario
    ? "Para publicarla, comentá acá abajo «ok». Para cambiar algo, comentá qué querés, o dictalo con el micrófono del teclado."
    : "Con «Dar el ok o pedir un cambio» se abre la nota en GitHub, con la caja para comentar abajo de todo. Escribí «ok» para publicarla, o qué querés cambiar (lo podés dictar con el micrófono del teclado).",
  "A los pocos minutos te llega la versión nueva. Si no la querés, cerrala con «Close pull request».",
  enComentario ? "" : "Este mail no se responde: lo que contestes acá no llega.",
]
  .filter(Boolean)
  .join(" ");

function textos(tipo: Aviso, titulo: string): { asunto: string; intro: string; cierre?: string } {
  switch (tipo) {
    case "nueva":
      return {
        asunto: `Nota del blog para aprobar: ${titulo}`,
        intro: `Hay una nota nueva del blog esperando tu OK: «${titulo}». Sale firmada por ${firma(process.env.AUTOR)}.`,
        cierre: COMO_SEGUIR,
      };
    case "cambiada":
      return { asunto: `Nota corregida, para aprobar: ${titulo}`, intro: `Ya está la versión nueva de «${titulo}».`, cierre: COMO_SEGUIR };
    case "contestada":
      return { asunto: `Sobre lo que pediste en la nota: ${titulo}`, intro: `La nota «${titulo}» quedó como estaba.`, cierre: COMO_SEGUIR };
    case "ok-viejo":
      return {
        asunto: `Falta tu OK en la última versión: ${titulo}`,
        intro: `Tu ok de «${titulo}» llegó antes de que terminara el cambio anterior, así que todavía no la publiqué. Mirá cómo quedó y confirmá.`,
        cierre: COMO_SEGUIR,
      };
    case "fallo":
      return {
        asunto: `No pude hacer lo que pediste en la nota: ${titulo}`,
        intro: `Algo falló con «${titulo}» y la nota no se publicó ni cambió.`,
        cierre: "Probá pedirlo de nuevo con otro comentario. Si vuelve a pasar, avisale a Juanchi.",
      };
    case "publicada":
      return { asunto: `Nota publicada: ${titulo}`, intro: `Se publicó «${titulo}». En unos minutos la ves en el sitio.` };
  }
}

async function main() {
  const tipo = (process.env.TIPO?.trim() || "nueva") as Aviso;
  if (!TIPOS.includes(tipo)) throw new Error(`TIPO desconocido: ${tipo}.`);
  const titulo = pedir("TITULO");
  const nota = pedir("NOTA_URL");
  const archivo = process.env.MENSAJE_ARCHIVO?.trim();
  const mensaje = archivo && fs.existsSync(archivo) ? fs.readFileSync(archivo, "utf-8").trim() : "";
  const { asunto, intro, cierre } = textos(tipo, titulo);
  const verNota = tipo === "publicada" ? "Ver la nota" : "Leer la nota";

  if (enComentario) {
    console.log([intro, mensaje, `[${verNota}](${nota})`, cierre].filter(Boolean).join("\n\n"));
    return;
  }

  // El ancla abre el PR directo en la caja para comentar.
  const responder = cierre ? `${pedir("PR_URL")}#issuecomment-new` : "";
  const texto = [intro, mensaje, `${verNota}: ${nota}`, responder && `Dar el ok o pedir un cambio: ${responder}`, cierre].filter(Boolean).join("\n\n");
  const boton = (href: string, t: string, lleno: boolean) =>
    `<a href="${escapar(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 22px;border:1px solid #613ec4;border-radius:999px;text-decoration:none;${lleno ? "background:#613ec4;color:#ffffff" : "color:#613ec4"}">${t}</a>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#2d014b;max-width:560px">
<p>${escapar(intro)}</p>
${mensaje ? `<p>${escapar(mensaje).replace(/\n/g, "<br>")}</p>\n` : ""}<p>${boton(nota, verNota, true)}${responder ? boton(responder, "Dar el ok o pedir un cambio", false) : ""}</p>
${cierre ? `<p>${escapar(cierre)}</p>\n` : ""}</div>`;

  if (process.argv.includes("--dry")) {
    console.log(`Asunto: ${asunto}\n\n${process.argv.includes("--html") ? html : texto}`);
    return;
  }

  const para = pedir("BLOG_AVISO_MAIL").split(",").map((m) => m.trim()).filter(Boolean);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${pedir("RESEND_API_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({ from: DE, to: para, subject: asunto, text: texto, html }),
    signal: AbortSignal.timeout(30_000),
  });
  // Del error sólo el nombre: el mensaje de Resend puede traer la dirección y los logs son públicos.
  if (!res.ok) {
    const error = (await res.json().catch(() => null)) as { name?: string } | null;
    throw new Error(`Resend respondió ${res.status} (${error?.name ?? "sin detalle"}).`);
  }
  console.log("✓ Aviso enviado.");
}

main().catch((e) => {
  // La nota ya está en su PR: que falle el aviso se ve como advertencia y no tira abajo la corrida.
  console.log(`::warning title=No salió el aviso por mail::${e instanceof Error ? e.message : String(e)}`);
});
