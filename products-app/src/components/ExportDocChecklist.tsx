"use client";

import { useMemo, useState } from "react";
import type { DocItem } from "@/lib/exportImportContent";

type Mode = "export" | "import" | "both";

type Props = {
  exportDocs: DocItem[];
  importDocs: DocItem[];
};

export function ExportDocChecklist({ exportDocs, importDocs }: Props) {
  const [mode, setMode] = useState<Mode>("both");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const rows = useMemo(() => {
    const tagged = [
      ...exportDocs.map((d) => ({ ...d, side: "Export from India" as const })),
      ...importDocs.map((d) => ({ ...d, side: "Import at destination" as const })),
    ];
    if (mode === "export") return tagged.filter((d) => d.side === "Export from India");
    if (mode === "import") return tagged.filter((d) => d.side === "Import at destination");
    return tagged;
  }, [exportDocs, importDocs, mode]);

  const done = rows.filter((r) => checked[`${r.side}:${r.name}`]).length;

  function toggle(key: string) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="export-checklist panel">
      <div className="export-checklist__head">
        <div>
          <p className="eyebrow">Interactive checklist</p>
          <h3>Documents to track</h3>
          <p className="muted">
            Toggle export / import view and tick items as your broker and Shebi confirm each
            document.
          </p>
        </div>
        <p className="export-checklist__progress">
          {done} / {rows.length} reviewed
        </p>
      </div>

      <div className="estimator-modes" role="tablist" aria-label="Document side">
        {(
          [
            ["both", "Full pack"],
            ["export", "Export from India"],
            ["import", "Import clearance"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={`estimator-modes__btn ${mode === id ? "is-active" : ""}`}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="export-checklist__list">
        {rows.map((doc) => {
          const key = `${doc.side}:${doc.name}`;
          const on = !!checked[key];
          return (
            <label key={key} className={`export-doc ${on ? "is-done" : ""}`}>
              <input
                type="checkbox"
                checked={on}
                onChange={() => toggle(key)}
                aria-label={`Mark ${doc.name} as reviewed`}
              />
              <span className="export-doc__body">
                <span className="export-doc__meta">
                  <strong>{doc.name}</strong>
                  <em>{doc.side}</em>
                </span>
                <span className="export-doc__purpose">{doc.purpose}</span>
                <span className="export-doc__who">Handled by: {doc.who}</span>
                {doc.notes && <span className="export-doc__notes">{doc.notes}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
