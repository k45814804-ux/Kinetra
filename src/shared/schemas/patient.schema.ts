export function validatePatientName(value: string) {
  if (!value.trim()) return "Patient name is required";
  return null;
}
