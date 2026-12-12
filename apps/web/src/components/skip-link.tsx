import type { ReactNode } from "react";

interface SkipLinkProps {
  targetId: string;
  children: ReactNode;
}

/** The first focusable element on every page: takes keyboard users past the header. */
export function SkipLink({ targetId, children }: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-white dark:focus:bg-white dark:focus:text-zinc-900"
    >
      {children}
    </a>
  );
}
