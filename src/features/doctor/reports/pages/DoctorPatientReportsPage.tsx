import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { reportService } from "@/core/services/reports/ReportService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate, nowIso } from "@/core/utils/date";
import type { PatientRecord } from "@/core/types/patient.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan } from "@/core/types/exercise.types";

function safeCount(value: unknown) {
  return Array.isArray(value) ? value.length : 0;
}

function buildClinicalSummary(session: AnalysisSession | null, patient: PatientRecord | null) {
  if (!session) {
    return "No gait analysis session is available yet for report generation.";
  }

  const balanceText =
    typeof session.balance === "number"
      ? session.balance <= 55
        ? "reduced balance control"
        : session.balance <= 70
        ? "moderate balance asymmetry"
        : "stable balance presentation"
      : "balance status not available";

  const speedText =
    typeof session.gaitSpeed === "number"
      ? session.gaitSpeed <= 0.75
        ? "reduced gait speed"
        : "functional gait speed"
      : "gait speed not available";

  const stepText =
    typeof session.stepLength === "number"
      ? session.stepLength <= 0.28
        ? "shorter step pattern"
        : "acceptable step progression"
      : "step length not available";

  return `${patient?.fullName ?? "The patient"} demonstrates ${speedText}, ${stepText}, and ${balanceText} based on the latest recorded gait analysis session.`;
}

function buildClinicalRecommendations(session: AnalysisSession | null, plan: ExercisePlan | null) {
  const recommendations: string[] = [];

  if (session?.balance !== undefined) {
    if (session.balance <= 55) {
      recommendations.push("Close follow-up is recommended due to reduced balance stability.");
    } else if (session.balance <= 70) {
      recommendations.push("Monitor balance symmetry and progression in upcoming sessions.");
    } else {
      recommendations.push("Continue the current rehabilitation pathway with routine follow-up.");
    }
  }

  if (session?.gaitSpeed !== undefined && session.gaitSpeed <= 0.75) {
    recommendations.push("Consider progressive gait training to improve forward progression and walking efficiency.");
  }

  if (session?.stepLength !== undefined && session.stepLength <= 0.28) {
    recommendations.push("Include step-length focused gait drills and controlled stride progression exercises.");
  }

  if (plan?.exercises && plan.exercises.length > 0) {
    recommendations.push(`Maintain adherence to the current exercise plan (${plan.exercises.length} prescribed exercises).`);
  }

  if (!recommendations.length) {
    recommendations.push("Continue standard clinical review and structured rehabilitation monitoring.");
  }

  return recommendations.join(" ");
}

