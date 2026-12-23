"""Trích 68 đặc tả chỉ số từ báo cáo Sản phẩm 1 (.docx) thành indicator-specs.generated.ts.

Tệp Word không nằm trong kho (.gitignore chặn *.docx), nên chạy với đường dẫn tới bản
đang giữ trên máy:

    uvx --with python-docx python packages/shared/scripts/extract_indicator_specs.py \
        "<đường dẫn tới .docx>" packages/shared/src/catalog/indicator-specs.generated.ts

Sau khi sinh, chạy test indicator-catalog.spec.ts ở apps/api để kiểm số chỉ số theo
nhóm và theo kênh vẫn khớp báo cáo.
"""
import json, re, sys
import docx
from docx.text.paragraph import Paragraph

if len(sys.argv) != 3:
    raise SystemExit(__doc__)
SRC, OUT = sys.argv[1], sys.argv[2]

STAGE = {  # tiêu đề mục -> khoá giai đoạn
    "3.2.": "nhan_biet", "3.3.": "quan_tam", "3.4.": "can_nhac",
    "3.5.": "dang_ky", "3.6.": "sau_nhap_hoc", "3.7.": "xuyen_suot",
}
CHANNEL = {
    "4.1.": "web_hoc_vien", "4.2.": "web_tuyen_sinh",
    "4.3.": "fanpage_hoc_vien", "4.4.": "fanpage_tuyen_sinh",
}

d = docx.Document(SRC)


def cells(row):
    out, prev = [], None
    for c in row.cells:
        if c._tc is prev:
            continue
        prev = c._tc
        out.append(c.text.strip())
    return out


def lines(text):
    """Tách ô thành các dòng, bỏ gạch đầu dòng và tiền tố 'Cách đo:' kiểu bảng 3.7."""
    res = []
    for l in text.split("\n"):
        l = re.sub(r"^[–-]\s*", "", l.strip())
        l = re.sub(r"^(Cách đo|Cách tính|Công cụ/nguồn|Phương pháp):\s*", "", l)
        if l:
            res.append(l)
    return res


specs, order, channels = {}, [], {}
head = None
ti = 0
for el in d.element.body.iterchildren():
    tag = el.tag.split("}")[1]
    if tag == "p":
        p = Paragraph(el, d)
        if p.style.name.startswith("Heading"):
            head = p.text.strip()
        continue
    if tag != "tbl":
        continue
    t = d.tables[ti]
    ti += 1
    hdr = cells(t.rows[0])
    if hdr[:2] != ["Mã", "Tên chỉ số"]:
        continue
    key = next((v for k, v in {**STAGE, **CHANNEL}.items() if head.startswith(k)), None)
    if key is None:
        raise SystemExit(f"Bảng chỉ số dưới mục lạ: {head}")
    for r in t.rows[1:]:
        ma, ten, dn, cach_do, muc_tieu, nguon, ky, dk = cells(r)
        if key in CHANNEL.values():
            channels.setdefault(ma, []).append(key)
            continue
        do = lines(cach_do)
        unit = next((l.split(":", 1)[1].strip() for l in do if l.startswith("Đơn vị:")), "")
        body = [l for l in do if not l.startswith("Đơn vị:")]
        mt = lines(muc_tieu)
        src = re.findall(r"(?:^|\n)\s*[–-]?\s*([A-Z])\s*·", nguon)
        lvl = re.search(r"Mức ([ABC])", dk)
        if ma in specs:
            raise SystemExit(f"Trùng mã {ma}")
        specs[ma] = {
            "code": ma,
            "name": ten,
            "definition": dn,
            "method": body[0] if body else "",
            "formula": body[1] if len(body) > 1 else "",
            "unit": unit,
            "domain": mt[0] if mt else "",
            "purpose": mt[1] if len(mt) > 1 else "",
            "sources": src,
            "period": " ".join(ky.split()),
            "level": lvl.group(1) if lvl else None,
            "stage": key,
        }
        order.append(ma)

for ma, ch in channels.items():
    if ma not in specs:
        raise SystemExit(f"Mã {ma} ở mục 4 không có đặc tả ở mục 3")
for ma in order:
    specs[ma]["channels"] = channels.get(ma, [])
    for f in ("method", "formula", "unit", "domain", "purpose", "level"):
        if not specs[ma][f]:
            raise SystemExit(f"{ma} thiếu trường {f}")
    if not specs[ma]["sources"]:
        raise SystemExit(f"{ma} không đọc được mã nguồn")

from collections import Counter
print(len(order), Counter(specs[m]["stage"] for m in order))
print({k: sorted(v) for k, v in {c: [m for m in order if c in specs[m]["channels"]] for c in CHANNEL.values()}.items()})

body = ",\n".join("  " + json.dumps(specs[m], ensure_ascii=False) for m in order)
open(OUT, "w").write(
    "// TỆP SINH TỰ ĐỘNG — không sửa tay từng dòng.\n"
    "//\n"
    "// Trích nguyên văn từ báo cáo \"Sản phẩm 1 – Bộ chỉ số theo dõi marketing và thương\n"
    "// hiệu số của Học viện\" (mục 3: đặc tả 68 chỉ số; mục 4: chỉ số theo kênh thí điểm).\n"
    "// Khi báo cáo được sửa, sinh lại bằng packages/shared/scripts/extract_indicator_specs.py\n"
    "// (cách chạy ghi ở đầu script) rồi để `indicator-catalog.spec.ts` kiểm.\n"
    "// Trạng thái khai thác của từng chỉ số KHÔNG nằm ở đây — xem indicator-status.ts.\n\n"
    'import type { IndicatorSpec } from "../schemas/indicator-catalog";\n\n'
    "export const INDICATOR_SPECS_RAW: IndicatorSpec[] = [\n" + body + ",\n];\n"
)
