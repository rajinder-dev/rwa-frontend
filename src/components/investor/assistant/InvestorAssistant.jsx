import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  CircularProgress,
  Fab,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AddCommentOutlinedIcon from "@mui/icons-material/AddCommentOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import CloseIcon from "@mui/icons-material/Close";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import HistoryIcon from "@mui/icons-material/History";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import { getAiApiBase } from "../../../utils/aiApiBase";
import AssistantMessage from "./AssistantMessage";
import ThreadList from "./ThreadList";
import { useAssistantChat } from "./useAssistantChat";

/** Matches the AI service's input guardrail (MAX_INPUT_CHARS). */
const MAX_CHARS = 4000;

const SUGGESTIONS = [
  "Summarise my portfolio",
  "Show the assets I can invest in",
  "What payouts are coming up?",
  "Compare the available staking pools",
  "Show my loans",
];

function HeaderButton({ label, onClick, disabled, sx, children }) {
  return (
    <Tooltip title={label}>
      <Box component="span" sx={sx}>
        <IconButton size="small" aria-label={label} onClick={onClick} disabled={disabled}>
          {children}
        </IconButton>
      </Box>
    </Tooltip>
  );
}

function AssistantPanel() {
  const chat = useAssistantChat();
  const { messages, busy, loading, deciding, threadId, send, stop, newChat, openThread, restore } = chat;
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showThreads, setShowThreads] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const scrollRef = useRef(null);
  const stickRef = useRef(true);

  const needsApproval = messages.some((m) => m.approval?.state === "pending");

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (open && !showThreads) inputRef.current?.focus();
  }, [open, showThreads]);

  // Follow new content unless the user has scrolled up to read.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, open, showThreads]);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const submit = useCallback(
    (text) => {
      stickRef.current = true;
      send(text);
    },
    [send]
  );

  const submitDraft = () => {
    if (!draft.trim() || busy || loading) return;
    submit(draft);
    setDraft("");
  };

  const showThread = useCallback(
    (id) => {
      stickRef.current = true;
      setShowThreads(false);
      openThread(id);
    },
    [openThread]
  );

  if (!open) {
    return (
      <Tooltip title="Ask the assistant" placement="left">
        <Fab
          ref={launcherRef}
          color="primary"
          aria-label={needsApproval ? "Open assistant, approval needed" : "Open assistant"}
          onClick={() => setOpen(true)}
          sx={{ position: "fixed", right: 24, bottom: 24, zIndex: (t) => t.zIndex.drawer - 1 }}
        >
          <Badge color="error" variant="dot" invisible={!needsApproval}>
            <ChatOutlinedIcon />
          </Badge>
        </Fab>
      </Tooltip>
    );
  }

  return (
    <Paper
      role="dialog"
      aria-label="RWA Assistant"
      elevation={8}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      sx={{
        position: "fixed",
        zIndex: (t) => t.zIndex.drawer + 10,
        right: { xs: 0, sm: 24 },
        bottom: { xs: 0, sm: 24 },
        width: { xs: "100%", sm: expanded ? "min(880px, calc(100vw - 48px))" : 420 },
        height: { xs: "100dvh", sm: expanded ? "calc(100dvh - 48px)" : "min(680px, calc(100dvh - 48px))" },
        borderRadius: { xs: 0, sm: "16px" },
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{ px: 1.5, py: 1, borderBottom: 1, borderColor: "divider" }}
      >
        {showThreads && (
          <HeaderButton label="Back to chat" onClick={() => setShowThreads(false)}>
            <ArrowBackIcon fontSize="small" />
          </HeaderButton>
        )}
        <Typography component="h2" fontSize={15} fontWeight={700} sx={{ flex: 1, pl: 0.5 }}>
          {showThreads ? "Conversations" : "RWA Assistant"}
        </Typography>
        {!showThreads && (
          <HeaderButton label="Conversations" disabled={deciding} onClick={() => setShowThreads(true)}>
            <HistoryIcon fontSize="small" />
          </HeaderButton>
        )}
        <HeaderButton
          label="New chat"
          disabled={deciding}
          onClick={() => {
            newChat();
            setShowThreads(false);
            inputRef.current?.focus();
          }}
        >
          <AddCommentOutlinedIcon fontSize="small" />
        </HeaderButton>
        <HeaderButton
          label={expanded ? "Make smaller" : "Make larger"}
          onClick={() => setExpanded((v) => !v)}
          sx={{ display: { xs: "none", sm: "inline-flex" } }}
        >
          {expanded ? <CloseFullscreenIcon fontSize="small" /> : <OpenInFullIcon fontSize="small" />}
        </HeaderButton>
        <HeaderButton label="Close assistant" onClick={close}>
          <CloseIcon fontSize="small" />
        </HeaderButton>
      </Stack>

      {showThreads ? (
        <ThreadList
          activeId={threadId}
          onSelect={showThread}
          onDeleted={(id) => {
            if (id === threadId) newChat();
          }}
        />
      ) : (
        <>
          <Box
            ref={scrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            }}
            sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}
          >
            {loading && (
              <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                <CircularProgress size={24} />
              </Box>
            )}
            {!loading && !messages.length && (
              <Box>
                <Typography fontSize={16} fontWeight={700}>
                  What would you like to do?
                </Typography>
                <Typography fontSize={14} color="text.secondary" mt={0.5} mb={2}>
                  Ask about your portfolio, assets, staking, payouts or loans. I can also prepare an
                  investment or loan application. Nothing is submitted until you approve it.
                </Typography>
                <Stack spacing={1} alignItems="flex-start">
                  {SUGGESTIONS.map((text) => (
                    <Box
                      key={text}
                      component="button"
                      type="button"
                      disabled={busy}
                      onClick={() => submit(text)}
                      sx={{
                        font: "inherit",
                        fontSize: 14,
                        textAlign: "left",
                        px: 1.5,
                        py: 1,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: "10px",
                        bgcolor: "background.paper",
                        color: "text.primary",
                        cursor: "pointer",
                        "&:hover": { borderColor: "primary.main" },
                        "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main" },
                      }}
                    >
                      {text}
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
            <Stack spacing={2} role="log" aria-label="Conversation" aria-busy={busy}>
              {messages.map((message, i) => (
                <AssistantMessage
                  key={message.id}
                  message={message}
                  isLast={i === messages.length - 1}
                  busy={busy}
                  onSend={submit}
                  onDecide={chat.decide}
                  onExpire={chat.expire}
                  onOpenThread={showThread}
                />
              ))}
            </Stack>
          </Box>

          <Box sx={{ p: 1.5, borderTop: 1, borderColor: "divider" }}>
            <Stack
              direction="row"
              alignItems="flex-end"
              spacing={1}
              sx={{
                border: 1,
                borderColor: "border.medium",
                borderRadius: "12px",
                pl: 1.5,
                pr: 0.5,
                py: 0.5,
                "&:focus-within": { borderColor: "primary.main" },
              }}
            >
              <InputBase
                multiline
                maxRows={5}
                fullWidth
                inputRef={inputRef}
                value={draft}
                placeholder="Ask a question"
                inputProps={{ "aria-label": "Message", maxLength: MAX_CHARS }}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submitDraft();
                  }
                }}
                sx={{ fontSize: 14, py: 0.75 }}
              />
              {busy && !deciding ? (
                <IconButton aria-label="Stop reply" color="primary" onClick={stop}>
                  <StopIcon />
                </IconButton>
              ) : (
                <IconButton
                  aria-label="Send message"
                  color="primary"
                  disabled={!draft.trim() || busy || loading}
                  onClick={submitDraft}
                >
                  <SendIcon />
                </IconButton>
              )}
            </Stack>
            <Typography fontSize={11} color="text.secondary" textAlign="center" mt={0.75}>
              {needsApproval
                ? "Sending a new message cancels the request waiting for approval."
                : "Information only, not financial advice."}
            </Typography>
          </Box>
        </>
      )}
    </Paper>
  );
}

/** Floating AI assistant for investors. Hidden when no AI service is configured. */
export default function InvestorAssistant() {
  return getAiApiBase() ? <AssistantPanel /> : null;
}
