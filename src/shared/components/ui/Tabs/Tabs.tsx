import type { PropsWithChildren } from "react";

export function Tabs({ children }: PropsWithChildren) {
  return <div className="card">{children}</div>;
}
