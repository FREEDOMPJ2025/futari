"""Build static title faces from Google Fonts' Noto Sans TC [wght] (SIL OFL 1.1).

Keep the license in public/fonts/noto-sans-tc-title/OFL.txt. Install with
`pip install fonttools brotli` in the Python environment used by the generator.
Rerun with `npm run fonts:title-subset` or pass `-- --source /path/to/font.ttf`.
"""
import argparse
import hashlib
import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


# Match the shipped table set, including BASE, STAT and vertical metrics.
TABLES = {
    "BASE", "GPOS", "GSUB", "OS/2", "STAT", "cmap", "glyf", "head",
    "hhea", "hmtx", "loca", "maxp", "name", "post", "vhea", "vmtx",
}
FEATURES = "ccmp liga locl vert vrt2 kern halt vhal vpal".split()
FAMILY = "Noto Sans TC Title"


def rename(font, weight):
    style = "ExtraBold" if weight == 800 else "Black"
    postscript = f"NotoSansTCTitle-{style}"
    names = {
        1: FAMILY, 2: style, 3: f"{font['head'].fontRevision:.3f};ADBO;{postscript}",
        4: f"{FAMILY} {style}", 6: postscript, 16: FAMILY, 17: style,
    }
    table = font["name"]
    for record in table.names:
        if record.nameID in names:
            record.string = names[record.nameID]
    for name_id, value in names.items():
        table.setName(value, name_id, 3, 1, 0x409)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--chars", type=Path, required=True)
    parser.add_argument("--inspect", action="store_true")
    parser.add_argument("--weight", type=int, choices=(800, 900))
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    if not args.inspect and (args.weight is None or args.out is None):
        parser.error("--weight and --out are required to build a font")

    chars = args.chars.read_text(encoding="utf-8").rstrip("\n")
    with TTFont(args.source, recalcTimestamp=False) as font:
        axes = [(axis.axisTag, axis.minValue, axis.maxValue) for axis in font["fvar"].axes] if "fvar" in font else []
        if axes != [("wght", 100, 900)]:
            parser.error(f"expected a single wght axis from 100 to 900, got {axes!r}")
        supported = font.getBestCmap()
        missing = "".join(char for char in chars if ord(char) not in supported)
        if args.inspect:
            print(json.dumps({
                "sha256": hashlib.sha256(args.source.read_bytes()).hexdigest(),
                "version": font["name"].getDebugName(5),
                "missing": missing,
            }))
            return

        instantiateVariableFont(font, {"wght": args.weight}, inplace=True, updateFontNames=True)
        # Subset before removing GDEF so the layout subsetter can use its glyph classes.
        options = subset.Options()
        options.layout_features = FEATURES
        options.name_IDs = ["*"]
        options.name_languages = ["*"]
        options.name_legacy = True
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(unicodes={ord(char) for char in chars} & supported.keys())
        subsetter.subset(font)
        for tag in set(font.keys()) - TABLES - {"GlyphOrder"}:
            del font[tag]
        rename(font, args.weight)
        font["OS/2"].usWeightClass = args.weight
        font.flavor = "woff2"
        font.save(args.out)
        print(json.dumps({"glyphs": len(font.getGlyphOrder()), "cmap": len(font.getBestCmap())}))


if __name__ == "__main__":
    main()
