// Corre Lighthouse (mobile y desktop) sobre las páginas clave y falla si
// alguna baja del piso. Uso: node scripts/lighthouse-check.mjs [baseUrl]
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const PISO = 95;
const PAGINAS = ["/", "/precios", "/producto/qr-dinamicos", "/casos", "/para/gastronomia", "/como-funciona"];
const out = ".lighthouse";
mkdirSync(out, { recursive: true });

let fallas = 0;
for (const preset of ["mobile", "desktop"]) {
  for (const ruta of PAGINAS) {
    const archivo = `${out}/${preset}${ruta.replaceAll("/", "_")}.json`;
    const args = ["lighthouse", BASE + ruta, "--only-categories=performance", "--output=json",
      `--output-path=${archivo}`, "--quiet", "--chrome-flags=--headless --no-sandbox"];
    if (preset === "desktop") args.push("--preset=desktop");
    execFileSync("npx", ["--yes", ...args], { stdio: "ignore" });
    const r = JSON.parse(readFileSync(archivo, "utf8"));
    const puntaje = Math.round(r.categories.performance.score * 100);
    const lcp = r.audits["largest-contentful-paint"].displayValue;
    const ok = puntaje >= PISO;
    if (!ok) fallas++;
    console.log(`${ok ? "OK  " : "FAIL"} ${preset.padEnd(7)} ${ruta.padEnd(26)} ${puntaje}  LCP ${lcp}`);
  }
}
if (fallas) {
  console.error(`\n${fallas} medición(es) por debajo de ${PISO}.`);
  process.exit(1);
}
