import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { TextArea } from "@/shared/components/ui/TextArea";
import { Select } from "@/shared/components/ui/Select";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useAuth } from "@/shared/hooks/useAuth";
import { nowIso, formatDate } from "@/core/utils/date";
import { exerciseService } from "@/core/services/exercises/ExerciseService";
import { notificationService } from "@/core/services/notifications/NotificationService";
import { patientService } from "@/core/services/patients/PatientService";
import { auditService } from "@/core/services/audit/AuditService";
import type { ExerciseItem, ExercisePlan } from "@/core/types/exercise.types";

type ExerciseDraft = {
  name: string;
  instructions: string;
  repetitions: string;
  sets: string;
  duration: string;
  demoVideoUrl: string;
};

const initialExerciseDraft: ExerciseDraft = {
  name: "",
  instructions: "",
  repetitions: "",
  sets: "",
  duration: "",
  demoVideoUrl: ""
};

type PlanFormState = {
  title: string;
  notes: string;
};

const initialPlanForm: PlanFormState = {
  title: "",
  notes: ""
};

type PlanSortOption = "newest" | "oldest" | "title-asc" | "title-desc";

export function DoctorPatientExercisesPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const { user } = useAuth();

  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [planForm, setPlanForm] = useState<PlanFormState>(initialPlanForm);
  const [exerciseDraft, setExerciseDraft] = useState<ExerciseDraft>(initialExerciseDraft);
  const [exerciseItems, setExerciseItems] = useState<ExerciseItem[]>([]);

  const [draftSearch, setDraftSearch] = useState("");
  const [planSearch, setPlanSearch] = useState("");
  const [planSort, setPlanSort] = useState<PlanSortOption>("newest");

  async function loadPlans() {
    if (!patientId) {
      setError("Patient id is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await exerciseService.getPlansByPatient(patientId);
      setPlans(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load exercise plans.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPlans();
  }, [patientId]);

  const filteredDraftExercises = useMemo(() => {
    const query = draftSearch.trim().toLowerCase();

    if (!query) return exerciseItems;

    return exerciseItems.filter((item) =>
      [item.name, item.instructions, item.repetitions, item.sets, item.duration]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [exerciseItems, draftSearch]);

  const filteredPlans = useMemo(() => {
    const query = planSearch.trim().toLowerCase();

    const result = plans.filter((plan) => {
      const matchesPlan =
        !query ||
        [plan.title, plan.notes]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesExercise =
        !query ||
        plan.exercises.some((exercise) =>
          [exercise.name, exercise.instructions, exercise.repetitions, exercise.sets, exercise.duration]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query))
        );

      return matchesPlan || matchesExercise;
    });

    return result.sort((a, b) => {
      if (planSort === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (planSort === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      if (planSort === "title-asc") {
        return a.title.localeCompare(b.title);
      }

      return b.title.localeCompare(a.title);
    });
  }, [plans, planSearch, planSort]);

  function handleAddExercise() {
    if (!exerciseDraft.name.trim()) {
      setError("Exercise name is required.");
      return;
    }

    if (!exerciseDraft.instructions.trim()) {
      setError("Exercise instructions are required.");
      return;
    }

    const newItem: ExerciseItem = {
      name: exerciseDraft.name.trim(),
      instructions: exerciseDraft.instructions.trim(),
      repetitions: exerciseDraft.repetitions.trim() || undefined,
      sets: exerciseDraft.sets.trim() || undefined,
      duration: exerciseDraft.duration.trim() || undefined,
      demoVideoUrl: exerciseDraft.demoVideoUrl.trim() || undefined
    };

    setExerciseItems((prev) => [...prev, newItem]);
    setExerciseDraft(initialExerciseDraft);
    setError(null);
  }

  function handleRemoveExercise(index: number) {
    setExerciseItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  async function handleCreatePlan() {
    if (!patientId) {
      setError("Patient id is missing.");
      return;
    }

    if (!user?.id) {
      setError("Doctor session not found.");
      return;
    }

    if (!planForm.title.trim()) {
      setError("Plan title is required.");
      return;
    }

    if (exerciseItems.length === 0) {
      setError("Add at least one exercise before saving the plan.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await exerciseService.createPlan({
        patientId,
        doctorId: user.id,
        title: planForm.title.trim(),
        notes: planForm.notes.trim() || undefined,
        exercises: exerciseItems,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      await auditService.createLog({
        actorId: user.id,
        actorRole: "doctor",
        patientId,
        actionType: "exercise_plan_created",
        title: "Exercise Plan Created",
        description: `Created exercise plan "${planForm.title.trim()}".`,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      const patient = await patientService.getPatientById(patientId);

      if (patient?.userId) {
        await notificationService.createNotification({
          userId: patient.userId,
          title: "New Exercise Plan",
          message: `A new exercise plan was assigned to ${patient.fullName}.`,
          type: "exercise",
          read: false,
          relatedPatientId: patientId,
          createdAt: nowIso(),
          updatedAt: nowIso()
        });
      }

      setPlanForm(initialPlanForm);
      setExerciseDraft(initialExerciseDraft);
      setExerciseItems([]);
      setDraftSearch("");
      await loadPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create exercise plan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <PageHeader
        title="Patient Exercises"
        subtitle={`Exercise plan workspace for patient: ${patientId ?? "-"}`}
        actions={
          <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patientId}`)}>
            Back to Patient
          </Button>
        }
      />

      <Card>
        <div className="stack">
          <strong>Create Exercise Plan</strong>

          <Input
            placeholder="Plan Title"
            value={planForm.title}
            onChange={(e) => setPlanForm((prev) => ({ ...prev, title: e.target.value }))}
          />

          <TextArea
            placeholder="Plan Notes"
            value={planForm.notes}
            onChange={(e) => setPlanForm((prev) => ({ ...prev, notes: e.target.value }))}
          />
        </div>
      </Card>

      <Card>
        <div className="stack">
          <strong>Add Exercise Item</strong>

          <Input
            placeholder="Exercise Name"
            value={exerciseDraft.name}
            onChange={(e) => setExerciseDraft((prev) => ({ ...prev, name: e.target.value }))}
          />

          <TextArea
            placeholder="Instructions"
            value={exerciseDraft.instructions}
            onChange={(e) => setExerciseDraft((prev) => ({ ...prev, instructions: e.target.value }))}
          />

          <div className="grid grid-3">
            <Input
              placeholder="Repetitions"
              value={exerciseDraft.repetitions}
              onChange={(e) => setExerciseDraft((prev) => ({ ...prev, repetitions: e.target.value }))}
            />

            <Input
              placeholder="Sets"
              value={exerciseDraft.sets}
              onChange={(e) => setExerciseDraft((prev) => ({ ...prev, sets: e.target.value }))}
            />

            <Input
              placeholder="Duration"
              value={exerciseDraft.duration}
              onChange={(e) => setExerciseDraft((prev) => ({ ...prev, duration: e.target.value }))}
            />
          </div>

          <Input
            placeholder="Demo Video URL"
            value={exerciseDraft.demoVideoUrl}
            onChange={(e) => setExerciseDraft((prev) => ({ ...prev, demoVideoUrl: e.target.value }))}
          />

          <div>
            <Button variant="secondary" onClick={handleAddExercise}>
              Add Exercise
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="stack">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap"
            }}
          >
            <strong>Current Exercise Items</strong>
            <div style={{ minWidth: 280, flex: "1 1 280px", maxWidth: 420 }}>
              <Input
                placeholder="Search current exercises..."
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
              />
            </div>
          </div>

          {exerciseItems.length === 0 ? (
            <EmptyState
              title="No exercises added yet"
              description="Add exercise items to build the current plan."
            />
          ) : filteredDraftExercises.length === 0 ? (
            <EmptyState
              title="No matching draft exercises"
              description="Try another search term."
            />
          ) : (
            <div className="stack">
              {filteredDraftExercises.map((item) => {
                const originalIndex = exerciseItems.findIndex(
                  (exercise) =>
                    exercise.name === item.name &&
                    exercise.instructions === item.instructions &&
                    exercise.repetitions === item.repetitions &&
                    exercise.sets === item.sets &&
                    exercise.duration === item.duration &&
                    exercise.demoVideoUrl === item.demoVideoUrl
                );

                return (
                  <div
                    key={`${item.name}-${originalIndex}`}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      padding: 14,
                      background: "var(--surface)"
                    }}
                  >
                    <div className="stack" style={{ gap: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                        <strong>{item.name}</strong>
                        <Button variant="secondary" onClick={() => handleRemoveExercise(originalIndex)}>
                          Remove
                        </Button>
                      </div>

                      <span className="muted">{item.instructions}</span>

                      <div className="grid grid-3">
                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Repetitions</span>
                          <strong>{item.repetitions ?? "-"}</strong>
                        </div>

                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Sets</span>
                          <strong>{item.sets ?? "-"}</strong>
                        </div>

                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Duration</span>
                          <strong>{item.duration ?? "-"}</strong>
                        </div>
                      </div>

                      <div className="stack" style={{ gap: 4 }}>
                        <span className="muted">Demo Video</span>
                        <strong>{item.demoVideoUrl ?? "-"}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {error ? <ErrorMessage message={error} /> : null}

          <div>
            <Button onClick={handleCreatePlan} disabled={saving}>
              {saving ? "Saving Plan..." : "Save Exercise Plan"}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="stack">
          <strong>Saved Exercise Plans</strong>

          <div className="grid grid-3">
            <Input
              placeholder="Search plans or exercises..."
              value={planSearch}
              onChange={(e) => setPlanSearch(e.target.value)}
            />

            <Select
              value={planSort}
              onChange={(e) => setPlanSort(e.target.value as PlanSortOption)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
            </Select>

            <div style={{ display: "flex", alignItems: "center" }}>
              <Button
                variant="secondary"
                onClick={() => {
                  setPlanSearch("");
                  setPlanSort("newest");
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>

          {loading ? (
            <span className="muted">Loading exercise plans...</span>
          ) : filteredPlans.length === 0 ? (
            <EmptyState
              title={plans.length === 0 ? "No exercise plans yet" : "No matching exercise plans"}
              description={
                plans.length === 0
                  ? "Create the first plan for this patient."
                  : "Try another search term or sort option."
              }
            />
          ) : (
            <div className="stack">
              {filteredPlans.map((plan) => (
                <div
                  key={plan.id}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    padding: 14,
                    background: "var(--surface)"
                  }}
                >
                  <div className="stack" style={{ gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <strong>{plan.title}</strong>
                      <span className="muted">{formatDate(plan.createdAt)}</span>
                    </div>

                    <div className="stack" style={{ gap: 4 }}>
                      <span className="muted">Notes</span>
                      <strong>{plan.notes ?? "-"}</strong>
                    </div>

                    <div className="stack" style={{ gap: 8 }}>
                      <span className="muted">Exercises</span>

                      {plan.exercises.map((exercise, index) => (
                        <div
                          key={`${plan.id}-${exercise.name}-${index}`}
                          style={{
                            padding: 12,
                            border: "1px solid var(--border)",
                            borderRadius: 10
                          }}
                        >
                          <div className="stack" style={{ gap: 6 }}>
                            <strong>{exercise.name}</strong>
                            <span className="muted">{exercise.instructions}</span>
                            <div className="grid grid-3">
                              <span>Reps: {exercise.repetitions ?? "-"}</span>
                              <span>Sets: {exercise.sets ?? "-"}</span>
                              <span>Duration: {exercise.duration ?? "-"}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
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