/**
 * EVALUATION ONLY — mapping of our prototype exercises to sample animations from
 * github.com/ozansozuozgit/flow-exercise-dataset (artwork CC0-1.0, AI-generated,
 * not professionally reviewed; data MIT, upstream hasaneyldrm/exercises-dataset).
 * Frames live in web/public/flow-sample/ (git-ignored). See Docs/RESEARCH.md R-02.
 */
export type FlowMatch = {
  ours: string; // our exercise id
  flowId: string;
  flowName: string;
  match: "exact" | "closest";
  target: string;
};

export const FLOW_SAMPLES: FlowMatch[] = [
  { ours: "goblet-squat", flowId: "1760", flowName: "dumbbell goblet squat", match: "exact", target: "quads" },
  { ours: "push-up", flowId: "0662", flowName: "push-up", match: "exact", target: "pectorals" },
  { ours: "knee-push-up", flowId: "3211", flowName: "kneeling push-up (male)", match: "exact", target: "pectorals" },
  { ours: "plank", flowId: "0464", flowName: "front plank with twist", match: "closest", target: "abs" },
  { ours: "biceps-curl", flowId: "0294", flowName: "dumbbell biceps curl", match: "exact", target: "biceps" },
  { ours: "romanian-deadlift", flowId: "1459", flowName: "dumbbell romanian deadlift", match: "exact", target: "glutes" },
  { ours: "one-arm-row", flowId: "0292", flowName: "dumbbell one arm bent-over row", match: "exact", target: "upper back" },
  { ours: "shoulder-press", flowId: "0405", flowName: "dumbbell seated shoulder press", match: "exact", target: "delts" },
  { ours: "lateral-raise", flowId: "0334", flowName: "dumbbell lateral raise", match: "exact", target: "delts" },
  { ours: "reverse-lunge", flowId: "0381", flowName: "dumbbell rear lunge", match: "exact", target: "glutes" },
  { ours: "glute-bridge", flowId: "3013", flowName: "low glute bridge on floor", match: "exact", target: "glutes" },
  { ours: "floor-press", flowId: "1298", flowName: "kettlebell one arm floor press", match: "closest", target: "pectorals" },
];

export const FLOW_SEQUENCE = [0, 1, 2, 1];
export const FLOW_FRAME_MS = 180;
export const flowFrame = (id: string, i: number) => `/flow-sample/${id}/frame-0${i}.svg`;
