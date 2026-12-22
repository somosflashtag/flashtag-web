/**
 * Lee los comentarios del PR de una nota y decide qué hacer: publicarla, corregirla o nada. Lo corre blog-cambios.yml.
 *
 *   npx tsx scripts/blog/pedidos.ts comentarios.json pedido.json
 *
 * comentarios.json es la lista de la API de GitHub; pedido.json queda con los pedidos juntos, para corregir.ts.
 *
 * Tomás suele mandar varios mensajes seguidos, y GitHub descarta las corridas que quedan en espera. Por eso no se mira
 * sólo el comentario que disparó la corrida: se toman todos los que llegaron después de la última respuesta del bot, que
 * deja anotado hasta cuál leyó.
 */
import fs from "node:fs";
import { fileURLToPath } from "node:url";

/** Quiénes pueden pedir cambios y publicar. El repo es público: comenta cualquiera. Repetido en el `if` de blog-cambios.yml. */
const PERMITIDOS = ["somosflashtag", "jsampieri"];
const BOT = "github-actions[bot]";
const MARCA = /<!-- blog-cambios hasta=(\d+) -->/;

export type Comentario = { id: number; user: { login: string } | null; body: string | null; created_at: string };
export type Decision =
  | { accion: "nada" }
  /** `ok-viejo`: el ok se escribió antes de que saliera la última respuesta, o sea, sobre otra versión de la nota. */
  | { accion: "publicar" | "cambiar" | "ok-viejo"; hasta: number; pedidos: string[] };

const APRUEBA = new Set("ok oka okay okey oki okis dale confirmado confirmada confirmo aprobado aprobada apruebo publicala publicalo publicar publicá publiquemosla".split(" ").map(plano));
const ACOMPANA = new Set("si listo lista perfecto perfecta genial joya buenisimo buenisima excelente barbaro esta quedo muy bien asi gracias va la nota tomi".split(" "));

function plano(t: string) {
  return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Es un ok sólo si TODO el mensaje lo es: «ok, pero cambiá el título» es un pedido de cambio. */
export function esOk(texto: string): boolean {
  if (texto.includes("?")) return false;
  const palabras = plano(texto).match(/[\p{L}\p{N}]+/gu) ?? [];
  if (palabras.length === 0) return /^\s*(👍|✅)/u.test(texto);
  return palabras.some((p) => APRUEBA.has(p)) && palabras.every((p) => APRUEBA.has(p) || ACOMPANA.has(p));
}

/** Sin lo que GitHub cita de otro comentario al tocar «Quote reply». */
const sinCitas = (t: string) =>
  t
    .split("\n")
    .filter((l) => !l.startsWith(">"))
    .join("\n")
    .trim();

export function decidir(comentarios: Comentario[]): Decision {
  const enOrden = [...comentarios].sort((a, b) => a.id - b.id);
  const respuestas = enOrden.filter((c) => c.user?.login === BOT && MARCA.test(c.body ?? ""));
  const leidoHasta = Math.max(0, ...respuestas.map((c) => Number(MARCA.exec(c.body ?? "")?.[1])));
  const ultima = respuestas.at(-1);

  const nuevos = enOrden
    .filter((c) => c.id > leidoHasta && PERMITIDOS.includes(c.user?.login ?? ""))
    .map((c) => ({ ...c, texto: sinCitas(c.body ?? "") }))
    .filter((c) => c.texto);
  if (nuevos.length === 0) return { accion: "nada" };

  const hasta = nuevos[nuevos.length - 1].id;
  const pedidos = nuevos.filter((c) => !esOk(c.texto)).map((c) => c.texto);
  if (pedidos.length > 0) return { accion: "cambiar", hasta, pedidos };
  const vigente = nuevos.some((c) => !ultima || c.id > ultima.id);
  return { accion: vigente ? "publicar" : "ok-viejo", hasta, pedidos: [] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [entrada, salida] = process.argv.slice(2);
  const d = decidir(JSON.parse(fs.readFileSync(entrada, "utf-8")) as Comentario[]);
  console.log(d.accion === "nada" ? "Nada nuevo para hacer." : `Acción: ${d.accion} (${d.pedidos.length} pedido(s)).`);
  if (d.accion !== "nada") fs.writeFileSync(salida, JSON.stringify(d.pedidos));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `accion=${d.accion}\n${d.accion === "nada" ? "" : `hasta=${d.hasta}\n`}`);
}
