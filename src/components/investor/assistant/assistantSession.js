import { jwtDecode } from "jwt-decode";
import {
  ASSISTANT_SESSION_KEY,
  authStorageGet,
  authStorageSet,
} from "../../../utils/authStorage";

/**
 * Remembers this tab's open conversation and undecided approvals across a reload.
 * Tied to the signed-in user, so another account never sees it.
 */
function currentUserId() {
  try {
    return String(jwtDecode(authStorageGet("token")).id ?? "");
  } catch {
    return "";
  }
}

export function readSession() {
  const empty = { threadId: null, pending: {} };
  try {
    const saved = JSON.parse(authStorageGet(ASSISTANT_SESSION_KEY));
    if (!saved || saved.userId !== currentUserId()) return empty;
    return { threadId: saved.threadId ?? null, pending: saved.pending ?? {} };
  } catch {
    return empty;
  }
}

function write(session) {
  authStorageSet(ASSISTANT_SESSION_KEY, JSON.stringify({ ...session, userId: currentUserId() }));
}

export function saveThread(threadId) {
  write({ ...readSession(), threadId });
}

export function savePending(threadId, interrupt) {
  if (!threadId) return;
  const session = readSession();
  const pending = { ...session.pending };
  if (interrupt) pending[threadId] = interrupt;
  else delete pending[threadId];
  write({ ...session, pending });
}
