import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Select } from "@/shared/components/ui/Select";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { auditService } from "@/core/services/audit/AuditService";
import { nowIso, formatDate } from "@/core/utils/date";
import type {
  PatientRecord,
  PatientConditionType,
  PatientDeviceType,
  ProsthesisLevel,
  OrthosisType
} from "@/core/types/patient.types";

type PatientFormState = {
  fullName: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  diagnosis: string;
  prostheticType: string;
  notes: string;

  conditionType: PatientConditionType | "";
  deviceType: PatientDeviceType | "";
  prosthesisLevel: ProsthesisLevel | "";
  orthosisType: OrthosisType | "";
};

type GenderFilter = "all" | "male" | "female" | "other" | "unknown";
type SortOption = "newest" | "oldest" | "name-asc" | "name-desc";

const initialForm: PatientFormState = {
  fullName: "",
  email: "",
  phone: "",
  age: "",
  gender: "",
  diagnosis: "",
  prostheticType: "",
  notes: "",

  conditionType: "",
  deviceType: "",
  prosthesisLevel: "",
  orthosisType: ""
};

const conditionOptions: Array<{ value: PatientConditionType; label: string }> = [
  { value: "general", label: "General" },
  { value: "amputee", label: "Amputee" },
  { value: "stroke", label: "Stroke" },
  { value: "orthopedic", label: "Orthopedic" },
  { value: "neurological", label: "Neurological" },
  { value: "prosthetic_followup", label: "Prosthetic Follow-up" }
];

const deviceOptions: Array<{ value: PatientDeviceType; label: string }> = [
  { value: "none", label: "None" },
  { value: "prosthesis", label: "Prosthesis" },
  { value: "orthosis", label: "Orthosis" },
  { value: "walker", label: "Walker" },
  { value: "cane", label: "Cane" },
  { value: "crutch", label: "Crutch" },
  { value: "wheelchair", label: "Wheelchair" }
];

const prosthesisLevelOptions: Array<{ value: ProsthesisLevel; label: string }> = [
  { value: "transtibial", label: "Transtibial" },
  { value: "transfemoral", label: "Transfemoral" },
  { value: "upper_limb", label: "Upper Limb" },
  { value: "other", label: "Other" }
];

const orthosisTypeOptions: Array<{ value: OrthosisType; label: string }> = [
  { value: "afo", label: "AFO" },
  { value: "kafo", label: "KAFO" },
  { value: "knee_brace", label: "Knee Brace" },
  { value: "spinal_orthosis", label: "Spinal Orthosis" },
  { value: "other", label: "Other" }
];

