"""Read the gap lists, count who has each capability, and check every count written elsewhere.

A gap list row names the frameworks that have the capability; nobody types the count. See "Gap list" in AGENTS.md.
"""
import re

FRAMEWORKS = ("Next.js", "React Router", "TanStack Start", "Nuxt", "SvelteKit", "SolidStart", "Astro")
TAGS = ("[exp]", "[opt-in]", "[partial]", "(unverified)")
NOT_COUNTED = {"[partial]", "(unverified)"}
WORDS = {2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "all seven"}

HEADER = ["Gap in Void", "Who has it (mechanism, briefly)", "Notes for design (constraints, dependencies, adapter impact)"]
GAP_LIST_RE = re.compile(r"(^## Gap list[^\n]*\n)(.*?)(?=^## |\Z)", re.S | re.M)
ENTRY_RE = re.compile(r"(%s)((?: (?:%s))*)(?: (\(.*\)))?" % (
    "|".join(map(re.escape, FRAMEWORKS)), "|".join(map(re.escape, TAGS))))
SAME_AS_RE = re.compile(r"Same as \[(.+)\]\((\d\d)-[\w-]+\.md\)")
COUNT_RE = re.compile(r"(?:Table stakes|Common|Differentiator) \(\d[^)<]*\)")
REF_RE = re.compile(r"<!-- gap (\d\d): (.+?) -->")
CELL_RE = re.compile(r"(?<!\\)\|")
# in an area's text: "Common (4: …)", "Common, 3: …", "(4/7)"
BODY_COUNT_RE = re.compile(r"(?:Table stakes|Common|Differentiator)(?:,? | \()\d|\b\d/7\b(?=[,;)])")


def cells(line):
    return [c.strip() for c in CELL_RE.split(line.strip())[1:-1]]


def split_entries(text):
    """Split on ';' outside backticks and parentheses. Returns None when they don't balance."""
    out, cur, depth, code = [], "", 0, False
    for ch in text:
        if ch == "`":
            code = not code
        elif not code:
            depth += (ch == "(") - (ch == ")")
            if depth < 0:
                return None
            if ch == ";" and depth == 0:
                out.append(cur.strip())
                cur = ""
                continue
        cur += ch
    return None if depth or code else out + [cur.strip()]


def label(who):
    """'Common (4)', or 'Common (5; 4 stable)' when some of the support is experimental."""
    counted = [tags for _, tags in who if not NOT_COUNTED & set(tags)]
    n = len(counted)
    stable = sum("[exp]" not in tags for tags in counted)
    name = "Table stakes" if n >= 6 else "Common" if n >= 3 else "Differentiator"
    return f"{name} ({n})" if stable == n else f"{name} ({n}; {stable or 'none'} stable)"


