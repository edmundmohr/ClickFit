/**
 * Übungen mit abgenommener Illustration unter `public/illustrations/exercises/<id>.jpg`
 * (960 × 716 px, Erzeugung siehe docs/GRAPHICS.md). Übungen ohne Eintrag zeigen nur den Text.
 */
export const ILLUSTRATED_EXERCISE_IDS: readonly string[] = [
  "back-extension",
  "band-chest-fly",
  "band-curl",
  "band-lat-pulldown",
  "band-lateral-raise",
  "band-leg-extension",
  "band-overhead-press",
  "band-pull-apart",
  "band-seated-row",
  "band-triceps-pushdown",
  "barbell-back-squat",
  "barbell-bench-press",
  "barbell-curl",
  "barbell-row",
  "barbell-shrug",
  "bodyweight-calf-raise",
  "bodyweight-good-morning",
  "bodyweight-lunge",
  "bodyweight-squat",
  "cable-crossover",
  "cable-crunch",
  "chest-press-machine",
  "crunch",
  "dead-hang",
  "deadlift",
  "dumbbell-bench-press",
  "dumbbell-calf-raise",
  "dumbbell-curl",
  "dumbbell-fly",
  "dumbbell-hip-thrust",
  "dumbbell-lateral-raise",
  "dumbbell-lunge",
  "dumbbell-reverse-fly",
  "dumbbell-romanian-deadlift",
  "dumbbell-row",
  "dumbbell-shoulder-press",
  "dumbbell-shrug",
  "face-pull",
  "glute-bridge",
  "goblet-squat",
  "hanging-knee-raise",
  "hip-abduction-machine",
  "hip-adduction-machine",
  "kettlebell-swing",
  "lat-pulldown",
  "leg-extension",
  "leg-press",
  "lying-leg-curl",
  "overhead-dumbbell-triceps-extension",
  "overhead-press",
  "pec-deck",
  "pike-push-up",
  "plank",
  "pull-up",
  "push-up",
  "reverse-pec-deck",
  "romanian-deadlift",
  "seated-cable-row",
  "seated-row-machine",
  "shoulder-press-machine",
  "skull-crusher",
  "sliding-leg-curl",
  "standing-calf-raise-machine",
  "superman",
  "suspension-row",
  "table-inverted-row",
  "triceps-pushdown",
  "wrist-curl",
];

export const EXERCISE_ILLUSTRATION_WIDTH = 960;
export const EXERCISE_ILLUSTRATION_HEIGHT = 716;

const illustrated = new Set(ILLUSTRATED_EXERCISE_IDS);

/** Pfad der Illustration oder `null`, wenn es für die Übung (noch) keine gibt. */
export function exerciseIllustrationPath(exerciseId: string): string | null {
  return illustrated.has(exerciseId) ? `/illustrations/exercises/${exerciseId}.jpg` : null;
}
