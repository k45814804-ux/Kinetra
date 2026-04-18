import { useEffect, useState } from "react";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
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
  senderRole?: string;
  text?: string;
  createdAt?: string;
};

type PatientChatApi = {
  getThreadsByPatient: (patientId: string) => Promise<unknown[]>;
  getMessagesByThread: (threadId: string) => Promise<unknown[]>;
  sendMessage: (payload: Record<string, unknown>) => Promise<void>;
};

const chatApi = chatService as unknown as PatientChatApi;

function normalizeThread(value: unknown): LooseThread | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id : "";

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
    senderRole: typeof record.senderRole === "string" ? record.senderRole : undefined,
    text: typeof record.text === "string" ? record.text : "",
    createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined
  };
}

function messageBubbleClass(isOwn: boolean) {
  return isOwn ? "badge badge-success" : "badge badge-primary";
}

export function PatientChatPage() {
  const { user } = useAuth();

  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [thread, setThread] = useState<LooseThread | null>(null);
  const [messages, setMessages] = useState<LooseMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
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

      setPatient(patientRecord);

      const rawThreads = await chatApi.getThreadsByPatient(patientRecord.id);
      const threadData = rawThreads.map(normalizeThread).filter(Boolean) as LooseThread[];
      const firstThread = threadData[0] ?? null;

      setThread(firstThread);

      if (firstThread?.id) {
        const messageData = await chatApi.getMessagesByThread(firstThread.id);
        setMessages(messageData.map(normalizeMessage).filter(Boolean) as LooseMessage[]);
      } else {
        setMessages([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patient chat.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [user?.id]);

  async function sendMessage() {
    if (!user?.id || !patient?.id || !thread?.id) return;
    if (!draft.trim()) return;

    setSending(true);
    setError(null);

    try {
      await chatApi.sendMessage({
        threadId: thread.id,
        senderId: patient.id,
        senderRole: "patient",
        receiverId: thread.doctorId,
        text: draft.trim(),
        createdAt: nowIso(),
        updatedAt: nowIso()
      });

      const data = await chatApi.getMessagesByThread(thread.id);
      setMessages(data.map(normalizeMessage).filter(Boolean) as LooseMessage[]);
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
          title="My Chat"
          subtitle="Secure communication with your doctor in a clear and simple conversation view."
        />
      </div>

      {error ? <ErrorMessage message={error} /> : null}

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
                {thread ? "Doctor Conversation" : "Conversation"}
              </h2>
              <span className="muted">
                {thread ? `Linked doctor id: ${thread.doctorId ?? "-"}` : "No conversation thread yet."}
              </span>
            </div>

            {thread ? <span className="badge badge-success">Connected</span> : null}
          </div>

          <div
            style={{
              minHeight: 420,
              maxHeight: 560,
              overflowY: "auto",
              border: "1px solid var(--border)",
              borderRadius: 18,
              padding: 16,
              background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)"
            }}
          >
            {loading ? (
              <span className="muted">Loading conversation...</span>
            ) : !thread ? (
              <span className="muted">No chat thread available yet.</span>
            ) : messages.length === 0 ? (
              <span className="muted">No messages yet. Start the conversation.</span>
            ) : (
              <div className="stack" style={{ gap: 12 }}>
                {messages.map((message) => {
                  const isOwn = message.senderRole === "patient";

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
                          background: isOwn ? "#f0fdf4" : "#eff6ff"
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
                              {isOwn ? "You" : "Doctor"}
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
              placeholder="Write a message to your doctor..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!thread}
            />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button onClick={sendMessage} disabled={!thread || !draft.trim() || sending}>
                {sending ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}