/** A row of small mono tech/topic chips. */
export function TagList({ tags, label = "Tech used" }: { tags: string[]; label?: string }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-ink/[0.06] px-2.5 py-0.5 font-mono text-xs font-medium text-ink/75">
          {tag}
        </li>
      ))}
    </ul>
  );
}
