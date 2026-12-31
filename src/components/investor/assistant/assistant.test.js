import { createSseParser } from "./assistantApi";
import {
  applyToolCall,
  approvalOutcome,
  assistantReducer,
  changedEdits,
  editableFields,
  estimate,
  finalSteps,
  fromHistory,
  fromResponse,
  initialState,
  validateField,
} from "./assistantState";

const invest = {
  action: "invest_in_asset",
  editable_fields: ["tokenAmount"],
  details: { asset: { token_price: 25, available_tokens: 100 }, tokenAmount: 2 },
};
const loan = {
  action: "apply_loan",
  editable_fields: ["amount", "termMonths", "purpose"],
  details: { amount: 12000, termMonths: 12, interestRate: 0, purpose: "education" },
};

describe("createSseParser", () => {
  const stream =
    'event: start\r\ndata: {"thread_id":"t1"}\r\n\r\n' +
    ": ping - 2026-01-01\r\n\r\n" +
    'event: token\r\ndata: {"text":"a\\n\\nb"}\r\n\r\n';
  const expected = [
    { event: "start", data: { thread_id: "t1" } },
    { event: "token", data: { text: "a\n\nb" } },
  ];

  test.each([1, 2, 7, 1000])("reads events split into %i-character chunks", (size) => {
    const events = [];
    const parse = createSseParser((e) => events.push(e));
    for (let i = 0; i < stream.length; i += size) parse(stream.slice(i, i + size));
    expect(events).toEqual(expected);
  });
});

describe("steps", () => {
  test("two calls to the same tool are tracked separately", () => {
    const running = [
      { name: "get_asset_detail", status: "running" },
      { name: "get_asset_detail", status: "running" },
    ];
    const once = applyToolCall(running, { name: "get_asset_detail", status: "error" });
    expect(once.map((s) => s.status)).toEqual(["error", "running"]);
  });

  test("an interrupted run leaves its action waiting", () => {
    const steps = finalSteps([{ name: "invest_in_asset", status: "running" }], {
      status: "interrupted",
      tool_calls: [],
    });
    expect(steps).toEqual([{ name: "invest_in_asset", status: "waiting" }]);
  });
});

describe("agents", () => {
  test("a paused run keeps the agents from its route", () => {
    const response = { status: "interrupted", message: "", agents_used: [], interrupt: invest };
    expect(fromResponse(response, { steps: [], agents: ["asset"] }).agents).toEqual(["asset"]);
  });

  test("history ignores action names stored in the agent field", () => {
    const row = { id: "1", role: "assistant", content: "x" };
    const agents = (agent) => fromHistory([{ ...row, agent }])[0].agents;
    expect(agents("asset,analysis")).toEqual(["asset", "analysis"]);
    expect(agents("invest_in_asset")).toEqual([]);
    expect(agents(null)).toEqual([]);
  });
});

describe("approvals", () => {
  test("token quantity must be a whole number within what is available", () => {
    const [field] = editableFields(invest);
    expect(validateField(field, "3")).toBe("");
    ["", "0", "-1", "1.5", "101", "abc"].forEach((v) => expect(validateField(field, v)).not.toBe(""));
  });

  test("only changed values are sent, as numbers", () => {
    const fields = editableFields(loan);
    const same = { amount: "12000", termMonths: "12", purpose: "education" };
    expect(changedEdits(fields, same)).toEqual({});
    expect(changedEdits(fields, { ...same, amount: "6000" })).toEqual({ amount: 6000 });
  });

  test("estimates follow the edits", () => {
    expect(estimate(invest.details, { tokenAmount: 4 }).value).toBe(100);
    expect(estimate(loan.details, { termMonths: 24 }).value).toBe(500);
    expect(estimate({ ...loan.details, interestRate: 12 }).value).toBeCloseTo(1066.19, 2);
  });

  test("an approved action that errors is not shown as approved", () => {
    const response = { tool_calls: [{ name: "invest_in_asset", status: "error" }] };
    expect(approvalOutcome("approve", invest, response)).toBe("failed");
    expect(approvalOutcome("reject", invest, response)).toBe("rejected");
  });

  test("starting a new message supersedes a pending approval", () => {
    const state = {
      ...initialState,
      messages: [{ id: "1", role: "assistant", approval: { interrupt: invest, state: "pending" } }],
    };
    const next = assistantReducer(state, {
      type: "streamEvent",
      id: "2",
      event: "start",
      data: { thread_id: "t1" },
    });
    expect(next.messages[0].approval.state).toBe("superseded");
  });
});
