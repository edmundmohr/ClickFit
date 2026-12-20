"use client";

import { useTranslations } from "next-intl";
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDotIcon,
  FlameIcon,
  InfoIcon,
  PlusIcon,
  StickyNoteIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { detectRecords } from "@/domain/training/records";
import type { ExerciseFeedback } from "@/domain/training/types";
import { cn } from "cn";
import { formatClock, formatDayShort, formatNumber } from "@/lib/format";
import { toDisplayWeight, unitSystemOf } from "@/lib/units";
import { ExerciseCheckIn } from "./exercise-check-in";
import { SetRow } from "./set-row";
import {
  isExerciseDone,
  toLoggedSet,
  usesWeight,
  workSetNumber,
  type ExerciseDraft,
  type SetDraft,
} from "./workout-state";

export interface InvalidField {
  setId: string;
  field: "weight" | "reps";
}

interface ExerciseCardProps {
  exercise: ExerciseDraft;
  invalid: InvalidField | null;
  onEdit: (setId: string, patch: Partial<SetDraft>) => void;
  onToggle: (setId: string) => void;
  onOpenOptions: (setId: string) => void;
  onAddSet: () => void;
  onAddWarmup: () => void;
  onEditNote: () => void;
  /** Öffnet Kurzbefehle und typische Fehler, ohne das Training zu verlassen. */
  onOpenInfo: () => void;
  /** Öffnet den Scheiben-Rechner; nur bei Übungen mit Scheiben vorhanden. */
  onOpenPlates?: () => void;
  /** Nach dem letzten Satz nach Anstrengung und RIR fragen. */
  checkIn: boolean;
  onFeedback: (feedback: ExerciseFeedback) => void;
  /** Aufgeklappt zeigt die Karte alle Sätze; eingeklappt nur Übung und Fortschritt. */
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function ExerciseCard({
  exercise,
  invalid,
  onEdit,
  onToggle,
  onOpenOptions,
  onAddSet,
  onAddWarmup,
  onEditNote,
  onOpenInfo,
  onOpenPlates,
  checkIn,
  onFeedback,
  expanded,
  onToggleExpanded,
}: ExerciseCardProps) {
  const t = useTranslations();
  const showWeight = usesWeight(exercise.type);
  const unitSystem = unitSystemOf(exercise.unit);
  const unit = t(`training.units.${exercise.unit}`);
  const isTimed = exercise.type === "duration";
  const done = isExerciseDone(exercise);
  const workSets = exercise.sets.filter((set) => set.type !== "warmup");
  const completedWorkSets = workSets.filter((set) => set.completed).length;
  const detailsId = `exercise-${exercise.id}-details`;

  const weightColumn =
    exercise.type === "weighted_bodyweight"
      ? t("workout.columns.extraWeight")
      : exercise.type === "assisted_bodyweight"
        ? t("workout.columns.assistance")
        : t("workout.columns.weight");

  const previousText = exercise.previous?.sets
    .map((set) => {
      const reps = set.reps ?? 0;
      if (!showWeight || set.weightKg === null) return String(reps);
      return `${formatNumber(toDisplayWeight(set.weightKg, unitSystem))} × ${reps}`;
    })
    .join(" · ");

  return (
    <Card id={`exercise-${exercise.id}`} className={cn("scroll-mt-20", expanded ? null : "gap-0 py-3")}>
      <CardHeader className={cn("gap-1", expanded ? null : "px-4")}>
        <div className="flex items-start gap-1">
          <button
            type="button"
            onClick={onToggleExpanded}
            aria-expanded={expanded}
            aria-controls={detailsId}
            className="-ml-1 flex min-h-11 min-w-0 flex-1 items-start gap-2 rounded-md pl-1 text-left"
          >
            <ChevronDownIcon
              aria-hidden
              className={cn(
                "text-muted-foreground mt-0.5 size-5 shrink-0 transition-transform",
                expanded ? null : "-rotate-90",
              )}
            />
            <span className="grid min-w-0 flex-1 gap-1">
              <CardTitle className="text-lg leading-tight">{exercise.name}</CardTitle>
              <span className="text-muted-foreground text-sm">
                {t(isTimed ? "training.prescriptionSeconds" : "training.prescription", {
                  sets: workSets.length,
                  repMin: exercise.repMin,
                  repMax: exercise.repMax,
                })}
                {" · "}
                {t("workout.rirTarget", { rir: exercise.targetRir })}
                {" · "}
                {t("workout.rest", { time: formatClock(exercise.restSeconds) })}
              </span>
              {expanded ? null : (
                <span
                  className={cn(
                    "flex items-center gap-1 text-sm",
                    done ? "text-primary font-medium" : "text-muted-foreground",
                  )}
                >
                  {done ? <CheckCircle2Icon aria-hidden className="size-4" /> : null}
                  {t("workout.progress", { done: completedWorkSets, total: workSets.length })}
                </span>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenInfo}
            aria-label={t("workout.details")}
            className="text-muted-foreground -mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center"
          >
            <InfoIcon className="size-5" aria-hidden />
          </button>
        </div>
        {expanded ? (
          <>
            <p className="text-sm">
              {exercise.previous && previousText
                ? `${t("workout.previous", { date: formatDayShort(exercise.previous.date) })}: ${previousText}`
                : t(exercise.hasTargetWeight ? "workout.noPreviousPlanned" : "workout.noPrevious")}
            </p>
            {exercise.note ? (
              <p className="bg-secondary rounded-md px-3 py-2 text-sm whitespace-pre-line">{exercise.note}</p>
            ) : null}
          </>
        ) : null}
      </CardHeader>
      <CardContent id={detailsId} hidden={!expanded} className="grid gap-2">
        <div
          aria-hidden
          className={
            showWeight
              ? "text-muted-foreground grid grid-cols-[2.75rem_1fr_1fr_3.5rem_2.75rem] gap-1.5 px-1 text-center text-xs"
              : "text-muted-foreground grid grid-cols-[2.75rem_1fr_3.5rem_2.75rem] gap-1.5 px-1 text-center text-xs"
          }
        >
          <span>{t("workout.columns.set")}</span>
          {showWeight ? <span>{`${weightColumn} (${unit})`}</span> : null}
          <span>{isTimed ? t("workout.columns.seconds") : t("workout.columns.reps")}</span>
          <span>{t("workout.columns.rir")}</span>
          <span>{t("workout.columns.done")}</span>
        </div>
        {exercise.sets.map((set) => (
          <SetRow
            key={set.id}
            set={set}
            number={workSetNumber(exercise.sets, set.id)}
            showWeight={showWeight}
            repsPlaceholder={`${exercise.repMin}–${exercise.repMax}`}
            isRecord={detectRecords([toLoggedSet(exercise, set)], exercise.bests, exercise.type).length > 0}
            invalid={invalid?.setId === set.id ? invalid.field : null}
            onEdit={(patch) => onEdit(set.id, patch)}
            onToggle={() => onToggle(set.id)}
            onOpenOptions={() => onOpenOptions(set.id)}
          />
        ))}
        {done || exercise.feedback ? (
          <ExerciseCheckIn feedback={exercise.feedback} ask={checkIn && done} onChange={onFeedback} />
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={onAddSet}>
            <PlusIcon aria-hidden />
            {t("workout.addSet")}
          </Button>
          {showWeight ? (
            <Button variant="outline" size="sm" onClick={onAddWarmup}>
              <FlameIcon aria-hidden />
              {t("workout.addWarmup")}
            </Button>
          ) : null}
          {onOpenPlates ? (
            <Button variant="outline" size="sm" onClick={onOpenPlates}>
              <CircleDotIcon aria-hidden />
              {t("workout.plates.open")}
            </Button>
          ) : null}
          <Button variant="outline" size="sm" onClick={onEditNote}>
            <StickyNoteIcon aria-hidden />
            {t("workout.exerciseNote")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
