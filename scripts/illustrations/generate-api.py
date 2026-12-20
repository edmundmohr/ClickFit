#!/usr/bin/env python3
"""Erzeugt Übungsillustrationen über die Gemini-API (siehe docs/GRAPHICS.md).

Aufruf: generate-api.py <Arbeitsordner> <motifs.tsv> [--model MODELL] [--only id1,id2]

Im Arbeitsordner muss style-reference.jpg liegen. Der API-Schlüssel steht in
~/.config/clickfit/gemini-api-key (nur für den Benutzer lesbar). Fertige Bilder landen
in out/<id>.jpg (960 px breit), die Originale in orig/. Vorhandene Bilder in out/ werden
übersprungen; abgelehnte Bilder aus out/ entfernen, dann erzeugt der nächste Lauf sie neu.
"""
import argparse
import base64
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

KEY_FILE = Path.home() / ".config" / "clickfit" / "gemini-api-key"
API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
STYLE = (
    "Style: the attached image is the binding style reference. Match it exactly: the same "
    "faceless bald gender-neutral mannequin figure in light grey-white with thin black contour "
    "lines, the same flat vector look with solid fills, the same mid-grey equipment, the same "
    "near-black background (#0a0a0a) with a thin floor line, and the working muscles filled in "
    "the same bright lime green (#a3e635) as clean simple shapes. Only the pose, the viewing "
    "angle and the equipment change. 4:3 landscape, whole body and all equipment fully visible "
    "and centred. Anatomically correct: exactly two arms and two legs, natural joints, each "
    "hand holds its equipment. Show only the equipment the motif names; if it names none, show no "
    "equipment at all (no dumbbells, kettlebells, weight plates or mats). No text, no letters, no "
    "numbers, no logos, no arrows, exactly one person."
)


def generate(key: str, model: str, reference: bytes, motif: str) -> bytes:
    body = {
        "contents": [{
            "parts": [
                {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(reference).decode()}},
                {"text": f"Generate one illustration. Motif: {motif} {STYLE}"},
            ]
        }],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "4:3"}},
    }
    request = urllib.request.Request(
        API.format(model=model),
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    with urllib.request.urlopen(request, timeout=300) as response:
        data = json.load(response)
    for candidate in data.get("candidates", []):
        for part in candidate.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"])
    raise RuntimeError(f"keine Bilddaten: {json.dumps(data)[:300]}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("work")
    parser.add_argument("motifs")
    parser.add_argument("--model", default="gemini-3-pro-image")
    parser.add_argument("--only", default="")
    args = parser.parse_args()

    work = Path(args.work).expanduser()
    for folder in ("out", "orig", "logs"):
        (work / folder).mkdir(exist_ok=True)
    key = KEY_FILE.read_text().strip()
    reference = (work / "style-reference.jpg").read_bytes()
    only = {item for item in args.only.split(",") if item}
    progress = (work / "progress.txt").open("a")
    progress.write(f"api run {time.strftime('%Y-%m-%dT%H:%M')} {args.model}\n")

    for line in Path(args.motifs).expanduser().read_text().splitlines():
        if "\t" not in line:
            continue
        exercise_id, motif = line.split("\t", 1)
        if only and exercise_id not in only:
            continue
        if (work / "out" / f"{exercise_id}.jpg").exists():
            continue
        try:
            image = generate(key, args.model, reference, motif)
        except urllib.error.HTTPError as error:
            detail = error.read().decode(errors="replace")[:300]
            progress.write(f"failed {exercise_id} http {error.code}\n")
            print(f"failed {exercise_id}: {error.code} {detail}", flush=True)
            if error.code in (401, 403, 429):
                break
            continue
        except Exception as error:  # Netzwerk oder leere Antwort: nächste Übung
            progress.write(f"failed {exercise_id}\n")
            print(f"failed {exercise_id}: {error}", flush=True)
            continue
        original = work / "orig" / f"{exercise_id}.png"
        original.write_bytes(image)
        subprocess.run(
            ["sips", "-Z", "960", "-s", "format", "jpeg", "-s", "formatOptions", "72",
             str(original), "--out", str(work / "out" / f"{exercise_id}.jpg")],
            check=True, capture_output=True,
        )
        progress.write(f"ok {exercise_id}\n")
        progress.flush()
        print(f"ok {exercise_id}", flush=True)
    progress.write("api run finished\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
