// Minimal inline "**bold**" support for step descriptions — enough to let
// data files highlight a key figure (e.g. proton counts) without needing
// full markdown or dangerouslySetInnerHTML.
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-parchment-ink dark:text-chalkboard-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
