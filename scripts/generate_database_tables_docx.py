from __future__ import annotations

import html
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "bang_mo_ta_co_so_du_lieu.md"
OUT = ROOT / "docs" / "Bang_mo_ta_co_so_du_lieu.docx"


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
    return f'<w:p>{ppr}<w:r><w:t xml:space="preserve">{esc(text)}</w:t></w:r></w:p>'


def cell(text: str, width: int, header: bool = False) -> str:
    rpr = "<w:rPr><w:b/><w:sz w:val=\"28\"/></w:rPr>" if header else "<w:rPr><w:sz w:val=\"26\"/></w:rPr>"
    align = "<w:jc w:val=\"center\"/>" if header else ""
    shading = "<w:shd w:fill=\"F2F2F2\"/>" if header else ""
    return (
        "<w:tc>"
        "<w:tcPr>"
        f"<w:tcW w:w=\"{width}\" w:type=\"dxa\"/>"
        "<w:tcMar>"
        "<w:top w:w=\"120\" w:type=\"dxa\"/>"
        "<w:left w:w=\"120\" w:type=\"dxa\"/>"
        "<w:bottom w:w=\"120\" w:type=\"dxa\"/>"
        "<w:right w:w=\"120\" w:type=\"dxa\"/>"
        "</w:tcMar>"
        f"{shading}"
        "</w:tcPr>"
        f"<w:p><w:pPr>{align}</w:pPr><w:r>{rpr}<w:t xml:space=\"preserve\">{esc(text)}</w:t></w:r></w:p>"
        "</w:tc>"
    )


def table(rows: list[list[str]]) -> str:
    if not rows:
        return ""

    widths = [1700, 1800, 2600, 2900]
    table_rows = []
    for row_index, row in enumerate(rows):
        padded = row + [""] * (4 - len(row))
        cells = [cell(value, widths[index], row_index == 0) for index, value in enumerate(padded[:4])]
        table_rows.append(f"<w:tr>{''.join(cells)}</w:tr>")

    return (
        "<w:tbl>"
        "<w:tblPr>"
        "<w:tblW w:w=\"9000\" w:type=\"dxa\"/>"
        "<w:tblBorders>"
        "<w:top w:val=\"single\" w:sz=\"8\" w:color=\"8A8A8A\"/>"
        "<w:left w:val=\"single\" w:sz=\"8\" w:color=\"8A8A8A\"/>"
        "<w:bottom w:val=\"single\" w:sz=\"8\" w:color=\"8A8A8A\"/>"
        "<w:right w:val=\"single\" w:sz=\"8\" w:color=\"8A8A8A\"/>"
        "<w:insideH w:val=\"single\" w:sz=\"6\" w:color=\"A0A0A0\"/>"
        "<w:insideV w:val=\"single\" w:sz=\"6\" w:color=\"A0A0A0\"/>"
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
        columns = [column.strip().replace("`", "") for column in line.strip("|").split("|")]
        is_separator = all(set(column.replace(" ", "")) <= {"-", ":"} for column in columns)
        if not is_separator:
            rows.append(columns)
        index += 1
    return table(rows), index


def markdown_to_word_xml(markdown: str) -> str:
    lines = markdown.splitlines()
    parts: list[str] = []
    index = 0

    while index < len(lines):
        line = lines[index].strip()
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
            parts.append(paragraph(line[3:].strip().replace("`", ""), "Heading1"))
        elif line.startswith("### "):
            parts.append(paragraph(line[4:].strip().replace("`", ""), "Heading2"))
        else:
            parts.append(paragraph(line.replace("`", "")))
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
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>
'''

    styles_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/>
      <w:sz w:val="26"/>
    </w:rPr>
    <w:pPr><w:spacing w:after="140" w:line="330" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
    <w:pPr><w:spacing w:after="240"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="30"/></w:rPr>
    <w:pPr><w:spacing w:before="260" w:after="160"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
    <w:pPr><w:spacing w:before="220" w:after="120"/></w:pPr>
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

    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types_xml)
        docx.writestr("_rels/.rels", rels_xml)
        docx.writestr("word/document.xml", document_xml)
        docx.writestr("word/styles.xml", styles_xml)
        docx.writestr("word/_rels/document.xml.rels", document_rels_xml)


if __name__ == "__main__":
    build_docx()
    print(OUT)
