import { AnimatePresence, motion, useInView } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Check, Radio, Terminal, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { RichText } from "@/components/Section"
import { cn } from "@/lib/utils"
import { steps, type Actor, type Message, type Step, type TerminalLine } from "@/content"

const actors: { id: Actor; label: string }[] = [
  { id: "user", label: "User" },
  { id: "agent", label: "Agent / model" },
  { id: "client", label: "MCP client" },
  { id: "server", label: "MCP server" },
]
const col = (a: Actor) => actors.findIndex((x) => x.id === a)

function StepMarker({
  index,
  active,
  onActive,
  children,
}: {
  index: number
  active: boolean
  onActive: (i: number) => void
  children?: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Fires when the step card crosses the vertical middle of the viewport.
  const inView = useInView(ref, { margin: "-50% 0px -50% 0px" })
  useEffect(() => {
    if (inView) onActive(index)
  }, [inView, index, onActive])
  const step = steps[index]
  return (
    <div ref={ref} className="flex min-h-[70svh] items-center">
      <div className={cn("space-y-2 transition-opacity duration-300", !active && "opacity-30")}>
        <span className="font-mono text-xs text-muted-foreground">
          {String(index + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
        </span>
        <h3 className="text-2xl font-semibold tracking-tight">{step.title}</h3>
        <p className="max-w-sm text-muted-foreground">
          <RichText text={step.note} />
        </p>
        {children && <div className="pt-4">{children}</div>}
      </div>
    </div>
  )
}

function TerminalView({ active }: { active: number }) {
  const lines: (TerminalLine & { step: number })[] = steps
    .slice(0, active + 1)
    .flatMap((s, i) => s.terminal.map((l) => ({ ...l, step: i })))
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" })
  }, [active])
  return (
    <div className="overflow-hidden rounded-xl border bg-zinc-950 text-zinc-100 shadow-xl">
      <div className="flex items-center gap-2 border-b border-zinc-800 px-3 py-2 text-xs text-zinc-400">
        <Terminal className="size-3.5" /> coding agent
      </div>
      <div ref={ref} className="h-56 space-y-1.5 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed">
        <AnimatePresence initial={false}>
          {lines.map((l, i) => (
            <motion.div
              key={`${l.step}-${i}`}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: l.step === active ? 1 : 0.45, x: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(
                l.kind === "user" && "text-sky-300",
                l.kind === "tool" && "text-zinc-400",
                l.kind === "event" && "text-amber-300",
                l.kind === "status" && "text-zinc-500 italic",
              )}
            >
              {l.kind === "user" && "> "}
              {l.kind === "agent" && "● "}
              {l.kind === "tool" && "⎿ "}
              {l.kind === "event" && "⚡ "}
              {l.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Arrow({ m, i }: { m: Message; i: number }) {
  const a = col(m.from)
  const b = col(m.to)
  const left = Math.min(a, b)
  const width = Math.abs(a - b)
  const rightward = b > a
  // Lanes sit at the center of 4 equal columns: 12.5%, 37.5%, ...
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.25 }}
      className="relative h-11"
    >
      <div
        className="absolute top-6"
        style={{ left: `${12.5 + left * 25}%`, width: `${width * 25}%` }}
      >
        <div
          className={cn(
            "h-0 border-t-2",
            m.async ? "border-dashed border-amber-500" : "border-foreground/70",
          )}
        />
        <div
          className={cn(
            "absolute -top-[5px] size-0 border-y-[5px] border-y-transparent",
            rightward
              ? "right-0 border-l-[8px]"
              : "left-0 border-r-[8px]",
            m.async
              ? rightward ? "border-l-amber-500" : "border-r-amber-500"
              : rightward ? "border-l-foreground/70" : "border-r-foreground/70",
          )}
        />
        <div
          className={cn(
            "absolute -top-5 font-mono text-[11px] whitespace-nowrap text-muted-foreground",
            // Server-side labels are long; let them extend left over the empty lanes.
            Math.max(a, b) === actors.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
          )}
        >
          {m.label}
        </div>
      </div>
    </motion.div>
  )
}

function Sequence({ step, active }: { step: Step; active: number }) {
  return (
    <div className="relative rounded-xl border bg-card p-3">
      <div className="grid grid-cols-4 text-center text-xs font-medium">
        {actors.map((a) => (
          <div key={a.id}>
            <span className="rounded-md border bg-background px-2 py-1">{a.label}</span>
          </div>
        ))}
      </div>
      <div className="relative mt-3 h-36">
        {actors.map((a, i) => (
          <div
            key={a.id}
            className="absolute inset-y-0 w-px bg-border"
            style={{ left: `${12.5 + i * 25}%` }}
          />
        ))}
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="relative"
          >
            {step.messages.map((m, i) => (
              <Arrow key={i} m={m} i={i} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function StatusStrip({ step }: { step: Step }) {
  const stageNames = ["build", "lint", "test"] as const
  return (
    <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-3 text-xs">
      <Card size="sm" className="gap-1">
        <CardContent className="space-y-1">
          <div className="text-muted-foreground">Task · tasks/get</div>
          <Badge variant={step.status === "completed" ? "secondary" : "default"} className="font-mono">
            {step.status}
          </Badge>
        </CardContent>
      </Card>
      <Card size="sm" className="gap-1">
        <CardContent className="space-y-1">
          <div className="text-muted-foreground">Event stream</div>
          <Badge
            variant="outline"
            className={cn(
              "font-mono",
              step.stream === "active" && "border-amber-500 text-amber-600 dark:text-amber-400",
            )}
          >
            {step.stream === "active" && <Radio className="animate-pulse" />}
            {step.stream}
          </Badge>
        </CardContent>
      </Card>
      <Card size="sm" className="gap-1">
        <CardContent className="space-y-1">
          <div className="text-muted-foreground">Pipeline</div>
          <div className="flex flex-wrap gap-1">
            {stageNames.map((s) => {
              const r = step.stages[s]
              return (
                <motion.span
                  key={s}
                  layout
                  className={cn(
                    "inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.5 font-mono",
                    !r && "bg-muted text-muted-foreground",
                    r === "passed" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                    r === "failed" && "bg-red-500/15 text-red-700 dark:text-red-400",
                  )}
                >
                  {r === "passed" && <Check className="size-3" />}
                  {r === "failed" && <X className="size-3" />}
                  {s}
                </motion.span>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/** `footer` renders under the final step's text. */
export function Walkthrough({ footer }: { footer?: React.ReactNode }) {
  const [active, setActive] = useState(0)
  const step = steps[active]
  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="order-2 md:order-1">
        {steps.map((_, i) => (
          <StepMarker key={i} index={i} active={i === active} onActive={setActive}>
            {i === steps.length - 1 ? footer : null}
          </StepMarker>
        ))}
      </div>
      <div className="order-1 md:order-2">
        <div className="sticky top-[8svh] space-y-4 md:top-[12svh]">
          <TerminalView active={active} />
          <Sequence step={step} active={active} />
          <StatusStrip step={step} />
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  i <= active ? "bg-primary" : "bg-muted",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
