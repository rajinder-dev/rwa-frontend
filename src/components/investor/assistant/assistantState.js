/** Pure helpers and reducer for the assistant conversation. */

export const AGENT_LABELS = {
  portfolio: "Portfolio",
  asset: "Assets",
  staking: "Staking",
  payout: "Payouts",
  loan: "Loans",
  analysis: "Analysis",
};

const TOOL_LABELS = {
  get_portfolio_summary: "Portfolio summary",
  get_portfolio_holdings: "Portfolio holdings",
  list_assets: "Available assets",
  search_assets: "Asset search",
  get_asset_detail: "Asset details",
  get_my_investments: "Your investments",
  invest_in_asset: "Investment order",
  list_staking_categories: "Staking categories",
  list_staking_pools: "Staking pools",
  get_my_stakings: "Your staking positions",
  get_payout_history: "Payout history",
  get_upcoming_payouts: "Upcoming payouts",
  get_my_loans: "Your loans",
  apply_loan: "Loan application",
  analysis: "Analysis",
};

export function toolLabel(name) {
  return TOOL_LABELS[name] || String(name).replace(/_/g, " ");
}

export function stepsFromRoute(route) {
  const steps = (route.tools || []).map((name) => ({ name, status: "running" }));
  if (route.analysis) steps.push({ name: "analysis", status: "running" });
  return steps;
}

/** Marks the first still-running step with this tool name (a tool can be called twice). */
export function applyToolCall(steps, { name, status }) {
  const index = steps.findIndex((s) => s.name === name && s.status === "running");
  if (index === -1) return [...steps, { name, status }];
  return steps.map((s, i) => (i === index ? { ...s, status } : s));
}

/** Final step list for a ChatResponse, keeping planned steps the response doesn't report. */
export function finalSteps(steps, response) {
  let next = steps.map((s) => ({ ...s, status: "running" }));
  (response.tool_calls || []).forEach((call) => {
    next = applyToolCall(next, call);
  });
  const rest = response.status === "interrupted" ? "waiting" : "success";
  return next.map((s) => (s.status === "running" ? { ...s, status: rest } : s));
}

/** Choices offered when a tool needs the user to disambiguate ("Which asset do you mean?"). */
function optionsFrom(response) {
  const call = (response.tool_calls || []).find((c) => c.status === "needs_input");
  return Array.isArray(call?.result?.options) ? call.result.options.map(String) : [];
}

function approvalFrom(interrupt) {
  return interrupt ? { interrupt, state: "pending", error: null } : null;
}

export function fromResponse(response, { steps = [], agents = [] } = {}) {
  return {
    content: response.message,
    status: response.status,
    // A paused run reports no agents yet, so keep the ones announced by the route event.
    agents: response.agents_used?.length ? response.agents_used : agents,
    steps: finalSteps(steps, response),
    options: optionsFrom(response),
    approval: approvalFrom(response.interrupt),
    streaming: false,
  };
}

/** What happened to the action the user just decided on. */
export function approvalOutcome(decision, interrupt, response) {
  if (decision === "reject") return "rejected";
  const call = (response.tool_calls || []).filter((c) => c.name === interrupt.action).pop();
  return call && call.status !== "success" ? "failed" : "approved";
}

export function isExpired(interrupt, now = Date.now()) {
  const at = Date.parse(interrupt?.expires_at ?? "");
  return Number.isFinite(at) && at <= now;
}

export function fromHistory(rows, pendingInterrupt) {
  const messages = rows.map((row) => ({
    id: row.id,
    role: row.role === "user" ? "user" : "assistant",
    content: row.content,
    // Paused runs are stored with the action name (e.g. "apply_loan") instead of an agent.
    agents: (row.agent || "").split(",").filter((name) => AGENT_LABELS[name]),
    steps: [],
  }));
  // The history endpoint has no approval data, so the card comes from this tab's session.
  const last = messages[messages.length - 1];
  if (pendingInterrupt && last?.role === "assistant") {
    last.approval = approvalFrom(pendingInterrupt);
    last.status = "interrupted";
  }
  return messages;
}

/**
 * Editable copy of an approval's fields, with the limits the AI service and the
 * asset impose. Keys match `editable_fields`.
 */
const FIELD_RULES = {
  tokenAmount: { label: "Tokens", integer: true, min: 1 },
  amount: { label: "Loan amount", min: 0, exclusiveMin: true },
  termMonths: { label: "Term (months)", integer: true, min: 1, max: 360 },
  purpose: { label: "Purpose", text: true },
};