class Gaps:
    def __init__(self, areas):
        """areas: {"01": markdown}"""
        self.errors = []
        self.rows = {}      # (area number, title) -> {"who": [(name, tags)], "text": who cell}
        self.by_area = {}
        same = []
        for num, md in areas.items():
            self.by_area[num] = []
            m = GAP_LIST_RE.search(md)
            lines = [l for l in m.group(2).splitlines() if l.startswith("|")] if m else []
            if not lines or cells(lines[0]) != HEADER:
                self.errors.append(f"area {num}: the gap list must be a table with the columns: {' | '.join(HEADER)}")
                continue
            for line in lines[2:]:
                c = cells(line)
                if len(c) != 3:
                    self.errors.append(f"area {num}: expected 3 cells, found {len(c)}: {line[:90]}")
                    continue
                title, who, notes = c
                key = (num, title)
                if key in self.rows:
                    self.errors.append(f"area {num}: two gaps are called '{title}'")
                self.by_area[num].append((title, notes))
                self.rows[key] = {"who": [], "text": who}
                link = SAME_AS_RE.fullmatch(who)
                if link:
                    same.append((key, (link.group(2), link.group(1))))
                elif who != "—":
                    self.rows[key]["who"] = self.parse(who, f"area {num}, '{title}'")
        for key, owner in same:
            target = self.rows.get(owner)
            if not target or SAME_AS_RE.fullmatch(target["text"]):
                self.errors.append(f"area {key[0]}, '{key[1]}': area {owner[0]} has no list of its own for '{owner[1]}'")
            else:
                self.rows[key] = target

    def parse(self, text, where):
        who = []
        for entry in split_entries(text) or [None]:
            m = entry and ENTRY_RE.fullmatch(entry)
            if not m or (m.group(3) and split_entries(m.group(3)[1:-1]) is None):
                self.errors.append(f"{where}: can't read '{entry or text}'. Write: Framework [tag] (detail); …")
            elif m.group(1) in [name for name, _ in who]:
                self.errors.append(f"{where}: {m.group(1)} is listed twice")
            else:
                who.append((m.group(1), re.findall("|".join(map(re.escape, TAGS)), m.group(2))))
        return who

    def label(self, key):
        row = self.rows[key]
        return label(row["who"]) if row["who"] else "—"

    def expand(self, num, md):
        """The area's Markdown with the counts filled in as a Prevalence column, and shared lists copied in."""
        rows = [HEADER[:2] + ["Prevalence", HEADER[2]], ["---"] * 4]
        rows += [[title, self.rows[num, title]["text"], self.label((num, title)), notes] for title, notes in self.by_area[num]]
        table = "\n".join("| " + " | ".join(r) + " |" for r in rows)
        return REF_RE.sub("", GAP_LIST_RE.sub(lambda m: f"{m.group(1)}\n{table}\n\n", md, count=1))

    def ref(self, m, where):
        key = (m.group(1), m.group(2))
        if key not in self.rows:
            self.errors.append(f"{where}: area {key[0]} has no gap called '{key[1]}'")
            return None
        return key

    def check_counts(self, name, md):
        """In overview.md and quick-wins.md each count is followed by a comment naming its gap. Returns md without the comments."""
        for n, line in enumerate(md.splitlines(), 1):
            for m in COUNT_RE.finditer(line):
                refs = re.match(r"(?:<!-- gap .+? -->)+", line[m.end():])
                if not refs:
                    self.errors.append(f"{name}:{n}: '{m.group(0)}' needs a comment after it: <!-- gap NN: title of the gap -->")
                    continue
                for r in REF_RE.finditer(refs.group(0)):
                    key = self.ref(r, f"{name}:{n}")
                    if key and self.label(key) != m.group(0):
                        self.errors.append(f"{name}:{n}: says '{m.group(0)}', but '{key[1]}' is '{self.label(key)}'")
        return REF_RE.sub("", md)

    def check_area(self, num, md):
        """Check "Most important gaps" against the gap list, and that no other text on the page repeats a count."""
        sec = re.search(r"^## Most important gaps\n(.*?)(?=^## )", md, re.S | re.M)
        for item in re.findall(r"^\d+\. .*$", sec.group(1) if sec else "", re.M):
            where = f"area {num}, most important gap '{item[:50]}…'"
            refs = list(REF_RE.finditer(item))
            text = REF_RE.sub("", item)
            if not refs:
                self.errors.append(f"{where}: needs a comment naming its gap: <!-- gap {num}: title of the gap -->")
            for r in refs:
                key = self.ref(r, where)
                if not key:
                    continue
                who = [(f, tags) for f, tags in self.rows[key]["who"] if not NOT_COUNTED & set(tags)]
                named = {f for f in FRAMEWORKS if f in text}
                word = WORDS.get(len(who))
                if not (word and re.search(rf"\b{word}\b", text, re.I)) and named != {f for f, _ in who}:
                    self.errors.append(f"{where}: '{key[1]}' is {self.label(key)}, so say '{word or len(who)}' or name exactly those frameworks")
                if any("[exp]" in tags for _, tags in who) and "experiment" not in text:
                    self.errors.append(f"{where}: '{key[1]}' is {self.label(key)}, so say that some of it is experimental")
        for line in GAP_LIST_RE.sub("", md).splitlines():
            for m in BODY_COUNT_RE.finditer(line):
                self.errors.append(f"area {num}: a count is typed outside the gap list, so name the frameworks instead: "
                                   f"'…{line[max(0, m.start() - 40):m.end() + 20]}…'")
