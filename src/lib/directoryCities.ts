/** One district catalogue for `/directory/city/:citySlug`: page text, links and publish-time heads. */
export const DIRECTORY_CITIES = [
  { slug: "nicosia", label: "Nicosia" },
  { slug: "limassol", label: "Limassol" },
  { slug: "larnaca", label: "Larnaca" },
  { slug: "paphos", label: "Paphos" },
  { slug: "famagusta", label: "Famagusta" },
] as const;
export type DirectoryCity = typeof DIRECTORY_CITIES[number];
export function directoryCity(slug: string | undefined): DirectoryCity | undefined {
  return DIRECTORY_CITIES.find((c) => c.slug === slug);
}
export function cityPath(c: DirectoryCity): string { return `/directory/city/${c.slug}`; }
/** Search text for a district page. Counts are only stated when the page has loaded them. */
export function citySeo(c: DirectoryCity, total?: number) {
  const n = total && total > 0 ? `${total.toLocaleString("en-GB")} ` : "";
  return {
    heading: `Companies in ${c.label}, Cyprus`,
    title: `Companies in ${c.label}, Cyprus — Company Search & Directory`,
    description: `Search ${n}companies in ${c.label}, Cyprus by name or business activity. See each company's status and type, plus CySEC and Central Bank licence details where recorded.`,
    intro: `Browse companies based in ${c.label} district. Search by company name or business activity, filter by register status, and open a company profile for its registration details, sector and any recorded CySEC or Central Bank of Cyprus licence.`,
  };
}
