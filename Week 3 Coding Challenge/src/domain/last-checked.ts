/** "2026-12-19" becomes "Dec 2026", for "last checked" notes. */
export function monthChecked(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
