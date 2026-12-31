import { useCallback, useEffect, useReducer, useRef } from "react";
import { useDispatch } from "react-redux";
import { authApi } from "../../../redux/api/authApi";
import { generateUniqueId } from "../../../utils/generateUniqueId";
import { listThreadMessages, resumeAction, streamChat } from "./assistantApi";
import {
  approvalOutcome,
  assistantReducer,
  fromHistory,
  initialState,
  isExpired,
} from "./assistantState";
import { readSession, savePending, saveThread } from "./assistantSession";

/** Pages showing data an approved action may have changed. */
const REFRESH_TAGS = {
  invest_in_asset: ["InvestorHoldings"],
  apply_loan: ["InvestorLoans"],
};

export function useAssistantChat() {
  const appDispatch = useDispatch();
  const [state, dispatch] = useReducer(assistantReducer, initialState);
  const streamRef = useRef(null);
  const loadRef = useRef(0);

  const deciding = state.messages.some((m) => m.approval?.state === "submitting");

  const abandonStream = useCallback(() => {
    const controller = streamRef.current;
    streamRef.current = null;
    controller?.abort();
  }, []);

  useEffect(() => abandonStream, [abandonStream]);

  const newChat = useCallback(() => {
    abandonStream();
    loadRef.current += 1;
    saveThread(null);
    dispatch({ type: "reset" });
  }, [abandonStream]);

  const openThread = useCallback(
    async (threadId) => {
      abandonStream();
      const load = (loadRef.current += 1);
      dispatch({ type: "loadStart", threadId });
      try {
        const rows = await listThreadMessages(threadId);
        if (load !== loadRef.current) return;
        const interrupt = readSession().pending[threadId];
        const live = interrupt && !isExpired(interrupt) ? interrupt : null;
        if (interrupt && !live) savePending(threadId, null);
        saveThread(threadId);
        dispatch({ type: "loadDone", messages: fromHistory(rows, live) });
      } catch (error) {
        if (load !== loadRef.current) return;
        if (error.status === 404) {
          savePending(threadId, null);
          newChat();
          return;
        }
        dispatch({
          type: "loadDone",
          messages: [
            {
              id: generateUniqueId(),
              role: "assistant",
              content: "",
              steps: [],
              agents: [],
              error: { message: error.message, status: error.status, retryThread: threadId },
            },
          ],
        });
      }
    },
    [abandonStream, newChat]
  );

  /** Reopens this tab's conversation after a page reload. */
  const restore = useCallback(() => {
    const { threadId } = readSession();
    if (threadId) openThread(threadId);
  }, [openThread]);

  const send = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text || state.busy || state.loading) return;

      const controller = new AbortController();
      streamRef.current = controller;
      const isCurrent = () => streamRef.current === controller;
      const id = generateUniqueId();
      dispatch({ type: "send", text, userId: generateUniqueId(), replyId: id });

      try {
        const response = await streamChat({
          message: text,
          threadId: state.threadId,
          signal: controller.signal,
          onEvent: ({ event, data }) => {
            if (!isCurrent()) return;
            if (event === "start") {
              saveThread(data.thread_id);
              savePending(data.thread_id, null);
            }
            dispatch({ type: "streamEvent", id, event, data });
          },
        });
        if (!isCurrent()) return;
        savePending(response.thread_id, response.interrupt);
        dispatch({ type: "done", id, response });
      } catch (error) {
        if (!isCurrent()) return;
        const stopped = error.name === "AbortError";
        dispatch({
          type: "failed",
          id,
          stopped,
          error: stopped
            ? null
            : { message: error.message, status: error.status, retryText: text },
        });
      }
    },
    [state.busy, state.loading, state.threadId]
  );

  const stop = useCallback(() => streamRef.current?.abort(), []);

  const decide = useCallback(
    async (message, decision, edits) => {
      if (state.busy) return;
      const { interrupt } = message.approval;
      const { threadId } = state;
      const refresh = () => {
        const tags = REFRESH_TAGS[interrupt.action];
        if (tags) {
          appDispatch(authApi.util.invalidateTags(tags.map((type) => ({ type, id: "LIST" }))));
        }
      };

      dispatch({ type: "decide", id: message.id });
      try {
        const response = await resumeAction({
          threadId,
          approvalId: interrupt.approval_id,
          decision,
          edits,
        });
        savePending(threadId, response.interrupt);
        dispatch({
          type: "decided",
          id: message.id,
          replyId: generateUniqueId(),
          outcome: approvalOutcome(decision, interrupt, response),
          response,
        });
        if (decision !== "reject") refresh();
      } catch (error) {
        const closed = error.status === 409 || error.status === 404;
        if (closed) {
          savePending(threadId, null);
          refresh();
        }
        let next = "pending";
        if (closed) next = error.code === "approval_expired" ? "expired" : "closed";
        dispatch({
          type: "approvalState",
          id: message.id,
          state: next,
          error: next === "expired" ? null : { message: error.message, status: error.status },
        });
      }
    },
    [appDispatch, state]
  );

  const expire = useCallback(
    (message) => {
      savePending(state.threadId, null);
      dispatch({ type: "approvalState", id: message.id, state: "expired", keepBusy: true });
    },
    [state.threadId]
  );

  return { ...state, deciding, send, stop, decide, expire, newChat, openThread, restore };
}
