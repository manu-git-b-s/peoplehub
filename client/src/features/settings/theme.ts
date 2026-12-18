export const DEFAULT_PRIMARY_COLOR = "#4f46e5";
export const themeColors = [
  { name: "Indigo", value: "#4f46e5" },
  { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0f766e" },
  { name: "Green", value: "#15803d" },
  { name: "Orange", value: "#c2410c" },
  { name: "Rose", value: "#be123c" },
];

export function isHexColor(value: string | null): value is string {
  return value !== null && /^#[\da-f]{6}$/i.test(value);
}

export function getContrastColor(hex: string) {
  const [red = 0, green = 0, blue = 0] = hex
    .slice(1)
    .match(/.{2}/g)!
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.179 ? "#172033" : "#ffffff";
}

export function getAccentTextColor(hex: string) {
  return getContrastColor(hex) === "#ffffff" ? hex : "#172033";
}
