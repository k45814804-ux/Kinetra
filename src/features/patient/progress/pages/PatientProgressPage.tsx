import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate } from "@/core/utils/date";
import {
  buildClinicalAiOutput,
  buildProgressInterpretation,
  buildProgressRecommendations,
  calculateMetricImprovementPercent,
  getPatientDeviceLabel,
  formatRecommendationsAsSentence
} from "@/core/utils/clinicalAi";
import type { AnalysisSession } from "@/core/types/analysis.types";
import type { ExercisePlan, ExerciseCompletion } from "@/core/types/exercise.types";

function safeExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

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

function ComparisonCard({
  title,
  beforeValue,
  afterValue,
  unit,
  decimals = 2
}: {
  title: string;
  beforeValue: unknown;
  afterValue: unknown;
  unit?: string;
  decimals?: number;
}) {
  const improvement = calculateMetricImprovementPercent(beforeValue, afterValue);

  return (
    <div className="metric-tile" style={{ borderRadius: 18 }}>
      <div className="stack" style={{ gap: 8 }}>
        <strong>{title}</strong>
        <span className="muted">Before: {formatMetric(beforeValue, unit, decimals)}</span>
        <span className="muted">After: {formatMetric(afterValue, unit, decimals)}</span>
        <strong>
          Improvement:{" "}
          {improvement === null ? "-" : `${improvement > 0 ? "+" : ""}${improvement}%`}
        </strong>
      </div>
    </div>
  );
}

