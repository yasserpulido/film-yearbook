"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { EntryView } from "@/lib/types";

/** Click opens the only entry, or a short list with poster thumbnails when there are several. */
export function IssuePicker({
  entries,
  label,
  onOpen,
}: {
  entries: EntryView[];
  label: ReactNode;
  onOpen: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (entries.length === 0) return null;

  return (
    <div className="relative" ref={root}>
      <button
        type="button"
        onClick={() => {
          if (entries.length === 1) onOpen(entries[0].id);
          else setOpen((v) => !v);
        }}
        className="inline-flex items-center gap-1 underline decoration-neutral-600 underline-offset-2 hover:text-neutral-200 hover:decoration-neutral-300"
        title={entries.length === 1 ? `Open ${entries[0].name}` : `Show ${entries.length} films`}
      >
        {label}
      </button>
      {open && (
        <ul className="absolute right-0 z-30 mt-2 max-h-80 w-72 overflow-y-auto rounded-md border border-neutral-700 bg-neutral-950 py-1 shadow-xl">
          {entries.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpen(e.id);
                }}
                className="flex w-full items-center gap-2.5 px-2 py-1.5 text-left hover:bg-neutral-900"
              >
                <span className="block h-12 w-8 shrink-0 overflow-hidden bg-neutral-800">
                  {e.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${e.posterUrl}&w=160`} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-[8px] uppercase text-neutral-500">?</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm text-neutral-100">
                    {e.name}
                    {e.releaseYear ? <span className="text-neutral-500"> ({e.releaseYear})</span> : null}
                  </span>
                  <span className="block truncate text-[11px] text-neutral-500">
                    Watched {e.watchedDate}
                    {e.matchStatus === "uncertain" && !e.hasOverride ? " · uncertain match" : ""}
                    {!e.posterUrl ? " · no poster" : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
