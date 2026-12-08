/**
 * Design-token mirror for places CSS variables can't reach: WebGL shaders
 * and materials, the HTML e-mail template and the viewport theme colour.
 * Source of truth is the @theme block in app/globals.css — keep in sync.
 */
export const color = {
  background: "#202321",
  surface: "#292c29",
  surfaceElevated: "#323530",
  text: "#f2ebdd",
  textSecondary: "#a5a69e",
  textTertiary: "#8c8d85",
  coral: "#ff765e",
  lime: "#b9e769",
  blue: "#77b9e8",
} as const;

/** "#rrggbb" → "r,g,b" for rgba() strings. */
export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
