/** Links editoriais não podem executar scripts nem mudar para protocolos externos. */
export function editorLink(value: string | null): string | null {
  const href = value?.trim();
  if (!href || /[\s\\\u0000-\u001f]/.test(href)) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? href : null;
  } catch { return null; }
}