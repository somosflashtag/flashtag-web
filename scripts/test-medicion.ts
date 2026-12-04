/**
 * Tests de la lógica pura de la medición (src/lib/medicion.ts): qué enlaces se
 * miden, qué evento arma cada uno y la cola de la cookie `ft_pend`.
 *
 *   npm run test:medicion
 *
 * El formato de la cookie es un contrato con la app, que también la lee
 * (flashtag-app/lib/medir-cola.ts, `leerPendientesDeLaWeb`).
 */
import { contenidoDe, destinoDe, envioDeClic, envioDeContenido, leerPendientes, valorConUnoMas, type Envio } from "../src/lib/medicion";
import { cta, site } from "../src/lib/site";

let ok = 0;
let mal = 0;
function check(nombre: string, obtenido: unknown, esperado: unknown) {
  const a = JSON.stringify(obtenido);
  const e = JSON.stringify(esperado);
  if (a === e) { ok++; console.log(`  ok   ${nombre}`); }
  else { mal++; console.log(`  FAIL ${nombre}\n       esperado: ${e}\n       obtenido: ${a}`); }
}

console.log("\nqué enlaces se miden");
check("el CTA principal del sitio va a la app", destinoDe(cta.primary.href), "app");
check("el de los planes también", destinoDe(cta.trialPlanes.href), "app");
check("la raíz de la app", destinoDe(site.urls.app), "app");
check("el registro", destinoDe("https://my.flashtag.tech/register"), "app");
check("el mapa de comercios vive en la app pero no es ir a probarla", destinoDe(site.urls.mapa), null);
check("la tienda", destinoDe(cta.secondary.href), "tienda");
check("un producto de la tienda", destinoDe("https://shop.flashtag.tech/products/cartel"), "tienda");
check("WhatsApp", destinoDe(site.urls.whatsapp), "whatsapp");
check("la agenda de la demo Enterprise", destinoDe(cta.demoEnterprise.href), "demo");
check("la ayuda no se mide", destinoDe("https://ayuda.flashtag.tech/preguntas-frecuentes"), null);
check("una página del sitio tampoco", destinoDe("https://flashtag.tech/precios"), null);
check("un href roto no rompe", destinoDe("no es una url"), null);

console.log("\nqué evento arma cada clic");
{
  const app = envioDeClic("app", "hero", "Probá la app gratis", cta.primary.href);
  check("app: GA4", app.g, ["cta_app", { zona: "hero", texto: "Probá la app gratis", link_url: cta.primary.href }]);
  check("app: evento propio de Meta", app.m, ["IrALaApp", { zona: "hero" }, 1]);
  check("app: TikTok", app.k?.[0], "ClickButton");
  check("WhatsApp: estándar en Meta, sin la marca de propio", envioDeClic("whatsapp", "footer", "Escribinos", site.urls.whatsapp).m, ["Contact", { content_name: "whatsapp", zona: "footer" }]);
  check("demo: Schedule", envioDeClic("demo", "precios-enterprise", "Agendar", cta.demoEnterprise.href).m?.[0], "Schedule");
  check("tienda: GA4", envioDeClic("tienda", "sticky", "Comprá tu cartel", cta.secondary.href).g?.[0], "cta_tienda");
  check("el texto se corta a 60", (envioDeClic("app", "hero", "x".repeat(200), cta.primary.href).g?.[1].texto as string).length, 60);
}

console.log("\ncontenido visto");
check("precios", contenidoDe("/precios"), { tipo: "precios", nombre: "precios" });
check("un producto", contenidoDe("/producto/fidelidad"), { tipo: "producto", nombre: "fidelidad" });
check("un rubro", contenidoDe("/para/gastronomia"), { tipo: "rubro", nombre: "gastronomia" });
check("un caso", contenidoDe("/casos/cafe-rivas"), { tipo: "caso", nombre: "cafe-rivas" });
check("el listado de casos no es un contenido", contenidoDe("/casos"), null);
check("la home tampoco", contenidoDe("/"), null);
check("el blog tampoco", contenidoDe("/blog/una-nota"), null);
check("ViewContent sólo va a Meta y TikTok: GA4 ya tiene la página vista", Object.keys(envioDeContenido({ tipo: "rubro", nombre: "gastronomia" })), ["m", "k"]);

console.log("\ncola en la cookie");
{
  const ahora = 1_800_000_000_000;
  const uno: Envio = { ...envioDeClic("app", "hero", "Probá la app gratis", cta.primary.href), u: "https://flashtag.tech/", t: ahora - 1000 };
  const valor = valorConUnoMas([], uno);
  check("lo que se escribe se vuelve a leer igual", leerPendientes(`a=1; ft_pend=${valor}; b=2`, ahora), [uno]);
  check("uno de hace más de 30 minutos ya no está", leerPendientes(`ft_pend=${valor}`, ahora + 31 * 60_000), []);
  check("uno sin fecha se descarta", leerPendientes(`ft_pend=${valorConUnoMas([], { g: ["x", {}] })}`, ahora), []);
  check("cookie rota: lista vacía", leerPendientes("ft_pend=%7Bno", ahora), []);
  check("sin cookie: lista vacía", leerPendientes("", ahora), []);
  const muchos = Array.from({ length: 10 }, (_, i) => ({ ...uno, t: ahora - i }));
  check("a lo sumo 6: se van los más viejos", leerPendientes(`ft_pend=${valorConUnoMas(muchos, uno)}`, ahora).length, 6);
  check("nunca pasa del tamaño de una cookie", valorConUnoMas(muchos, uno).length <= 3000, true);
  const gordo: Envio = { g: ["cta_app", { texto: "x".repeat(5000) }], t: ahora };
  check("uno que solo ya no entra no se escribe", valorConUnoMas([], gordo), "");
}

console.log(`\n${ok} ok, ${mal} fallaron`);
if (mal > 0) process.exit(1);
