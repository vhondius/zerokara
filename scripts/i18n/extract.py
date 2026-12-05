"""Dump a book's translatable strings as [{path, en}] for translation.

Usage: python3 scripts/i18n/extract.py src/content/books/jfz-2.json out.json
Translate into TSV lines `<index>\t<json value>` (skip Japanese/romaji answers),
then merge with scripts/i18n/merge.py <book.json> out.json '<tsv glob>' nl.
"""
import json, sys
FIELDS = {"options","english","notes","meaning","title","explanation","prompt","answer","hint","label","body","theme"}
def walk(node, path, out):
    if isinstance(node, list):
        for i, n in enumerate(node): walk(n, path + [i], out)
    elif isinstance(node, dict):
        for k, v in node.items():
            if k in FIELDS and (k + "Translations") in ALLOWED_PARENT(node, path) and v not in (None, "", []) and (isinstance(v, str) or (isinstance(v, list) and all(isinstance(x, str) for x in v))):
                out.append({"path": path + [k], "en": v})
            walk(v, path + [k], out)
def ALLOWED_PARENT(node, path):
    # unit label is formulaic; everything else listed is translatable where schema allows
    if "sections" in node: return {"titleTranslations"}
    return {k + "Translations" for k in FIELDS}
b = json.load(open(sys.argv[1]))
out = []
walk(b, [], out)
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=0)
words = sum(len(json.dumps(o["en"], ensure_ascii=False).split()) for o in out)
from collections import Counter
print(len(out), "strings,", words, "words"); print(Counter(o["path"][-1] for o in out))
