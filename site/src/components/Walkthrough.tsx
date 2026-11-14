import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Check, Radio, Terminal, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { RichText } from "@/components/Section"
import { cn } from "@/lib/utils"
import { steps, type Actor, type Message, type Step, type TerminalLine } from "@/content"

const actors: { id: Actor; label: string; short: string }[] = [
  { id: "user", label: "User", short: "User" },
  { id: "agent", label: "Agent / model", short: "Agent" },
  { id: "client", label: "MCP client", short: "Client" },
  { id: "server", label: "MCP server", short: "Server" },
]
const col = (a: Actor) => actors.findIndex((x) => x.id === a)

function StepMarker({
  index,
  active,
  passed,
  onActive,
  children,
}: {
  index: number
  active: boolean
  passed: boolean
  onActive: (i: number) => void
  children?: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Fires when the step crosses just below the vertical middle of the viewport.
  const inView = useInView(ref, { margin: "-55% 0px -45% 0px" })
  useEffect(() => {
    if (inView) onActive(index)
  }, [inView, index, onActive])
  const step = steps[index]
  return (
    <div ref={ref} className="relative flex min-h-[70svh] items-center">
      {/* Marker on the progress line, centered on the step's vertical midpoint. */}
      <span
        className={cn(
          "absolute top-1/2 -left-[28px] size-3 -translate-y-1/2 rounded-full border-2 transition-colors duration-300",
          active
            ? "border-primary bg-primary"
            : passed
              ? "border-primary bg-background"
              : "border-border bg-background",
        )}
      />
      <div
        className={cn(
          "space-y-2 transition-opacity duration-300",
          !active && (passed ? "opacity-40" : "opacity-25"),
        )}
      >
        <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase tabular-nums">
          Step {index + 1} of {steps.length}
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
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    ref.current?.scrollTo({
      top: ref.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }, [active, reduceMotion])
  return (
    <div className="overflow-hidden rounded-xl border bg-zinc-950 text-zinc-100 shadow-xl dark:border-zinc-800">
      <div className="flex items-center gap-2 border-b border-zinc-800 px-3 py-2 text-xs text-zinc-400">
        <Terminal className="size-3.5" /> coding agent
      </div>
      <div ref={ref} className="h-32 space-y-1.5 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed md:h-56 md:p-4 md:text-[13px]">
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
  // Each arrow draws from sender to receiver, then its head and label appear.
  const start = i * 0.35
  const draw = 0.3
  return (
    <div className="relative h-11">
      <div
        className="absolute top-6"
        style={{ left: `${12.5 + left * 25}%`, width: `${width * 25}%` }}
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: start, duration: draw, ease: "easeOut" }}
          className={cn(
            "h-0 border-t-2",
            rightward ? "origin-left" : "origin-right",
            m.async ? "border-dashed border-amber-500" : "border-foreground/70",
          )}
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: start + draw * 0.8, duration: 0.1 }}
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
        <motion.div
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: start + draw * 0.5, duration: 0.2 }}
          className={cn(
            "absolute -top-5 font-mono text-[9px] whitespace-nowrap text-muted-foreground md:text-[11px]",
            // Server-side labels are long; let them extend left over the empty lanes.
            Math.max(a, b) === actors.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
          )}
        >
          {m.short ? (
            <>
              <span className="md:hidden">{m.short}</span>
              <span className="hidden md:inline">{m.label}</span>
            </>
          ) : (
            m.label
          )}
        </motion.div>
      </div>
    </div>
  )
}

