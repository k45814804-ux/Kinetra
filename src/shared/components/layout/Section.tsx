import type { PropsWithChildren } from "react";

type SectionProps = PropsWithChildren<{
  title?: string;
}>;

export function Section({ title, children }: SectionProps) {
  return (
    <section className="card stack">
      {title ? <strong>{title}</strong> : null}
      {children}
    </section>
  );
}
