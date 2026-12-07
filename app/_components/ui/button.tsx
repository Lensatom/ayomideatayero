import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary";
type Size = "xs" | "sm" | "md" | "lg" | "icon-sm";

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-ink text-center font-bold transition-[translate,scale,box-shadow] duration-200 ease-out active:duration-75 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-blue text-paper",
  secondary: "bg-paper text-ink",
};

const outline = "hover:scale-105 active:scale-100";

const large =
  "shadow-brutal hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_0_var(--ink)] active:translate-x-1 active:translate-y-1 active:shadow-none";

const sizes: Record<Size, string> = {
  xs: `${outline} px-3 py-1 font-mono text-xs`,
  sm: `${outline} px-4 py-1.5 font-mono text-sm`,
  md: `${large} px-5 py-2.5 text-base`,
  lg: `${large} px-7 py-3.5 text-lg`,
  "icon-sm": `${outline} size-9 p-0`,
};

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", className = "", ...rest } = props;
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`.trim();

  if (rest.href !== undefined) {
    return <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} className={classes} />;
  }

  const { type = "button", ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return <button type={type} {...buttonProps} className={classes} />;
}
