// EchoRevive AI API client — talks to the FastAPI backend.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

const TOKEN_KEY = "echorevive-auth-token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  // Let the browser set the multipart boundary for FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.error?.message || body?.detail || detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(detail, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ── Types ──────────────────────────────────────────────────────────
export interface PipelineExecution {
  agent: string;
  status: "running" | "completed" | "failed" | "skipped";
  duration_ms: number;
  error: string | null;
  output_summary: string;
}

export interface MessageAnalysis {
  primary_intent: string;
  intent_confidence: number;
  priority: string;
  priority_confidence: number;
  priority_reasons: string[];
  urgency_score: number;
  sentiment: string;
  sentiment_score: number;
  emotion: string;
  named_entities: { name: string; type: string }[];
  key_phrases: string[];
  topics: string[];
  mentioned_dates: string[];
  summary: string;
  suggested_response: string;
  response_tone: string;
  quality_score: number;
  quality_issues: string[];
}

export interface MessageTask {
  id: string;
  message_id?: string;
  title: string;
  description?: string;
  task_type?: string;
  priority: string;
  status: string;
  due_date?: string | null;
  contact_name?: string | null;
  contact_phone?: string | null;
  extraction_confidence?: number;
  extraction_source?: string;
}

export interface VoiceMessage {
  id: string;
  audio_filename: string;
  audio_url: string;
  audio_available?: boolean;
  audio_duration: number;
  audio_format: string;
  sender_name: string | null;
  sender_phone: string | null;
  sender_email?: string | null;
  title: string | null;
  summary: string | null;
  priority: string;
  status: string;
  processing_status: string;
  processing_error: string | null;
  ai_intent: string | null;
  ai_confidence: number | null;
  ai_sentiment: string | null;
  has_tasks: boolean;
  requires_followup: boolean;
  is_important?: boolean;
  transcription: {
    text: string;
    language: string;
    confidence: number;
    engine: string;
  } | null;
  analysis: MessageAnalysis | null;
  task_count: number;
  tasks?: MessageTask[];
  created_at: string | null;
  received_at: string | null;
}

export interface DashboardStats {
  total_messages: number;
  unread_messages: number;
  critical_priority: number;
  high_priority: number;
  processing: number;
  failed: number;
  tasks_pending: number;
  tasks_done: number;
  tasks_critical: number;
  avg_confidence: number;
  priority_distribution: Record<string, number>;
  intent_distribution: Record<string, number>;
  messages_last_7_days: { date: string; count: number }[];
}

export interface GeneratedReply {
  id: string;
  message_id: string;
  reply_text: string;
  tone: string;
  language: string;
  generation_confidence: number;
  generation_model: string | null;
  delivery_status: string;
  user_rating: number | null;
  was_edited: boolean;
  created_at: string | null;
}

export interface Conversation {
  contact: string;
  message_count: number;
  last_message_at: string | null;
  unread_count: number;
  top_priority: string | null;
  open_tasks: number;
}

