"use client";

import { useMediaQuery } from "./use-media-query";

/** True below the sidebar collapse breakpoint (matches lg: 1024px). */
export function useMobile() {
  return !useMediaQuery("(min-width: 1024px)");
}