export function DoctorPatientReportsPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [query, setQuery] = useState("");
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
      const [patientData, reportData, sessionData, planData] = await Promise.all([
        patientService.getPatientById(patientId),
        reportService.getReportsByPatient(patientId),
        analysisService.getSessionsByPatient(patientId),
        exerciseService.getPlansByPatient(patientId)
      ]);

      setPatient(patientData ?? null);
      setReports(reportData);
      setSessions(sessionData);
      setPlans(planData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [patientId]);

  const filteredReports = useMemo(() => {
    const value = query.trim().toLowerCase();

    return reports.filter((report) => {
      if (!value) return true;

      return [report.title, report.summary, report.recommendations]
        .filter(Boolean)
        .some((item) => String(item).toLowerCase().includes(value));
    });
  }, [reports, query]);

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

  async function handleGenerateReport() {
    if (!patientId) {
      setError("Patient id is missing.");
      return;
    }

    if (!user?.id) {
      setError("Doctor id is missing.");
      return;
    }

    if (!latestSession) {
      setError("No analysis session is available yet to generate a report.");
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const title = `Clinical Gait Report - ${patient?.fullName ?? "Patient"} - ${formatDate(nowIso())}`;
      const summary = buildClinicalSummary(latestSession, patient);
      const recommendations = buildClinicalRecommendations(latestSession, latestPlan);

      await reportService.createReport({
        patientId,
        doctorId: user.id,
        title,
        summary,
        recommendations,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate report.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title="Patient Reports"
          subtitle={
            patient
              ? `Clinical reports, analysis summary, and print-ready documentation for ${patient.fullName}.`
              : "Clinical reports and print-ready documentation."
          }
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patientId}`)}>
                Back to Patient
              </Button>
              <Button onClick={handleGenerateReport} disabled={!latestSession || generating}>
                {generating ? "Generating..." : "Generate New Report"}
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

          <div className="metric-tile" style={{ background: "#f0fdf4" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Analysis Sessions</span>
              <strong>{sessions.length}</strong>
              <span className="muted">Recorded gait sessions</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Exercise Plans</span>
              <strong>{plans.length}</strong>
              <span className="muted">Assigned rehab plans</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Latest Session</span>
              <strong>{latestSession ? formatDate(latestSession.createdAt) : "-"}</strong>
              <span className="muted">Most recent objective review</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      {patient ? (
        <Card className="card-premium">
          <div className="grid-4">
            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Patient Name</span>
                <strong>{patient.fullName}</strong>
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
                <span className="muted">Age</span>
                <strong>{patient.age ?? "-"}</strong>
              </div>
            </div>

            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Latest Plan Items</span>
                <strong>{latestPlan ? safeCount(latestPlan.exercises) : 0}</strong>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {latestSession ? (
        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Latest Session Snapshot</h2>

            <div className="grid-4">
              <div className="metric-tile">
                <div className="stack" style={{ gap: 4 }}>
                  <span className="muted">Gait Speed</span>
                  <strong>{latestSession.gaitSpeed ?? "-"}</strong>
                </div>
              </div>

              <div className="metric-tile">
                <div className="stack" style={{ gap: 4 }}>
                  <span className="muted">Cadence</span>
                  <strong>{latestSession.cadence ?? "-"}</strong>
                </div>
              </div>

              <div className="metric-tile">
                <div className="stack" style={{ gap: 4 }}>
                  <span className="muted">Step Length</span>
                  <strong>{latestSession.stepLength ?? "-"}</strong>
                </div>
              </div>

              <div className="metric-tile">
                <div className="stack" style={{ gap: 4 }}>
                  <span className="muted">Balance</span>
                  <strong>{latestSession.balance ?? "-"}</strong>
                </div>
              </div>
            </div>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Clinical Summary Preview</strong>
                <span className="muted">{buildClinicalSummary(latestSession, patient)}</span>
              </div>
            </div>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Recommendation Preview</strong>
                <span className="muted">{buildClinicalRecommendations(latestSession, latestPlan)}</span>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="card-premium">
        <Input
          placeholder="Search reports..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Card>

      <Card className="card-premium">
        {loading ? (
          <span className="muted">Loading reports...</span>
        ) : filteredReports.length === 0 ? (
          <span className="muted">
            {reports.length === 0 ? "No reports available yet." : "No matching reports found."}
          </span>
        ) : (
          <div className="stack">
            {filteredReports
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((report) => (
                <div key={report.id} className="list-row">
                  <div className="stack" style={{ gap: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                        alignItems: "center"
                      }}
                    >
                      <strong>{report.title}</strong>
                      <span className="badge badge-primary">{formatDate(report.createdAt)}</span>
                    </div>

                    <span className="muted">{report.summary}</span>

                    <div
                      style={{
                        border: "1px solid var(--border)",
                        borderRadius: 14,
                        background: "#ffffff",
                        padding: 14
                      }}
                    >
                      <div className="stack" style={{ gap: 6 }}>
                        <span className="muted">Recommendations</span>
                        <strong>{report.recommendations ?? "-"}</strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <Button
                        onClick={() =>
                          navigate(`/doctor/patients/${patientId}/reports/${report.id}/print`)
                        }
                      >
                        Print Report
                      </Button>

                      <Button
                        variant="secondary"
                        onClick={() => navigate(`/doctor/patients/${patientId}/analysis`)}
                      >
                        Open Analysis
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>
    </div>
  );
}