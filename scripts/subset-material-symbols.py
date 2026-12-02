"""Regenerate the site icon face with fonttools and brotli from the full font."""
import hashlib
import io
import json
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
font_dir = root / "public/fonts"
font = TTFont(font_dir / "material-symbols-outlined-var-latin.woff2", recalcTimestamp=False)
ascii_chars = {
    glyph: chr(code).lower() for code, glyph in font.getBestCmap().items() if 32 <= code < 127
}
ligatures = {}
for lookup in font["GSUB"].table.LookupList.Lookup:
    for table in lookup.SubTable:
        table = getattr(table, "ExtSubTable", table)
        for first, choices in getattr(table, "ligatures", {}).items():
            for choice in choices:
                letters = [ascii_chars.get(glyph) for glyph in [first, *choice.Component]]
                if None not in letters:
                    ligatures["".join(letters)] = choice.LigGlyph

tokens = set()
for folder in (root / "src", root.parent / "backend/supabase/migrations"):
    for path in folder.rglob("*"):
        if path.suffix in {".astro", ".css", ".sql", ".ts"} and path.is_file():
            tokens.update(re.findall(r"\b[a-z][a-z_0-9]+\b", path.read_text(encoding="utf-8")))
used = sorted(tokens & ligatures.keys())
glyphs = {ligatures[name] for name in used}
glyphs |= {glyph + ".fill" for glyph in glyphs if glyph + ".fill" in font.getGlyphOrder()}

options = subset.Options()
options.layout_closure = False
site_font = subset.Subsetter(options=options)
site_font.populate(unicodes=range(32, 127), glyphs=glyphs)
site_font.subset(font)
buffer = io.BytesIO()
font.save(buffer)
data = buffer.getvalue()
name = "material-symbols-site-" + hashlib.sha256(data).hexdigest()[:12] + ".woff2"
(font_dir / name).write_bytes(data)
(root / "src/lib/site-icon-names.json").write_text(json.dumps(used, indent=2) + "\n", encoding="utf-8")
print(f"{name}: {len(used)} ligatures, {len(data)} bytes. Update the URL in src/styles/fonts.css.")
