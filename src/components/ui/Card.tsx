import type { ReactNode } from "react";

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-surface p-6 shadow-sm border border-line transition-all duration-300 hover:shadow-md ${className}`}>
      {title && <h2 className="text-2xl mb-3">{title}</h2>}
      {children}
    </section>
  );
}
