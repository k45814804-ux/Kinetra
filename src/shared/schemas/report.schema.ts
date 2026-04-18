export function validateReportTitle(value: string) {
  if (!value.trim()) return "Report title is required";
  return null;
}
