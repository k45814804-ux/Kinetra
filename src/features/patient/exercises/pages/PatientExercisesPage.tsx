import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { formatDate, nowIso } from "@/core/utils/date";
import type { ExercisePlan, ExerciseCompletion } from "@/core/types/exercise.types";

function getExerciseCount(plan: ExercisePlan | null) {
  return plan?.exercises?.length ?? 0;
}

function getCompletionKey(planId: string, exerciseName: string) {
  return `${planId}__${exerciseName}`;
}

export function PatientExercisesPage() {
  const { user } = useAuth();

  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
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

      const [planData, completionData] = await Promise.all([
        exerciseService.getPlansByPatient(patientRecord.id),
        exerciseService.getCompletionsByPatient(patientRecord.id)
      ]);

      setPatientId(patientRecord.id);
      setPlans(planData);
      setCompletions(completionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load exercises.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  const latestPlan = useMemo(() => {
    if (!plans.length) return null;
    return [...plans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [plans]);

  const completionMap = useMemo(() => {
    const map = new Map<string, ExerciseCompletion>();

    completions.forEach((item) => {
      map.set(getCompletionKey(item.planId, item.exerciseName), item);
    });

    return map;
  }, [completions]);

  const totalExercises = useMemo(() => {
    return getExerciseCount(latestPlan);
  }, [latestPlan]);

  const completedExercises = useMemo(() => {
    if (!latestPlan) return 0;

    return latestPlan.exercises.filter((exercise) => {
      const key = getCompletionKey(latestPlan.id, exercise.name);
      return completionMap.get(key)?.completed ?? false;
    }).length;
  }, [latestPlan, completionMap]);

  const progressPercentage =
    totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

  async function toggleCompletion(planId: string, exerciseName: string, current: boolean) {
    if (!patientId) return;

    const completionKey = getCompletionKey(planId, exerciseName);
    setSavingId(completionKey);
    setError(null);

    try {
      await exerciseService.saveCompletion({
        patientId,
        planId,
        exerciseName,
        completed: !current,
        completedAt: !current ? nowIso() : undefined,
        updatedAt: nowIso(),
        createdAt: nowIso()
      });

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update exercise completion.");
    } finally {
      setSavingId(null);
    }
  }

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
          title="My Exercises"
          subtitle="Follow your rehabilitation plan, track your progress, and complete your assigned activities."
        />

        <div className="grid-3" style={{ marginTop: 18 }}>
          <div
            className="metric-tile"
            style={{
              background: "#ffffff",
              borderRadius: 20,
              padding: 18
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-primary" style={{ width: "fit-content" }}>
                Progress
              </span>
              <strong style={{ fontSize: 28 }}>{progressPercentage}%</strong>
              <span className="muted">Overall completion of your current exercise plan.</span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{
              background: "#f0fdf4",
              borderRadius: 20,
              padding: 18
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-success" style={{ width: "fit-content" }}>
                Completed
              </span>
              <strong style={{ fontSize: 28 }}>{completedExercises}</strong>
              <span className="muted">Exercises marked as completed from the latest plan.</span>
            </div>
          </div>

          <div
            className="metric-tile"
            style={{
              background: "#eff6ff",
              borderRadius: 20,
              padding: 18
            }}
          >
            <div className="stack" style={{ gap: 8 }}>
              <span className="badge badge-primary" style={{ width: "fit-content" }}>
                Assigned
              </span>
              <strong style={{ fontSize: 28 }}>{totalExercises}</strong>
              <span className="muted">Exercises currently prescribed in your active plan.</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 999,
              background: "#dbeafe",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                width: `${progressPercentage}%`,
                height: "100%",
                borderRadius: 999,
                background: "linear-gradient(90deg, #2563eb 0%, #14b8a6 100%)"
              }}
            />
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        {loading ? (
          <span className="muted">Loading exercises...</span>
        ) : !latestPlan ? (
          <span className="muted">No exercise plan assigned yet.</span>
        ) : (
          <div className="stack" style={{ gap: 20 }}>
            <div
              className="list-row"
              style={{
                borderRadius: 20,
                background: "#f8fafc"
              }}
            >
              <div className="stack" style={{ gap: 6 }}>
                <strong style={{ fontSize: 22 }}>{latestPlan.title}</strong>
                <span className="muted">Last updated: {formatDate(latestPlan.createdAt)}</span>
                {latestPlan.notes ? <span>{latestPlan.notes}</span> : null}
              </div>
            </div>

            <div className="stack" style={{ gap: 16 }}>
              {latestPlan.exercises.map((exercise, index) => {
                const completionKey = getCompletionKey(latestPlan.id, exercise.name);
                const completion = completionMap.get(completionKey);
                const completed = completion?.completed ?? false;

                return (
                  <div
                    key={`${exercise.name}-${index}`}
                    className="list-row"
                    style={{
                      borderRadius: 20,
                      background: completed ? "#f0fdf4" : "#ffffff",
                      border: completed
                        ? "1px solid rgba(34,197,94,0.18)"
                        : "1px solid var(--border)"
                    }}
                  >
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
                        <strong style={{ fontSize: 20 }}>{exercise.name}</strong>

                        <span className={completed ? "badge badge-success" : "badge badge-warning"}>
                          {completed ? "Completed" : "Pending"}
                        </span>
                      </div>

                      <span className="muted" style={{ whiteSpace: "pre-wrap" }}>
                        {exercise.instructions}
                      </span>

                      <div className="grid-3">
                        <div className="metric-tile" style={{ borderRadius: 16 }}>
                          <div className="stack" style={{ gap: 4 }}>
                            <span className="muted">Repetitions</span>
                            <strong>{exercise.repetitions ?? "-"}</strong>
                          </div>
                        </div>

                        <div className="metric-tile" style={{ borderRadius: 16 }}>
                          <div className="stack" style={{ gap: 4 }}>
                            <span className="muted">Sets</span>
                            <strong>{exercise.sets ?? "-"}</strong>
                          </div>
                        </div>

                        <div className="metric-tile" style={{ borderRadius: 16 }}>
                          <div className="stack" style={{ gap: 4 }}>
                            <span className="muted">Duration</span>
                            <strong>{exercise.duration ?? "-"}</strong>
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          alignItems: "center"
                        }}
                      >
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                          {exercise.demoVideoUrl ? (
                            <a
                              href={exercise.demoVideoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="badge badge-primary"
                            >
                              Open Demo Video
                            </a>
                          ) : (
                            <span className="muted">No demo video available</span>
                          )}
                        </div>

                        <Button
                          variant={completed ? "secondary" : "primary"}
                          disabled={savingId === completionKey}
                          onClick={() => toggleCompletion(latestPlan.id, exercise.name, completed)}
                        >
                          {savingId === completionKey
                            ? "Saving..."
                            : completed
                            ? "Mark as Not Completed"
                            : "Mark as Completed"}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}