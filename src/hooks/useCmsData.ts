import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  cacheFirstList,
  cacheFirstOne,
  snapshotDipartimenti,
  snapshotDocenti,
  snapshotPartners,
  snapshotTable,
} from "@/lib/cmsFallback";

const DAY = 24 * 60 * 60 * 1000;

export type Partner = {
  id: string;
  name: string;
  logo_url: string | null;
  description: string | null;
  website_url: string | null;
  sort_order: number;
  active: boolean;
};

export type Docente = {
  id: string;
  nome: string;
  ruolo: string | null;
  dipartimento: string;
  materia: string | null;
  bio: string | null;
  email: string | null;
  telefono: string | null;
  social: Record<string, string> | null;
  foto_url: string | null;
  cv_url: string | null;
  sort_order: number;
  active: boolean;
};

export type TableColumn = { id: string; label: string; width?: string };
export type TableRow = Record<string, string>;
export type DynamicTableData = {
  id: string;
  key: string;
  title: string | null;
  columns: TableColumn[];
  rows: TableRow[];
  sort_order: number;
};

export function usePartners() {
  return useQuery({
    queryKey: ["cms", "partners"],
    staleTime: DAY,
    queryFn: (): Promise<Partner[]> =>
      cacheFirstList<Partner>(
        "partners",
        async () => {
          const { data, error } = await supabase
            .from("partners")
            .select("*")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as Partner[];
        },
        () => snapshotPartners() as Partner[],
      ),
  });
}

export function useDocenti(dipartimento?: string) {
  return useQuery({
    queryKey: ["cms", "docenti", dipartimento ?? "all"],
    staleTime: DAY,
    queryFn: (): Promise<Docente[]> =>
      cacheFirstList<Docente>(
        "docenti",
        async () => {
          const { data, error } = await supabase
            .from("docenti")
            .select("*")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as Docente[];
        },
        () => snapshotDocenti() as Docente[],
      ).then((all) => (dipartimento ? all.filter((d) => d.dipartimento === dipartimento) : all)),
  });
}

export type Dipartimento = {
  id: string;
  slug: string;
  label: string;
  descrizione: string | null;
  sort_order: number;
  active: boolean;
};

export function useDipartimenti(includeInactive = false) {
  return useQuery({
    queryKey: ["cms", "dipartimenti", includeInactive ? "all" : "active"],
    staleTime: DAY,
    queryFn: (): Promise<Dipartimento[]> =>
      cacheFirstList<Dipartimento>(
        "dipartimenti",
        async () => {
          const { data, error } = await supabase
            .from("docenti_dipartimenti")
            .select("*")
            .order("sort_order", { ascending: true });
          if (error) throw error;
          return (data ?? []) as Dipartimento[];
        },
        () => snapshotDipartimenti() as Dipartimento[],
      ).then((all) => (includeInactive ? all : all.filter((d) => d.active))),
  });
}

export function useDynamicTable(key: string) {
  return useQuery({
    queryKey: ["cms", "table", key],
    staleTime: DAY,
    queryFn: (): Promise<DynamicTableData | null> =>
      cacheFirstOne<DynamicTableData>(
        `table:${key}`,
        async () => {
          const { data, error } = await supabase
            .from("tables_data")
            .select("*")
            .eq("key", key)
            .maybeSingle();
          if (error) throw error;
          if (!data) return null;
          return {
            ...data,
            columns: (data.columns as unknown as TableColumn[]) ?? [],
            rows: (data.rows as unknown as TableRow[]) ?? [],
          } as DynamicTableData;
        },
        () => {
          const t = snapshotTable(key);
          if (!t) return null;
          return {
            ...t,
            columns: (t.columns as unknown as TableColumn[]) ?? [],
            rows: (t.rows as unknown as TableRow[]) ?? [],
          } as DynamicTableData;
        },
      ),
  });
}
