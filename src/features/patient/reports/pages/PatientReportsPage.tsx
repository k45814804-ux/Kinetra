import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { reportService } from "@/core/services/reports/ReportService";
import { analysisService } from "@/core/services/analysis/AnalysisService";
import { formatDate } from "@/core/utils/date";
import type { ClinicalReport } from "@/core/types/report.types";
import type { AnalysisSession } from "@/core/types/analysis.types";

export function PatientReportsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [reports, setReports] = useState<ClinicalReport[]>([]);
  const [sessions, setSessions] = useState<AnalysisSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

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

      const [reportData, sessionData] = await Promise.all([
        reportService.getReportsByPatient(patientRecord.id),
        analysisService.getSessionsByPatient(patientRecord.id)
      ]);

      setReports(reportData);
      setSessions(sessionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();

    return reports.filter((report) => {
      if (!value) return true;

      return [report.title, report.summary, report.recommendations]
        .filter(Boolean)
        .some((item) => String(item).toLowerCase().includes(value));
    });
  }, [reports, query]);

  const latestReport = useMemo(() => {
    if (!reports.length) return null;
    return [...reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [reports]);

  const latestSession = useMemo(() => {
    if (!sessions.length) return null;
    return [...sessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [sessions]);

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title="My Reports"
          subtitle="Access your saved clinical reports and print them whenever needed."
        />

        <div className="grid-4" style={{ marginTop: 18 }}>
          <div className="metric-tile" style={{ background: "#eff6ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Total Reports</span>
              <strong>{reports.length}</strong>
              <span className="muted">Saved patient reports</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#ecfdf5" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Latest Report</span>
              <strong>{latestReport ? formatDate(latestReport.createdAt) : "-"}</strong>
              <span className="muted">Most recent report date</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#fff7ed" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Latest Session</span>
              <strong>{latestSession ? formatDate(latestSession.createdAt) : "-"}</strong>
              <span className="muted">Most recent gait session</span>
            </div>
          </div>

          <div className="metric-tile" style={{ background: "#f5f3ff" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span className="muted">Quick Access</span>
              <strong>{latestReport?.title ?? "-"}</strong>
              <span className="muted">Latest document title</span>
            </div>
          </div>
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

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
        ) : filtered.length === 0 ? (
          <span className="muted">
            {reports.length === 0 ? "No reports available yet." : "No matching reports found."}
          </span>
        ) : (
          <div className="stack">
            {filtered
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((report) => (
                <div key={report.id} className="list-row">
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
                      <strong>{report.title}</strong>
                      <span className="badge badge-primary">{formatDate(report.createdAt)}</span>
                    </div>

                    <span className="muted">{report.summary}</span>

                    <div
                      style={{
                        border: "1px solid var(--border)",
                        borderRadius: 14,
                        padding: 14,
                        background: "#ffffff"
                      }}
                    >
                      <div className="stack" style={{ gap: 6 }}>
                        <span className="muted">Recommendations</span>
                        <strong>{report.recommendations ?? "-"}</strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <Button onClick={() => navigate(`/patient/reports/${report.id}/print`)}>
                        Print Report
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