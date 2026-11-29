/** Mídias enviadas ficam numa pasta privada; o site as entrega por /api/public/media/<arquivo>. */
const PUBLIC_MARK = "/storage/v1/object/public/media/";

export function mediaPath(name: string): string {
  return "/api/public/media/" + name.split("/").map(encodeURIComponent).join("/");
}

/** Converte links antigos de "pasta pública" para o endereço do site; outros links ficam iguais. */
export function mediaUrl<T extends string | null | undefined>(src: T): T {
  if (!src) return src;
  const i = src.indexOf(PUBLIC_MARK);
  if (i < 0) return src;
  const rest = src.slice(i + PUBLIC_MARK.length).split("?")[0] ?? "";
  return mediaPath(decodeURIComponent(rest)) as T;
}

/** Caminho seguro dentro da pasta de mídias, ou null. */
export function safeMediaName(raw: string): string | null {
  let name: string;
  try { name = decodeURIComponent(raw); } catch { return null; }
  if (!name || name.length > 300 || name.startsWith("/") || name.includes("\\")) return null;
  if (name.split("/").some((p) => p === "" || p === "." || p === "..")) return null;
  return name;
}
