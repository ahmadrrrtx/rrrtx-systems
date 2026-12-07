/**
 * The four process stages, shared by the homepage rail (5 · Principles +
 * Process) and the `/systems#process` strip (P4 folds `/process`). Copy is
 * unchanged from the legacy ProcessStages strip — do not edit.
 */
export const PROCESS_STAGES = [
  {
    number: "01",
    title: "Discover",
    subtitle: "Audit & map",
    description:
      "Audit the current stack, conversion path, automation gaps, and delivery constraints before changing code.",
  },
  {
    number: "02",
    title: "Build",
    subtitle: "Architecture & code",
    description:
      "Engineer the smallest responsible solution around your business logic, data, and existing integrations.",
  },
  {
    number: "03",
    title: "Deploy",
    subtitle: "Ship & validate",
    description:
      "Release through controlled environments with testing, monitoring, documentation, and a clear rollback path.",
  },
  {
    number: "04",
    title: "Optimize",
    subtitle: "Measure & tune",
    description:
      "Measure conversion, reliability, performance, and lead quality, then improve what the evidence supports.",
  },
] as const;
