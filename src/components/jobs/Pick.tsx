import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Labelled choice list; "" means nothing chosen (shown as `empty`). */
export function Pick({ label, value, onChange, options, empty, id, invalid }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; empty: string; id?: string; invalid?: boolean }) {
  return (
    <Select value={value || "_"} onValueChange={(v) => onChange(v === "_" ? "" : v)}>
      <SelectTrigger id={id} aria-label={label} aria-invalid={invalid || undefined}><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="_">{empty}</SelectItem>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  );
}
