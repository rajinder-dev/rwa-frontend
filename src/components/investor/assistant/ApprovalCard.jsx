import React, { useEffect, useId, useMemo, useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import {
  changedEdits,
  editableFields,
  estimate,
  isExpired,
  validateField,
} from "./assistantState";

const STATE_CHIPS = {
  pending: { label: "Needs your approval", badge: "warning" },
  submitting: { label: "Submitting", badge: "info" },
  approved: { label: "Approved", badge: "success" },
  rejected: { label: "Declined", badge: "neutral" },
  failed: { label: "Not completed", badge: "error" },
  expired: { label: "Expired", badge: "neutral" },
  superseded: { label: "Cancelled", badge: "neutral" },
  closed: { label: "Closed", badge: "neutral" },
};

const CLOSED_NOTES = {
  expired: "This request timed out, so nothing was submitted. Ask again to get a new one.",
  superseded: "You sent a new message, so this request was cancelled. Nothing was submitted.",
};

const formatNumber = (value) =>
  Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });

const formatSlug = (value) => {
  const text = String(value).replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Read-only facts; editable values are listed separately so they stay in sync with edits. */
function detailRows(details) {
  const asset = details.asset || {};
  return [
    ["Asset", asset.name ?? details.assetName],
    ["Category", asset.category],
    ["Price per token", asset.token_price != null ? formatNumber(asset.token_price) : null],
    ["Tokens available", asset.available_tokens != null ? formatNumber(asset.available_tokens) : null],
    ["Paid from", details.paymentMethod ? formatSlug(details.paymentMethod) : null],
    ["Interest rate", details.interestRate != null ? `${formatNumber(details.interestRate)}%` : null],
    ["Annual income", details.annualIncome != null ? formatNumber(details.annualIncome) : null],
    ["Employment", details.employmentStatus ? formatSlug(details.employmentStatus) : null],
  ].filter(([, value]) => value != null && typeof value !== "object" && value !== "");
}

function Row({ label, value, strong }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 0.5 }}>
      <Typography component="dt" fontSize={13} color="text.secondary">
        {label}
      </Typography>
      <Typography
        component="dd"
        fontSize={strong ? 15 : 13}
        fontWeight={strong ? 700 : 600}
        sx={{ m: 0, textAlign: "right", overflowWrap: "anywhere", fontVariantNumeric: "tabular-nums" }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

export default function ApprovalCard({ approval, disabled, onDecide, onExpire }) {
  const { interrupt, state, error } = approval;
  const titleId = useId();
  const details = useMemo(() => interrupt.details || {}, [interrupt]);
  const fields = useMemo(() => editableFields(interrupt), [interrupt]);
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.value]))
  );
  const [editing, setEditing] = useState(false);

  const allowed = interrupt.allowed_decisions || [];
  const canEdit = allowed.includes("edit") && fields.length > 0;
  const open = state === "pending" || state === "submitting";
  const submitting = state === "submitting";
  const showInputs = editing && open;
  const locked = disabled || submitting;

  useEffect(() => {
    if (state !== "pending" || !interrupt.expires_at) return undefined;
    if (isExpired(interrupt)) {
      onExpire();
      return undefined;
    }
    const timer = setTimeout(onExpire, Date.parse(interrupt.expires_at) - Date.now());
    return () => clearTimeout(timer);
  }, [interrupt, onExpire, state]);

  const errors = Object.fromEntries(fields.map((f) => [f.name, validateField(f, values[f.name])]));
  const invalid = Object.values(errors).some(Boolean);
  const edits = invalid ? {} : changedEdits(fields, values);
  const changed = Object.keys(edits).length > 0;
  const total = invalid ? null : estimate(details, edits);
  const chip = STATE_CHIPS[state];

  const cancelEditing = () => {
    setValues(Object.fromEntries(fields.map((f) => [f.name, f.value])));
    setEditing(false);
  };

  return (
    <Box
      role="group"
      aria-labelledby={titleId}
      sx={{ mt: 1, border: 1, borderColor: open ? "primary.main" : "divider", borderRadius: "12px", p: 2 }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} mb={1}>
        <Typography id={titleId} fontSize={14} fontWeight={700}>
          {interrupt.title}
        </Typography>
        <Chip
          size="small"
          label={chip.label}
          sx={{
            flexShrink: 0,
            fontWeight: 600,
            fontSize: 11,
            bgcolor: (t) => t.palette.chips[chip.badge].bg,
            color: (t) => t.palette.chips[chip.badge].text,
          }}
        />
      </Stack>

      {!detailRows(details).length && !fields.length && (
        <Typography fontSize={13}>{interrupt.summary}</Typography>
      )}

      <Box component="dl" sx={{ m: 0 }}>
        {detailRows(details).map(([label, value]) => (
          <Row key={label} label={label} value={value} />
        ))}
        {!showInputs &&
          fields.map((f) => (
            <Row
              key={f.name}
              label={f.label}
              value={f.text ? formatSlug(values[f.name]) : formatNumber(values[f.name])}
            />
          ))}
      </Box>

      {showInputs && (
        <Stack spacing={1.5} sx={{ my: 1.5 }}>
          {fields.map((f) => (
            <TextField
              key={f.name}
              size="small"
              label={f.label}
              value={values[f.name]}
              disabled={locked}
              error={Boolean(errors[f.name])}
              helperText={errors[f.name] || undefined}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
              slotProps={{ htmlInput: f.text ? {} : { inputMode: f.integer ? "numeric" : "decimal" } }}
            />
          ))}
        </Stack>
      )}

      {total && (
        <Box component="dl" sx={{ m: 0, mt: 0.5, pt: 0.5, borderTop: 1, borderColor: "divider" }}>
          <Row label={total.label} value={formatNumber(total.value)} strong />
        </Box>
      )}

      {CLOSED_NOTES[state] && (
        <Typography fontSize={13} color="text.secondary" mt={1}>
          {CLOSED_NOTES[state]}
        </Typography>
      )}
      {error && (
        <Alert severity={state === "closed" ? "info" : "error"} sx={{ mt: 1.5, fontSize: 13 }}>
          {error.message}
          {state === "closed" && " Check your investments and loans for its current status."}
        </Alert>
      )}

      {open && (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} mt={2}>
          {allowed.includes("approve") && (
            <Button
              variant="contained"
              disableElevation
              size="small"
              disabled={locked || invalid}
              startIcon={submitting ? <CircularProgress size={14} color="inherit" /> : null}
              onClick={() => onDecide(changed ? "edit" : "approve", edits)}
            >
              {changed ? "Approve with changes" : "Approve"}
            </Button>
          )}
          {canEdit && (
            <Button
              variant="outlined"
              size="small"
              disabled={locked}
              onClick={() => (editing ? cancelEditing() : setEditing(true))}
            >
              {editing ? "Undo changes" : "Edit"}
            </Button>
          )}
          {allowed.includes("reject") && (
            <Button size="small" color="error" disabled={locked} onClick={() => onDecide("reject")}>
              Decline
            </Button>
          )}
        </Stack>
      )}
    </Box>
  );
}
