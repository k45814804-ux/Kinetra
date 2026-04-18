import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { reportService } from "@/core/services/reports/ReportService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import {
  buildClinicalAiOutput,
  calculateMetricImprovementPercent,
  getPatientDeviceLabel
} from "@/core/utils/clinicalAi";
import type { PatientRecord } from "@/core/types/patient.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan } from "@/core/types/exercise.types";

export function PatientPrintableReportPage() {
  const navigate = useNavigate();
  const { reportId } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [report, setReport] = useState<ClinicalReport | null>(null);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!user?.id || !reportId) return;

    setLoading(true);
    setError(null);

    try {
      const patientRecord = await patientService.getPatientByUserId(user.id);

      if (!patientRecord?.id) {
        setError("Patient profile not found.");
        setLoading(false);
        return;
      }

      const [reportData, sessionData, planData] = await Promise.all([
        reportService.getReportsByPatient(patientRecord.id),
        analysisService.getSessionsByPatient(patientRecord.id),
        exerciseService.getPlansByPatient(patientRecord.id)
      ]);

      const selectedReport = reportData.find((item) => item.id === reportId) ?? null;

      setPatient(patientRecord);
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
  }, [user?.id, reportId]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [sessions]);

  const latestSession = sortedSessions[0] ?? null;
  const earliestSession = sortedSessions.length ? sortedSessions[sortedSessions.length - 1] : null;

  const latestPlan = useMemo(() => {
    if (!plans.length) return null;
    return [...plans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [plans]);

  const clinicalAI = useMemo(() => {
    return buildClinicalAiOutput(patient, latestSession);
  }, [patient, latestSession]);

  function asNumber(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  function formatMetric(value: unknown, unit?: string, decimals = 2): string {
    const numeric = asNumber(value);
    if (numeric === null) return "-";

    const formatted = Number.isInteger(numeric)
      ? String(numeric)
      : numeric.toFixed(decimals);

    return unit ? `${formatted} ${unit}` : formatted;
  }

  function getJointAngle(
    session: AnalysisSession | null,
    keys: string[]
  ): number | null {
    if (!session) return null;

    const sessionMap = session as unknown as { [key: string]: unknown };

    for (const key of keys) {
      const value = sessionMap[key];
      const numeric = asNumber(value);
      if (numeric !== null) return numeric;
    }

    return null;
  }

  const hipAngle = getJointAngle(latestSession, [
    "hipAngle",
    "hipFlexionAngle",
    "avgHipAngle",
    "hip"
  ]);

  const kneeAngle = getJointAngle(latestSession, [
    "kneeAngle",
    "kneeFlexionAngle",
    "avgKneeAngle",
    "knee"
  ]);

  const ankleAngle = getJointAngle(latestSession, [
    "ankleAngle",
    "ankleDorsiflexionAngle",
    "avgAnkleAngle",
    "ankle"
  ]);

  function getPatientFriendlyInsight() {
    if (!latestSession) return "No insights available yet.";

    switch (patient?.conditionType) {
      case "amputee":
      case "prosthetic_followup":
        return "Your walking pattern suggests that continued prosthetic training and follow-up may help improve stability and confidence.";

      case "stroke":
      case "neurological":
        return "Your walking pattern shows that balance and coordination training can continue to support recovery.";

      case "orthopedic":
        return "Your walking may still be affected by joint-related movement limitations, and your exercises remain important for improvement.";

      default:
        return clinicalAI.interpretation;
    }
  }

  function getProgress() {
    const improvement = calculateMetricImprovementPercent(
      earliestSession?.gaitSpeed,
      latestSession?.gaitSpeed
    );

    if (improvement === null) {
      return "No previous session available for comparison yet.";
    }

    if (improvement > 0) {
      return `Good news — your gait speed has improved by ${improvement}% compared to your earlier session.`;
    }

    if (improvement < 0) {
      return `Your gait speed is ${Math.abs(improvement)}% lower than your earlier session. Keep following your exercise plan and clinical follow-up.`;
    }

    return "Your walking performance is stable compared with your earlier session.";
  }

  return (
    <div className="printable-report-shell stack">
      <div className="no-print">
        <PageHeader
          title="Patient Report"
          subtitle="Your personalized gait analysis report."
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => navigate(-1)}>
                Back
              </Button>
              <Button onClick={() => window.print()}>Print Report</Button>
            </div>
          }
        />
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <div className="printable-area">
        <Card className="card-premium">
          {loading ? (
            <span className="muted">Loading report...</span>
          ) : !report ? (
            <span className="muted">Report not found.</span>
          ) : (
            <div className="stack" style={{ gap: 20 }}>
              <div
                style={{
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: 18,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap"
                }}
              >
                <div className="stack" style={{ gap: 6 }}>
                  <span className="badge badge-success">Kinetra Patient Copy</span>
                  <h1 style={{ margin: 0, fontSize: 30 }}>{report.title}</h1>
                  <span className="muted">Saved on {formatDate(report.createdAt)}</span>
                  <span className="muted">Report ID: {report.id ?? "-"}</span>
                </div>

                <div className="stack" style={{ gap: 6, minWidth: 220 }}>
                  <span className="muted">Patient Name</span>
                  <strong>{patient?.fullName ?? "-"}</strong>
                  <span className="muted">Diagnosis: {patient?.diagnosis ?? "-"}</span>
                </div>
              </div>

              <div className="grid-4">
                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Age</span>
                    <strong>{patient?.age ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Latest Session</span>
                    <strong>{latestSession ? formatDate(latestSession.createdAt) : "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Exercise Plan</span>
                    <strong>{latestPlan?.title ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Report Date</span>
                    <strong>{formatDate(report.createdAt)}</strong>
                  </div>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Clinical Context</h2>
                <div className="grid-4">
                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Condition</span>
                      <strong>{patient?.conditionType ?? "general"}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Device</span>
                      <strong>{getPatientDeviceLabel(patient)}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Prosthesis Level</span>
                      <strong>{patient?.prosthesisLevel ?? "-"}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Orthosis Type</span>
                      <strong>{patient?.orthosisType ?? "-"}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Summary</h2>
                <div className="list-row">
                  <span>{report.summary ?? "-"}</span>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Latest Measurements</h2>

                <div className="grid-4">
                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Gait Speed</span>
                      <strong>{formatMetric(latestSession?.gaitSpeed, "m/s")}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Cadence</span>
                      <strong>{formatMetric(latestSession?.cadence, "steps/min", 0)}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Step Length</span>
                      <strong>{formatMetric(latestSession?.stepLength, "m")}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Balance</span>
                      <strong>{formatMetric(latestSession?.balance)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Joint Angles</h2>

                <div className="grid-3">
                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Hip Angle</span>
                      <strong>{formatMetric(hipAngle, "°")}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Knee Angle</span>
                      <strong>{formatMetric(kneeAngle, "°")}</strong>
                    </div>
                  </div>

                  <div className="metric-tile">
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Ankle Angle</span>
                      <strong>{formatMetric(ankleAngle, "°")}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">What This Means</h2>
                <div className="list-row">
                  <span>{getPatientFriendlyInsight()}</span>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Your Progress</h2>
                <div className="list-row">
                  <span>{getProgress()}</span>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">AI Clinical Severity</h2>
                <div className="list-row">
                  <span>{clinicalAI.severity}</span>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Recommendations</h2>
                <div className="list-row">
                  <strong>{report.recommendations ?? "-"}</strong>
                </div>
              </div>

              <div className="stack" style={{ gap: 14 }}>
                <h2 className="section-title">Current Exercises</h2>

                {!latestPlan || !latestPlan.exercises.length ? (
                  <div className="list-row">
                    <span className="muted">No current exercises documented.</span>
                  </div>
                ) : (
                  <div className="stack">
                    {latestPlan.exercises.map((exercise, index) => (
                      <div key={`${exercise.name}-${index}`} className="list-row">
                        <div className="stack" style={{ gap: 6 }}>
                          <strong>{exercise.name}</strong>
                          <span className="muted">{exercise.instructions}</span>

                          <div className="grid-3">
                            <span>Reps: {exercise.repetitions ?? "-"}</span>
                            <span>Sets: {exercise.sets ?? "-"}</span>
                            <span>Duration: {exercise.duration ?? "-"}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}