/**
 * Le manda un mail a Tomás cuando hay una nota del blog para aprobar. Las aprueba siempre él; la firma sólo varía quién
 * aparece en la página (22/12/2026). Sin esto no se enteraba: el PR lo abre la cuenta de FlashTag, y GitHub no avisa a
 * una cuenta de lo que hace ella misma.
 *
 * Lo corre blog-semanal.yml después de abrir el PR. Secrets:
 *   RESEND_API_KEY    clave de Resend con permiso de envío desde flashtag.tech.
 *   BLOG_AVISO_MAIL   a qué dirección llega (varias, separadas por coma).
 * Este repo es público, y los logs de Actions también: el mail no va en el código ni se imprime.
 *
 * `npm run blog:avisar -- --dry` muestra el mail sin mandarlo.
 */
import { firma } from "@/content/blog-autores";

const DE = "Blog de FlashTag <hola@flashtag.tech>";
const dry = process.argv.includes("--dry");

function pedir(nombre: string): string {
  const v = process.env[nombre]?.trim();
  if (!v) throw new Error(`Falta ${nombre}.`);
  return v;
}

const escapar = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function main() {
  const titulo = pedir("TITULO");
  const nota = pedir("NOTA_URL");
  const pr = pedir("PR_URL");

  const asunto = `Nota del blog para aprobar: ${titulo}`;
  const intro = `Hay una nota nueva del blog esperando tu OK: «${titulo}». Sale firmada por ${firma(process.env.AUTOR)}.`;
  const cierre = "Si algo está mal, cerrá el pedido con «Close pull request» y la nota no sale.";
  const texto = [intro, `Leer la nota: ${nota}`, `Si está bien, publicala con «Merge pull request»: ${pr}`, cierre].join("\n\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#2d014b;max-width:560px">
<p>${escapar(intro)}</p>
<p><a href="${escapar(nota)}" style="display:inline-block;background:#613ec4;color:#ffffff;padding:12px 22px;border-radius:999px;text-decoration:none">Leer la nota</a></p>
<p>Si está bien, <a href="${escapar(pr)}" style="color:#613ec4">publicala desde acá</a> con «Merge pull request».</p>
<p>${escapar(cierre)}</p>
</div>`;

  if (dry) {
    console.log(`Asunto: ${asunto}\n\n${texto}`);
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
