"use client";

import { createContext, useContext } from "react";

export type ShellContextValue = {
  isSearchOpen: boolean;
  openSearch: (opener?: HTMLElement | null) => void;
  closeSearch: (options?: { restoreFocus?: boolean }) => void;
  navigateFromSearch: (route: string) => void;
};

export const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell(): ShellContextValue {
  const value = useContext(ShellContext);
  if (!value) {
    throw new Error("useShell must be used within a ShellContext provider");
  }
  return value;
}

export function useShellOptional(): ShellContextValue | null {
  return useContext(ShellContext);
}
