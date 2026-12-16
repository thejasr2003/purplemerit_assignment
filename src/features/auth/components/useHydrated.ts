"use client";

import { useEffect, useState } from "react";

/** True once zustand's persisted state is available on the client. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