export function editableFields(interrupt) {
  const details = interrupt.details || {};
  return (interrupt.editable_fields || [])
    .filter((name) => FIELD_RULES[name] && details[name] != null)
    .map((name) => {
      const field = { name, ...FIELD_RULES[name], value: String(details[name]) };
      const available = Number(details.asset?.available_tokens);
      if (name === "tokenAmount" && available > 0) field.max = available;
      return field;
    });
}

export function validateField(field, raw) {
  const text = String(raw).trim();
  if (!text) return "Required";
  if (field.text) return text.length < 2 || text.length > 64 ? "Use 2 to 64 characters" : "";
  const value = Number(text);
  if (!Number.isFinite(value)) return "Enter a number";
  if (field.integer && !Number.isInteger(value)) return "Enter a whole number";
  if (field.exclusiveMin ? value <= field.min : value < field.min) {
    return field.exclusiveMin ? `Must be more than ${field.min}` : `Must be at least ${field.min}`;
  }
  if (field.max != null && value > field.max) {
    return `Must be at most ${field.max.toLocaleString("en-US")}`;
  }
  return "";
}

/** Only the values the user really changed, typed the way the API expects. */
export function changedEdits(fields, values) {
  const edits = {};
  fields.forEach((field) => {
    const next = field.text ? values[field.name].trim() : Number(values[field.name]);
    const before = field.text ? field.value : Number(field.value);
    if (next !== before) edits[field.name] = next;
  });
  return edits;
}

/** Same formulas as the AI service, so an edited card never shows a stale total. */
export function estimate(details, edits = {}) {
  const d = { ...details, ...edits };
  if (d.termMonths != null) {
    const amount = Number(d.amount);
    const months = Number(d.termMonths);
    const rate = Number(d.interestRate) / 100 / 12;
    const value = rate ? (amount * rate) / (1 - (1 + rate) ** -months) : amount / months;
    return { label: "Est. monthly payment", value };
  }
  if (d.asset?.token_price == null) return null;
  return { label: "Estimated total", value: d.asset.token_price * Number(d.tokenAmount) };
}

export const initialState = {
  threadId: null,
  messages: [],
  busy: false,
  loading: false,
};

function patch(messages, id, changes) {
  return messages.map((m) =>
    m.id === id ? { ...m, ...(typeof changes === "function" ? changes(m) : changes) } : m
  );
}

const patchApproval = (changes) => (m) => ({ approval: { ...m.approval, ...changes } });

export function assistantReducer(state, action) {
  switch (action.type) {
    case "reset":
      return initialState;
    case "loadStart":
      return { ...initialState, threadId: action.threadId, loading: true };
    case "loadDone":
      return { ...state, loading: false, messages: action.messages };
    case "send":
      return {
        ...state,
        busy: true,
        messages: [
          ...state.messages,
          { id: action.userId, role: "user", content: action.text },
          { id: action.replyId, role: "assistant", content: "", steps: [], agents: [], streaming: true },
        ],
      };
    case "streamEvent": {
      const { event, data } = action;
      if (event === "start") {
        // The service cancels an undecided approval as soon as a new message starts.
        return {
          ...state,
          threadId: data.thread_id,
          messages: state.messages.map((m) =>
            m.approval?.state === "pending" ? { ...m, ...patchApproval({ state: "superseded" })(m) } : m
          ),
        };
      }
      return {
        ...state,
        messages: patch(state.messages, action.id, (m) => {
          if (event === "route") return { agents: data.agents || [], steps: stepsFromRoute(data) };
          if (event === "tool_call") return { steps: applyToolCall(m.steps, data) };
          if (event === "token") return { content: m.content + data.text };
          return {};
        }),
      };
    }
    case "done":
      return {
        ...state,
        busy: false,
        threadId: action.response.thread_id,
        messages: patch(state.messages, action.id, (m) => fromResponse(action.response, m)),
      };
    case "failed":
      return {
        ...state,
        busy: false,
        messages: patch(state.messages, action.id, {
          streaming: false,
          steps: [],
          stopped: action.stopped,
          error: action.error,
        }),
      };
    case "decide":
      return {
        ...state,
        busy: true,
        messages: patch(state.messages, action.id, patchApproval({ state: "submitting", error: null })),
      };
    case "decided":
      return {
        ...state,
        busy: false,
        messages: [
          ...patch(state.messages, action.id, patchApproval({ state: action.outcome })),
          { id: action.replyId, role: "assistant", ...fromResponse(action.response) },
        ],
      };
    case "approvalState":
      return {
        ...state,
        busy: action.keepBusy ? state.busy : false,
        messages: patch(
          state.messages,
          action.id,
          patchApproval({ state: action.state, error: action.error ?? null })
        ),
      };
    default:
      return state;
  }
}
