from __future__ import annotations

import html
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "chuong_xay_dung_website_va_kiem_thu.md"
OUT = ROOT / "docs" / "Chuong_4_Xay_dung_website_va_kiem_thu.docx"


def esc(value: object) -> str:
    return html.escape(str(value), quote=False)


def paragraph(text: str = "", style: str | None = None, align: str | None = None) -> str:
    props = []
    if style:
        props.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    ppr = f"<w:pPr>{''.join(props)}</w:pPr>" if props else ""
    if not text:
        return f"<w:p>{ppr}</w:p>"
    return (
        f"<w:p>{ppr}<w:r><w:t xml:space=\"preserve\">"
        f"{esc(text)}</w:t></w:r></w:p>"
    )


def bullet(text: str) -> str:
    return (
        "<w:p><w:pPr><w:pStyle w:val=\"ListParagraph\"/>"
        "<w:ind w:left=\"720\" w:hanging=\"360\"/></w:pPr>"
        f"<w:r><w:t xml:space=\"preserve\">• {esc(text)}</w:t></w:r></w:p>"
    )


def table(rows: list[list[str]]) -> str:
    if not rows:
        return ""

    col_count = max(len(row) for row in rows)
    width = max(1400, int(9000 / col_count))
    table_rows = []

    for row_index, row in enumerate(rows):
        cells = []
        for value in row:
            shading = '<w:shd w:fill="D9EAF7"/>' if row_index == 0 else ""
            bold_start = "<w:b/>" if row_index == 0 else ""
            cells.append(
                "<w:tc>"
                f"<w:tcPr><w:tcW w:w=\"{width}\" w:type=\"dxa\"/>{shading}</w:tcPr>"
                "<w:p><w:r>"
                f"<w:rPr>{bold_start}</w:rPr>"
                f"<w:t xml:space=\"preserve\">{esc(value)}</w:t>"
                "</w:r></w:p>"
                "</w:tc>"
            )
        table_rows.append(f"<w:tr>{''.join(cells)}</w:tr>")

    return (
        "<w:tbl>"
        "<w:tblPr>"
        "<w:tblW w:w=\"0\" w:type=\"auto\"/>"
        "<w:tblBorders>"
        "<w:top w:val=\"single\" w:sz=\"6\"/>"
        "<w:left w:val=\"single\" w:sz=\"6\"/>"
        "<w:bottom w:val=\"single\" w:sz=\"6\"/>"
        "<w:right w:val=\"single\" w:sz=\"6\"/>"
        "<w:insideH w:val=\"single\" w:sz=\"6\"/>"
        "<w:insideV w:val=\"single\" w:sz=\"6\"/>"
        "</w:tblBorders>"
        "</w:tblPr>"
        f"{''.join(table_rows)}"
        "</w:tbl>"
        + paragraph()
    )


def parse_table(lines: list[str], start: int) -> tuple[str, int]:
    rows: list[list[str]] = []
    index = start
    while index < len(lines) and lines[index].strip().startswith("|"):
        line = lines[index].strip()
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        is_separator = all(set(cell.replace(" ", "")) <= {"-", ":"} for cell in cells)
        if not is_separator:
            rows.append(cells)
        index += 1
    return table(rows), index


def markdown_to_word_xml(markdown: str) -> str:
    lines = markdown.splitlines()
    parts: list[str] = []
    index = 0

    while index < len(lines):
        raw = lines[index]
        line = raw.strip()

        if not line:
            parts.append(paragraph())
            index += 1
            continue

        if line.startswith("|"):
            table_xml, index = parse_table(lines, index)
            parts.append(table_xml)
            continue

        if line.startswith("# "):
            parts.append(paragraph(line[2:].strip(), "Title", "center"))
        elif line.startswith("## "):
            parts.append(paragraph(line[3:].strip(), "Heading1"))
        elif line.startswith("### "):
            parts.append(paragraph(line[4:].strip(), "Heading2"))
        elif line.startswith("- "):
            parts.append(bullet(line[2:].strip()))
        else:
            parts.append(paragraph(line))

        index += 1

    return "".join(parts)


def build_docx() -> None:
    body = markdown_to_word_xml(SOURCE.read_text(encoding="utf-8"))

    document_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    {body}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>
'''

    styles_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/></w:rPr>
    <w:pPr><w:spacing w:after="160" w:line="360" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
    <w:pPr><w:spacing w:after="240"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="30"/></w:rPr>
    <w:pPr><w:spacing w:before="260" w:after="180"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
    <w:pPr><w:spacing w:before="220" w:after="140"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph">
    <w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/>
  </w:style>
</w:styles>
'''

    content_types_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>
'''

    rels_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'''

    document_rels_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>
'''

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types_xml)
        docx.writestr("_rels/.rels", rels_xml)
        docx.writestr("word/document.xml", document_xml)
        docx.writestr("word/styles.xml", styles_xml)
        docx.writestr("word/_rels/document.xml.rels", document_rels_xml)


if __name__ == "__main__":
    build_docx()
    print(OUT)
