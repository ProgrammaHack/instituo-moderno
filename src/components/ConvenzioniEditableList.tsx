import { useRef, useEffect } from "react";
import { X, Plus, Image as ImageIcon } from "lucide-react";
import { useEditableContent } from "@/hooks/useEditableContent";
import { Button } from "@/components/ui/button";

function InlineEditableText({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const { editMode } = useEditableContent();
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement === ref.current) return;
    if (ref.current.innerText !== value) ref.current.innerText = value;
    last.current = value;
  }, [value]);
  if (!editMode) return <>{value}</>;
  return (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className="outline-none ring-1 ring-dashed ring-brand/50 hover:ring-brand focus:ring-2 focus:ring-brand rounded-sm px-1 -mx-1 cursor-text"
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/^\n+|\n+$/g, "");
        if (next !== last.current) { last.current = next; onSave(next); }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
        if (e.key === "Escape") { e.currentTarget.innerText = last.current; (e.currentTarget as HTMLElement).blur(); }
      }}
    >
      {value}
    </span>
  );
}

type Convenzione = { name: string; logo_url?: string };

export function ConvenzioniEditableList({ defaults, slug, className = "grid sm:grid-cols-2 lg:grid-cols-3 gap-3", itemClassName = "bg-background", alphabetical = true }: { defaults: string[]; slug: string; className?: string; itemClassName?: string; alphabetical?: boolean }) {
  const { editMode, get, save, openMediaPicker, saving } = useEditableContent();
  const stored = get(slug, "convenzioni_json", JSON.stringify(defaults));
  let items: Convenzione[] = defaults.map((name) => ({ name }));
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      items = parsed.flatMap((entry) => {
        if (typeof entry === "string") return [{ name: entry }];
        if (entry && typeof entry === "object" && typeof entry.name === "string") {
          return [{ name: entry.name, logo_url: typeof entry.logo_url === "string" ? entry.logo_url : undefined }];
        }
        return [];
      });
    }
  } catch {}
  const latestItems = useRef(items);
  latestItems.current = items;
  const update = (next: Convenzione[]) => {
    latestItems.current = next;
    void save(slug, "convenzioni_json", JSON.stringify(next));
  };
  const changeLogo = (index: number, logo_url?: string) => {
    update(latestItems.current.map((item, i) => i === index ? { ...item, logo_url } : item));
  };

  const indexedItems = items.map((item, index) => ({ item, index }));
  const displayItems = editMode || !alphabetical
    ? indexedItems
    : indexedItems.sort((a, b) =>
        a.item.name.localeCompare(b.item.name, "it", { sensitivity: "base" })
      );

  return (
    <ul className={className}>
      {displayItems.map(({ item: c, index: i }) => (
        <li key={i} className={`${itemClassName} p-4 border-l-2 border-gold text-sm text-foreground/85 flex items-center justify-between gap-2`}>
          <div className="flex min-w-0 flex-1 items-center gap-3">
          {editMode ? (
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              className="h-16 w-16 shrink-0 p-1"
              title={c.logo_url ? "Cambia logo" : "Aggiungi logo"}
              aria-label={`${c.logo_url ? "Cambia" : "Aggiungi"} logo di ${c.name}`}
              onClick={() => openMediaPicker((url) => changeLogo(i, url))}
            >
              {c.logo_url ? <img src={c.logo_url} alt="" className="h-full w-full object-contain" /> : <ImageIcon className="text-muted-foreground" />}
            </Button>
          ) : c.logo_url ? (
            <img src={c.logo_url} alt="" loading="lazy" className="h-16 w-16 shrink-0 object-contain" />
          ) : null}
          <div className="min-w-0 break-words">
          <InlineEditableText
            value={c.name}
            onSave={(v) => {
              if (editMode) {
                update(latestItems.current.map((x, idx) => (idx === i ? { ...x, name: v } : x)).filter((x) => x.name.trim().length > 0));
              }
            }}
          />
          </div>
          </div>
          {editMode && (
            <div className="flex shrink-0 flex-col gap-1">
            {c.logo_url && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={saving}
                onClick={() => changeLogo(i)}
                className="text-destructive"
                title="Rimuovi logo"
                aria-label={`Rimuovi logo di ${c.name}`}
              >
                <ImageIcon />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={saving}
              onClick={() => update(latestItems.current.filter((_, idx) => idx !== i))}
              className="text-destructive"
              title="Elimina convenzione"
              aria-label={`Elimina convenzione ${c.name}`}
            >
              <X className="h-4 w-4" />
            </Button>
            </div>
          )}
        </li>
      ))}
      {editMode && (
        <li className="list-none">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => update([...latestItems.current, { name: "Nuova convenzione" }])}
            className="h-auto text-brand border-dashed border-brand/60 hover:bg-brand-soft px-4 py-3 w-full"
          >
            <Plus className="h-4 w-4" /> Aggiungi convenzione
          </Button>
        </li>
      )}
    </ul>
  );
}

