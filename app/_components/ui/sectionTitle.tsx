type Tone = "blue" | "paper";

const TONES: Record<Tone, string> = {
  /** For light backgrounds. */
  blue: "bg-blue text-paper",
  /** For the blue background. */
  paper: "bg-paper text-ink",
};

/** A section heading in a slightly tilted box, with the text turned back upright. */
export function SectionTitle({
  children,
  tone = "blue",
  className = "",
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <h2 className={`text-4xl font-bold leading-none tracking-tight sm:text-6xl ${className}`}>
      <span className={`inline-block -rotate-1 rounded-sm px-3 ${TONES[tone]}`}>
        <span className="inline-block rotate-1">{children}</span>
      </span>
    </h2>
  );
}
