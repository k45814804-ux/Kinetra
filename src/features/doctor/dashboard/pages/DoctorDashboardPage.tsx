import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { reportService } from "@/core/services/reports/ReportService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import type { PatientRecord } from "@/core/types/patient.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ClinicalReport } from "@/core/types/report.types";
import type { ExercisePlan, ExerciseCompletion } from "@/core/types/exercise.types";

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

function DashboardStatCard({
  label,
  value,
  helper,
  background
}: {
  label: string;
  value: string | number;
  helper: string;
  background: string;
}) {
  return (
    <div
      className="metric-tile"
      style={{
        background,
        borderRadius: 20,
        padding: 18,
        minHeight: 128,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between"
      }}
    >
      <span className="muted">{label}</span>
      <strong style={{ fontSize: 30, lineHeight: 1.1 }}>{value}</strong>
      <span className="muted">{helper}</span>
    </div>
  );
}

function QuickActionCard({
  title,
  description,
  badge,
  onClick
}: {
  title: string;
  description: string;
  badge: string;
  onClick: () => void;
}) {
  return (
    <Card
      className="card-premium"
      style={{
        cursor: "pointer",
        borderRadius: 20,
        transition: "transform 0.15s ease, box-shadow 0.15s ease"
      }}
      onClick={onClick}
    >
      <div className="stack" style={{ gap: 12 }}>
        <span className="badge badge-primary" style={{ width: "fit-content" }}>
          {badge}
        </span>
        <strong style={{ fontSize: 22 }}>{title}</strong>
        <span className="muted">{description}</span>
        <div>
          <Button variant="secondary">Open</Button>
        </div>
      </div>
    </Card>
  );
}

