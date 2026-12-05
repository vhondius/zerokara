"""Merge idx<TAB>json translation TSVs into a book JSON as <field>Translations.{lang}."""
import json, sys, glob
book_path, items_path, tsv_glob, lang = sys.argv[1:5]
book = json.load(open(book_path))
items = json.load(open(items_path))
tr = {}
for f in sorted(glob.glob(tsv_glob)):
    for ln, line in enumerate(open(f, encoding="utf-8"), 1):
        if not line.strip():
            continue
        idx, val = line.rstrip("\n").split("\t", 1)
        try:
            v = json.loads(val)
        except Exception as e:
            sys.exit(f"{f}:{ln}: bad JSON: {e}")
        i = int(idx)
        if i in tr and tr[i] != v:
            sys.exit(f"{f}:{ln}: conflicting duplicate index {i}")
        tr[i] = v

def get(p):
    n = book
    for k in p:
        n = n[k]
    return n

errors = []
for i, v in tr.items():
    if i >= len(items):
        errors.append(f"{i}: no such item"); continue
    it = items[i]; p = it["path"]; field = p[-1]; en = it["en"]
    if field == "notes" and not isinstance(en, str):
        errors.append(f"{i}: notes list is not translatable"); continue
    if field == "options":
        if not (isinstance(v, list) and len(v) == len(en)):
            errors.append(f"{i}: options must be a list of {len(en)}")
    elif isinstance(v, list) and field not in ("answer", "english"):
        errors.append(f"{i}: {field} can't be a list")
    elif not isinstance(v, (str, list)) or (isinstance(v, list) and not all(isinstance(x, str) for x in v)):
        errors.append(f"{i}: bad type")
    parent = get(p[:-1])
    # rebuild dict so the translations key sits right after its base field
    new = {}
    for k, val in parent.items():
        if k == field + "Translations":
            continue
        new[k] = val
        if k == field:
            new[field + "Translations"] = {**parent.get(field + "Translations", {}), lang: v}
    parent.clear(); parent.update(new)

# multiple choice: the (localized) answer must be one of the (localized) options
def walk(n):
    if isinstance(n, dict):
        if n.get("kind") == "multiple_choice" and n.get("options"):
            ans = n.get("answerTranslations", {}).get(lang, n.get("answer"))
            opts = n.get("optionsTranslations", {}).get(lang, n["options"])
            for a in (ans if isinstance(ans, list) else [ans]):
                if a not in opts:
                    errors.append(f"MC {n['id']}: answer {a!r} not in options {opts}")
        for v in n.values(): walk(v)
    elif isinstance(n, list):
        for v in n: walk(v)
walk(book)
if errors:
    sys.exit("\n".join(errors))
open(book_path, "w").write(json.dumps(book, ensure_ascii=False, indent=2) + "\n")
print(f"merged {len(tr)} of {len(items)} strings")
