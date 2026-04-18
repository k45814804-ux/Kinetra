import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { useAuth } from "@/shared/hooks/useAuth";
import { patientService } from "@/core/services/patients/PatientService";
import { chatService } from "@/core/services/chat/ChatService";
import { formatDate, nowIso } from "@/core/utils/date";
import type { PatientRecord } from "@/core/types/patient.types";

type LooseThread = {
  id: string;
  doctorId?: string;
  patientId?: string;
  updatedAt?: string;
};

type LooseMessage = {
  id: string;
  threadId?: string;
  senderId?: string;
  senderRole?: string;
  text?: string;
  createdAt?: string;
  updatedAt?: string;
};

type DoctorChatApi = {
  getThreadsByDoctor: (doctorId: string) => Promise<unknown[]>;
  getMessagesByThread: (threadId: string) => Promise<unknown[]>;
  getOrCreateThread: (payload: Record<string, unknown>) => Promise<unknown>;
  sendMessage: (payload: Record<string, unknown>) => Promise<void>;
};

function normalizeThread(value: unknown): LooseThread | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const id =
    typeof record.id === "string"
      ? record.id
      : typeof record.threadId === "string"
      ? record.threadId
      : "";

  if (!id) return null;

  return {
    id,
    doctorId: typeof record.doctorId === "string" ? record.doctorId : undefined,
    patientId: typeof record.patientId === "string" ? record.patientId : undefined,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : undefined
  };
}

function normalizeMessage(value: unknown): LooseMessage | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id : "";

  if (!id) return null;

  return {
    id,
    threadId: typeof record.threadId === "string" ? record.threadId : undefined,
    senderId: typeof record.senderId === "string" ? record.senderId : undefined,
    senderRole: typeof record.senderRole === "string" ? record.senderRole : undefined,
    text: typeof record.text === "string" ? record.text : "",
    createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : undefined
  };
}

function messageBubbleClass(isOwn: boolean) {
  return isOwn ? "badge badge-primary" : "badge badge-success";
}

const chatApi = chatService as unknown as DoctorChatApi;

