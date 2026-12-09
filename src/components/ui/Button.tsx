import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export function Button({ variant = "primary", className = "", ...rest }: Props) {
  const base =
    "inline-flex items-center justify-center rounded-full px-6 py-3 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed min-h-11 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]";
  const styles =
    variant === "primary"
      ? "bg-burgundy text-ivory hover:opacity-95"
      : "border border-burgundy text-burgundy hover:bg-blush";
  return <button className={`${base} ${styles} ${className}`} {...rest} />;
}
