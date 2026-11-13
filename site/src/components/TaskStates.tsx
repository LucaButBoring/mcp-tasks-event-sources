import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"

/** Minimal SEP-2663 state machine for readers who only skimmed Tasks. */
export function TaskStates() {
  const terminal = ["completed", "failed", "cancelled"]
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      className="flex flex-wrap items-center gap-3 font-mono text-sm"
    >
      <Badge variant="outline" className="font-mono">tools/call</Badge>
      <ArrowRight className="size-4 text-muted-foreground" />
      <div className="flex flex-col items-center gap-1">
        <Badge className="font-mono">working</Badge>
        <span className="text-[11px] text-muted-foreground">⇅ input_required</span>
      </div>
      <ArrowRight className="size-4 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        {terminal.map((s) => (
          <Badge key={s} variant="secondary" className="font-mono">
            {s}
          </Badge>
        ))}
      </div>
    </motion.div>
  )
}
