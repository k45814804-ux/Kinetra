import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { patientService } from "@/core/services/patients/PatientService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import {
  buildClinicalAiOutput,
  buildProgressInterpretation,
  buildProgressRecommendations,
  calculateMetricDelta,
  getPatientDeviceLabel,
  formatRecommendationsAsSentence
} from "@/core/utils/clinicalAi";
import type { PatientRecord } from "@/core/types/patient.types";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan, ExerciseCompletion } from "@/core/types/exercise.types";

function VisualBar({
  label,
  value,
  max = 100,
  suffix = ""
}: {
  label: string;
  value: number;
  max?: number;
  suffix?: string;
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="stack" style={{ gap: 8 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          alignItems: "center"
        }}
      >
        <strong>{label}</strong>
        <span className="muted">
          {value}
          {suffix}
        </span>
      </div>

      <div
        style={{
          height: 12,
          borderRadius: 999,
          background: "#edf2f7",
          overflow: "hidden"
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            borderRadius: 999,
            background: "linear-gradient(90deg, #2563eb 0%, #14b8a6 100%)"
          }}
        />
      </div>
    </div>
  );
}

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

export function DoctorPatientProgressPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);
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
      const [patientData, sessionData, planData, completionData] = await Promise.all([
        patientService.getPatientById(patientId),
        analysisService.getSessionsByPatient(patientId),
        exerciseService.getPlansByPatient(patientId),
        exerciseService.getCompletionsByPatient(patientId)
      ]);

      setPatient(patientData ?? null);
      setSessions(sessionData);
      setPlans(planData);
      setCompletions(completionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient progress.");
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

  const earliestSession = useMemo(() => {
    if (!sessions.length) return null;
    return [...sessions].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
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

  const gaitSpeedDelta = calculateMetricDelta(
    earliestSession?.gaitSpeed,
    latestSession?.gaitSpeed
  ) ?? 0;

  const balanceDelta = calculateMetricDelta(
    earliestSession?.balance,
    latestSession?.balance
  ) ?? 0;

  const clinicalAI = useMemo(() => {
    return buildClinicalAiOutput(patient, latestSession);
  }, [patient, latestSession]);

  const progressInterpretation = useMemo(() => {
    return buildProgressInterpretation(patient, earliestSession, latestSession);
  }, [patient, earliestSession, latestSession]);

  const progressRecommendations = useMemo(() => {
    return buildProgressRecommendations(patient);
  }, [patient]);

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title={patient ? `${patient.fullName} Progress` : "Patient Progress"}
          subtitle="Track rehabilitation adherence, session progression, and clinical movement trends."
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={() => navigate(`/doctor/patients/${patientId}/analysis`)}>
                Open Analysis
              </Button>
              <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patientId}/reports`)}>
                Open Reports
              </Button>
            </div>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Sessions</span>
              <strong>{sessions.length}</strong>
              <span className="muted">Recorded gait reviews</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Adherence</span>
              <strong>{adherence}%</strong>
              <span className="muted">Exercise completion status</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Completed Exercises</span>
              <strong>{completedCount}</strong>
              <span className="muted">Marked as finished</span>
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
          <span className="muted">Loading progress...</span>
        </Card>
      ) : null}

      <Card className="card-premium">
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">Clinical Context</h2>
          <div className="grid-4">
            <div className="metric-tile">
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Condition</span>
                <strong>{patient?.conditionType ?? "-"}</strong>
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
      </Card>

      <div className="grid-2">
        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Progress Overview</h2>

            <VisualBar label="Exercise Adherence" value={adherence} max={100} suffix="%" />
            <VisualBar label="Balance" value={latestSession?.balance ?? 0} max={100} />
            <VisualBar label="Gait Speed" value={latestSession?.gaitSpeed ?? 0} max={2} />
            <VisualBar label="Step Length" value={latestSession?.stepLength ?? 0} max={1.4} />
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Change from Initial Session</h2>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Gait Speed Delta</strong>
                <span className="muted">
                  {gaitSpeedDelta >= 0 ? "+" : ""}
                  {gaitSpeedDelta}
                </span>
              </div>
            </div>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Balance Delta</strong>
                <span className="muted">
                  {balanceDelta >= 0 ? "+" : ""}
                  {balanceDelta}
                </span>
              </div>
            </div>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Current Plan Size</strong>
                <span className="muted">{safeExerciseCount(latestPlan)} exercises</span>
              </div>
            </div>

            <div className="list-row">
              <div className="stack" style={{ gap: 8 }}>
                <strong>Completion Count</strong>
                <span className="muted">{completedCount} completed tasks</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="card-premium">
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">AI Progress Interpretation</h2>

          <div className="list-row">
            <span className="muted">{progressInterpretation}</span>
          </div>

          <div className="list-row">
            <div className="stack" style={{ gap: 8 }}>
              <strong>AI Severity</strong>
              <span className="muted">{clinicalAI.severity}</span>
            </div>
          </div>

          <div className="list-row">
            <div className="stack" style={{ gap: 8 }}>
              <strong>Progress Recommendations</strong>
              <span className="muted">{formatRecommendationsAsSentence(progressRecommendations)}</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="card-premium">
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">Recent Session Timeline</h2>

          {!sessions.length ? (
            <span className="muted">No progress timeline available yet.</span>
          ) : (
            <div className="stack">
              {[...sessions]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 6)
                .map((session) => (
                  <div key={session.id} className="list-row">
                    <div className="stack" style={{ gap: 8 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap"
                        }}
                      >
                        <strong>{formatDate(session.createdAt)}</strong>
                        <span className="badge badge-primary">{session.id}</span>
                      </div>

                      <div className="grid-4">
                        <span>Gait Speed: {session.gaitSpeed ?? "-"}</span>
                        <span>Cadence: {session.cadence ?? "-"}</span>
                        <span>Step Length: {session.stepLength ?? "-"}</span>
                        <span>Balance: {session.balance ?? "-"}</span>
                      </div>

                      <span className="muted" style={{ whiteSpace: "pre-wrap" }}>
                        {session.notes ?? "-"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}