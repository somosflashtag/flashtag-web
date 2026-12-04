import { articulosPublicables } from "@/content/blog";
import { articuloMarkdown } from "@/lib/blog-md";

/** /blog/md/<slug>: la nota en Markdown, para asistentes y agentes. */
export function generateStaticParams() {
  return articulosPublicables.map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articulosPublicables.find((x) => x.slug === slug);
  if (!a) return new Response("No existe", { status: 404 });
  return new Response(articuloMarkdown(a), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
