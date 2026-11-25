import { useDynamicTable } from "@/hooks/useCmsData";

type Props = {
  tableKey: string;
  fallback?: React.ReactNode;
  className?: string;
};

export function DynamicTable({ tableKey, fallback, className }: Props) {
  const { data, isLoading } = useDynamicTable(tableKey);

  if (isLoading) return null;
  if (!data || data.columns.length === 0) return <>{fallback ?? null}</>;

  return (
    <div className={`overflow-x-auto ${className ?? ""}`}>
      {data.title && (
        <h3 className="font-display text-xl text-brand-deep mb-3">{data.title}</h3>
      )}
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-brand text-brand-foreground">
            {data.columns.map((c) => (
              <th
                key={c.id}
                style={c.width ? { width: c.width } : undefined}
                className="text-left font-medium px-4 py-3 uppercase tracking-wider text-[11px]"
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r, i) => (
            <tr key={i} className={i % 2 ? "bg-brand-soft/40" : "bg-background"}>
              {data.columns.map((c) => (
                <td key={c.id} className="px-4 py-3 align-top border-t border-border">
                  {r[c.id] ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
