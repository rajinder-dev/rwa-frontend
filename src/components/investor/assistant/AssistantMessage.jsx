import React, { useCallback } from "react";
import { Alert, Box, Button, Chip, CircularProgress, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import BlockIcon from "@mui/icons-material/Block";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import { useNavigate } from "react-router-dom";
import ApprovalCard from "./ApprovalCard";
import AssistantMarkdown from "./AssistantMarkdown";
import { AGENT_LABELS, toolLabel } from "./assistantState";

const STEP_ICONS = {
  running: { node: <CircularProgress size={13} />, text: "in progress" },
  success: { node: <CheckCircleOutlineIcon color="success" />, text: "done" },
  error: { node: <ErrorOutlineIcon color="error" />, text: "failed" },
  needs_input: { node: <HelpOutlineIcon color="warning" />, text: "needs more detail" },
  cancelled: { node: <BlockIcon color="disabled" />, text: "cancelled" },
  waiting: { node: <PauseCircleOutlineIcon color="warning" />, text: "waiting for you" },
};

/** Where to follow up after an action went through. */
const FOLLOW_UPS = {
  invest_in_asset: { label: "Open View & Invest", to: "/investor/viewinvest" },
  apply_loan: { label: "Open Mortgage Loan", to: "/investor/mortgage" },
};

function Steps({ agents, steps }) {
  if (!agents.length && !steps.length) return null;
  const names = agents.map((a) => AGENT_LABELS[a] || a).join(", ");
  return (
    <Box sx={{ mb: 1 }}>
      {names && (
        <Typography fontSize={12} fontWeight={600} color="text.secondary">
          {names} {agents.length > 1 ? "agents" : "agent"}
        </Typography>
      )}
      <Stack direction="row" flexWrap="wrap" useFlexGap columnGap={1.5} rowGap={0.25}>
        {steps.map((step, i) => {
          const icon = STEP_ICONS[step.status] || STEP_ICONS.success;
          return (
            <Stack
              key={`${step.name}-${i}`}
              direction="row"
              alignItems="center"
              spacing={0.5}
              title={icon.text}
              sx={{ "& svg.MuiSvgIcon-root": { fontSize: 15 } }}
            >
              {icon.node}
              <Typography fontSize={12} color="text.secondary">
                {toolLabel(step.name)}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}

function AssistantMessage({ message, isLast, busy, onSend, onDecide, onExpire, onOpenThread }) {
  const navigate = useNavigate();
  const { approval, error } = message;
  const expire = useCallback(() => onExpire(message), [message, onExpire]);

  if (message.role === "user") {
    return (
      <Box
        sx={{
          alignSelf: "flex-end",
          maxWidth: "85%",
          px: 1.75,
          py: 1,
          borderRadius: "14px 14px 4px 14px",
          bgcolor: "primary.main",
          color: "primary.contrastText",
          fontSize: 14,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {message.content}
      </Box>
    );
  }

  const followUps = message.steps
    .filter((s) => s.status === "success" && FOLLOW_UPS[s.name])
    .map((s) => FOLLOW_UPS[s.name]);

  return (
    <Box sx={{ width: "100%" }}>
      <Steps agents={message.agents} steps={message.steps} />

      {message.streaming && !message.content && !message.steps.length && (
        <Stack direction="row" alignItems="center" spacing={1}>
          <CircularProgress size={14} />
          <Typography fontSize={13} color="text.secondary">
            Thinking…
          </Typography>
        </Stack>
      )}

      {/* The approval card already carries the whole request, so its text isn't repeated. */}
      {message.content && !approval && <AssistantMarkdown>{message.content}</AssistantMarkdown>}

      {approval && (
        <ApprovalCard
          approval={approval}
          disabled={busy}
          onDecide={(decision, edits) => onDecide(message, decision, edits)}
          onExpire={expire}
        />
      )}

      {message.stopped && (
        <Typography fontSize={13} color="text.secondary" mt={0.5}>
          You stopped this reply.
        </Typography>
      )}

      {isLast && message.options?.length > 0 && (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} mt={1}>
          {message.options.map((option) => (
            <Chip
              key={option}
              label={option}
              variant="outlined"
              color="primary"
              disabled={busy}
              onClick={() => onSend(option)}
            />
          ))}
        </Stack>
      )}

      {followUps.map(({ label, to }) => (
        <Button key={to} size="small" variant="outlined" sx={{ mt: 1, mr: 1 }} onClick={() => navigate(to)}>
          {label}
        </Button>
      ))}

      {error && (
        <Alert
          severity="error"
          sx={{ mt: 0.5, fontSize: 13 }}
          action={
            error.status === 401 ? (
              <Button color="inherit" size="small" onClick={() => navigate("/signin")}>
                Sign in
              </Button>
            ) : isLast && error.status !== 403 ? (
              <Button
                color="inherit"
                size="small"
                disabled={busy}
                onClick={() =>
                  error.retryThread ? onOpenThread(error.retryThread) : onSend(error.retryText)
                }
              >
                Try again
              </Button>
            ) : null
          }
        >
          {error.message}
        </Alert>
      )}
    </Box>
  );
}

export default React.memo(AssistantMessage);
