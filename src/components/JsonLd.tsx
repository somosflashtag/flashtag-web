/**
 * JSON-LD inline. `id` evita colisiones cuando hay varios en una página.
 * El `<` se escapa para que un texto con `</script>` no pueda cerrar la etiqueta.
 */
export function JsonLd({ data, id }: { data: object; id: string }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
