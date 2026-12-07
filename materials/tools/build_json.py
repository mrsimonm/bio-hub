#!/usr/bin/env python3
"""Build hub data files from the lecture notes.

Reads  extracted/lectures/*.md  and writes  extracted/data/*.json:
  lectures.json    - one object per lecture (meta, summary, sections, terms, processes, facts, exam points)
  flashcards.json  - [{id, lecture, q, a, src}]
  quiz.json        - [{id, lecture, q, options[4], answer (index), explanation, src}]
  exam.json        - exam rules for the course
  slides.json      - slide image paths per lecture

Run:  python3 extracted/tools/build_json.py
"""
import json
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LECT = ROOT / "lectures"
DATA = ROOT / "data"
SLIDES = ROOT / "slides"

SRC_RE = re.compile(r"\s*\[((?:p|s)\.[^\]]+)\]\s*$")


def split_src(text):
    m = SRC_RE.search(text)
    if not m:
        return text.strip(), None
    return text[: m.start()].strip(), m.group(1)


def parse_front(md):
    meta = {}
    if md.startswith("---"):
        end = md.index("---", 3)
        for line in md[3:end].strip().splitlines():
            k, _, v = line.partition(":")
            meta[k.strip()] = v.strip()
        md = md[end + 3 :]
    return meta, md


def sections(md):
    """Split on '## ' headings -> {title: body}."""
    out, cur, buf = {}, None, []
    for line in md.splitlines():
        if line.startswith("## "):
            if cur:
                out[cur] = "\n".join(buf).strip()
            cur, buf = line[3:].strip(), []
        elif cur:
            buf.append(line)
    if cur:
        out[cur] = "\n".join(buf).strip()
    return out


def subsections(body):
    """Split on '### ' headings -> [{title, markdown}]."""
    out, cur, buf = [], None, []
    for line in body.splitlines():
        if line.startswith("### "):
            if cur is not None:
                out.append({"title": cur, "markdown": "\n".join(buf).strip()})
            cur, buf = line[4:].strip(), []
        else:
            buf.append(line)
    if cur is not None:
        out.append({"title": cur, "markdown": "\n".join(buf).strip()})
    elif "\n".join(buf).strip():
        out.append({"title": "", "markdown": "\n".join(buf).strip()})
    return out


def bullets(body):
    return [split_src(l[2:])[0] for l in body.splitlines() if l.startswith("- ")]


def parse_terms(body):
    terms = []
    for l in body.splitlines():
        m = re.match(r"- \*\*(.+?)\*\*:\s*(.+)$", l)
        if m:
            d, src = split_src(m.group(2))
            terms.append({"term": m.group(1), "definition": d, "src": src})
    return terms


def parse_flashcards(body, lid, errors):
    cards = []
    for l in body.splitlines():
        if not l.startswith("Q:"):
            continue
        if " :: A: " not in l:
            errors.append(f"{lid}: bad flashcard line: {l[:60]}")
            continue
        q, a = l[2:].split(" :: A: ", 1)
        a, src = split_src(a)
        cards.append({"id": f"{lid}-F{len(cards)+1:02d}", "lecture": lid, "q": q.strip(), "a": a, "src": src})
    return cards


def parse_quiz(body, lid, errors):
    qs = []
    for block in re.split(r"\n\s*\n", body.strip()):
        lines = [l for l in block.splitlines() if l.strip()]
        if not lines or not lines[0].startswith("Q:"):
            continue
        q = lines[0][2:].strip()
        opts, ans, expl, src = [], [], "", None
        for l in lines[1:]:
            if l.startswith("* "):
                ans.append(len(opts)); opts.append(l[2:].strip())
            elif l.startswith("- "):
                opts.append(l[2:].strip())
            elif l.startswith("E:"):
                expl, src = split_src(l[2:].strip())
        if len(opts) != 4 or len(ans) != 1:
            errors.append(f"{lid}: quiz '{q[:50]}' has {len(opts)} options / {len(ans)} answers")
            continue
        qid = f"{lid}-Q{len(qs)+1:02d}"
        # Shuffle options deterministically (seeded by id) so the correct answer isn't always in the same slot.
        order = list(range(4))
        random.Random(qid).shuffle(order)
        qs.append({"id": qid, "lecture": lid, "q": q, "options": [opts[i] for i in order],
                   "answer": order.index(ans[0]), "explanation": expl, "src": src})
    return qs


def main():
    DATA.mkdir(exist_ok=True)
    errors, lectures, cards, quiz, slides = [], [], [], [], {}
    for f in sorted(LECT.glob("[0-9][0-9]-*.md")):
        meta, md = parse_front(f.read_text(encoding="utf-8"))
        lid = meta.get("id", f.stem[:2])
        sec = sections(md)
        for need in ("Summary", "Key concepts", "Key terms", "Flashcards", "Quiz"):
            if need not in sec:
                errors.append(f"{lid}: missing section '{need}'")
        num = f.stem[:2]
        imgs = sorted(p.name for p in (SLIDES / num).glob("p*.jpg")) if (SLIDES / num).exists() else []
        slides[lid] = [f"slides/{num}/{n}" for n in imgs]
        lectures.append({
            "id": lid,
            "number": int(num),
            "title": meta.get("title", ""),
            "lecturer": meta.get("lecturer", ""),
            "date": meta.get("date", ""),
            "source": meta.get("source", ""),
            "refs": meta.get("refs", "[p.N] = PDF page N"),
            "notesFile": f"lectures/{f.name}",
            "summary": sec.get("Summary", ""),
            "sections": subsections(sec.get("Key concepts", "")),
            "terms": parse_terms(sec.get("Key terms", "")),
            "processes": subsections(sec.get("Processes", "")),
            "comparisons": sec.get("Comparisons", ""),
            "facts": bullets(sec.get("Facts & numbers", "")),
            "examPoints": bullets(sec.get("Likely exam points", "")),
            "slideCount": len(imgs),
        })
        cards += parse_flashcards(sec.get("Flashcards", ""), lid, errors)
        quiz += parse_quiz(sec.get("Quiz", ""), lid, errors)

    exam = {
        "course": "Fundamentals of Biology (ZEX108E), WS 2026/27, CZU Faculty of Environmental Sciences",
        "guarantor": "prof. Mgr. Bohumil Mandák, Ph.D.",
        "format": "Written test of 24 questions based only on the lectures (taken in a separate Moodle exam course)",
        "credits": 6,
        "terms": "3 exam terms per student; if you first come on the last listed term you do not get two more after failing",
        "literature": "Alberts (2014) Molecular Biology of the Cell; 'almost exclusively lectures will be required'",
        "unknown": ["pass mark", "time limit", "question type"],
        "src": "L01 [p.3-4]; UIS course catalogue",
    }
    out = {"lectures.json": lectures, "flashcards.json": cards, "quiz.json": quiz,
           "exam.json": exam, "slides.json": slides}
    for name, obj in out.items():
        (DATA / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"lectures: {len(lectures)}  terms: {sum(len(l['terms']) for l in lectures)}  "
          f"flashcards: {len(cards)}  quiz: {len(quiz)}  slide images: {sum(len(v) for v in slides.values())}")
    for l in lectures:
        n = l["id"]
        print(f"  {n}: sections={len(l['sections'])} terms={len(l['terms'])} "
              f"cards={sum(c['lecture']==n for c in cards)} quiz={sum(q['lecture']==n for q in quiz)} slides={l['slideCount']}")
    if errors:
        print("ERRORS:", *errors, sep="\n  ")
        sys.exit(1)


if __name__ == "__main__":
    main()
