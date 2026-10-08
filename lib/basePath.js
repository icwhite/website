export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(href) {
  if (!href.startsWith("/")) return href;
  if (href === "/") return `${basePath}/`;
  return `${basePath}${href}`;
}
