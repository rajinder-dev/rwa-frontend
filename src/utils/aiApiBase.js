/**
 * Base URL of the RWA Agentic AI service (Python / FastAPI).
 * Development falls back to the local service. A production build without
 * REACT_APP_AI_API_URL returns "" and the assistant is not rendered.
 */
export function getAiApiBase() {
  const raw = (process.env.REACT_APP_AI_API_URL || "").trim();
  const base = raw.replace(/^(['"])(.*)\1$/, "$2").trim().replace(/\/+$/, "");
  if (base) return base;
  return process.env.NODE_ENV === "production" ? "" : "http://localhost:8000";
}
