# Extraction coverage report: Fundamentals of Biology (ZEX108E)

Extracted 25 Nov 2026 from the 15 files in `Biology materials/` (Moodle course download).

## What's in `extracted/`
| Path | Contents |
|---|---|
| `lectures/01-…md` … `12-…md` | Structured notes per lecture: summary, key concepts, key terms, processes, comparison tables, facts and numbers, likely exam points, flashcards, quiz. Every point cites its slide `[p.N]` (PDF page) or `[s.N]` (PPTX slide). |
| `data/lectures.json` | All 12 lectures as structured data (sections, terms, processes, facts, exam points) |
| `data/flashcards.json` | 453 flashcards `{id, lecture, q, a, src}` |
| `data/quiz.json` | 146 multiple-choice questions `{id, lecture, q, options[4], answer, explanation, src}`; answer positions shuffled |
| `data/exam.json` | Exam rules |
| `data/slides.json` | Slide image paths per lecture |
| `slides/NN/pNNN.jpg` | Every PDF page rendered as an image (634 images, 1280 px wide) |
| `raw/*.txt` | Raw text of every page/slide, as extracted |
| `tools/build_json.py` | Regenerates `data/*.json` from `lectures/*.md` (run `python3 extracted/tools/build_json.py`) |

## Coverage per lecture
| # | Lecture | Lecturer | Pages | Picture pages read visually | Notes |
|---|---|---|---|---|---|
| 01 | The cell nucleus | Mandák | 41 | 6 | Also contains the exam rules (p.3) |
| 02 | Basic genetic mechanisms | Mandák | 34 | 3 | – |
| 03 | Viruses | Černý | 73 | 33 | Many slides are title + picture only |
| 04 | Cell organisation I | Panská | 58 | 6 | – |
| 05 | Cell organisation II | Panská | 49 | 6 | – |
| 06 | Cell cycle, mitosis, meiosis | Dvořák | 38 PDF / 40 PPTX | 9 | **Used the updated PPTX** (adds "Did you know?" facts on APC/C, cohesin, cell plate, oocytes, etc.) |
| 07 | Respiratory chain | Dvořák | 41 PDF / 42 PPTX | 15 | Updated PPTX used; content same as PDF |
| 08 | Photosynthesis | Krak | 61 | 18 | Many animation-style pages (electron path built up step by step) |
| 09 | Physiological functions in plants | Kocourková | 75 | 6 | Largest lecture (~8,800 words) |
| 10 | Physiological functions in animals | Bílý | 76 | 45 | **Almost entirely pictures**; all read visually |
| 11 | Taxonomy and nomenclature | Růžička | 50 | 9 | – |
| 12 | Tree of life – evolution | Růžička | 38 | 9 | – |

Every page of every file was read (text or image). No page was skipped. Decorative pages (title photos, "Thank you") carry no content.

**Lectures not yet held** (as of 25 Nov 2026): 09 (27 Nov), 11 (4 Dec), 10 (11 Dec), 12 (18 Dec). Their slides are already on Moodle and were extracted, but **lecturers may update them**. Re-download near the exam and rerun the extraction for changed files.

## Things on the slides that look wrong or unclear
- **L06 PDF p.6**: says "conditions suitable for S phase and **meiosis**" / "G2 → **meiosis**"; the updated PPTX corrects this to **mitosis**. Notes follow the PPTX.
- **L09 p.43**: says "rate diffusion of CO₂ out of the leaf is much faster than rate of diffusion of H₂O into the leaf", which is garbled. The intended point is that water is lost faster than CO₂ enters (steeper gradient, smaller molecule). Notes state the intended meaning.
- **L09 p.44**: "Chloroplasts produce sugar during day (8 hours)": the "8 hours" is from the slide.
- **L09 p.12**: parenchyma "provide support" is listed together with storage; kept as on the slide.
- **L12 p.11**: heading "Perpendicular change" (probably meant "vertical" inheritance / variation); content kept.
- **L06 s.14**: "S-cyclins … High level until **meiosis**" (likely means mitosis); notes say mitosis.

## Added context not written on a slide (kept minimal, flagged here)
- L01: "Down syndrome = trisomy 21" (the slide shows a Down syndrome picture only).
- L03: Jenner used **cowpox against smallpox**; Pasteur's vaccine was against **rabies** (slides give names and dates only). Baltimore class names (I–VII) are read off the diagram.
- L03 p.68 "Beneficial viruses": the slide shows phages, a vaccination cartoon and a placenta with no text; notes list what is shown without explaining it.
- L04: Na⁺/K⁺ pump **3 Na⁺ out / 2 K⁺ in** is read from the diagram (p.55).
- L07: citric acid cycle totals (3 NADH, 1 FADH₂, 1 GTP, 2 CO₂) are from the diagram's "net result" (PDF p.33).
- L08: Calvin cycle totals (3 CO₂ → 1 G3P; 9 ATP, 6 NADPH) are from the diagram (p.46).
- L12: the five mass extinctions (end-Ordovician, late Devonian, end-Permian, end-Triassic, end-Cretaceous) are named from the chart on p.37.

## Not included
- **Moodle "Cell organisation II" URL** (a web link in topic 5, not a file).
- **Exam test course** (Moodle id 39): closed to students.
- **Exam pass mark, time limit, question type**: not published anywhere checked (slides, syllabus, UIS catalogue, Moodle).
