"use client";

import { useSyncExternalStore } from "react";
import { CopyActionButton } from "@/components/CopyActionButton";

const FALLBACK_ORIGIN = "https://manav1712.github.io";

function subscribe() {
  return () => {};
}

function getClientOrigin(): string {
  return window.location.origin;
}

function getServerOrigin(): string {
  return FALLBACK_ORIGIN;
}

export function CopyNoteLinkButton({
  canonicalPath,
}: {
  canonicalPath: string;
}) {
  const origin = useSyncExternalStore(subscribe, getClientOrigin, getServerOrigin);

  return (
    <CopyActionButton
      label="Copy link"
      copiedLabel="Link copied"
      fallbackLabel="Note link"
      value={`${origin}${canonicalPath}`}
    />
  );
}