export function DoctorDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const patientData = await patientService.getPatientsByDoctorId(user.id);
      setPatients(patientData);

      const patientIds = patientData.map((item) => item.id);

      const [sessionGroups, reportGroups, planGroups, completionGroups] = await Promise.all([
        Promise.all(patientIds.map((id) => analysisService.getSessionsByPatient(id))),
        Promise.all(patientIds.map((id) => reportService.getReportsByPatient(id))),
        Promise.all(patientIds.map((id) => exerciseService.getPlansByPatient(id))),
        Promise.all(patientIds.map((id) => exerciseService.getCompletionsByPatient(id)))
      ]);

      setSessions(sessionGroups.flat());
      setReports(reportGroups.flat());
      setPlans(planGroups.flat());
      setCompletions(completionGroups.flat());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load doctor dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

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

  const latestPatient = useMemo(() => {
    if (!patients.length) return null;
    return [...patients].sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    )[0];
  }, [patients]);

  const recentPatients = useMemo(() => {
    return [...patients]
      .sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      )
      .slice(0, 4);
  }, [patients]);

  const completedCount = completions.filter((item) => item.completed).length;

  const totalPrescribedExercises = useMemo(() => {
    return plans.reduce((sum, plan) => sum + safeExerciseCount(plan), 0);
  }, [plans]);

  const adherence =
    totalPrescribedExercises > 0
      ? Math.round((completedCount / totalPrescribedExercises) * 100)
      : 0;

  const highPriorityCases = useMemo(() => {
    return sessions.filter(
      (session) => typeof session.balance === "number" && session.balance <= 55
    ).length;
  }, [sessions]);

  const averageBalance = useMemo(() => {
    const valid = sessions.filter(
      (session) => typeof session.balance === "number"
    ) as Array<AnalysisSession & { balance: number }>;

    if (!valid.length) return "-";

    const total = valid.reduce((sum, session) => sum + session.balance, 0);
    return Math.round(total / valid.length);
  }, [sessions]);

  const lowBalanceReviewText =
    highPriorityCases === 0
      ? "No urgent review flags detected."
      : `${highPriorityCases} patient${highPriorityCases > 1 ? "s" : ""} require closer review.`;

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div
        className="hero-card"
        style={{
          background:
            "linear-gradient(135deg, rgba(14,165,233,0.14) 0%, rgba(99,102,241,0.1) 45%, rgba(16,185,129,0.08) 100%)",
          border: "1px solid rgba(148,163,184,0.16)",
          borderRadius: 28,
          overflow: "hidden"
        }}
      >
        <PageHeader
          title="Doctor Dashboard"
          subtitle="Monitor patient activity, gait analysis output, rehabilitation adherence, and report generation from one clinical workspace."
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={() => navigate("/doctor/patients")}>Open Patients</Button>
              <Button variant="secondary" onClick={() => navigate("/doctor/chat")}>
                Open Chat
              </Button>
            </div>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <DashboardStatCard
            label="Active Patients"
            value={patients.length}
            helper="Current records linked to your clinic account."
            background="#ffffff"
          />
          <DashboardStatCard
            label="Recorded Sessions"
            value={sessions.length}
            helper="Structured gait analysis sessions saved."
            background="#f8fafc"
          />
          <DashboardStatCard
            label="Exercise Adherence"
            value={`${adherence}%`}
            helper="Completion visibility across active plans."
            background="#f0fdf4"
          />
          <DashboardStatCard
            label="Average Balance"
            value={averageBalance}
            helper="Snapshot of recorded balance performance."
            background="#eff6ff"
          />
        </div>

        <div className="grid-3" style={{ marginTop: 18 }}>
          <div
            className="metric-tile"
            style={{
              background: "#ffffff",
              borderRadius: 20,
              padding: 18,
              minHeight: 132
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-primary" style={{ width: "fit-content" }}>
                Latest Session
              </span>
              <strong style={{ fontSize: 22 }}>
                {latestSession ? formatDate(latestSession.createdAt) : "No session yet"}
              </strong>
              <span className="muted">
                Most recent gait analysis recorded across your patients.
              </span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{
              background: "#ecfdf5",
              borderRadius: 20,
              padding: 18,
              minHeight: 132
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-success" style={{ width: "fit-content" }}>
                Workflow Status
              </span>
              <strong style={{ fontSize: 22 }}>
                {latestReport ? "Reports Active" : "Awaiting First Report"}
              </strong>
              <span className="muted">
                Clinical reporting and exercise tracking are connected.
              </span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{
              background: "#fff7ed",
              borderRadius: 20,
              padding: 18,
              minHeight: 132
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-warning" style={{ width: "fit-content" }}>
                Priority Review
              </span>
              <strong style={{ fontSize: 22 }}>{highPriorityCases}</strong>
              <span className="muted">{lowBalanceReviewText}</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <div className="grid-3">
        <QuickActionCard
          badge="Patients"
          title="Open Patient Directory"
          description="Review patient files, navigate profiles, and continue clinical follow-up."
          onClick={() => navigate("/doctor/patients")}
        />

        <QuickActionCard
          badge="Analysis"
          title="Continue Gait Analysis"
          description="Jump directly into video analysis and AI-assisted gait review."
          onClick={() =>
            latestPatient
              ? navigate(`/doctor/patients/${latestPatient.id}/analysis`)
              : navigate("/doctor/patients")
          }
        />

        <QuickActionCard
          badge="Reports"
          title="Review Clinical Reports"
          description="Open the latest reports and continue documentation or printing."
          onClick={() =>
            latestPatient
              ? navigate(`/doctor/patients/${latestPatient.id}/reports`)
              : navigate("/doctor/patients")
          }
        />
      </div>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        {loading ? (
          <span className="muted">Loading doctor dashboard...</span>
        ) : (
          <div className="grid-4">
            <div className="metric-tile" style={{ borderRadius: 18 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Reports</span>
                <strong>{reports.length}</strong>
                <span className="muted">Clinical reports generated</span>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 18 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Exercise Plans</span>
                <strong>{plans.length}</strong>
                <span className="muted">Assigned rehabilitation plans</span>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 18 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Completed Tasks</span>
                <strong>{completedCount}</strong>
                <span className="muted">Recorded completed exercises</span>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 18 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Current Plan Items</span>
                <strong>{safeExerciseCount(latestPlan)}</strong>
                <span className="muted">Latest rehabilitation plan load</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="grid-2">
        <Card className="card-premium" style={{ borderRadius: 24 }}>
          <div className="stack" style={{ gap: 14 }}>
            <h2 className="section-title">Clinical Overview</h2>
            <span className="muted">
              {latestSession
                ? "Your clinic is actively recording gait sessions, generating reports, and following rehabilitation adherence."
                : "No clinical session has been recorded yet. Start by opening a patient profile and running a gait analysis."}
            </span>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span className="badge badge-success">active workflow</span>
              <span className="badge badge-primary">AI-assisted analysis</span>
            </div>

            <div
              className="list-row"
              style={{
                borderRadius: 18,
                background: "#f8fafc"
              }}
            >
              <div className="stack" style={{ gap: 8 }}>
                <strong>Latest Operational Status</strong>
                <span className="muted">
                  {latestSession
                    ? `Most recent session on ${formatDate(latestSession.createdAt)} with active reporting and exercise follow-up.`
                    : "Awaiting first saved gait session."}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="card-premium" style={{ borderRadius: 24 }}>
          <div className="stack" style={{ gap: 14 }}>
            <h2 className="section-title">Latest Report Snapshot</h2>

            {latestReport ? (
              <>
                <strong style={{ fontSize: 20 }}>{latestReport.title}</strong>
                <span className="muted">{latestReport.summary}</span>

                <div
                  className="list-row"
                  style={{
                    borderRadius: 18,
                    background: "#ffffff"
                  }}
                >
                  <div className="stack" style={{ gap: 6 }}>
                    <span className="muted">Generated</span>
                    <strong>{formatDate(latestReport.createdAt)}</strong>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button onClick={() => navigate("/doctor/patients")}>Open Patient Records</Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      latestPatient
                        ? navigate(`/doctor/patients/${latestPatient.id}/reports`)
                        : navigate("/doctor/patients")
                    }
                  >
                    Open Reports
                  </Button>
                </div>
              </>
            ) : (
              <span className="muted">No report available yet.</span>
            )}
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card className="card-premium" style={{ borderRadius: 24 }}>
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Recent Patients</h2>

            {recentPatients.length ? (
              <div className="stack">
                {recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="list-row"
                    style={{
                      borderRadius: 18,
                      background: "#ffffff"
                    }}
                  >
                    <div className="stack" style={{ gap: 8 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          alignItems: "center"
                        }}
                      >
                        <strong>{patient.fullName}</strong>
                        <span className="muted">
                          {patient.createdAt ? formatDate(patient.createdAt) : "-"}
                        </span>
                      </div>

                      <span className="muted">
                        {patient.diagnosis || "No diagnosis available"}
                      </span>

                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <Button onClick={() => navigate(`/doctor/patients/${patient.id}`)}>
                          Profile
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => navigate(`/doctor/patients/${patient.id}/analysis`)}
                        >
                          Analysis
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => navigate(`/doctor/patients/${patient.id}/reports`)}
                        >
                          Reports
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <span className="muted">No patient records available yet.</span>
            )}
          </div>
        </Card>

        <Card className="card-premium" style={{ borderRadius: 24 }}>
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Rehabilitation Snapshot</h2>

            {latestPlan ? (
              <div className="stack">
                <div
                  className="list-row"
                  style={{
                    borderRadius: 18,
                    background: "#f8fafc"
                  }}
                >
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>{latestPlan.title || "Exercise Plan"}</strong>
                    <span className="muted">
                      {safeExerciseCount(latestPlan)} prescribed exercises
                    </span>
                    <span className="muted">Created: {formatDate(latestPlan.createdAt)}</span>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="metric-tile" style={{ borderRadius: 18, background: "#ecfdf5" }}>
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Completion Rate</span>
                      <strong>{adherence}%</strong>
                    </div>
                  </div>

                  <div className="metric-tile" style={{ borderRadius: 18, background: "#eff6ff" }}>
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Completed Exercises</span>
                      <strong>{completedCount}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button
                    onClick={() =>
                      latestPatient
                        ? navigate(`/doctor/patients/${latestPatient.id}/exercises`)
                        : navigate("/doctor/patients")
                    }
                  >
                    Open Exercises
                  </Button>
                  <Button variant="secondary" onClick={() => navigate("/doctor/chat")}>
                    Open Chat
                  </Button>
                </div>
              </div>
            ) : (
              <span className="muted">No exercise plan available yet.</span>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}