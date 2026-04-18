import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import type { PatientRecord } from "@/core/types/patient.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan } from "@/core/types/exercise.types";

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

export function PatientProfilePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!user?.id) return;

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

      setPatient(patientRecord);
      setReports(reportData);
      setSessions(sessionData);
      setPlans(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  const latestReport = useMemo(() => {
    if (!reports.length) return null;
    return [...reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [reports]);

  const latestSession = useMemo(() => {
    if (!sessions.length) return null;
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [sessions]);

  const latestPlan = useMemo(() => {
    if (!plans.length) return null;
    return [...plans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [plans]);

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title="My Profile"
          subtitle="Your clinical information, latest progress, reports, and rehabilitation plan in one place."
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={() => navigate("/patient/reports")}>Open Reports</Button>
              <Button variant="secondary" onClick={() => navigate("/patient/exercises")}>
                Open Exercises
              </Button>
            </div>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Reports</span>
              <strong>{reports.length}</strong>
              <span className="muted">Saved clinical reports</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Sessions</span>
              <strong>{sessions.length}</strong>
              <span className="muted">Recorded gait sessions</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Exercise Plan</span>
              <strong>{safeExerciseCount(latestPlan)}</strong>
              <span className="muted">Current prescribed exercises</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Latest Review</span>
              <strong>{latestSession ? formatDate(latestSession.createdAt) : "-"}</strong>
              <span className="muted">Most recent reassessment</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      {loading ? (
        <Card className="card-premium">
          <span className="muted">Loading profile...</span>
        </Card>
      ) : null}

      {patient ? (
        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Personal Information</h2>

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

            <div className="grid-3">
              <div className="list-row">
                <div className="stack" style={{ gap: 8 }}>
                  <strong>Latest Session</strong>
                  {latestSession ? (
                    <>
                      <span className="muted">{formatDate(latestSession.createdAt)}</span>
                      <span className="muted">Gait Speed: {latestSession.gaitSpeed ?? "-"}</span>
                      <span className="muted">Balance: {latestSession.balance ?? "-"}</span>
                    </>
                  ) : (
                    <span className="muted">No session available yet.</span>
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
                    </>
                  ) : (
                    <span className="muted">No report available yet.</span>
                  )}
                </div>
              </div>

              <div className="list-row">
                <div className="stack" style={{ gap: 8 }}>
                  <strong>Current Exercise Plan</strong>
                  {latestPlan ? (
                    <>
                      <span className="muted">{latestPlan.title ?? "Exercise Plan"}</span>
                      <span className="muted">{safeExerciseCount(latestPlan)} exercises</span>
                    </>
                  ) : (
                    <span className="muted">No exercise plan assigned yet.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}