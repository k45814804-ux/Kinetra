import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/hooks/useAuth";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Select } from "@/shared/components/ui/Select";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";

type AuthMode = "login" | "register";

function routeByRole(role?: string) {
  return role === "patient" ? "/patient/dashboard" : "/doctor/dashboard";
}

export function AuthPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [role, setRole] = useState<"doctor" | "patient">("doctor");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLogin = mode === "login";
  const title = useMemo(() => (isLogin ? "Welcome back" : "Create your account"), [isLogin]);
  const subtitle = useMemo(
    () =>
      isLogin
        ? "Sign in to access patient management, gait analysis, reporting, and rehabilitation workflow."
        : "Create a secure clinic account to start managing patients, reports, and rehabilitation plans.",
    [isLogin]
  );

  async function handleSubmit() {
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password.");
      return;
    }

    if (!isLogin) {
      if (!fullName.trim()) {
        setError("Please enter full name.");
        return;
      }

      if (!dateOfBirth.trim()) {
        setError("Please enter date of birth.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);

    try {
      if (isLogin) {
        const user = await signIn(email.trim(), password);
        navigate(routeByRole(user.role), { replace: true });
      } else {
        const user = await signUp({
          fullName: fullName.trim(),
          email: email.trim(),
          dateOfBirth,
          role,
          password
        });

        navigate(routeByRole(user.role ?? role), { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top left, rgba(59,130,246,0.12) 0%, rgba(255,255,255,0) 35%), linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%)",
        padding: 24,
        display: "grid",
        alignItems: "center"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1280,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1.15fr 0.85fr",
          gap: 28,
          alignItems: "stretch"
        }}
      >
        <section
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #eef4ff 100%)",
            border: "1px solid #dbe5f0",
            borderRadius: 32,
            padding: 40,
            boxShadow: "0 24px 70px rgba(15, 23, 42, 0.08)",
            minHeight: 720,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "inline-flex",
                width: "fit-content",
                alignItems: "center",
                gap: 10,
                padding: "10px 16px",
                borderRadius: 999,
                border: "1px solid #bfdbfe",
                background: "#eff6ff",
                color: "#1d4ed8",
                fontWeight: 700,
                fontSize: 14
              }}
            >
              Kinetra MedTech Platform
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 62,
                  lineHeight: 1.02,
                  letterSpacing: "-0.04em",
                  color: "#0f172a",
                  maxWidth: 760
                }}
              >
                Smart Prosthetics
                <br />
                & Gait Analysis Platform
              </h1>

              <p
                style={{
                  margin: 0,
                  maxWidth: 760,
                  fontSize: 20,
                  lineHeight: 1.7,
                  color: "#64748b"
                }}
              >
                A clinic-grade digital workspace for patient management, objective gait
                analysis, rehabilitation planning, exercise adherence, and printable clinical
                reports.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 18,
                marginTop: 10
              }}
            >
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #dbe5f0",
                  borderRadius: 24,
                  padding: 24,
                  minHeight: 180
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <strong style={{ fontSize: 30, color: "#0f172a" }}>Objective Analysis</strong>
                  <span style={{ color: "#64748b", lineHeight: 1.7, fontSize: 17 }}>
                    Structured gait metrics, analysis sessions, clinical observations, and
                    review-ready documentation.
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #dbe5f0",
                  borderRadius: 24,
                  padding: 24,
                  minHeight: 180
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <strong style={{ fontSize: 30, color: "#0f172a" }}>Printable Reports</strong>
                  <span style={{ color: "#64748b", lineHeight: 1.7, fontSize: 17 }}>
                    Professional clinic-ready reports for patient follow-up, progress review,
                    and documentation.
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #dbe5f0",
                  borderRadius: 24,
                  padding: 24,
                  minHeight: 180
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <strong style={{ fontSize: 30, color: "#0f172a" }}>Rehab Tracking</strong>
                  <span style={{ color: "#64748b", lineHeight: 1.7, fontSize: 17 }}>
                    Exercises, adherence, progress monitoring, reminders, and coordinated
                    doctor-patient workflow.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 16,
              marginTop: 28
            }}
          >
            <div
              style={{
                padding: 20,
                borderRadius: 22,
                background: "rgba(255,255,255,0.85)",
                border: "1px solid #dbe5f0"
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ color: "#64748b", fontSize: 14, fontWeight: 700 }}>
                  CLINICAL WORKFLOW
                </span>
                <strong style={{ fontSize: 22, color: "#0f172a" }}>Patients, analysis, reports</strong>
              </div>
            </div>

            <div
              style={{
                padding: 20,
                borderRadius: 22,
                background: "rgba(255,255,255,0.85)",
                border: "1px solid #dbe5f0"
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ color: "#64748b", fontSize: 14, fontWeight: 700 }}>
                  REHABILITATION
                </span>
                <strong style={{ fontSize: 22, color: "#0f172a" }}>Exercise plans & adherence</strong>
              </div>
            </div>

            <div
              style={{
                padding: 20,
                borderRadius: 22,
                background: "rgba(255,255,255,0.85)",
                border: "1px solid #dbe5f0"
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ color: "#64748b", fontSize: 14, fontWeight: 700 }}>
                  DOCUMENTATION
                </span>
                <strong style={{ fontSize: 22, color: "#0f172a" }}>Clinic-ready reporting</strong>
              </div>
            </div>
          </div>
        </section>

        <section
          style={{
            display: "grid",
            alignItems: "center"
          }}
        >
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #dbe5f0",
              borderRadius: 32,
              padding: 34,
              boxShadow: "0 24px 70px rgba(15, 23, 42, 0.1)",
              maxWidth: 520,
              width: "100%",
              margin: "0 auto"
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div
                style={{
                  display: "inline-flex",
                  gap: 10,
                  padding: 6,
                  borderRadius: 18,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  width: "fit-content"
                }}
              >
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  style={{
                    border: "none",
                    cursor: "pointer",
                    padding: "14px 22px",
                    borderRadius: 14,
                    fontWeight: 800,
                    fontSize: 17,
                    color: isLogin ? "#ffffff" : "#1d4ed8",
                    background: isLogin ? "linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)" : "transparent",
                    boxShadow: isLogin ? "0 12px 24px rgba(37, 99, 235, 0.22)" : "none"
                  }}
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => setMode("register")}
                  style={{
                    border: "none",
                    cursor: "pointer",
                    padding: "14px 22px",
                    borderRadius: 14,
                    fontWeight: 800,
                    fontSize: 17,
                    color: !isLogin ? "#ffffff" : "#1d4ed8",
                    background: !isLogin ? "linear-gradient(180deg, #3b82f6 0%, #2563eb 100%)" : "transparent",
                    boxShadow: !isLogin ? "0 12px 24px rgba(37, 99, 235, 0.22)" : "none"
                  }}
                >
                  Register
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 42,
                    lineHeight: 1.1,
                    color: "#0f172a",
                    letterSpacing: "-0.03em"
                  }}
                >
                  {title}
                </h2>

                <p
                  style={{
                    margin: 0,
                    color: "#64748b",
                    fontSize: 17,
                    lineHeight: 1.7
                  }}
                >
                  {subtitle}
                </p>
              </div>

              {error ? <ErrorMessage message={error} /> : null}

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {!isLogin ? (
                  <>
                    <Input
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />

                    <Input
                      placeholder="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                    />

                    <Select value={role} onChange={(e) => setRole(e.target.value as "doctor" | "patient")}>
                      <option value="doctor">Doctor</option>
                      <option value="patient">Patient</option>
                    </Select>

                    <Input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <Input
                      type="password"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </>
                ) : (
                  <>
                    <Input
                      placeholder="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </>
                )}

                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting
                    ? isLogin
                      ? "Signing in..."
                      : "Creating account..."
                    : isLogin
                      ? "Login"
                      : "Create Account"}
                </Button>
              </div>

              <div
                style={{
                  marginTop: 6,
                  paddingTop: 18,
                  borderTop: "1px solid #e2e8f0",
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 14
                }}
              >
                <div
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 18,
                    padding: 18,
                    background: "#f8fbff"
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#64748b" }}>
                      FOR CLINICIANS
                    </span>
                    <strong style={{ fontSize: 18, color: "#0f172a" }}>
                      Structured patient workflow
                    </strong>
                  </div>
                </div>

                <div
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 18,
                    padding: 18,
                    background: "#f8fbff"
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#64748b" }}>
                      FOR PATIENTS
                    </span>
                    <strong style={{ fontSize: 18, color: "#0f172a" }}>
                      Reports, progress, and exercises
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}