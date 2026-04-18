export function buildReportFileName(patientName: string) {
  return `${patientName.replace(/\s+/g, "-").toLowerCase()}-report.pdf`;
}
