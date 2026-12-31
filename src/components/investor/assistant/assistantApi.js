import { authStorageGet } from "../../../utils/authStorage";
import { getAiApiBase } from "../../../utils/aiApiBase";

export class AssistantApiError extends Error {
  constructor(message, { code = "unknown", status = 0 } = {}) {
    super(message);
    this.name = "AssistantApiError";
    this.code = code;
    this.status = status;
  }
}

const NETWORK_MESSAGE =
  "I can't reach the assistant right now. Check your connection and try again.";

/** AI service errors look like { error: { code, message, details } }. */
async function toApiError(response) {
  let error = {};
  try {
    error = (await response.json())?.error ?? {};
  } catch {
    /* not JSON (e.g. a proxy error page) */
  }
  const code = error.code || `http_${response.status}`;
  let message = error.message || "Something went wrong. Please try again.";
  if (response.status === 401) {
    message = "Your session has expired. Please sign in again.";
  } else if (code === "role_forbidden") {
    message = "The assistant is only available to investor accounts.";
  } else if (response.status === 429) {
    const wait = Number(error.details?.retry_after_seconds);
    message = `You're sending messages too quickly. Try again in ${
      wait > 0 ? `${wait} seconds` : "a moment"
    }.`;
  }
  return new AssistantApiError(message, { code, status: response.status });
}

async function request(path, { method = "GET", body, signal, accept } = {}) {
  const headers = { Accept: accept || "application/json" };
  const token = authStorageGet("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${getAiApiBase()}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new AssistantApiError(NETWORK_MESSAGE, { code: "network_error" });
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

/**
 * Incremental Server-Sent Events parser. Feed it decoded text chunks; events may
 * be split anywhere, including inside a CRLF pair.
 */
export function createSseParser(onEvent) {
  let buffer = "";
  return (chunk) => {
    buffer += chunk;
    let separator = /\r\n\r\n|\n\n|\r\r/.exec(buffer);
    while (separator) {
      const block = buffer.slice(0, separator.index);
      buffer = buffer.slice(separator.index + separator[0].length);

      let event = "message";
      const data = [];
      block.split(/\r\n|\n|\r/).forEach((line) => {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
        /* lines starting with ":" are keep-alive pings */
      });
      if (data.length) onEvent({ event, data: JSON.parse(data.join("\n")) });

      separator = /\r\n\r\n|\n\n|\r\r/.exec(buffer);
    }
  };
}

/**
 * POST /v1/chat/stream. Calls onEvent for start | route | tool_call | token and
 * resolves with the final ChatResponse carried by the `done` event.
 */
export async function streamChat({ message, threadId, signal, onEvent }) {
  // EventSource can't POST or send an Authorization header, so read the body directly.
  const response = await request("/v1/chat/stream", {
    method: "POST",
    accept: "text/event-stream",
    body: { message, ...(threadId ? { thread_id: threadId } : {}) },
    signal,
  });

  let result = null;
  let failure = null;
  const parse = createSseParser(({ event, data }) => {
    if (event === "done") result = data;
    else if (event === "error") {
      failure = new AssistantApiError(data.message || "Something went wrong.", {
        code: data.code,
      });
    } else onEvent({ event, data });
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parse(decoder.decode(value, { stream: true }));
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    if (!result && !failure) {
      throw new AssistantApiError(NETWORK_MESSAGE, { code: "network_error" });
    }
  }
  if (failure) throw failure;
  if (!result) {
    throw new AssistantApiError("The reply was cut off. Please try again.", {
      code: "stream_incomplete",
    });
  }
  return result;
}

/** POST /v1/resume: approve, reject or edit a pending action. */
export async function resumeAction({ threadId, approvalId, decision, edits }) {
  const response = await request("/v1/resume", {
    method: "POST",
    body: {
      thread_id: threadId,
      approval_id: approvalId,
      decision,
      ...(decision === "edit" ? { edits } : {}),
    },
  });
  return response.json();
}

export async function listThreads({ limit, offset }) {
  return (await request(`/v1/threads?limit=${limit}&offset=${offset}`)).json();
}

export async function listThreadMessages(threadId) {
  return (await request(`/v1/threads/${encodeURIComponent(threadId)}/messages`)).json();
}

export async function deleteThread(threadId) {
  await request(`/v1/threads/${encodeURIComponent(threadId)}`, { method: "DELETE" });
}
