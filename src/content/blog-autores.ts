/**
 * Quién firma las notas nuevas del blog. Son las personas del equipo de
 * FlashTag (las eligió Tomás, 04/12/2026). Una firma dice "esto lo revisó esta
 * persona": por eso cada nota nueva se asigna a uno y su PR lo tiene que leer
 * antes de mergearse (docs/blog.md). Las notas viejas siguen firmadas por el
 * equipo. Sin apellidos ni cargos hasta que cada uno los confirme: no se
 * inventan datos de personas.
 */
export const autores = [
  { slug: "rocio", nombre: "Rocío" },
  { slug: "tomas", nombre: "Tomás" },
  { slug: "jeremias", nombre: "Jeremías" },
  { slug: "juanchi", nombre: "Juanchi" },
] as const;

export type AutorSlug = (typeof autores)[number]["slug"];

export const autorPorSlug = (slug?: string) => autores.find((a) => a.slug === slug);

/** "Rocío, de FlashTag" */
export const firma = (slug?: string) => {
  const a = autorPorSlug(slug);
  return a ? `${a.nombre}, de FlashTag` : "el equipo de FlashTag";
};
