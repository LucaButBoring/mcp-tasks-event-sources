import { motion } from "motion/react"
import { Bot, EyeOff, Radio } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Two horizontal lanes over the life of one task: without an event stream the
 * model only gets turns at creation and completion; with one, each event is a turn.
 */
const events = [
  { at: 28, label: "build ✓" },
  { at: 48, label: "lint ✓" },
  { at: 70, label: "test ✗" },
]

function Turn({ at, label, delay }: { at: number; label: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 20 }}
      className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      style={{ left: `${at}%` }}
    >
      <div className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
        <Bot className="size-4" />
      </div>
      <span className="absolute top-10 font-mono text-[11px] whitespace-nowrap text-muted-foreground">
        {label}
      </span>
    </motion.div>
  )
}

function Lane({
  title,
  icon,
  caption,
  children,
}: {
  title: string
  icon: React.ReactNode
  caption?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-medium">
        {icon}
        {title}
      </div>
      <div className="relative h-24 rounded-xl border bg-card">
        {/* Inset so end markers and their labels stay within the card. */}
        <div className="absolute inset-x-12 top-1/2 h-px bg-border" />
        <div className="absolute inset-x-12 inset-y-0">{children}</div>
        {caption && (
          <span className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 rounded bg-background px-2 font-mono text-xs text-muted-foreground md:block">
            {caption}
          </span>
        )}
      </div>
      {/* Too wide to fit on the track at phone widths, so it moves below. */}
      {caption && (
        <p className="font-mono text-xs text-muted-foreground md:hidden">{caption}</p>
      )}
    </div>
  )
}

export function Timeline() {
  return (
    <div className="space-y-8">
      <Lane
        title="Polling only"
        icon={<EyeOff className="size-4 text-muted-foreground" />}
        caption="only statusMessage is visible to the model"
      >
        <Turn at={0} label="tools/call" delay={0} />
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="absolute top-1/2 left-[5%] h-6 w-[90%] origin-left -translate-y-1/2 rounded-md bg-[repeating-linear-gradient(135deg,var(--muted)_0_6px,transparent_6px_12px)]"
        />
        {[15, 30, 45, 60, 75, 90].map((at, i) => (
          <motion.div
            key={at}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 + i * 0.12 }}
            className={cn(
              "absolute top-3 -translate-x-1/2 font-mono text-[10px] text-muted-foreground",
              // Phones show every other tick so the labels don't collide.
              i % 2 === 1 && "hidden md:block",
            )}
            style={{ left: `${at}%` }}
          >
            tasks/get
          </motion.div>
        ))}
        <Turn at={100} label="result" delay={1.4} />
      </Lane>

      <Lane title="With an event stream" icon={<Radio className="size-4 text-primary" />}>
        <Turn at={0} label="tools/call" delay={0} />
        {events.map((e, i) => (
          <Turn key={e.at} at={e.at} label={e.label} delay={0.4 + i * 0.3} />
        ))}
        <Turn at={100} label="result" delay={1.4} />
      </Lane>
    </div>
  )
}
