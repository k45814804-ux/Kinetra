import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { patientService } from "@/core/services/patients/PatientService";
import { userService } from "@/core/services/users/UserService";
import { useAuth } from "@/shared/hooks/useAuth";
import { canAccessPatientRecord } from "@/core/guards/permission.guard";
import type { PatientRecord } from "@/core/types/patient.types";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { formatDate } from "@/core/utils/date";

function getPrimaryDeviceLabel(patient: PatientRecord | null) {
  if (!patient) return "-";

  if (patient.deviceType) return patient.deviceType;
  if (patient.prostheticType) return patient.prostheticType;

  return "-";
}

export function DoctorPatientDetailsPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [linkEmail, setLinkEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);

  const mappedUserProfile = useMemo(() => {
    if (!user) return null;

    return {
      id: user.id,
      fullName: user.fullName ?? "",
      email: user.email ?? "",
      role: user.role ?? "doctor",
      isActive: true,
      createdAt: "",
      updatedAt: ""
    };
  }, [user]);

  async function loadPatient() {
    if (!patientId) {
      setError("Patient id is missing.");
      setLoading(false);
      return;
    }

    if (!mappedUserProfile) {
      setError("User not authenticated.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await patientService.getPatientById(patientId);

      if (!result) {
        setError("Patient not found.");
        setPatient(null);
        return;
      }

      const allowed = canAccessPatientRecord(
        mappedUserProfile,
        result.userId,
        result.doctorId
      );

      if (!allowed) {
        setError("You do not have permission to access this patient.");
        setPatient(null);
        return;
      }

      setPatient(result);
      setLinkEmail(result.email ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (mappedUserProfile) {
      void loadPatient();
    } else {
      setLoading(false);
    }
  }, [patientId, mappedUserProfile]);

  async function handleLinkPatientAccount() {
    if (!patient?.id) {
      setLinkMessage("Patient record not found.");
      return;
    }

    if (!linkEmail.trim()) {
      setLinkMessage("Enter a patient account email first.");
      return;
    }

    setLinking(true);
    setLinkMessage(null);

    try {
      const foundUser = await userService.getPatientUserByEmail(linkEmail.trim());

      if (!foundUser) {
        setLinkMessage("No patient account found with this email.");
        return;
      }

      await patientService.linkPatientToUser(patient.id, foundUser.id);
      await loadPatient();
      setLinkMessage("Patient account linked successfully.");
    } catch (err) {
      setLinkMessage(
        err instanceof Error ? err.message : "Failed to link patient account."
      );
    } finally {
      setLinking(false);
    }
  }

  if (loading) {
    return <div className="card">Loading patient details...</div>;
  }

  if (error) {
    return (
      <div className="stack">
        <Button variant="secondary" onClick={() => navigate("/doctor/patients")}>
          Back to Patients
        </Button>
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="stack">
        <Button variant="secondary" onClick={() => navigate("/doctor/patients")}>
          Back to Patients
        </Button>
        <div className="card">No patient data found.</div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="hero-card">
        <PageHeader
          title={patient.fullName}
          subtitle="Patient details overview"
          actions={
            <Button variant="secondary" onClick={() => navigate("/doctor/patients")}>
              Back
            </Button>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Diagnosis</span>
              <strong>{patient.diagnosis || "-"}</strong>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Condition Type</span>
              <strong>{patient.conditionType || "-"}</strong>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Device Type</span>
              <strong>{getPrimaryDeviceLabel(patient)}</strong>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Created</span>
              <strong>{formatDate(patient.createdAt)}</strong>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Button onClick={() => navigate(`/doctor/patients/${patient.id}/analysis`)}>
          Open Analysis
        </Button>
        <Button
          variant="secondary"
          onClick={() => navigate(`/doctor/patients/${patient.id}/reports`)}
        >
          Open Reports
        </Button>
        <Button
          variant="secondary"
          onClick={() => navigate(`/doctor/patients/${patient.id}/exercises`)}
        >
          Open Exercises
        </Button>
        <Button
          variant="secondary"
          onClick={() => navigate(`/doctor/patients/${patient.id}/progress`)}
        >
          Open Progress
        </Button>
      </div>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">Clinical Classification</h2>

          <div className="grid-4">
            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Condition Type</span>
                <strong>{patient.conditionType || "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Device Type</span>
                <strong>{patient.deviceType || "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Prosthesis Level</span>
                <strong>{patient.prosthesisLevel || "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Orthosis Type</span>
                <strong>{patient.orthosisType || "-"}</strong>
              </div>
            </div>
          </div>

          <div className="list-row" style={{ borderRadius: 18 }}>
            <div className="stack" style={{ gap: 6 }}>
              <strong>Legacy Prosthetic Type</strong>
              <span className="muted">
                {patient.prostheticType || "No legacy prosthetic type recorded."}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack">
          <strong>Link Patient Account</strong>

          <Input
            placeholder="Patient account email"
            type="email"
            value={linkEmail}
            onChange={(e) => setLinkEmail(e.target.value)}
          />

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <Button variant="secondary" onClick={handleLinkPatientAccount} disabled={linking}>
              {linking ? "Linking..." : "Link Patient Account"}
            </Button>

            <span className="muted">
              Linked User ID: {patient.userId ?? "Not linked yet"}
            </span>
          </div>

          {linkMessage ? <span className="muted">{linkMessage}</span> : null}
        </div>
      </Card>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack">
          <strong>Basic Information</strong>

          <div className="grid-3">
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Full Name</span>
              <strong>{patient.fullName}</strong>
            </div>

            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Email</span>
              <strong>{patient.email || "-"}</strong>
            </div>

            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Phone</span>
              <strong>{patient.phone || "-"}</strong>
            </div>

            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Age</span>
              <strong>{patient.age ?? "-"}</strong>
            </div>

            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Gender</span>
              <strong>{patient.gender || "-"}</strong>
            </div>

            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Doctor Id</span>
              <strong>{patient.doctorId}</strong>
            </div>
          </div>
        </div>
      </Card>

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack">
          <strong>Clinical Notes</strong>
          <span className="muted">{patient.notes || "No notes added yet."}</span>
        </div>
      </Card>
    </div>
  );
}