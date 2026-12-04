export const PR_URL = "https://github.com/modelcontextprotocol/ext-events/pull/2"
export const SEP_URL = `${PR_URL}/files`
export const TASKS_URL = "https://modelcontextprotocol.io/seps/2663-tasks-extension"

export type Actor = "user" | "agent" | "client" | "server"

export interface Message {
  from: Actor
  to: Actor
  label: string
  /** shorter label for narrow screens */
  short?: string
  /** async notification (dashed) */
  async?: boolean
}

export interface TerminalLine {
  kind: "user" | "agent" | "tool" | "event" | "status"
  text: string
}

export interface Step {
  title: string
  note: string
  terminal: TerminalLine[]
  messages: Message[]
  /** task status after this step */
  status: "working" | "completed"
  /** CI stage results visible after this step */
  stages: Partial<Record<"build" | "lint" | "test", "passed" | "failed">>
  stream: "none" | "active" | "terminated"
}

export const steps: Step[] = [
  {
    title: "The user asks the agent to run CI",
    note: "The agent calls the `run_ci` tool. The server may answer `tools/call` with a task instead of a result.",
    terminal: [{ kind: "user", text: "Run CI on feature/auth-refactor" }],
    messages: [
      { from: "user", to: "agent", label: "“Run CI on my branch”" },
      { from: "agent", to: "client", label: "run_ci(branch)" },
      { from: "client", to: "server", label: "tools/call run_ci" },
    ],
    status: "working",
    stages: {},
    stream: "none",
  },
  {
    title: "The server creates a task with an event stream",
    note: "The `CreateTaskResult` starts in `working`. Its `eventStream` names the event type and subscription arguments for this task.",
    terminal: [
      { kind: "tool", text: "run_ci → task ci-001 (working)" },
      { kind: "agent", text: "CI pipeline started." },
    ],
    messages: [
      {
        from: "server",
        to: "client",
        label: "CreateTaskResult { taskId, status: working, eventStream }",
        short: "CreateTaskResult { eventStream }",
      },
    ],
    status: "working",
    stages: {},
    stream: "none",
  },
  {
    title: "The client subscribes to the event stream",
    note: "The client calls `events/stream` with the given `name` and `arguments`. Passing `initialCursor` replays events emitted before the subscription was established.",
    terminal: [{ kind: "status", text: "subscribed · ci.stage_results" }],
    messages: [
      {
        from: "client",
        to: "server",
        label: "events/stream { name, arguments, cursor: initialCursor }",
        short: "events/stream { cursor }",
      },
      { from: "server", to: "client", label: "notifications/events/active", short: "events/active", async: true },
    ],
    status: "working",
    stages: {},
    stream: "active",
  },
  {
    title: "The build stage passes",
    note: "The client delivers the event to the model, which starts a new turn. The task remains `working`.",
    terminal: [
      { kind: "event", text: "ci-001 · build passed · 42s" },
      { kind: "agent", text: "Build passed (42s). Lint and tests running…" },
    ],
    messages: [
      { from: "server", to: "client", label: "events/event { stage: build, passed }", short: "event: build passed", async: true },
      { from: "client", to: "agent", label: "event → model" },
    ],
    status: "working",
    stages: { build: "passed" },
    stream: "active",
  },
  {
    title: "The lint stage passes",
    note: "Each stage result reaches the model as it is emitted, independently of `tasks/get` polling.",
    terminal: [
      { kind: "event", text: "ci-001 · lint passed · 8s" },
      { kind: "agent", text: "Lint passed (8s). Tests still running…" },
    ],
    messages: [
      { from: "server", to: "client", label: "events/event { stage: lint, passed }", short: "event: lint passed", async: true },
      { from: "client", to: "agent", label: "event → model" },
    ],
    status: "working",
    stages: { build: "passed", lint: "passed" },
    stream: "active",
  },
  {
    title: "The test stage fails",
    note: "The agent starts investigating while the pipeline is still running. Events are informational and do not pause the task.",
    terminal: [
      { kind: "event", text: "ci-001 · test failed · 2 failures in auth_test.go" },
      { kind: "agent", text: "Tests failed: 2 failures in auth_test.go. Reading it while CI finishes." },
      { kind: "tool", text: "read_file(auth_test.go)" },
    ],
    messages: [
      { from: "server", to: "client", label: "events/event { stage: test, failed }", short: "event: test failed", async: true },
      { from: "client", to: "agent", label: "event → model" },
    ],
    status: "working",
    stages: { build: "passed", lint: "passed", test: "failed" },
    stream: "active",
  },
  {
    title: "The task completes and the stream ends",
    note: "The server ends the subscription after delivering the task's last event. The client still reads the outcome from `tasks/get`; the two may arrive in either order.",
    terminal: [{ kind: "status", text: "stream terminated · task ci-001 completed" }],
    messages: [
      { from: "server", to: "client", label: "notifications/events/terminated", short: "events/terminated", async: true },
      { from: "client", to: "server", label: "tasks/get { taskId }" },
      { from: "server", to: "client", label: "{ status: completed, result }", short: "completed" },
    ],
    status: "completed",
    stages: { build: "passed", lint: "passed", test: "failed" },
    stream: "terminated",
  },
  {
    title: "The agent reports the final result",
    note: "Task completion starts the final turn. The model summarizes using the events it received and the task's result.",
    terminal: [
      {
        kind: "agent",
        text: "CI complete. Build and lint passed; 2 tests failed in auth_test.go. Want me to fix them?",
      },
    ],
    messages: [{ from: "client", to: "agent", label: "task completed → model" }],
    status: "completed",
    stages: { build: "passed", lint: "passed", test: "failed" },
    stream: "terminated",
  },
]

export const createTaskResult = `{
  "resultType": "task",
  "taskId": "ci-001",
  "status": "working",
  "pollIntervalMs": 15000,
  "eventStream": {
    "name": "ci.stage_results",
    "arguments": { "taskId": "ci-001" },
    "initialCursor": "evt-cursor-0"
  }
}`

export const fieldNotes = [
  { field: "name", text: "The event type, as listed by `events/list`." },
  { field: "arguments", text: "Subscription arguments, valid against the event type's `inputSchema`." },
  {
    field: "initialCursor?",
    text: "The stream position at task creation, used to replay earlier events. Omitted if the event type does not support replay.",
  },
]
