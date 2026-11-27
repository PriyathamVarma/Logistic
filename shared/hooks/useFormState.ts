"use client";

import { useEffect, useState } from "react";

/**
 * Form state plus an "unsaved changes" flag. While the form is dirty, closing or
 * reloading the tab asks the browser to confirm.
 */
export function useFormState<T extends object>(initial: T) {
  const [form, setForm] = useState<T>(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const dirty = JSON.stringify(form) !== baseline;

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const update = <K extends keyof T>(key: K, value: T[K]) => setForm((f) => ({ ...f, [key]: value }));
  /** Call after a successful save so navigation away isn't blocked. */
  const markSaved = () => setBaseline(JSON.stringify(form));

  return { form, setForm, update, dirty, markSaved };
}
