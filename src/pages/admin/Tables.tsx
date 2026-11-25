import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, ArrowUp, ArrowDown, Download, Upload, Save } from "lucide-react";
import type { DynamicTableData, TableColumn, TableRow } from "@/hooks/useCmsData";

type Row = { id: string; key: string; title: string | null; columns: TableColumn[]; rows: TableRow[]; sort_order: number };

export default function AdminTables() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "tables"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tables_data").select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []).map((r: any) => ({
        ...r,
        columns: (r.columns as TableColumn[]) ?? [],
        rows: (r.rows as TableRow[]) ?? [],
      })) as Row[];
    },
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function refresh() {
    qc.invalidateQueries({ queryKey: ["admin", "tables"] });
    qc.invalidateQueries({ queryKey: ["cms", "table"] });
  }

  async function add() {
    const key = prompt("Chiave univoca (es. magistrale.canale1.anno1):");
    if (!key) return;
    const max = (data ?? []).reduce((m, t) => Math.max(m, t.sort_order), 0);
    const { data: row } = await supabase.from("tables_data").insert({
      key,
      title: key,
      columns: [{ id: "c1", label: "Colonna 1" }, { id: "c2", label: "Colonna 2" }],
      rows: [],
      sort_order: max + 10,
    }).select().single();
    if (row) setSelectedId(row.id);
    refresh();
  }

  async function remove(id: string) {
    if (!confirm("Eliminare la tabella?")) return;
    await supabase.from("tables_data").delete().eq("id", id);
    if (selectedId === id) setSelectedId(null);
    refresh();
  }

  const selected = (data ?? []).find((t) => t.id === selectedId) ?? null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-brand-deep">Tabelle dinamiche</h1>
          <p className="text-sm text-muted-foreground mt-1">Crea e modifica tabelle visualizzate nelle pagine tramite la loro chiave.</p>
        </div>
        <button onClick={add} className="inline-flex items-center gap-2 bg-brand text-brand-foreground px-4 py-2 text-sm">
          <Plus className="h-4 w-4" /> Nuova tabella
        </button>
      </div>

      <div className="grid md:grid-cols-[280px_1fr] gap-6">
        <div className="space-y-1">
          {(data ?? []).map((t) => (
            <div key={t.id} className={`flex items-center justify-between border border-border px-3 py-2 text-sm cursor-pointer ${selectedId === t.id ? "bg-brand text-brand-foreground" : "bg-background hover:border-brand"}`}
              onClick={() => setSelectedId(t.id)}>
              <div className="min-w-0">
                <div className="truncate font-medium">{t.title || t.key}</div>
                <div className="text-[10px] opacity-70 truncate">{t.key}</div>
              </div>
              <button onClick={(e) => { e.stopPropagation(); remove(t.id); }} className="text-destructive p-1"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          {(data ?? []).length === 0 && (
            <div className="text-xs text-muted-foreground py-6 text-center border border-dashed">Nessuna tabella ancora.</div>
          )}
        </div>

        {selected ? <TableEditor row={selected} onChange={refresh} /> : (
          <div className="text-sm text-muted-foreground text-center py-12 border border-dashed">Seleziona o crea una tabella per modificarla.</div>
        )}
      </div>
    </div>
  );
}

function TableEditor({ row, onChange }: { row: Row; onChange: () => void }) {
  const [draft, setDraft] = useState<Row>(row);
  const [saving, setSaving] = useState(false);

  // Reset draft when switching rows
  if (draft.id !== row.id) setDraft(row);

  async function save() {
    setSaving(true);
    await supabase.from("tables_data").update({
      key: draft.key,
      title: draft.title,
      columns: draft.columns as any,
      rows: draft.rows as any,
    }).eq("id", draft.id);
    setSaving(false);
    onChange();
  }

  function addColumn() {
    const id = `c${Date.now().toString(36).slice(-4)}`;
    setDraft({ ...draft, columns: [...draft.columns, { id, label: "Nuova colonna" }] });
  }
  function delColumn(cid: string) {
    setDraft({
      ...draft,
      columns: draft.columns.filter((c) => c.id !== cid),
      rows: draft.rows.map((r) => { const { [cid]: _, ...rest } = r; return rest; }),
    });
  }
  function moveCol(idx: number, dir: -1 | 1) {
    const next = [...draft.columns];
    const t = next[idx + dir]; if (!t) return;
    next[idx + dir] = next[idx]; next[idx] = t;
    setDraft({ ...draft, columns: next });
  }
  function addRow() { setDraft({ ...draft, rows: [...draft.rows, {}] }); }
  function delRow(i: number) { setDraft({ ...draft, rows: draft.rows.filter((_, x) => x !== i) }); }
  function moveRow(i: number, dir: -1 | 1) {
    const next = [...draft.rows];
    const t = next[i + dir]; if (!t) return;
    next[i + dir] = next[i]; next[i] = t;
    setDraft({ ...draft, rows: next });
  }
  function setCell(i: number, cid: string, v: string) {
    const next = [...draft.rows];
    next[i] = { ...next[i], [cid]: v };
    setDraft({ ...draft, rows: next });
  }

  function exportCsv() {
    const head = draft.columns.map((c) => `"${c.label.replace(/"/g, '""')}"`).join(",");
    const body = draft.rows.map((r) => draft.columns.map((c) => `"${(r[c.id] ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const csv = `${head}\n${body}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${draft.key}.csv`;
    a.click();
  }
  async function importCsv(file: File) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 1) return;
    const parse = (line: string) => {
      const out: string[] = []; let cur = ""; let q = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (q) {
          if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
          else if (ch === '"') q = false;
          else cur += ch;
        } else {
          if (ch === '"') q = true;
          else if (ch === ",") { out.push(cur); cur = ""; }
          else cur += ch;
        }
      }
      out.push(cur);
      return out;
    };
    const head = parse(lines[0]);
    const cols: TableColumn[] = head.map((label, i) => ({ id: draft.columns[i]?.id ?? `c${i + 1}`, label }));
    const rows: TableRow[] = lines.slice(1).map((l) => {
      const cells = parse(l);
      const r: TableRow = {};
      cols.forEach((c, i) => { r[c.id] = cells[i] ?? ""; });
      return r;
    });
    setDraft({ ...draft, columns: cols, rows });
  }

  return (
    <div className="bg-background border border-border p-5">
      <div className="grid grid-cols-2 gap-2 mb-4">
        <input className="border border-input px-3 py-2 text-sm" value={draft.title ?? ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Titolo tabella" />
        <input className="border border-input px-3 py-2 text-sm font-mono" value={draft.key} onChange={(e) => setDraft({ ...draft, key: e.target.value })} placeholder="chiave.univoca" />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button onClick={addColumn} className="text-xs inline-flex items-center gap-1 border border-border px-2 py-1 hover:border-brand"><Plus className="h-3 w-3" /> Colonna</button>
        <button onClick={addRow} className="text-xs inline-flex items-center gap-1 border border-border px-2 py-1 hover:border-brand"><Plus className="h-3 w-3" /> Riga</button>
        <button onClick={exportCsv} className="text-xs inline-flex items-center gap-1 border border-border px-2 py-1 hover:border-brand"><Download className="h-3 w-3" /> Esporta CSV</button>
        <label className="text-xs inline-flex items-center gap-1 border border-border px-2 py-1 hover:border-brand cursor-pointer">
          <Upload className="h-3 w-3" /> Importa CSV
          <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} />
        </label>
        <button onClick={save} disabled={saving} className="ml-auto inline-flex items-center gap-1 bg-brand text-brand-foreground px-3 py-1.5 text-xs disabled:opacity-50">
          <Save className="h-3 w-3" /> {saving ? "Salvataggio…" : "Salva"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              {draft.columns.map((c, ci) => (
                <th key={c.id} className="border border-border bg-brand-soft p-1">
                  <div className="flex items-center gap-1">
                    <input className="bg-transparent text-sm flex-1 px-1 py-1 font-medium" value={c.label} onChange={(e) => {
                      const next = [...draft.columns]; next[ci] = { ...c, label: e.target.value }; setDraft({ ...draft, columns: next });
                    }} />
                    <button onClick={() => moveCol(ci, -1)} className="p-0.5 hover:bg-background" disabled={ci === 0}><ArrowUp className="h-3 w-3" /></button>
                    <button onClick={() => moveCol(ci, 1)} className="p-0.5 hover:bg-background" disabled={ci === draft.columns.length - 1}><ArrowDown className="h-3 w-3" /></button>
                    <button onClick={() => delColumn(c.id)} className="p-0.5 text-destructive hover:bg-background"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </th>
              ))}
              <th className="border border-border bg-brand-soft p-1 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {draft.rows.map((r, ri) => (
              <tr key={ri}>
                {draft.columns.map((c) => (
                  <td key={c.id} className="border border-border p-1">
                    <input className="w-full bg-transparent px-2 py-1 text-sm" value={r[c.id] ?? ""} onChange={(e) => setCell(ri, c.id, e.target.value)} />
                  </td>
                ))}
                <td className="border border-border p-1 text-center">
                  <div className="flex flex-col">
                    <button onClick={() => moveRow(ri, -1)} disabled={ri === 0} className="p-0.5 hover:bg-muted"><ArrowUp className="h-3 w-3" /></button>
                    <button onClick={() => moveRow(ri, 1)} disabled={ri === draft.rows.length - 1} className="p-0.5 hover:bg-muted"><ArrowDown className="h-3 w-3" /></button>
                    <button onClick={() => delRow(ri)} className="p-0.5 hover:bg-muted text-destructive"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