function Sequence({ step, active }: { step: Step; active: number }) {
  return (
    <div className="relative overflow-hidden rounded-xl border bg-card p-3">
      <div className="grid grid-cols-4 text-center text-xs font-medium">
        {actors.map((a) => (
          <div key={a.id}>
            <span className="rounded-md border bg-background px-2 py-1 whitespace-nowrap">
              <span className="md:hidden">{a.short}</span>
              <span className="hidden md:inline">{a.label}</span>
            </span>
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
    <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2 text-xs md:gap-3">
      <Card size="sm" className="gap-1">
        <CardContent className="space-y-1">
          <div className="text-muted-foreground">
            Task<span className="hidden md:inline"> · tasks/get</span>
          </div>
          <Badge
            variant={step.status === "completed" ? "secondary" : "default"}
            className="font-mono text-[10px] md:text-xs"
          >
            {step.status}
          </Badge>
        </CardContent>
      </Card>
      <Card size="sm" className="gap-1">
        <CardContent className="space-y-1">
          <div className="text-muted-foreground">
            <span className="hidden md:inline">Event s</span>
            <span className="md:hidden">S</span>tream
          </div>
          <Badge
            variant="outline"
            className={cn(
              "font-mono text-[10px] md:text-xs",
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
                    "inline-flex shrink-0 items-center gap-0.5 rounded px-1 py-0.5 font-mono text-[10px] md:px-1.5 md:text-xs",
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

/** Desktop layout: step text scrolls on the left, the panel stays pinned on the right. */
function DesktopWalkthrough({ footer }: { footer?: React.ReactNode }) {
  const [active, setActive] = useState(0)
  return (
    <div className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
      <div className="relative order-1 pl-8">
        {/* Progress line: each step occupies an equal share, and markers sit at each
            share's midpoint, so the fill ends at the active marker. */}
        <div className="absolute top-0 bottom-0 left-[9px] w-0.5 bg-border">
          <motion.div
            className="w-full origin-top bg-primary"
            initial={false}
            animate={{ height: `${((active + 0.5) / steps.length) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        {steps.map((_, i) => (
          <StepMarker
            key={i}
            index={i}
            active={i === active}
            passed={i < active}
            onActive={setActive}
          >
            {i === steps.length - 1 ? footer : null}
          </StepMarker>
        ))}
      </div>
      <div className="order-2">
        {/* A viewport-tall sticky box centers the panel vertically. */}
        <div className="sticky top-0 flex h-svh flex-col justify-center">
          <Panel active={active} />
        </div>
      </div>
    </div>
  )
}

/** Terminal, sequence diagram, status strip, and segmented progress for one step. */
function Panel({ active }: { active: number }) {
  const step = steps[active]
  return (
    <div className="space-y-3 md:space-y-4">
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
  )
}

/**
 * Phone layout: one screen-tall frame stays pinned while the page scrolls through
 * a section that is one screen tall per step. Scroll position picks the step.
 */
function MobileStage({ footer }: { footer?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.round(p * (steps.length - 1)))))
  })
  // Once scrolling stops inside the pinned range, ease to the nearest step. Past the
  // last step the stage unpins and the page scrolls freely, so there's no trap at the end.
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let touching = false
    const settle = () => {
      const el = ref.current
      if (!el || touching || el.offsetHeight === 0) return
      const stepHeight = el.offsetHeight / steps.length
      const top = el.getBoundingClientRect().top + window.scrollY
      const offset = window.scrollY - top
      const lastStep = steps.length - 1
      if (offset <= 0 || offset >= lastStep * stepHeight) return
      const target = top + Math.round(offset / stepHeight) * stepHeight
      if (Math.abs(target - window.scrollY) < 2) return
      window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" })
    }
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(settle, 140)
    }
    const onTouchStart = () => {
      touching = true
      clearTimeout(timer)
    }
    const onTouchEnd = () => {
      touching = false
      onScroll()
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchend", onTouchEnd)
    }
  }, [reduceMotion])
  const step = steps[active]
  return (
    <div
      ref={ref}
      data-mobile-stage
      className="relative md:hidden"
      style={{ height: `${steps.length * 100}svh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-between gap-4 py-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-2"
          >
            <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase tabular-nums">
              Step {active + 1} of {steps.length}
            </span>
            <h3 className="text-xl font-semibold tracking-tight">{step.title}</h3>
            <p className="text-sm text-muted-foreground">
              <RichText text={step.note} />
            </p>
            {active === steps.length - 1 && footer && <div className="pt-2">{footer}</div>}
          </motion.div>
        </AnimatePresence>
        <Panel active={active} />
      </div>
    </div>
  )
}

/** `footer` renders under the final step's text. */
export function Walkthrough({ footer }: { footer?: React.ReactNode }) {
  return (
    <>
      <DesktopWalkthrough footer={footer} />
      <MobileStage footer={footer} />
    </>
  )
}
