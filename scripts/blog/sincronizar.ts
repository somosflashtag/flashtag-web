/**
 * Trae la rama base (main) a la rama de una nota. Lo corre blog-cambios.yml antes de corregirla o publicarla.
 *
 *   npx tsx scripts/blog/sincronizar.ts origin/main <slug>
 *
 * Todas las notas se agregan al final de blog-auto.json: con dos PR abiertos, al publicar uno el otro queda en conflicto y
 * GitHub no lo deja mergear. Acá se resuelve solo: el índice de la base más la entrada de esta nota. Un conflicto en
 * cualquier otro archivo no se adivina: corta con error.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [base, slug] = process.argv.slice(2);
const INDICE = "src/content/blog-auto.json";
const CATALOGO = "src/content/ayuda-catalogo.json";
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 });
const leer = <T,>(ref: string, archivo: string) => JSON.parse(git("show", `${ref}:${archivo}`)) as T;

try {
  git("merge", "--no-edit", base);
  console.log("La rama quedó al día.");
} catch {
  const enConflicto = git("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
  const otros = enConflicto.filter((f) => f !== INDICE && f !== CATALOGO);
  if (enConflicto.length === 0 || otros.length > 0) {
    console.error(`No pude traer ${base}: ${otros.join(", ") || "falló el merge"}.`);
    process.exit(1);
  }
  if (enConflicto.includes(INDICE)) {
    type Entrada = { slug: string };
    const nota = leer<Entrada[]>("HEAD", INDICE).find((a) => a.slug === slug);
    if (!nota) throw new Error(`La nota "${slug}" no está en el índice de la rama.`);
    const indice = [...leer<Entrada[]>(base, INDICE).filter((a) => a.slug !== slug), nota];
    fs.writeFileSync(INDICE, `${JSON.stringify(indice, null, 2)}\n`);
  }
  if (enConflicto.includes(CATALOGO)) {
    const [deRama, deBase] = ["HEAD", base].map((r) => leer<{ actualizado: string }>(r, CATALOGO));
    fs.writeFileSync(CATALOGO, `${JSON.stringify(deRama.actualizado > deBase.actualizado ? deRama : deBase, null, 2)}\n`);
  }
  git("add", ...enConflicto);
  git("commit", "--no-edit");
  console.log(`La rama quedó al día (se resolvió ${enConflicto.join(" y ")}).`);
}
