import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import {
  gaitAnalysisService,
  type GaitAnalysisPreview,
  type Landmark as PoseLandmark
} from "@/core/services/analysis/GaitAnalysisService";
import { formatDate, nowIso } from "@/core/utils/date";
import { buildClinicalAiOutput, getPatientDeviceLabel } from "@/core/utils/clinicalAi";
import type { PatientRecord } from "@/core/types/patient.types";
import type { AnalysisSession } from "@/core/types/analysis.types";

function metricCard(title: string, value: string | number, subtitle: string, bg: string) {
  return (
    <div className="metric-tile" style={{ background: bg }}>
      <div className="stack" style={{ gap: 4 }}>
        <span className="muted">{title}</span>
        <strong>{value}</strong>
        <span className="muted">{subtitle}</span>
      </div>
    </div>
  );
}

function severityBadgeClass(severity: "low" | "moderate" | "high") {
  if (severity === "high") return "badge badge-danger";
  if (severity === "moderate") return "badge badge-warning";
  return "badge badge-success";
}

function priorityText(balance: number) {
  if (balance <= 55) return "High Priority";
  if (balance <= 70) return "Moderate Priority";
  return "Routine Follow-up";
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

export function DoctorPatientAnalysisPage() {
  const navigate = useNavigate();
  const { patientId } = useParams();
  const { user } = useAuth();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [notes, setNotes] = useState("");
  const [aiPreview, setAiPreview] = useState<GaitAnalysisPreview | null>(null);

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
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
      const [patientData, sessionData] = await Promise.all([
        patientService.getPatientById(patientId),
        analysisService.getSessionsByPatient(patientId)
      ]);

      setPatient(patientData ?? null);
      setSessions(sessionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient analysis page.");
    } finally {
      setLoading(false);
    }
  }

  function clearOverlay() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function resizeCanvasToVideo() {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;
    if (!video.videoWidth || !video.videoHeight) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  }

  function drawConnection(
    ctx: CanvasRenderingContext2D,
    landmarks: PoseLandmark[],
    a: number,
    b: number,
    canvasWidth: number,
    canvasHeight: number
  ) {
    const first = landmarks[a];
    const second = landmarks[b];

    if (!first || !second) return;

    ctx.beginPath();
    ctx.moveTo(first.x * canvasWidth, first.y * canvasHeight);
    ctx.lineTo(second.x * canvasWidth, second.y * canvasHeight);
    ctx.strokeStyle = "#00ffcc";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawPoseOverlay(landmarks: PoseLandmark[]) {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || !landmarks.length) return;

    resizeCanvasToVideo();

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const connections: Array<[number, number]> = [
      [11, 12],
      [11, 13],
      [13, 15],
      [12, 14],
      [14, 16],
      [11, 23],
      [12, 24],
      [23, 24],
      [23, 25],
      [25, 27],
      [27, 29],
      [29, 31],
      [24, 26],
      [26, 28],
      [28, 30],
      [30, 32]
    ];

    connections.forEach(([a, b]) => {
      drawConnection(ctx, landmarks, a, b, canvasWidth, canvasHeight);
    });

    landmarks.forEach((point) => {
      const visibilityOk =
        typeof point.visibility !== "number" || point.visibility >= 0.35;

      if (!visibilityOk) return;

      ctx.beginPath();
      ctx.arc(point.x * canvasWidth, point.y * canvasHeight, 4.5, 0, 2 * Math.PI);
      ctx.fillStyle = "#00ffcc";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(point.x * canvasWidth, point.y * canvasHeight, 7, 0, 2 * Math.PI);
      ctx.strokeStyle = "rgba(0, 255, 204, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  useEffect(() => {
    void loadData();

    return () => {
      if (selectedVideoUrl) {
        URL.revokeObjectURL(selectedVideoUrl);
      }
    };
  }, [patientId]);

  const latestSession = useMemo(() => {
    if (!sessions.length) return null;
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [sessions]);

  const clinicalAI = useMemo(() => {
    return buildClinicalAiOutput(patient, aiPreview);
  }, [patient, aiPreview]);

  async function handleVideoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (selectedVideoUrl) {
      URL.revokeObjectURL(selectedVideoUrl);
    }

    gaitAnalysisService.resetTimestamp();

    const nextUrl = URL.createObjectURL(file);

    setSelectedVideoUrl(nextUrl);
    setSelectedFileName(file.name);
    setAiPreview(null);
    setError(null);
    clearOverlay();
  }

  async function ensureVideoReady(video: HTMLVideoElement) {
    if (video.readyState >= 2) return;

    await new Promise<void>((resolve) => {
      const onLoaded = () => {
        video.removeEventListener("loadeddata", onLoaded);
        resolve();
      };

      video.addEventListener("loadeddata", onLoaded);
    });
  }

  async function analyzeCurrentVideoFrame() {
    if (!videoRef.current) {
      setError("Please upload a video first.");
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const video = videoRef.current;
      await ensureVideoReady(video);

      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        throw new Error("The selected video is not ready for analysis.");
      }

      gaitAnalysisService.resetTimestamp();
      clearOverlay();

      const preview = await gaitAnalysisService.analyzeVideoClip(video, {
        frameCount: 7,
        startRatio: 0.15,
        endRatio: 0.85
      });

      if (preview.landmarks?.length) {
        drawPoseOverlay(preview.landmarks);
      }

      setAiPreview(preview);
    } catch (err) {
      clearOverlay();
      setError(err instanceof Error ? err.message : "Failed to analyze the selected video.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function saveAiPreviewAsSession() {
    if (!patientId) {
      setError("Patient id is missing.");
      return;
    }

    if (!user?.id) {
      setError("Doctor id is missing.");
      return;
    }

    if (!aiPreview) {
      setError("Run AI analysis first.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const combinedNotes = [
        notes.trim(),
        `AI Preview Confidence: ${aiPreview.confidence}%`,
        `AI Priority: ${priorityText(aiPreview.balance)}`,
        `Condition Type: ${patient?.conditionType ?? "-"}`,
        `Device Type: ${getPatientDeviceLabel(patient)}`,
        `Left Knee Angle: ${aiPreview.leftKneeAngle}°`,
        `Right Knee Angle: ${aiPreview.rightKneeAngle}°`,
        `Left Hip Angle: ${aiPreview.leftHipAngle}°`,
        `Right Hip Angle: ${aiPreview.rightHipAngle}°`,
        `Left Ankle Angle: ${aiPreview.leftAnkleAngle}°`,
        `Right Ankle Angle: ${aiPreview.rightAnkleAngle}°`,
        `Pelvic Symmetry: ${aiPreview.pelvicSymmetry}/100`,
        `AI Severity: ${clinicalAI.severity}`,
        `AI Interpretation: ${clinicalAI.interpretation}`,
        `AI Recommendations: ${clinicalAI.recommendations.join(" ")}`,
        aiPreview.flags.map((flag) => `${flag.title}: ${flag.description}`).join(" | ")
      ]
        .filter(Boolean)
        .join("\n\n");

      await analysisService.createSession({
        patientId,
        doctorId: user.id,

        gaitSpeed: aiPreview.gaitSpeed,
        cadence: aiPreview.cadence,
        stepLength: aiPreview.stepLength,
        balance: aiPreview.balance,

        leftKneeAngle: aiPreview.leftKneeAngle,
        rightKneeAngle: aiPreview.rightKneeAngle,
        leftHipAngle: aiPreview.leftHipAngle,
        rightHipAngle: aiPreview.rightHipAngle,
        leftAnkleAngle: aiPreview.leftAnkleAngle,
        rightAnkleAngle: aiPreview.rightAnkleAngle,

        pelvicSymmetry: aiPreview.pelvicSymmetry,
        confidence: aiPreview.confidence,

        notes: combinedNotes,
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      await loadData();
      navigate(`/doctor/patients/${patientId}/reports`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save AI preview session.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="hero-card">
        <PageHeader
          title="AI Gait Analysis"
          subtitle={
            patient
              ? `Upload a walking video for ${patient.fullName}, run AI analysis, review the extracted clinical metrics, and save them as a structured session.`
              : "Upload a walking video, run AI analysis, and save the result as a structured clinical session."
          }
          actions={
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => navigate(`/doctor/patients/${patientId}`)}>
                Back to Patient
              </Button>
              <Button onClick={() => navigate(`/doctor/patients/${patientId}/reports`)}>
                Open Reports
              </Button>
            </div>
          }
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          {metricCard("Patient", patient?.fullName ?? "-", patient?.diagnosis ?? "No diagnosis yet", "#eff6ff")}
          {metricCard("Condition", patient?.conditionType ?? "-", getPatientDeviceLabel(patient), "#ecfdf5")}
          {metricCard("Previous Sessions", sessions.length, "Saved analysis sessions", "#fff7ed")}
          {metricCard("Latest Review", latestSession ? formatDate(latestSession.createdAt) : "-", "Most recent visit", "#f5f3ff")}
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <Card className="card-premium" style={{ borderRadius: 24 }}>
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">Clinical Context</h2>

          <div className="grid-4">
            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Condition Type</span>
                <strong>{patient?.conditionType ?? "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Device Type</span>
                <strong>{patient?.deviceType ?? "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">Prosthesis Level</span>
                <strong>{patient?.prosthesisLevel ?? "-"}</strong>
              </div>
            </div>

            <div className="metric-tile" style={{ borderRadius: 16 }}>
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
            <h2 className="section-title">Video Input</h2>

            <input
              type="file"
              accept="video/*"
              onChange={handleVideoChange}
              className="input"
            />

            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: 18,
                overflow: "hidden",
                background: "#ffffff",
                minHeight: 320,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {selectedVideoUrl ? (
                <div style={{ position: "relative", width: "100%" }}>
                  <video
                    ref={videoRef}
                    src={selectedVideoUrl}
                    controls
                    style={{ width: "100%", maxHeight: 440, background: "#000", display: "block" }}
                    onLoadedMetadata={() => {
                      resizeCanvasToVideo();
                      clearOverlay();
                    }}
                  />

                  <canvas
                    ref={canvasRef}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      pointerEvents: "none"
                    }}
                  />
                </div>
              ) : (
                <span className="muted">Upload a walking video to begin AI analysis.</span>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button onClick={analyzeCurrentVideoFrame} disabled={!selectedVideoUrl || analyzing}>
                {analyzing ? "Analyzing..." : "Run AI Analysis"}
              </Button>

              <Button variant="secondary" onClick={saveAiPreviewAsSession} disabled={!aiPreview || saving}>
                {saving ? "Saving..." : "Save as Session"}
              </Button>
            </div>

            <textarea
              className="textarea"
              placeholder="Optional doctor notes..."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">AI Preview Output</h2>

            {!aiPreview ? (
              <span className="muted">
                No AI preview yet. Upload a video and run the analysis to extract gait metrics.
              </span>
            ) : (
              <>
                <div className="grid-4">
                  {metricCard("Gait Speed", aiPreview.gaitSpeed, "Clip-based estimate", "#eff6ff")}
                  {metricCard("Cadence", aiPreview.cadence, "Temporal steps/min", "#f0fdf4")}
                  {metricCard("Step Length", aiPreview.stepLength, "Clip average", "#fff7ed")}
                  {metricCard("Balance", aiPreview.balance, priorityText(aiPreview.balance), "#f5f3ff")}
                </div>

                <div className="grid-2">
                  <div className="list-row">
                    <div className="stack" style={{ gap: 14, width: "100%" }}>
                      <strong>Joint Angles</strong>
                      <VisualBar label="Left Knee" value={aiPreview.leftKneeAngle} max={180} suffix="°" />
                      <VisualBar label="Right Knee" value={aiPreview.rightKneeAngle} max={180} suffix="°" />
                      <VisualBar label="Left Hip" value={aiPreview.leftHipAngle} max={180} suffix="°" />
                      <VisualBar label="Right Hip" value={aiPreview.rightHipAngle} max={180} suffix="°" />
                      <VisualBar label="Left Ankle" value={aiPreview.leftAnkleAngle} max={180} suffix="°" />
                      <VisualBar label="Right Ankle" value={aiPreview.rightAnkleAngle} max={180} suffix="°" />
                    </div>
                  </div>

                  <div className="list-row">
                    <div className="stack" style={{ gap: 14, width: "100%" }}>
                      <strong>Quality & Stability</strong>
                      <VisualBar label="Balance" value={aiPreview.balance} max={100} />
                      <VisualBar label="Pelvic Symmetry" value={aiPreview.pelvicSymmetry} max={100} />
                      <VisualBar label="Confidence" value={aiPreview.confidence} max={100} suffix="%" />
                      <VisualBar label="Gait Speed" value={aiPreview.gaitSpeed} max={2} />
                      <VisualBar label="Step Length" value={aiPreview.stepLength} max={1.4} />
                    </div>
                  </div>
                </div>

                <div className="stack" style={{ gap: 10 }}>
                  <strong>AI Clinical Severity</strong>
                  <div className="list-row">
                    <span className={severityBadgeClass(clinicalAI.severity)}>
                      {clinicalAI.severity.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="stack" style={{ gap: 10 }}>
                  <strong>Condition-Based Interpretation</strong>
                  <div className="list-row">
                    <span className="muted">{clinicalAI.interpretation}</span>
                  </div>
                </div>

                <div className="stack" style={{ gap: 10 }}>
                  <strong>Condition-Based Recommendations</strong>
                  <div className="list-row">
                    <div className="stack" style={{ gap: 6 }}>
                      {clinicalAI.recommendations.map((item, index) => (
                        <span key={`${item}-${index}`} className="muted">
                          {index + 1}. {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="stack" style={{ gap: 10 }}>
                  <strong>Clinical Flags</strong>

                  {aiPreview.flags.map((flag) => (
                    <div key={flag.id} className="list-row">
                      <div className="stack" style={{ gap: 8 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 12,
                            alignItems: "center",
                            flexWrap: "wrap"
                          }}
                        >
                          <strong>{flag.title}</strong>
                          <span className={severityBadgeClass(flag.severity)}>
                            {flag.severity}
                          </span>
                        </div>

                        <span className="muted">{flag.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      <Card className="card-premium">
        <div className="stack" style={{ gap: 16 }}>
          <h2 className="section-title">Previous Analysis Sessions</h2>

          {loading ? (
            <span className="muted">Loading sessions...</span>
          ) : sessions.length === 0 ? (
            <span className="muted">No saved sessions yet.</span>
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
                        <span className="muted">{session.id}</span>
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