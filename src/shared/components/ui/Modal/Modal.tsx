import type { PropsWithChildren } from "react";

type ModalProps = PropsWithChildren<{
  open: boolean;
}>;

export function Modal({ open, children }: ModalProps) {
  if (!open) return null;
  return (
    <div className="auth-layout">
      <div className="auth-card">{children}</div>
    </div>
  );
}
