import { describe, expect, it } from "vitest";
import { nextOpenIds } from "@/features/training/components/workout/workout-state";

type Item = Parameters<typeof nextOpenIds>[0][number];

const item = (id: string, done: boolean, groupId: string | null = null): Item => ({
  id,
  groupId,
  sets: [
    { id: `${id}-w`, type: "warmup", weightText: "", repsText: "", rir: null, note: "", completed: false },
    { id: `${id}-1`, type: "work", weightText: "", repsText: "", rir: null, note: "", completed: done },
  ],
});

describe("nextOpenIds", () => {
  it("klappt die erste offene Übung auf", () => {
    expect(nextOpenIds([item("a", true), item("b", false), item("c", false)])).toEqual(["b"]);
  });

  it("überspringt die gerade abgeschlossene Übung", () => {
    expect(nextOpenIds([item("a", false), item("b", false)], "a")).toEqual(["b"]);
  });

  it("klappt bei Supersätzen die offenen Übungen der Gruppe auf", () => {
    const list = [item("a", true), item("b", false, "g"), item("c", false, "g"), item("d", false)];
    expect(nextOpenIds(list)).toEqual(["b", "c"]);
  });

  it("gibt nichts zurück, wenn alles erledigt ist", () => {
    expect(nextOpenIds([item("a", true)])).toEqual([]);
  });
});
