/**
 * Las novedades que la app publica en https://my.flashtag.tech/novedades
 * (changelog semanal, aprobado a mano en el Admin: docs/novedades-y-mails.md
 * de flashtag-app). Es una página pública; acá se lee como texto y se le da al
 * redactor como contexto, para que el blog hable de lo que la app acaba de
 * sumar con las mismas palabras que usa la app.
 *
 * Mejor esfuerzo: si la página no responde o cambia de forma, el blog sigue
 * sin esto (la ayuda y features.ts alcanzan para escribir).
 */
export async function leerNovedades(max = 3500): Promise<string> {
  try {
    const res = await fetch("https://my.flashtag.tech/novedades", { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return "";
    const html = await res.text();
    const texto = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<\/(h\d|p|li|div|section|article)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n+/g, "\n")
      .trim();
    return texto.slice(0, max);
  } catch {
    return "";
  }
}