// ── API ────────────────────────────────────────────────────────────
export const api = {
  async healthCheck() {
    try {
      const res = await fetch(`${API_BASE_URL.replace("/api/v1", "")}/health`);
      return await res.json();
    } catch (error) {
      console.error("Health check failed:", error);
      return { status: "unhealthy", error: "Cannot connect to backend" };
    }
  },

  // ── Auth ──
  async login(email: string, password: string) {
    const body = new URLSearchParams({ username: email, password });
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) throw new ApiError("Login failed", res.status);
    const data = await res.json();
    setToken(data.access_token);
    return data;
  },

  async register(email: string, password: string, name: string) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });
  },

  async demoLogin() {
    const data = await request("/auth/demo", { method: "POST" });
    setToken(data.access_token);
    return data;
  },

  async me() {
    return request("/auth/me");
  },

  logout() {
    setToken(null);
  },

  // ── Messages ──
  async listMessages(params: {
    status?: string;
    priority?: string;
    intent?: string;
    search?: string;
    page?: number;
    page_size?: number;
  } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    return request<{ messages: VoiceMessage[]; total: number }>(
      `/messages/?${qs.toString()}`
    );
  },

  async getMessage(id: string): Promise<VoiceMessage> {
    return request(`/messages/${id}`);
  },

  async uploadMessage(
    audio: Blob | File,
    meta: {
      filename?: string;
      sender_name?: string;
      sender_phone?: string;
      sender_email?: string;
      title?: string;
      duration_seconds?: number;
    } = {}
  ) {
    const form = new FormData();
    const filename =
      meta.filename ||
      (audio instanceof File ? audio.name : `recording-${Date.now()}.webm`);
    form.append("audio", audio, filename);
    if (meta.sender_name) form.append("sender_name", meta.sender_name);
    if (meta.sender_phone) form.append("sender_phone", meta.sender_phone);
    if (meta.sender_email) form.append("sender_email", meta.sender_email);
    if (meta.title) form.append("title", meta.title);
    if (meta.duration_seconds)
      form.append("duration_seconds", String(meta.duration_seconds));
    return request<{
      success: boolean;
      message: VoiceMessage;
      pipeline: {
        total_duration_ms: number;
        tasks_created: number;
        executions: PipelineExecution[];
        error: string | null;
      };
    }>("/messages/upload", { method: "POST", body: form });
  },

  async updateMessage(id: string, body: { status?: string; is_important?: boolean }) {
    return request(`/messages/${id}`, { method: "PATCH", body: JSON.stringify(body) });
  },

  async deleteMessage(id: string) {
    return request(`/messages/${id}`, { method: "DELETE" });
  },

  audioUrl(path: string) {
    // <audio> cannot send Authorization headers, so pass the JWT as ?token=.
    const base = path.startsWith("http") ? path : `${API_BASE_URL.replace("/api/v1", "")}${path}`;
    const token = getToken();
    if (!token || base.includes("token=")) return base;
    return `${base}${base.includes("?") ? "&" : "?"}token=${encodeURIComponent(token)}`;
  },

  // ── Tasks ──
  async listTasks(params: { status?: string; priority?: string; page?: number; page_size?: number } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, String(v));
    });
    return request<{ tasks: MessageTask[]; total: number }>(`/tasks/?${qs.toString()}`);
  },

  async updateTask(id: string, body: { status?: string; priority?: string; title?: string }) {
    return request<MessageTask>(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  async createTask(body: {
    title: string;
    message_id?: string;
    description?: string;
    priority?: string;
    task_type?: string;
    due_date?: string;
  }) {
    return request<MessageTask>("/tasks/", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async deleteTask(id: string) {
    return request(`/tasks/${id}`, { method: "DELETE" });
  },

  // ── Replies ──
  async listReplies(messageId?: string) {
    const qs = messageId ? `?message_id=${messageId}` : "";
    return request<{ replies: GeneratedReply[]; total: number }>(`/replies/${qs}`);
  },

  async generateReply(messageId: string, tone = "professional", language = "en") {
    return request<{ reply: GeneratedReply; is_demo: boolean }>("/replies/generate", {
      method: "POST",
      body: JSON.stringify({ message_id: messageId, tone, language }),
    });
  },

  async updateReply(id: string, body: { reply_text?: string; delivery_status?: string; user_rating?: number }) {
    return request<GeneratedReply>(`/replies/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  },

  // ── Dashboard ──
  async dashboardStats(): Promise<DashboardStats> {
    return request("/dashboard/stats");
  },

  async recentMessages(limit = 10) {
    return request<{ messages: any[] }>(`/dashboard/recent?limit=${limit}`);
  },

  async analytics() {
    return request<{
      total_messages: number;
      processed_messages: number;
      failed_messages: number;
      processing_success_rate: number;
      task_total: number;
      task_done: number;
      task_completion_rate: number;
      avg_audio_duration_seconds: number;
      sentiment_distribution: Record<string, number>;
      status_distribution: Record<string, number>;
      messages_last_30_days: { date: string; count: number }[];
    }>("/dashboard/analytics");
  },

  // ── Agents ──
  async agentStatus() {
    return request<{
      agents: {
        id: string;
        name: string;
        description: string;
        status: string;
        configured: boolean;
        model: string | null;
        note: string | null;
      }[];
      pipeline: string;
    }>("/agents/status");
  },

  async agentExecutions(limit = 20) {
    return request<{
      executions: {
        message_id: string;
        sender: string;
        priority: string;
        intent: string;
        status: string;
        summary: string | null;
        created_at: string | null;
        agents: {
          agent: string;
          status: string;
          duration_ms: number;
          model: string | null;
          error: string | null;
          output_preview: unknown;
        }[];
      }[];
      total: number;
    }>(`/agents/executions?limit=${limit}`);
  },

  // ── Memory search ──
  async searchMemory(q: string, limit = 20) {
    return request<{
      query: string;
      results: {
        id: string;
        contact: string;
        title: string | null;
        summary: string | null;
        priority: string;
        ai_intent: string | null;
        transcript_snippet: string | null;
        created_at: string | null;
      }[];
      total: number;
    }>(`/conversations/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  },

  async getConversation(contact: string) {
    return request<{ contact: string; messages: any[]; total: number }>(
      `/conversations/${encodeURIComponent(contact)}`
    );
  },

  // ── Conversations ──
  async listConversations(page = 1) {
    return request<{ conversations: Conversation[]; total: number }>(
      `/conversations/?page=${page}`
    );
  },
};

export default api;
