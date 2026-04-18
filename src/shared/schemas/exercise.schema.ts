export function validateExerciseTitle(value: string) {
  if (!value.trim()) return "Exercise title is required";
  return null;
}
