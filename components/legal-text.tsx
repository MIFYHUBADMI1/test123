export default function LegalText({ text }: { text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="prose-legal">
      {blocks.map((block, index) => {
        const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
        const isHeading =
          lines.length === 1 && lines[0].length <= 90 && !lines[0].endsWith('.') && !lines[0].endsWith(':');
        if (isHeading) return <h2 key={index}>{lines[0]}</h2>;
        if (lines.length > 1 && lines.every((line) => line.startsWith('- ') || !line.endsWith('.'))) {
          return (
            <ul key={index} className="mt-3 space-y-1.5 text-sm leading-6 text-ink-soft">
              {lines.map((line) => (
                <li key={line}>{line.replace(/^-\s*/, '')}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{block.replace(/\n/g, ' ')}</p>;
      })}
    </div>
  );
}
