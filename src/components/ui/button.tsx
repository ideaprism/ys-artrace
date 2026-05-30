"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "quiet" | "outline" | "ghost";
  size?: "sm" | "md" | "icon";
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border text-sm font-medium transition",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--art-accent)]",
        "disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" &&
          "border-transparent art-accent-bg px-4 text-white shadow-sm hover:brightness-95",
        variant === "quiet" &&
          "border-transparent bg-[#263333] px-4 text-white hover:bg-[#1f2b2b]",
        variant === "outline" &&
          "border-[var(--line)] bg-white/70 px-4 text-[#263333] hover:border-[var(--art-accent)] hover:bg-white",
        variant === "ghost" &&
          "border-transparent bg-transparent px-3 text-[#263333] hover:bg-black/5",
        size === "sm" && "h-9 px-3 text-xs",
        size === "md" && "h-11",
        size === "icon" && "h-10 w-10 px-0",
        className,
      )}
      {...props}
    />
  );
}
