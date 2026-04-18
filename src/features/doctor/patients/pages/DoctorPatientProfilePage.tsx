import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { patientService } from "@/core/services/patients/PatientService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { reportService } from "@/core/services/reports/ReportService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import type { PatientRecord } from "@/core/types/patient.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { ExercisePlan } from "@/core/types/exercise.types";

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

function getPrimaryDeviceLabel(patient: PatientRecord | null) {
  if (!patient) return "-";
  if (patient.deviceType) return patient.deviceType;
  if (patient.prostheticType) return patient.prostheticType;
  return "-";
}

export function DoctorPatientProfilePage() {
  const navigate = useNavigate();
  const { patientId } = useParams();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!patientId) {
      setError("Patient id is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [patientData, sessionData, reportData, planData] = await Promise.all([
        patientService.getPatientById(patientId),
        analysisService.getSessionsByPatient(patientId),
        reportService.getReportsByPatient(patientId),
        exerciseService.getPlansByPatient(patientId)
      ]);

      setPatient(patientData ?? null);
      setSessions(sessionData);
      setReports(reportData);
      setPlans(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [patientId]);

  const latestSession = useMemo(() => {
    if (!sessions.length) return null;
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [sessions]);

  const latestReport = useMemo(() => {
    if (!reports.length) return null;
    return [...reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [reports]);

  const latestPlan = useMemo(() => {
    if (!plans.length) return null;
    return [...plans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [plans]);

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="hero-card">
        <PageHeader
          title={patient ? patient.fullName : "Patient Profile"}
          subtitle={
            patient
              ? `Clinical overview, analysis, reports, rehabilitation plan, and communication tools for ${patient.fullName}.`
              : "Clinical overview and patient workflow."
          }
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={() => navigate(`/doctor/patients/${patientId}/analysis`)}>
                Open Analysis
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate(`/doctor/patients/${patientId}/reports`)}
              >
                Open Reports
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate(`/doctor/patients/${patientId}/exercises`)}
              >
                Exercise Plan
              </Button>
            </div>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Analysis Sessions</span>
              <strong>{sessions.length}</strong>
              <span className="muted">Recorded gait reviews</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Reports</span>
              <strong>{reports.length}</strong>
              <span className="muted">Clinical documentation</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Exercise Plans</span>
              <strong>{plans.length}</strong>
              <span className="muted">Assigned rehabilitation plans</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Latest Review</span>
              <strong>{latestSession ? formatDate(latestSession.createdAt) : "-"}</strong>
              <span className="muted">Most recent assessment</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      {loading ? (
        <Card className="card-premium">
          <span className="muted">Loading patient profile...</span>
        </Card>
      ) : null}

      {patient ? (
        <>
          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Patient Overview</h2>

              <div className="grid-4">
                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Full Name</span>
                    <strong>{patient.fullName}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Age</span>
                    <strong>{patient.age ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Diagnosis</span>
                    <strong>{patient.diagnosis ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Email</span>
                    <strong>{patient.email ?? "-"}</strong>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Clinical Classification</h2>

              <div className="grid-4">
                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Condition Type</span>
                    <strong>{patient.conditionType ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Device Type</span>
                    <strong>{patient.deviceType ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Prosthesis Level</span>
                    <strong>{patient.prosthesisLevel ?? "-"}</strong>
                  </div>
                </div>

                <div className="metric-tile">
                  <div className="stack" style={{ gap: 4 }}>
                    <span className="muted">Orthosis Type</span>
                    <strong>{patient.orthosisType ?? "-"}</strong>
                  </div>
                </div>
              </div>

              <div className="list-row">
                <div className="stack" style={{ gap: 6 }}>
                  <strong>Primary Device Context</strong>
                  <span className="muted">
                    Device used in current workflow: {getPrimaryDeviceLabel(patient)}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Clinical Snapshot</h2>

              <div className="grid-3">
                <div className="list-row">
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Latest Session Snapshot</strong>
                    {latestSession ? (
                      <>
                        <span className="muted">Date: {formatDate(latestSession.createdAt)}</span>
                        <span className="muted">Gait Speed: {latestSession.gaitSpeed ?? "-"}</span>
                        <span className="muted">Cadence: {latestSession.cadence ?? "-"}</span>
                        <span className="muted">Step Length: {latestSession.stepLength ?? "-"}</span>
                        <span className="muted">Balance: {latestSession.balance ?? "-"}</span>
                      </>
                    ) : (
                      <span className="muted">No session recorded yet.</span>
                    )}
                  </div>
                </div>

                <div className="list-row">
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Latest Report</strong>
                    {latestReport ? (
                      <>
                        <span className="muted">{latestReport.title}</span>
                        <span className="muted">{formatDate(latestReport.createdAt)}</span>
                        <Button
                          onClick={() =>
                            navigate(`/doctor/patients/${patientId}/reports/${latestReport.id}/print`)
                          }
                        >
                          Print Latest Report
                        </Button>
                      </>
                    ) : (
                      <span className="muted">No report generated yet.</span>
                    )}
                  </div>
                </div>

                <div className="list-row">
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Latest Exercise Plan</strong>
                    {latestPlan ? (
                      <>
                        <span className="muted">{latestPlan.title ?? "Exercise Plan"}</span>
                        <span className="muted">
                          {safeExerciseCount(latestPlan)} prescribed exercises
                        </span>
                        <span className="muted">{formatDate(latestPlan.createdAt)}</span>
                      </>
                    ) : (
                      <span className="muted">No exercise plan assigned yet.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </>
      ) : null}

      <Card className="card-premium">
        <div className="stack" style={{ gap: 14 }}>
          <h2 className="section-title">Quick Workflow</h2>

          <div className="grid-4">
            <Button onClick={() => navigate(`/doctor/patients/${patientId}/analysis`)}>
              Go to Analysis
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/doctor/patients/${patientId}/reports`)}
            >
              Go to Reports
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/doctor/patients/${patientId}/exercises`)}
            >
              Go to Exercises
            </Button>
            <Button variant="secondary" onClick={() => navigate(`/doctor/chat`)}>
              Open Chat
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}