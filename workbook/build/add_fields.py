"""Add fillable form fields (text boxes and checkboxes) on top of the drawn
writing lines and boxes, so the PDF works typed on screen or printed.

Usage: python3 add_fields.py raw.pdf fields.json out.pdf
"""
import json
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.generic import (ArrayObject, BooleanObject, DecodedStreamObject,
                           DictionaryObject, FloatObject, NameObject,
                           NumberObject, TextStringObject)

raw, fields_json, out = sys.argv[1:4]
reader = PdfReader(raw)
writer = PdfWriter()
writer.append(reader)
fields = json.load(open(fields_json))

INK = "0.12 0.16 0.12 rg"  # dark green-black text


def stream(writer, content, w, h, resources=None):
    s = DecodedStreamObject()
    s.set_data(content.encode("latin-1"))
    s.update({
        NameObject("/Type"): NameObject("/XObject"),
        NameObject("/Subtype"): NameObject("/Form"),
        NameObject("/BBox"): ArrayObject([FloatObject(0), FloatObject(0), FloatObject(w), FloatObject(h)]),
    })
    if resources is not None:
        s[NameObject("/Resources")] = resources
    return writer._add_object(s)


helv = writer._add_object(DictionaryObject({
    NameObject("/Type"): NameObject("/Font"),
    NameObject("/Subtype"): NameObject("/Type1"),
    NameObject("/BaseFont"): NameObject("/Helvetica"),
    NameObject("/Encoding"): NameObject("/WinAnsiEncoding"),
}))
zadb = writer._add_object(DictionaryObject({
    NameObject("/Type"): NameObject("/Font"),
    NameObject("/Subtype"): NameObject("/Type1"),
    NameObject("/BaseFont"): NameObject("/ZapfDingbats"),
}))
dr = DictionaryObject({NameObject("/Font"): DictionaryObject({
    NameObject("/Helv"): helv, NameObject("/ZaDb"): zadb})})

all_fields = ArrayObject()
for f in fields:
    page = writer.pages[f["page"]]
    if f["kind"] == "text":
        # The field sits just above the drawn line.
        h = max(14.0, min(f["h"], 20.0))
        x0, y0 = f["x"], f["y"] + 1.0
        rect = [x0, y0, x0 + f["w"], y0 + h]
        empty = stream(writer, "/Tx BMC EMC", f["w"], h)
        annot = DictionaryObject({
            NameObject("/Type"): NameObject("/Annot"),
            NameObject("/Subtype"): NameObject("/Widget"),
            NameObject("/FT"): NameObject("/Tx"),
            NameObject("/T"): TextStringObject(f["name"]),
            NameObject("/Rect"): ArrayObject([FloatObject(v) for v in rect]),
            NameObject("/F"): NumberObject(4),
            NameObject("/DA"): TextStringObject(f"/Helv 10 Tf {INK}"),
            NameObject("/MK"): DictionaryObject(),
            NameObject("/AP"): DictionaryObject({NameObject("/N"): empty}),
        })
    else:
        s = min(f["w"], f["h"])
        x0, y0 = f["x"], f["y"]
        rect = [x0, y0, x0 + s, y0 + s]
        # A drawn check mark (vector path), so it looks the same in every viewer.
        on = stream(writer,
                    f"q 0.18 0.29 0.18 RG {s*0.14:.2f} w 1 J 1 j "
                    f"{s*0.22:.2f} {s*0.52:.2f} m {s*0.42:.2f} {s*0.28:.2f} l {s*0.80:.2f} {s*0.76:.2f} l S Q",
                    s, s)
        off = stream(writer, "", s, s)
        annot = DictionaryObject({
            NameObject("/Type"): NameObject("/Annot"),
            NameObject("/Subtype"): NameObject("/Widget"),
            NameObject("/FT"): NameObject("/Btn"),
            NameObject("/T"): TextStringObject(f["name"]),
            NameObject("/Rect"): ArrayObject([FloatObject(v) for v in rect]),
            NameObject("/F"): NumberObject(4),
            NameObject("/V"): NameObject("/Off"),
            NameObject("/AS"): NameObject("/Off"),
            NameObject("/AP"): DictionaryObject({NameObject("/N"): DictionaryObject({
                NameObject("/Yes"): on, NameObject("/Off"): off})}),
        })
    ref = writer._add_object(annot)
    annot[NameObject("/P")] = page.indirect_reference
    if "/Annots" not in page:
        page[NameObject("/Annots")] = ArrayObject()
    page["/Annots"].append(ref)
    all_fields.append(ref)

writer._root_object[NameObject("/AcroForm")] = DictionaryObject({
    NameObject("/Fields"): all_fields,
    NameObject("/NeedAppearances"): BooleanObject(False),
    NameObject("/DA"): TextStringObject(f"/Helv 10 Tf {INK}"),
    NameObject("/DR"): dr,
})
writer.add_metadata({
    "/Title": "How to Build a Garden That Feeds Your Family in One Season: Workbook",
    "/Author": "Jonathan Roberts, Radical Gardening (Regen Gardens LLC)",
    "/Subject": "Free workshop bonus workbook",
})
writer.compress_identical_objects()
with open(out, "wb") as fh:
    writer.write(fh)
print(f"wrote {out} with {len(all_fields)} fields")
