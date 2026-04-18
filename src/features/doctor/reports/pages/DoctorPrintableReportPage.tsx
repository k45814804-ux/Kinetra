import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { patientService } from "@/core/services/patients/PatientService";
import { reportService } from "@/core/services/reports/ReportService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import {
  buildClinicalAiOutput,
  getPatientDeviceLabel,
  formatRecommendationsAsSentence
} from "@/core/utils/clinicalAi";
import type { PatientRecord } from "@/core/types/patient.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan } from "@/core/types/exercise.types";

export function DoctorPrintableReportPage() {
  const navigate = useNavigate();
  const { patientId, reportId } = useParams();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [report, setReport] = useState<ClinicalReport | null>(null);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!patientId || !reportId) {
      setError("Patient or report id is missing.");
      setLoading(false);
      return;
    }

    try {
      const [patientData, reportData, sessionData, planData] = await Promise.all([
        patientService.getPatientById(patientId),
        reportService.getReportsByPatient(patientId),
        analysisService.getSessionsByPatient(patientId),
        exerciseService.getPlansByPatient(patientId)
      ]);

      const selectedReport = reportData.find((item) => item.id === reportId) ?? null;

      setPatient(patientData ?? null);
      setReport(selectedReport);
      setSessions(sessionData);
      setPlans(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load printable report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [patientId, reportId]);

  const latestSession = useMemo(() => {
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [sessions]);

  const clinicalAI = useMemo(() => {
    return buildClinicalAiOutput(patient, latestSession);
  }, [patient, latestSession]);

  function formatMetric(value: number | undefined, unit?: string) {
    if (value === undefined || value === null) return "-";
    return unit ? `${value} ${unit}` : value;
  }

  return (
    <div className="printable-report-shell stack">
      <div className="no-print">
        <PageHeader
          title="Clinical Report"
          actions={
            <div style={{ display: "flex", gap: 10 }}>
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Back
              </Button>
              <Button onClick={() => window.print()}>Print</Button>
            </div>
          }
        />
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <div className="printable-area">
        <Card className="card-premium">
          {loading ? (
            <span>Loading...</span>
          ) : (
            <div className="stack" style={{ gap: 20 }}>
              <div>
                <h1>{report?.title}</h1>
                <span>{formatDate(report?.createdAt)}</span>
              </div>

              <div className="grid-3">
                <span>Name: {patient?.fullName ?? "-"}</span>
                <span>Age: {patient?.age ?? "-"}</span>
                <span>Diagnosis: {patient?.diagnosis ?? "-"}</span>
              </div>

              <div>
                <h2>Clinical Context</h2>
                <div className="grid-3">
                  <span>Condition: {patient?.conditionType ?? "-"}</span>
                  <span>Device: {getPatientDeviceLabel(patient)}</span>
                  <span>Prosthesis Level: {patient?.prosthesisLevel ?? "-"}</span>
                  <span>Orthosis Type: {patient?.orthosisType ?? "-"}</span>
                  <span>Legacy Prosthetic Type: {patient?.prostheticType ?? "-"}</span>
                  <span>Assessment Date: {latestSession ? formatDate(latestSession.createdAt) : "-"}</span>
                </div>
              </div>

              <div>
                <h2>Gait Parameters</h2>
                <div className="grid-4">
                  <span>Speed: {formatMetric(latestSession?.gaitSpeed, "m/s")}</span>
                  <span>Cadence: {formatMetric(latestSession?.cadence, "steps/min")}</span>
                  <span>Step Length: {formatMetric(latestSession?.stepLength, "m")}</span>
                  <span>Balance: {formatMetric(latestSession?.balance)}</span>
                </div>
              </div>

              <div>
                <h2>Joint Angles</h2>
                <div className="grid-3">
                  <span>Hip L: {formatMetric(latestSession?.leftHipAngle, "°")}</span>
                  <span>Knee L: {formatMetric(latestSession?.leftKneeAngle, "°")}</span>
                  <span>Ankle L: {formatMetric(latestSession?.leftAnkleAngle, "°")}</span>

                  <span>Hip R: {formatMetric(latestSession?.rightHipAngle, "°")}</span>
                  <span>Knee R: {formatMetric(latestSession?.rightKneeAngle, "°")}</span>
                  <span>Ankle R: {formatMetric(latestSession?.rightAnkleAngle, "°")}</span>
                </div>
              </div>

              <div>
                <h2>Stability Analysis</h2>
                <div className="grid-2">
                  <span>Pelvic Symmetry: {formatMetric(latestSession?.pelvicSymmetry)}</span>
                  <span>Confidence: {formatMetric(latestSession?.confidence, "%")}</span>
                </div>
              </div>

              <div>
                <h2>AI Clinical Severity</h2>
                <p>{clinicalAI.severity}</p>
              </div>

              <div>
                <h2>Clinical Interpretation</h2>
                <p>{clinicalAI.interpretation}</p>
              </div>

              <div>
                <h2>Condition-Based Recommendations</h2>
                <p>{formatRecommendationsAsSentence(clinicalAI.recommendations)}</p>
              </div>

              <div>
                <h2>Notes</h2>
                <p>{latestSession?.notes ?? "-"}</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}