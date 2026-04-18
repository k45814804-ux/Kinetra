export function formatName(value?: string) {
  if (!value) return "";
  return value.trim().replace(/\s+/g, " ");
}

export function formatEmail(value?: string) {
  if (!value) return "";
  return value.trim().toLowerCase();
}