export function DoctorPatientsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [form, setForm] = useState<PatientFormState>(initialForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");
  const [diagnosisFilter, setDiagnosisFilter] = useState("all");
  const [prostheticFilter, setProstheticFilter] = useState("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPatients() {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await patientService.getPatientsByDoctorId(user.id);
      setPatients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patients.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPatients();
  }, [user?.id]);

  const diagnosisOptions = useMemo(() => {
    return Array.from(
      new Set(
        patients
          .map((patient) => patient.diagnosis?.trim())
          .filter(Boolean) as string[]
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [patients]);

  const prostheticOptions = useMemo(() => {
    return Array.from(
      new Set(
        patients
          .map((patient) => patient.prostheticType?.trim())
          .filter(Boolean) as string[]
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [patients]);

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const result = patients.filter((patient) => {
      const matchesQuery =
        !query ||
        [
          patient.fullName,
          patient.email,
          patient.phone,
          patient.diagnosis,
          patient.prostheticType,
          patient.gender,
          patient.conditionType,
          patient.deviceType,
          patient.prosthesisLevel,
          patient.orthosisType
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const normalizedGender = (patient.gender ?? "").trim().toLowerCase();

      const matchesGender =
        genderFilter === "all" ||
        (genderFilter === "unknown" && !normalizedGender) ||
        normalizedGender === genderFilter;

      const matchesDiagnosis =
        diagnosisFilter === "all" || patient.diagnosis === diagnosisFilter;

      const matchesProsthetic =
        prostheticFilter === "all" || patient.prostheticType === prostheticFilter;

      return matchesQuery && matchesGender && matchesDiagnosis && matchesProsthetic;
    });

    return result.sort((a, b) => {
      if (sortOption === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (sortOption === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      if (sortOption === "name-asc") {
        return a.fullName.localeCompare(b.fullName);
      }

      return b.fullName.localeCompare(a.fullName);
    });
  }, [patients, searchQuery, genderFilter, diagnosisFilter, prostheticFilter, sortOption]);

  async function handleCreatePatient() {
    if (!user?.id) {
      setError("Doctor session not found.");
      return;
    }

    if (!form.fullName.trim()) {
      setError("Patient full name is required.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const patientId = await patientService.createPatient({
        doctorId: user.id,
        fullName: form.fullName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender.trim() || undefined,
        diagnosis: form.diagnosis.trim() || undefined,
        prostheticType: form.prostheticType.trim() || undefined,
        notes: form.notes.trim() || undefined,

        conditionType: form.conditionType || undefined,
        deviceType: form.deviceType || undefined,
        prosthesisLevel:
          form.deviceType === "prosthesis" ? form.prosthesisLevel || undefined : undefined,
        orthosisType:
          form.deviceType === "orthosis" ? form.orthosisType || undefined : undefined,

        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      await auditService.createLog({
        actorId: user.id,
        actorRole: "doctor",
        patientId,
        actionType: "patient_created",
        title: "Patient Created",
        description: `Created patient record for ${form.fullName.trim()}.`,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      setForm(initialForm);
      await loadPatients();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create patient.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="hero-card">
        <PageHeader
          title="Patients"
          subtitle="Manage patient records, search quickly by name, and continue the full clinical workflow from one place."
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Total Patients</span>
              <strong>{patients.length}</strong>
              <span className="muted">All patients linked to your clinic account.</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Filtered Results</span>
              <strong>{filteredPatients.length}</strong>
              <span className="muted">Patients matching your current search and filters.</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Diagnosis Types</span>
              <strong>{diagnosisOptions.length}</strong>
              <span className="muted">Unique diagnoses recorded across your patients.</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Prosthetic Types</span>
              <strong>{prostheticOptions.length}</strong>
              <span className="muted">Unique prosthetic categories currently documented.</span>
            </div>
          </div>
        </div>
      </div>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="stack" style={{ gap: 6 }}>
            <h2 className="section-title">Add New Patient</h2>
            <span className="muted">
              Create a new patient record and add the essential demographic and clinical details.
            </span>
          </div>

          <div className="grid-3">
            <Input
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
            />
            <Input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            />
            <Input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            />
            <Input
              placeholder="Age"
              type="number"
              value={form.age}
              onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
            />
            <Input
              placeholder="Gender"
              value={form.gender}
              onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
            />
            <Input
              placeholder="Diagnosis"
              value={form.diagnosis}
              onChange={(e) => setForm((prev) => ({ ...prev, diagnosis: e.target.value }))}
            />
            <Input
              placeholder="Legacy Prosthetic Type"
              value={form.prostheticType}
              onChange={(e) => setForm((prev) => ({ ...prev, prostheticType: e.target.value }))}
            />
          </div>

          <div className="grid-4">
            <Select
              value={form.conditionType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  conditionType: e.target.value as PatientConditionType | ""
                }))
              }
            >
              <option value="">Condition Type</option>
              {conditionOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>

            <Select
              value={form.deviceType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  deviceType: e.target.value as PatientDeviceType | "",
                  prosthesisLevel:
                    e.target.value === "prosthesis" ? prev.prosthesisLevel : "",
                  orthosisType:
                    e.target.value === "orthosis" ? prev.orthosisType : ""
                }))
              }
            >
              <option value="">Device Type</option>
              {deviceOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>

            <Select
              value={form.prosthesisLevel}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  prosthesisLevel: e.target.value as ProsthesisLevel | ""
                }))
              }
              disabled={form.deviceType !== "prosthesis"}
            >
              <option value="">Prosthesis Level</option>
              {prosthesisLevelOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>

            <Select
              value={form.orthosisType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  orthosisType: e.target.value as OrthosisType | ""
                }))
              }
              disabled={form.deviceType !== "orthosis"}
            >
              <option value="">Orthosis Type</option>
              {orthosisTypeOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>

          <Input
            placeholder="Clinical Notes"
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          />

          {error ? <ErrorMessage message={error} /> : null}

          <div>
            <Button onClick={handleCreatePatient} disabled={saving}>
              {saving ? "Saving Patient..." : "Add Patient"}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="stack" style={{ gap: 6 }}>
            <h2 className="section-title">Patient Directory</h2>
            <span className="muted">
              Search by patient name and refine the results using diagnosis, prosthetic type, gender, and sorting options.
            </span>
          </div>

          <div className="grid-3">
            <Input
              placeholder="Search by patient name, diagnosis, prosthetic type, email, phone, condition, or device..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <Select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as GenderFilter)}
            >
              <option value="all">All Genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="unknown">Unknown</option>
            </Select>

            <Select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
            </Select>

            <Select
              value={diagnosisFilter}
              onChange={(e) => setDiagnosisFilter(e.target.value)}
            >
              <option value="all">All Diagnoses</option>
              {diagnosisOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <Select
              value={prostheticFilter}
              onChange={(e) => setProstheticFilter(e.target.value)}
            >
              <option value="all">All Prosthetic Types</option>
              {prostheticOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <div style={{ display: "flex", alignItems: "center" }}>
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchQuery("");
                  setGenderFilter("all");
                  setDiagnosisFilter("all");
                  setProstheticFilter("all");
                  setSortOption("newest");
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>

          {loading ? (
            <span className="muted">Loading patients...</span>
          ) : filteredPatients.length === 0 ? (
            <EmptyState
              title={patients.length === 0 ? "No patients yet" : "No matching patients"}
              description={
                patients.length === 0
                  ? "Add your first patient record."
                  : "Try different search terms or filters."
              }
            />
          ) : (
            <div className="stack">
              {filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="list-row"
                  style={{
                    borderRadius: 18,
                    background: "#ffffff"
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
                      <strong style={{ fontSize: 20 }}>{patient.fullName}</strong>
                      <span className="muted">{formatDate(patient.createdAt)}</span>
                    </div>

                    <div className="grid-4">
                      <div className="metric-tile" style={{ borderRadius: 16 }}>
                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Diagnosis</span>
                          <strong>{patient.diagnosis ?? "-"}</strong>
                        </div>
                      </div>

                      <div className="metric-tile" style={{ borderRadius: 16 }}>
                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Condition</span>
                          <strong>{patient.conditionType ?? "-"}</strong>
                        </div>
                      </div>

                      <div className="metric-tile" style={{ borderRadius: 16 }}>
                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Device</span>
                          <strong>{patient.deviceType ?? patient.prostheticType ?? "-"}</strong>
                        </div>
                      </div>

                      <div className="metric-tile" style={{ borderRadius: 16 }}>
                        <div className="stack" style={{ gap: 4 }}>
                          <span className="muted">Age</span>
                          <strong>{patient.age ?? "-"}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patient.id}/profile`)}>
                        Profile
                      </Button>
                      <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patient.id}/analysis`)}>
                        Analysis
                      </Button>
                      <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patient.id}/reports`)}>
                        Reports
                      </Button>
                      <Button onClick={() => navigate(`/doctor/patients/${patient.id}`)}>
                        Open Patient
                      </Button>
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