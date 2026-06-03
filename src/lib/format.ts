export function formatMMK(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  if (n === 0) return "Free";
  return new Intl.NumberFormat("en-US").format(Math.round(n)) + " Ks";
}

export function publicImg(path: string | null | undefined, fallback = ""): string {
  if (!path) return fallback;
  if (path.startsWith("http")) return path;
  // products bucket is private but has SELECT policy for anon; use signed URL builder client-side
  return path;
}
