import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2 } from "lucide-react";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function CrudList({ table, label }: { table: "categories" | "tags"; label: string }) {
  const { data, refetch } = useQuery({
    queryKey: [table],
    queryFn: async () => (await supabase.from(table).select("*").order("name")).data ?? [],
  });
  const [name, setName] = useState("");

  async function add() {
    if (!name.trim()) return;
    await supabase.from(table).insert({ name: name.trim(), slug: slugify(name) });
    setName(""); refetch();
  }
  async function remove(id: string) {
    if (!confirm("Eliminare?")) return;
    await supabase.from(table).delete().eq("id", id);
    refetch();
  }

  return (
    <div className="bg-background border border-border p-6">
      <h2 className="text-xl font-display text-brand-deep">{label}</h2>
      <div className="mt-4 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="flex-1 border border-input px-3 py-2 text-sm focus:outline-none focus:border-brand" />
        <button onClick={add} className="bg-brand text-brand-foreground px-4 text-sm inline-flex items-center gap-1"><Plus className="h-4 w-4" /></button>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {(data ?? []).map((c: any) => (
          <li key={c.id} className="flex items-center justify-between py-2 text-sm">
            <span>{c.name} <span className="text-muted-foreground">/{c.slug}</span></span>
            <button onClick={() => remove(c.id)} className="text-destructive p-1"><Trash2 className="h-3.5 w-3.5" /></button>
          </li>
        ))}
        {data && data.length === 0 && <li className="py-4 text-sm text-muted-foreground">Nessun elemento.</li>}
      </ul>
    </div>
  );
}

export default function AdminCategories() {
  return (
    <div>
      <h1 className="text-3xl font-display text-brand-deep">Categorie & Tag</h1>
      <p className="text-sm text-muted-foreground mt-1">Tassonomia per organizzare gli articoli.</p>
      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <CrudList table="categories" label="Categorie" />
        <CrudList table="tags" label="Tag" />
      </div>
    </div>
  );
}
