import { motion } from "motion/react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function Section({
  id,
  eyebrow,
  title,
  sub,
  children,
  className,
}: {
  id: string
  eyebrow?: string
  title: ReactNode
  sub?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative mx-auto flex min-h-svh w-full max-w-6xl snap-start flex-col justify-center gap-10 px-6 py-24",
        className,
      )}
    >
      <motion.header
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl space-y-3"
      >
        {eyebrow && (
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            {eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
        {sub && <p className="text-lg text-muted-foreground">{sub}</p>}
      </motion.header>
      {children}
    </section>
  )
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
  )
}

/** Renders `backtick` spans in a plain string as inline code. */
export function RichText({ text }: { text: string }) {
  return text
    .split("`")
    .map((part, i) => (i % 2 === 1 ? <Code key={i}>{part}</Code> : part))
}