export function DoctorChatPage() {
  const { user } = useAuth();

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [threads, setThreads] = useState<LooseThread[]>([]);
  const [messages, setMessages] = useState<LooseMessage[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
  const [selectedThread, setSelectedThread] = useState<LooseThread | null>(null);
  const [draft, setDraft] = useState("");
  const [patientQuery, setPatientQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refreshThreads(doctorId: string): Promise<LooseThread[]> {
    const rawThreads = await chatApi.getThreadsByDoctor(doctorId);
    const normalized = rawThreads.map(normalizeThread).filter(Boolean) as LooseThread[];
    setThreads(normalized);
    return normalized;
  }

  async function loadMessagesForThread(threadId: string) {
    const rawMessages = await chatApi.getMessagesByThread(threadId);
    const normalized = rawMessages.map(normalizeMessage).filter(Boolean) as LooseMessage[];
    setMessages(normalized);
  }

  async function loadData() {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const [patientData, normalizedThreads] = await Promise.all([
        patientService.getPatientsByDoctorId(user.id),
        refreshThreads(user.id)
      ]);

      setPatients(patientData);

      if (selectedPatient?.id) {
        const matchedThread = normalizedThreads.find((item) => item.patientId === selectedPatient.id) ?? null;
        setSelectedThread(matchedThread);

        if (matchedThread?.id) {
          await loadMessagesForThread(matchedThread.id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load doctor chat.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    async function loadSelectedMessages() {
      if (!selectedThread?.id) {
        setMessages([]);
        return;
      }

      try {
        await loadMessagesForThread(selectedThread.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load messages.");
      }
    }

    void loadSelectedMessages();
  }, [selectedThread?.id]);

  const filteredPatients = useMemo(() => {
    const value = patientQuery.trim().toLowerCase();

    return patients.filter((patient) => {
      if (!value) return true;

      return [patient.fullName, patient.email, patient.diagnosis]
        .filter(Boolean)
        .some((item) => String(item).toLowerCase().includes(value));
    });
  }, [patients, patientQuery]);

  async function openPatientThread(patient: PatientRecord) {
    if (!user?.id) return;

    setSelectedPatient(patient);
    setError(null);

    try {
      await chatApi.getOrCreateThread({
        doctorId: user.id,
        patientId: patient.id,
        doctorName: user.fullName || user.email || "Doctor",
        patientName: patient.fullName
      });

      const refreshedThreads = await refreshThreads(user.id);
      const matchedThread = refreshedThreads.find((item) => item.patientId === patient.id) ?? null;

      if (!matchedThread?.id) {
        throw new Error("Failed to locate the patient thread after creation.");
      }

      setSelectedThread(matchedThread);
      await loadMessagesForThread(matchedThread.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to open thread.");
      setSelectedThread(null);
      setMessages([]);
    }
  }

  async function sendMessage() {
    if (!user?.id || !selectedThread?.id || !selectedPatient?.id) return;
    if (!draft.trim()) return;

    setSending(true);
    setError(null);

    try {
      await chatApi.sendMessage({
        threadId: selectedThread.id,
        senderId: user.id,
        senderRole: "doctor",
        receiverId: selectedPatient.id,
        text: draft.trim(),
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      await Promise.all([
        loadMessagesForThread(selectedThread.id),
        refreshThreads(user.id)
      ]);

      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="stack">
      <div className="hero-card">
        <PageHeader
          title="Doctor Chat"
          subtitle="Communicate with linked patients through a clean clinical messaging workspace."
        />
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      <div className="grid-2" style={{ gridTemplateColumns: "360px 1fr" }}>
        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="section-title">Patients</h2>

            <Input
              placeholder="Search patient..."
              value={patientQuery}
              onChange={(e) => setPatientQuery(e.target.value)}
            />

            {loading ? (
              <span className="muted">Loading patients...</span>
            ) : filteredPatients.length === 0 ? (
              <span className="muted">No patients found.</span>
            ) : (
              <div className="stack">
                {filteredPatients.map((patient) => {
                  const thread = threads.find((item) => item.patientId === patient.id);
                  const isActive = selectedPatient?.id === patient.id;

                  return (
                    <button
                      key={patient.id}
                      type="button"
                      className="list-row"
                      onClick={() => openPatientThread(patient)}
                      style={{
                        textAlign: "left",
                        border: isActive ? "1px solid #bfdbfe" : "1px solid var(--border)",
                        background: isActive ? "#eff6ff" : "#ffffff"
                      }}
                    >
                      <div className="stack" style={{ gap: 6 }}>
                        <strong>{patient.fullName}</strong>
                        <span className="muted">{patient.diagnosis ?? "No diagnosis"}</span>
                        <span className="muted">
                          {thread?.updatedAt ? `Last activity: ${formatDate(thread.updatedAt)}` : "No thread yet"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        <Card className="card-premium">
          <div className="stack" style={{ gap: 16 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
                alignItems: "center"
              }}
            >
              <div className="stack" style={{ gap: 4 }}>
                <h2 className="section-title" style={{ margin: 0 }}>
                  {selectedPatient ? selectedPatient.fullName : "Conversation"}
                </h2>
                <span className="muted">
                  {selectedPatient
                    ? selectedPatient.diagnosis ?? "Patient conversation"
                    : "Select a patient to start messaging"}
                </span>
              </div>

              {selectedThread ? <span className="badge badge-primary">Thread active</span> : null}
            </div>

            <div
              style={{
                minHeight: 380,
                maxHeight: 520,
                overflowY: "auto",
                border: "1px solid var(--border)",
                borderRadius: 18,
                padding: 16,
                background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)"
              }}
            >
              {!selectedThread ? (
                <span className="muted">Open a patient thread to view messages.</span>
              ) : messages.length === 0 ? (
                <span className="muted">No messages yet. Start the conversation.</span>
              ) : (
                <div className="stack" style={{ gap: 12 }}>
                  {messages.map((message) => {
                    const isOwn = message.senderRole === "doctor";

                    return (
                      <div
                        key={message.id}
                        style={{
                          display: "flex",
                          justifyContent: isOwn ? "flex-end" : "flex-start"
                        }}
                      >
                        <div
                          style={{
                            maxWidth: "76%",
                            border: "1px solid var(--border)",
                            borderRadius: 16,
                            padding: 14,
                            background: isOwn ? "#eff6ff" : "#f0fdf4"
                          }}
                        >
                          <div className="stack" style={{ gap: 6 }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 8,
                                alignItems: "center",
                                flexWrap: "wrap"
                              }}
                            >
                              <span className={messageBubbleClass(isOwn)}>
                                {isOwn ? "Doctor" : "Patient"}
                              </span>
                              <span className="muted">
                                {message.createdAt ? formatDate(message.createdAt) : "-"}
                              </span>
                            </div>

                            <strong style={{ whiteSpace: "pre-wrap" }}>{message.text ?? ""}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="stack" style={{ gap: 10 }}>
              <textarea
                className="textarea"
                placeholder="Write a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={!selectedThread}
              />

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Button onClick={sendMessage} disabled={!selectedThread || !draft.trim() || sending}>
                  {sending ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}