function TrendRow({
  label,
  value,
  max,
  dateLabel,
  suffix = ""
}: {
  label: string;
  value: number;
  max: number;
  dateLabel: string;
  suffix?: string;
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      className="list-row"
      style={{
        borderRadius: 18,
        background: "#ffffff"
      }}
    >
      <div className="stack" style={{ gap: 10 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center"
          }}
        >
          <strong>{label}</strong>
          <span className="muted">{dateLabel}</span>
        </div>

        <div
          style={{
            width: "100%",
            height: 10,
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

        <span className="muted">
          {value}
          {suffix}
        </span>
      </div>
    </div>
  );
}

export function PatientProgressPage() {
  const { user } = useAuth();

  const [patient, setPatient] = useState<any>(null);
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

      const [sessionData, planData, completionData] = await Promise.all([
        analysisService.getSessionsByPatient(patientRecord.id),
        exerciseService.getPlansByPatient(patientRecord.id),
        exerciseService.getCompletionsByPatient(patientRecord.id)
      ]);

      setPatient(patientRecord);
      setSessions(sessionData);
      setPlans(planData);
      setCompletions(completionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progress.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [sessions]);

  const latestSession = useMemo(() => {
    return sortedSessions.length ? sortedSessions[sortedSessions.length - 1] : null;
  }, [sortedSessions]);

  const earliestSession = useMemo(() => {
    return sortedSessions.length ? sortedSessions[0] : null;
  }, [sortedSessions]);

  const previousSession = useMemo(() => {
    return sortedSessions.length > 1 ? sortedSessions[sortedSessions.length - 2] : null;
  }, [sortedSessions]);

  const latestPlan = useMemo(() => {
    if (!plans.length) return null;
    return [...plans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [plans]);

  const completedCount = completions.filter((item) => item.completed).length;
  const totalPrescribed = safeExerciseCount(latestPlan);
  const adherence = totalPrescribed > 0 ? Math.round((completedCount / totalPrescribed) * 100) : 0;

  const clinicalAI = useMemo(() => {
    return buildClinicalAiOutput(patient, latestSession);
  }, [patient, latestSession]);

  const progressInterpretation = useMemo(() => {
    return buildProgressInterpretation(patient, earliestSession, latestSession);
  }, [patient, earliestSession, latestSession]);

  const progressRecommendations = useMemo(() => {
    return buildProgressRecommendations(patient);
  }, [patient]);

  const gaitSpeedImprovement = calculateMetricImprovementPercent(
    earliestSession?.gaitSpeed,
    latestSession?.gaitSpeed
  );

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div
        className="hero-card"
        style={{
          borderRadius: 28,
          background:
            "linear-gradient(135deg, rgba(37,99,235,0.12) 0%, rgba(20,184,166,0.08) 100%)"
        }}
      >
        <PageHeader
          title="My Progress"
          subtitle="Track your improvement over time, compare your sessions, and follow your rehabilitation progress."
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div
            className="metric-tile"
            style={{ background: "#eff6ff", borderRadius: 20, padding: 18 }}
          >
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Sessions</span>
              <strong>{sessions.length}</strong>
              <span className="muted">Recorded gait sessions</span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{ background: "#ecfdf5", borderRadius: 20, padding: 18 }}
          >
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Adherence</span>
              <strong>{adherence}%</strong>
              <span className="muted">Exercise completion</span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{ background: "#fff7ed", borderRadius: 20, padding: 18 }}
          >
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Gait Speed Change</span>
              <strong>
                {gaitSpeedImprovement === null
                  ? "-"
                  : `${gaitSpeedImprovement > 0 ? "+" : ""}${gaitSpeedImprovement}%`}
              </strong>
              <span className="muted">Compared with your earlier sessions</span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{ background: "#f5f3ff", borderRadius: 20, padding: 18 }}
          >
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

      {!loading && (!latestSession || !earliestSession) ? (
        <Card className="card-premium">
          <span className="muted">
            More gait analysis sessions are needed before showing before-and-after progress.
          </span>
        </Card>
      ) : null}

      {!loading && latestSession && earliestSession ? (
        <>
          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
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
          </Card>

          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Before vs After Gait</h2>

              <div className="grid-2">
                <ComparisonCard
                  title="Gait Speed"
                  beforeValue={earliestSession.gaitSpeed}
                  afterValue={latestSession.gaitSpeed}
                  unit="m/s"
                />

                <ComparisonCard
                  title="Balance"
                  beforeValue={earliestSession.balance}
                  afterValue={latestSession.balance}
                />

                <ComparisonCard
                  title="Step Length"
                  beforeValue={earliestSession.stepLength}
                  afterValue={latestSession.stepLength}
                  unit="m"
                />

                <ComparisonCard
                  title="Cadence"
                  beforeValue={earliestSession.cadence}
                  afterValue={latestSession.cadence}
                  unit="steps/min"
                  decimals={0}
                />
              </div>
            </div>
          </Card>

          <div className="grid-2">
            <Card className="card-premium" style={{ borderRadius: 24 }}>
              <div className="stack" style={{ gap: 16 }}>
                <h2 className="section-title">Improvement Summary</h2>

                <VisualBar label="Exercise Adherence" value={adherence} max={100} suffix="%" />
                <VisualBar label="Current Balance" value={latestSession.balance ?? 0} max={100} />
                <VisualBar label="Current Gait Speed" value={latestSession.gaitSpeed ?? 0} max={2} />
                <VisualBar label="Current Step Length" value={latestSession.stepLength ?? 0} max={1.4} />
              </div>
            </Card>

            <Card className="card-premium" style={{ borderRadius: 24 }}>
              <div className="stack" style={{ gap: 16 }}>
                <h2 className="section-title">AI Progress Insight</h2>

                <div className="list-row" style={{ borderRadius: 18, background: "#f8fafc" }}>
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Progress Interpretation</strong>
                    <span className="muted">{progressInterpretation}</span>
                  </div>
                </div>

                <div className="list-row" style={{ borderRadius: 18, background: "#ffffff" }}>
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>AI Severity</strong>
                    <span className="muted">{clinicalAI.severity}</span>
                  </div>
                </div>

                <div className="list-row" style={{ borderRadius: 18, background: "#ffffff" }}>
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Next Recommendation</strong>
                    <span className="muted">
                      {formatRecommendationsAsSentence(progressRecommendations)}
                    </span>
                  </div>
                </div>

                <div className="list-row" style={{ borderRadius: 18, background: "#ffffff" }}>
                  <div className="stack" style={{ gap: 8 }}>
                    <strong>Comparison Dates</strong>
                    <span className="muted">Before: {formatDate(earliestSession.createdAt)}</span>
                    <span className="muted">After: {formatDate(latestSession.createdAt)}</span>
                    {previousSession ? (
                      <span className="muted">
                        Previous session before latest: {formatDate(previousSession.createdAt)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Charts</h2>

              <div className="grid-2">
                <div className="stack" style={{ gap: 12 }}>
                  <strong>Balance Trend</strong>

                  {[...sortedSessions]
                    .slice(-6)
                    .map((session) => (
                      <TrendRow
                        key={`balance-${session.id}`}
                        label="Balance"
                        value={session.balance ?? 0}
                        max={100}
                        dateLabel={formatDate(session.createdAt)}
                      />
                    ))}
                </div>

                <div className="stack" style={{ gap: 12 }}>
                  <strong>Gait Speed Trend</strong>

                  {[...sortedSessions]
                    .slice(-6)
                    .map((session) => (
                      <TrendRow
                        key={`speed-${session.id}`}
                        label="Gait Speed"
                        value={session.gaitSpeed ?? 0}
                        max={2}
                        dateLabel={formatDate(session.createdAt)}
                        suffix=" m/s"
                      />
                    ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="card-premium" style={{ borderRadius: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="section-title">Recent Progress Timeline</h2>

              {!sortedSessions.length ? (
                <span className="muted">No progress timeline available yet.</span>
              ) : (
                <div className="stack">
                  {[...sortedSessions]
                    .slice(-6)
                    .reverse()
                    .map((session) => (
                      <div key={session.id} className="list-row" style={{ borderRadius: 18 }}>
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
                            <span>Gait Speed: {formatMetric(session.gaitSpeed, "m/s")}</span>
                            <span>Cadence: {formatMetric(session.cadence, "steps/min", 0)}</span>
                            <span>Step Length: {formatMetric(session.stepLength, "m")}</span>
                            <span>Balance: {formatMetric(session.balance)}</span>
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
        </>
      ) : null}
    </div>
  );
}