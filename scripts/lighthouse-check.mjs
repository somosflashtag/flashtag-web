// Corre Lighthouse (mobile y desktop) sobre las páginas clave y falla si
// alguna baja del piso. Cada página se mide RONDAS veces y vale la mediana
// (como recomienda Lighthouse CI): un run con ruido no tumba el check.
// Uso: node scripts/lighthouse-check.mjs [baseUrl]
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const PISO = 95;
const RONDAS = 3;
const PAGINAS = ["/", "/precios", "/producto/qr-dinamicos", "/casos", "/para/gastronomia", "/como-funciona"];
const out = ".lighthouse";
mkdirSync(out, { recursive: true });

const mediana = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

function medir(preset, ruta, i) {
  const archivo = `${out}/${preset}${ruta.replaceAll("/", "_")}-${i}.json`;
  const args = ["lighthouse", BASE + ruta, "--only-categories=performance", "--output=json",
    `--output-path=${archivo}`, "--quiet", "--chrome-flags=--headless --no-sandbox"];
  if (preset === "desktop") args.push("--preset=desktop");
  execFileSync("npx", ["--yes", ...args], { stdio: "ignore" });
  const r = JSON.parse(readFileSync(archivo, "utf8"));
  return {
    puntaje: Math.round(r.categories.performance.score * 100),
    lcp: r.audits["largest-contentful-paint"].numericValue,
    tbt: r.audits["total-blocking-time"].numericValue,
    cpu: r.environment.benchmarkIndex,
  };
}

let fallas = 0;
for (const preset of ["mobile", "desktop"]) {
  for (const ruta of PAGINAS) {
    const runs = Array.from({ length: RONDAS }, (_, i) => medir(preset, ruta, i));
    const puntaje = mediana(runs.map((x) => x.puntaje));
    const ok = puntaje >= PISO;
    if (!ok) fallas++;
    console.log(
      `${ok ? "OK  " : "FAIL"} ${preset.padEnd(7)} ${ruta.padEnd(26)} ${puntaje}` +
        `  [${runs.map((x) => x.puntaje).join(" ")}]` +
        `  LCP ${(mediana(runs.map((x) => x.lcp)) / 1000).toFixed(1)} s` +
        `  TBT ${Math.round(mediana(runs.map((x) => x.tbt)))} ms` +
        `  CPU ${Math.round(mediana(runs.map((x) => x.cpu)))}`,
    );
  }
}
if (fallas) {
  console.error(`\n${fallas} página(s) por debajo de ${PISO}.`);
  process.exit(1);
}
