#!/usr/bin/env python3
"""Build simulator/questions.js from the repo's markdown question files.

Sources:
  NN-<topic>/questions.md    topic practice questions (topic = folder)
  mock-exams/exam-N.md       full mock exams (topic/domain from HTML comments)

Usage: python3 simulator/build_questions.py [--check]
  --check  exit 1 if questions.js is missing or out of date (for CI)
"""
import json
import pathlib
import re
import sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "simulator" / "questions.js"

DOMAINS = {
    "secure": "Design Secure Architectures",
    "resilient": "Design Resilient Architectures",
    "performance": "Design High-Performing Architectures",
    "cost": "Design Cost-Optimized Architectures",
}
# Cross-cutting design topics map 1:1 to an exam domain.
TOPIC_DOMAIN = {
    "10-design-security": "secure",
    "11-design-reliability": "resilient",
    "12-design-performance": "performance",
    "13-design-cost": "cost",
}

Q_HEAD = re.compile(r"^### Q(\d+)\.\s+(.*)$", re.M)
OPTION = re.compile(r"^- ([A-F])\.\s+(.*)$")
ANSWER = re.compile(r"^\*\*([A-F](?:(?:\s*,\s*|\s*,?\s+and\s+|\s*&\s*|\s*/\s*)[A-F])*)\b\.?\s*(.*)$")
NOTE = re.compile(r"^[-*] ([A-F](?:\s*(?:/|,|and|&)\s*[A-F])*)\s*(?:—|–|-|:)\s+(.*)$")
COMMENT = re.compile(r"<!--\s*(domain|topic)\s*:\s*([\w-]+)\s*-->")


def topic_title(folder: pathlib.Path) -> str:
    readme = folder / "README.md"
    if readme.exists():
        first = readme.read_text(encoding="utf-8").splitlines()[0]
        m = re.match(r"#\s*\d+\s*[—–-]\s*(.+)", first)
        if m:
            return m.group(1).strip()
    return re.sub(r"^\d+-", "", folder.name).replace("-", " ").title()


def parse_block(num: int, head: str, body: str, src: str):
    before, _, after = body.partition("<details>")
    meta = dict(COMMENT.findall(before))
    stem_lines, options = [head.strip()], {}
    last = None
    for line in before.splitlines():
        if COMMENT.search(line) or line.strip() == "---":
            continue
        m = OPTION.match(line)
        if m:
            last = m.group(1)
            options[last] = m.group(2).strip()
        elif line.startswith("  ") and last and line.strip():
            options[last] += " " + line.strip()
        elif line.strip() and not options:
            stem_lines.append(line.rstrip())
    details = after.split("</details>")[0]
    details = re.sub(r"<summary>.*?</summary>", "", details, flags=re.S)
    answer, expl, notes = [], [], {}
    for line in details.splitlines():
        s = line.rstrip()
        if not answer:
            m = ANSWER.match(s.strip())
            if m:
                answer = re.findall(r"[A-F]", m.group(1))
                rest = m.group(2).lstrip("*").strip()
                if rest:
                    expl.append(rest)
                continue
        m = NOTE.match(s.strip())
        if m and answer:
            for letter in re.findall(r"[A-F]", m.group(1)):
                if letter in options:
                    notes[letter] = (notes.get(letter, "") + " " + m.group(2)).strip()
            continue
        if answer:
            expl.append(s)
    explanation = re.sub(r"\n{3,}", "\n\n", "\n".join(expl)).strip()
    problems = []
    if len(options) < 2:
        problems.append("options")
    if not answer or not all(a in options for a in answer):
        problems.append("answer")
    question = dict(
        num=num,
        q="\n".join(stem_lines).strip(),
        options=options,
        answer=answer,
        explanation=explanation,
        notes=notes,
        domain=meta.get("domain") if meta.get("domain") in DOMAINS else None,
        topic=meta.get("topic"),
        src=src,
    )
    return question, problems


def parse_file(path: pathlib.Path, src: str):
    parts = Q_HEAD.split(path.read_text(encoding="utf-8"))
    good, bad = [], []
    for i in range(1, len(parts) - 2, 3):
        q, problems = parse_block(int(parts[i]), parts[i + 1], parts[i + 2], src)
        if problems:
            bad.append((path.parent.name + "/" + path.name, q["num"], problems))
        else:
            good.append(q)
    return good, bad


def build():
    topics, questions, skipped = [], [], []
    for folder in sorted(p for p in ROOT.glob("[0-9][0-9]-*") if p.is_dir()):
        title = topic_title(folder)
        qfile = folder / "questions.md"
        topics.append({"id": folder.name, "title": title})
        if not qfile.exists():
            continue
        qs, bad = parse_file(qfile, folder.name)
        skipped += bad
        for q in qs:
            q["topic"] = folder.name
            q["domain"] = q["domain"] or TOPIC_DOMAIN.get(folder.name)
            q["id"] = f"{folder.name[:2]}-{q['num']}"
            q["origin"] = f"{title} · Q{q['num']}"
        questions += qs

    topic_ids = {t["id"] for t in topics}
    exams = []
    for path in sorted((ROOT / "mock-exams").glob("exam-*.md"), key=lambda p: int(re.sub(r"\D", "", p.stem) or 0)):
        n = re.sub(r"\D", "", path.stem)
        exam_id = f"mock-{n}"
        qs, bad = parse_file(path, exam_id)
        skipped += bad
        for q in qs:
            if q["topic"] not in topic_ids:
                q["topic"] = None
            q["id"] = f"m{n}-{q['num']}"
            q["origin"] = f"Mock Exam {n} · Q{q['num']}"
        exams.append({"id": exam_id, "title": f"Mock Exam {n}", "count": len(qs)})
        questions += qs

    for q in questions:
        q["multi"] = len(q["answer"]) > 1
        del q["num"]

    payload = {"domains": DOMAINS, "topics": topics, "exams": exams, "questions": questions}
    data = (
        "// Generated by simulator/build_questions.py; do not edit by hand.\n"
        "window.SAA_DATA = " + json.dumps(payload, ensure_ascii=False, indent=1) + ";\n"
    )
    return data, questions, skipped


def main():
    data, questions, skipped = build()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != data:
            print("questions.js is out of date: run python3 simulator/build_questions.py")
            sys.exit(1)
        print("questions.js is up to date")
        return
    OUT.write_text(data, encoding="utf-8")
    print(f"{len(questions)} questions ({sum(q['multi'] for q in questions)} multi-answer) -> {OUT.relative_to(ROOT)}")
    print("by source:", dict(sorted(Counter(q["src"] for q in questions).items())))
    print("by domain:", dict(Counter(q["domain"] or "-" for q in questions)))
    no_topic = [q["id"] for q in questions if not q["topic"]]
    if no_topic:
        print("WARNING: questions without a valid topic:", no_topic)
    if skipped:
        print("ERROR: unparseable questions:", skipped)
        sys.exit(1)


if __name__ == "__main__":
    main()
