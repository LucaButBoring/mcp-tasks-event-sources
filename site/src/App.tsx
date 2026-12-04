import { motion, useScroll, useSpring } from "motion/react"
import { ArrowDown, GitPullRequest } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Code, Reveal, RichText, Section } from "@/components/Section"
import { TaskStates } from "@/components/TaskStates"
import { Timeline } from "@/components/Timeline"
import { Walkthrough } from "@/components/Walkthrough"
import { PR_URL, SEP_URL, TASKS_URL, createTaskResult, fieldNotes } from "@/content"

function ProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary"
    />
  )
}

function Hero() {
  return (
    <section className="relative mx-auto flex min-h-[85svh] max-w-6xl flex-col justify-center gap-8 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Draft SEP</Badge>
          <Badge variant="outline">Tasks × Events</Badge>
        </div>
        <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">Task Event Streams</h1>
        <p className="max-w-xl text-xl text-muted-foreground">
          A proposal to deliver intermediate results from a running task to the model through an
          Events subscription.
        </p>
        <div className="flex gap-3">
          <Button asChild>
            <a href={PR_URL}>
              <GitPullRequest /> ext-events#2
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="#walkthrough">Walkthrough</a>
          </Button>
        </div>
      </motion.div>
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted-foreground"
      >
        <ArrowDown className="size-5" />
      </motion.div>
    </section>
  )
}

export default function App() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <ProgressBar />
      <Hero />

      <Section
        id="tasks"
        eyebrow="Background"
        title="Tools can return tasks"
        sub={
          <>
            A tool call may return a task: a unit of asynchronous work, comparable to a job, which
            the client polls with <Code>tasks/get</Code> until it reaches a terminal status.{" "}
            <a className="underline underline-offset-4" href={TASKS_URL}>
              SEP-2663
            </a>
          </>
        }
      >
        <TaskStates />
        <Reveal className="grid gap-4 md:grid-cols-3">
          {[
            ["statusMessage", "A single optional string, with no schema, ordering, or replay."],
            ["inputRequests", "Moves the task to input_required until the client responds."],
            ["progress / logging", "Not permitted on tasks."],
          ].map(([k, v]) => (
            <Card key={k} size="sm">
              <CardHeader>
                <CardTitle className="font-mono text-sm">{k}</CardTitle>
                <CardDescription>{v}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Reveal>
      </Section>

      <Section
        id="problem"
        eyebrow="Motivation"
        title="Visibility into running tasks"
        sub="Without intermediate results, the model only gets a turn when the task is created and when it finishes."
      >
        <Timeline />
      </Section>

      <Section
        id="change"
        eyebrow="Proposal"
        title={
          <>
            One optional field on <Code>CreateTaskResult</Code>
          </>
        }
        sub="The field references an Events subscription. Servers include it only when both sides support the Events extension."
      >
        <div className="grid items-start gap-8 md:grid-cols-[3fr_2fr]">
          <Reveal>
            <pre className="overflow-x-auto rounded-xl border bg-zinc-950 dark:border-zinc-800 p-5 font-mono text-[13px] leading-relaxed text-zinc-300 shadow-xl">
              {createTaskResult.split("\n").map((line, i) => {
                const hl = i >= 5 && i <= 9
                return (
                  <div
                    key={i}
                    className={hl ? "-mx-5 border-l-2 border-amber-400 bg-amber-400/10 px-5 text-amber-100" : ""}
                  >
                    {line || " "}
                  </div>
                )
              })}
            </pre>
          </Reveal>
          <div className="space-y-3">
            {fieldNotes.map((f, i) => (
              <Reveal key={f.field} delay={0.15 * i}>
                <Card size="sm">
                  <CardHeader>
                    <CardTitle className="font-mono text-sm">{f.field}</CardTitle>
                    <CardDescription>
                      <RichText text={f.text} />
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <section id="walkthrough" className="mx-auto w-full max-w-6xl px-6 pt-16 md:pt-24">
        <Reveal className="max-w-2xl space-y-3">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Example
          </p>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Running CI from a coding agent
          </h2>
          <p className="text-lg text-muted-foreground">
            A CI pipeline runs as a task, with each stage result delivered as an event.
          </p>
        </Reveal>
        <Walkthrough
          footer={
            <div className="flex gap-3">
              <Button asChild>
                <a href={SEP_URL}>Read the SEP</a>
              </Button>
              <Button variant="outline" asChild>
                <a href={PR_URL}>Discuss on GitHub</a>
              </Button>
            </div>
          }
        />
        <div className="h-[15svh]" />
      </section>
    </div>
  )
}
