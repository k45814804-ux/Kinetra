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
import type { ExercisePlan, ExerciseCompletion } from "@/core/types/exercise.types";

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

export function PatientDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);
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

      const [reportData, sessionData, planData, completionData] = await Promise.all([
        reportService.getReportsByPatient(patientRecord.id),
        analysisService.getSessionsByPatient(patientRecord.id),
        exerciseService.getPlansByPatient(patientRecord.id),
        exerciseService.getCompletionsByPatient(patientRecord.id)
      ]);

      setPatient(patientRecord);
      setReports(reportData);
      setSessions(sessionData);
      setPlans(planData);
      setCompletions(completionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard.");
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

  const completedCount = completions.filter((item) => item.completed).length;
  const totalPrescribed = safeExerciseCount(latestPlan);
  const adherence = totalPrescribed > 0 ? Math.round((completedCount / totalPrescribed) * 100) : 0;

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title={patient ? `Welcome, ${patient.fullName}` : "Patient Dashboard"}
          subtitle="Your reports, exercises, progress, and rehabilitation overview in one place."
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={() => navigate("/patient/reports")}>Open Reports</Button>
              <Button variant="secondary" onClick={() => navigate("/patient/exercises")}>
                Open Exercises
              </Button>
            </div>
          }
        />

        <div className="grid-3" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-primary" style={{ width: "fit-content" }}>
                Latest Update
              </span>
              <strong style={{ fontSize: 22 }}>
                {latestSession ? formatDate(latestSession.createdAt) : "No session yet"}
              </strong>
              <span className="muted">Most recent clinical session recorded for your progress.</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-success" style={{ width: "fit-content" }}>
                Exercise Adherence
              </span>
              <strong style={{ fontSize: 22 }}>{adherence}%</strong>
              <span className="muted">Completion visibility across your exercise program.</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-warning" style={{ width: "fit-content" }}>
                Next Review
              </span>
              <strong style={{ fontSize: 22 }}>Routine follow-up next scheduled visit</strong>
              <span className="muted">Suggested timing for your next rehabilitation review.</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <Card className="card-premium">
        {loading ? (
          <span className="muted">Loading patient dashboard...</span>
        ) : (
          <div className="grid-4">
            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Reports</span>
                <strong>{reports.length}</strong>
                <span className="muted">Available clinical reports</span>
              </div>
            </div>

            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Exercise Plans</span>
                <strong>{plans.length}</strong>
                <span className="muted">Assigned rehabilitation plans</span>
              </div>
            </div>

            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Sessions</span>
                <strong>{sessions.length}</strong>
                <span className="muted">Recorded gait analysis sessions</span>
              </div>
            </div>

            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Completed Exercises</span>
                <strong>{completedCount}</strong>
                <span className="muted">Marked as finished</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="grid-2">
        <Card className="card-premium">
          <div className="stack" style={{ gap: 12 }}>
            <h2 className="section-title">Clinical Summary</h2>
            <span className="muted">
              {latestSession
                ? "The current pattern supports continued routine rehabilitation progression with standard review timing."
                : "No clinical session has been recorded yet."}
            </span>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span className="badge badge-success">routine</span>
            </div>

            <strong>Continue Routine Progression</strong>
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 12 }}>
            <h2 className="section-title">Latest Report Snapshot</h2>

            {latestReport ? (
              <>
                <strong>{latestReport.title}</strong>
                <span className="muted">{latestReport.summary}</span>
                <Button onClick={() => navigate("/patient/reports")}>Open My Reports</Button>
              </>
            ) : (
              <span className="muted">No report available yet.</span>
            )}
          </div>
        </Card>
      </div>

      <div className="grid-3">
        <Card className="card-premium">
          <div className="stack" style={{ gap: 12 }}>
            <span className="badge badge-primary" style={{ width: "fit-content" }}>
              Reports
            </span>
            <strong style={{ fontSize: 22 }}>Access your clinical documents</strong>
            <span className="muted">
              Review your stored reports and print them whenever needed.
            </span>
            <Button onClick={() => navigate("/patient/reports")}>Open Reports</Button>
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 12 }}>
            <span className="badge badge-success" style={{ width: "fit-content" }}>
              Exercises
            </span>
            <strong style={{ fontSize: 22 }}>Follow your rehabilitation plan</strong>
            <span className="muted">
              Track prescribed exercises and mark completed activities.
            </span>
            <Button onClick={() => navigate("/patient/exercises")}>Open Exercises</Button>
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 12 }}>
            <span className="badge badge-warning" style={{ width: "fit-content" }}>
              Communication
            </span>
            <strong style={{ fontSize: 22 }}>Stay connected with your doctor</strong>
            <span className="muted">
              View reminders, notifications, and chat updates from your care workflow.
            </span>
            <Button onClick={() => navigate("/patient/chat")}>Open Chat</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}