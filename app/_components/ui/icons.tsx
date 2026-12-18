/** Small line icons drawn in the current text colour. Size them with a `size-*` class. */

type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  "aria-hidden": true,
};

/** Three horizontal bars: opens a menu. */
export function MenuIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/** A cross: closes a menu, dialog or panel. */
export function CloseIcon({ className = "size-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/**
 * An envelope: an email link. Solid, so it matches the weight of the GitHub and LinkedIn marks beside it.
 * The three are balanced by eye: a square looks bigger than a circle of the same width, so each viewBox is padded
 * (GitHub to ~96%, LinkedIn to ~88%) and they all match at the same `size-*`.
 */
export function MailIcon({ className = "size-6" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path
        fillRule="evenodd"
        d="M3.5 3.5h17a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 1 18V6a2.5 2.5 0 0 1 2.5-2.5Zm-.6 3.1 9.1 6.6 9.1-6.6v2.5L12 15.7 2.9 9.1Z"
      />
    </svg>
  );
}

/** GitHub's mark (Simple Icons, CC0), filled in the current text colour. */
export function GitHubIcon({ className = "size-6" }: IconProps) {
  return (
    <svg viewBox="-0.5 -0.5 25 25" fill="currentColor" aria-hidden className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** LinkedIn's mark (Devicon "linkedin-plain", MIT), filled in the current text colour. */
export function LinkedInIcon({ className = "size-6" }: IconProps) {
  return (
    <svg viewBox="-9 -9 146 146" fill="currentColor" aria-hidden className={className}>
      <path d="M116 3H12a8.91 8.91 0 00-9 8.8v104.42a8.91 8.91 0 009 8.78h104a8.93 8.93 0 009-8.81V11.77A8.93 8.93 0 00116 3zM39.17 107H21.06V48.73h18.11zm-9-66.21a10.5 10.5 0 1110.49-10.5 10.5 10.5 0 01-10.54 10.48zM107 107H88.89V78.65c0-6.75-.12-15.44-9.41-15.44s-10.87 7.36-10.87 15V107H50.53V48.73h17.36v8h.24c2.42-4.58 8.32-9.41 17.13-9.41C103.6 47.28 107 59.35 107 75z" />
    </svg>
  );
}

/** An arrow pointing left: goes back. */
export function ArrowLeftIcon({ className = "size-6" }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.75} className={className}>
      <path d="M19 12H5M11 5l-7 7 7 7" />
    </svg>
  );
}
