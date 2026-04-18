import type { HTMLAttributes, ReactNode } from "react";

type Variant = "default" | "premium" | "outline" | "ghost";
type Padding = "none" | "sm" | "md" | "lg";

export function Card({
  children,
  className = "",
  variant = "default",
  padding = "md",
  hover = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: Variant;
  padding?: Padding;
  hover?: boolean;
}) {
  return (
    <div
      {...props}
      className={[
        "card",

        // variant
        variant === "default" && "card-default",
        variant === "premium" && "card-premium",
        variant === "outline" && "card-outline",
        variant === "ghost" && "card-ghost",

        // padding
        padding === "none" && "card-p-0",
        padding === "sm" && "card-p-sm",
        padding === "md" && "card-p-md",
        padding === "lg" && "card-p-lg",

        // hover
        hover && "card-hover",

        className
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}