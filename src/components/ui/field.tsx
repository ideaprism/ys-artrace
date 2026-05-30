"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-2 text-sm font-medium text-[#263333]", className)}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-11 rounded-md border border-[var(--line)] bg-white/80 px-3 text-sm outline-none transition",
        "focus:border-[var(--art-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--art-accent)_22%,transparent)]",
        props.className,
      )}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-24 resize-y rounded-md border border-[var(--line)] bg-white/80 px-3 py-3 text-sm outline-none transition",
        "focus:border-[var(--art-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--art-accent)_22%,transparent)]",
        props.className,
      )}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-11 rounded-md border border-[var(--line)] bg-white/80 px-3 text-sm outline-none transition",
        "focus:border-[var(--art-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--art-accent)_22%,transparent)]",
        props.className,
      )}
    />
  );
}
