import os
import re
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

def set_cell_background(cell, fill_hex):
    """Set background color of a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=150, right=150):
    """Set internal padding for a cell in dxa (1 pt = 20 dxa)."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)

def set_table_borders(table, color="CBD5E1", sz="4", val="single"):
    """Set subtle borders for a table."""
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:left w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def set_callout_borders(table, border_color="1E40AF"):
    """Set callout left-border only."""
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{border_color}"/>'
        f'<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def parse_inline_markdown(paragraph, text, default_color=None, default_bold=False, default_italic=False, font_size=None, font_name="Times New Roman"):
    """
    Parse inline markdown tokens: **bold**, *italic*, `code`, [link](url)
    and append formatted runs to paragraph.
    """
    # Pattern to match bold, italic, code, links
    pattern = re.compile(
        r'(\*\*[^*]+?\*\*)|'             # **bold**
        r'(\*[^*]+?\*)|'                 # *italic*
        r'(`[^`]+?`)|'                   # `code`
        r'(\[[^\]]+?\]\([^)]+?\))'       # [text](url)
    )

    tokens = pattern.split(text)
    for token in tokens:
        if not token:
            continue
        
        run = paragraph.add_run()
        run.font.name = font_name
        if font_size:
            run.font.size = font_size
        if default_color:
            run.font.color.rgb = default_color
        run.bold = default_bold
        run.italic = default_italic

        if token.startswith('**') and token.endswith('**') and len(token) >= 4:
            run.text = token[2:-2]
            run.bold = True
        elif token.startswith('*') and token.endswith('*') and len(token) >= 2:
            run.text = token[1:-1]
            run.italic = True
        elif token.startswith('`') and token.endswith('`') and len(token) >= 2:
            run.text = token[1:-1]
            run.font.name = 'Consolas'
            run.font.size = Pt(10) if not font_size else Pt(font_size.pt * 0.9)
            run.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A) # Dark slate
        elif token.startswith('[') and '](' in token and token.endswith(')'):
            m = re.match(r'\[([^\]]+?)\]\(([^)]+?)\)', token)
            if m:
                run.text = m.group(1)
                run.font.color.rgb = RGBColor(0x1D, 0x4E, 0xD8) # Blue link
                run.underline = True
            else:
                run.text = token
        else:
            run.text = token

def convert_markdown_file_to_docx(md_path, docx_path):
    print(f"Reading: {md_path}")
    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    doc = docx.Document()

    # Set Academic / Thesis Margins: Top 2cm, Bottom 2cm, Left 3cm, Right 2cm
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(2.0 / 2.54)
        section.bottom_margin = Inches(2.0 / 2.54)
        section.left_margin = Inches(3.0 / 2.54)
        section.right_margin = Inches(2.0 / 2.54)

    # Base styling
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(12)
    normal_style.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    normal_style.paragraph_format.line_spacing = 1.25
    normal_style.paragraph_format.space_after = Pt(4)

    i = 0
    total_lines = len(lines)
    is_first_h1 = True

    while i < total_lines:
        line = lines[i].rstrip('\r\n')
        stripped = line.strip()

        # 1. Blank line
        if not stripped:
            i += 1
            continue

        # 2. Code Block / Mermaid
        if stripped.startswith('```'):
            code_lang = stripped[3:].strip()
            code_lines = []
            i += 1
            while i < total_lines and not lines[i].strip().startswith('```'):
                code_lines.append(lines[i].rstrip('\r\n'))
                i += 1
            if i < total_lines:
                i += 1 # skip closing ```

            # Render code block as styled callout table
            table = doc.add_table(rows=1, cols=1)
            table.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_borders(table, color="CBD5E1", sz="6", val="single")
            cell = table.cell(0, 0)
            set_cell_background(cell, "F8FAFC")
            set_cell_margins(cell, top=140, bottom=140, left=180, right=180)

            # Header inside code block
            header_p = cell.paragraphs[0]
            header_p.paragraph_format.space_after = Pt(4)
            h_run = header_p.add_run(f"📦 [Mã nguồn Biểu đồ / Đặc tả: {code_lang.upper() if code_lang else 'CODE'}]")
            h_run.font.name = 'Consolas'
            h_run.font.size = Pt(9.5)
            h_run.bold = True
            h_run.font.color.rgb = RGBColor(0x47, 0x55, 0x69)

            # Content inside code block
            content_p = cell.add_paragraph()
            content_p.paragraph_format.line_spacing = 1.05
            content_p.paragraph_format.space_after = Pt(0)
            c_run = content_p.add_run('\n'.join(code_lines))
            c_run.font.name = 'Consolas'
            c_run.font.size = Pt(9)
            c_run.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

            # Spacing after table
            sp_p = doc.add_paragraph()
            sp_p.paragraph_format.space_after = Pt(2)
            continue

        # 3. Blockquotes (> ...)
        if stripped.startswith('>'):
            quote_lines = []
            while i < total_lines and lines[i].strip().startswith('>'):
                q_line = lines[i].strip()[1:].strip()
                quote_lines.append(q_line)
                i += 1

            table = doc.add_table(rows=1, cols=1)
            table.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_callout_borders(table, border_color="2563EB")
            cell = table.cell(0, 0)
            set_cell_background(cell, "EFF6FF") # Light Blue Tint
            set_cell_margins(cell, top=140, bottom=140, left=200, right=200)

            qp = cell.paragraphs[0]
            qp.paragraph_format.line_spacing = 1.2
            qp.paragraph_format.space_after = Pt(2)
            full_quote_text = '\n'.join(quote_lines)
            parse_inline_markdown(qp, full_quote_text, default_color=RGBColor(0x1E, 0x40, 0xAF), default_italic=True, font_size=Pt(11))
            
            sp_p = doc.add_paragraph()
            sp_p.paragraph_format.space_after = Pt(2)
            continue

        # 4. Tables
        if stripped.startswith('|') and stripped.endswith('|'):
            table_lines = []
            while i < total_lines and lines[i].strip().startswith('|') and lines[i].strip().endswith('|'):
                table_lines.append(lines[i].strip())
                i += 1

            # Parse table rows
            parsed_rows = []
            for t_line in table_lines:
                # remove leading and trailing '|'
                content = t_line[1:-1]
                cols = [c.strip() for c in content.split('|')]
                # skip separator row like | :--- | :---: |
                if all(re.match(r'^:?-+:?$', c) for c in cols if c):
                    continue
                parsed_rows.append(cols)

            if parsed_rows:
                num_cols = max(len(r) for r in parsed_rows)
                num_rows = len(parsed_rows)
                tbl = doc.add_table(rows=num_rows, cols=num_cols)
                tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
                set_table_borders(tbl, color="CBD5E1", sz="4", val="single")

                for r_idx, row_data in enumerate(parsed_rows):
                    is_header = (r_idx == 0)
                    for c_idx in range(num_cols):
                        cell = tbl.cell(r_idx, c_idx)
                        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
                        
                        cell_text = row_data[c_idx] if c_idx < len(row_data) else ""
                        cp = cell.paragraphs[0]
                        cp.paragraph_format.line_spacing = 1.15
                        cp.paragraph_format.space_after = Pt(0)

                        if is_header:
                            set_cell_background(cell, "1A365D") # Navy blue header
                            parse_inline_markdown(cp, cell_text, default_color=RGBColor(0xFF, 0xFF, 0xFF), default_bold=True, font_size=Pt(10.5))
                        else:
                            bg_hex = "F8FAFC" if (r_idx % 2 == 1) else "FFFFFF"
                            set_cell_background(cell, bg_hex)
                            parse_inline_markdown(cp, cell_text, default_color=RGBColor(0x1E, 0x29, 0x3B), font_size=Pt(10))

                sp_p = doc.add_paragraph()
                sp_p.paragraph_format.space_after = Pt(4)
            continue

        # 5. Horizontal Rules
        if re.match(r'^-{3,}$', stripped) or re.match(r'^\*{3,}$', stripped):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(6)
            p_border = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="6" w:space="1" w:color="CBD5E1"/></w:pBdr>')
            p._p.get_or_add_pPr().append(p_border)
            i += 1
            continue

        # 6. Headings
        if stripped.startswith('#'):
            h_match = re.match(r'^(#{1,6})\s*(.+)$', stripped)
            if h_match:
                level = len(h_match.group(1))
                h_text = h_match.group(2)

                # Page break before main sections (PHẦN ...) if not first
                if level == 1 and not is_first_h1:
                    doc.add_page_break()
                if level == 1:
                    is_first_h1 = False

                hp = doc.add_paragraph()
                hp.paragraph_format.keep_with_next = True

                if level == 1:
                    hp.paragraph_format.space_before = Pt(14)
                    hp.paragraph_format.space_after = Pt(6)
                    parse_inline_markdown(hp, h_text, default_color=RGBColor(0x1A, 0x36, 0x5D), default_bold=True, font_size=Pt(16))
                elif level == 2:
                    hp.paragraph_format.space_before = Pt(12)
                    hp.paragraph_format.space_after = Pt(4)
                    parse_inline_markdown(hp, h_text, default_color=RGBColor(0x2B, 0x4C, 0x7E), default_bold=True, font_size=Pt(14))
                elif level == 3:
                    hp.paragraph_format.space_before = Pt(10)
                    hp.paragraph_format.space_after = Pt(3)
                    parse_inline_markdown(hp, h_text, default_color=RGBColor(0x3B, 0x59, 0x98), default_bold=True, font_size=Pt(12.5))
                else:
                    hp.paragraph_format.space_before = Pt(8)
                    hp.paragraph_format.space_after = Pt(2)
                    parse_inline_markdown(hp, h_text, default_color=RGBColor(0x47, 0x55, 0x69), default_bold=True, font_size=Pt(12))

                i += 1
                continue

        # 7. List items
        # Check indent spaces
        leading_spaces = len(line) - len(line.lstrip(' '))
        list_match = re.match(r'^(\*|-|\+)\s+(.+)$', stripped)
        num_match = re.match(r'^(\d+)\.\s+(.+)$', stripped)

        if list_match or num_match:
            lp = doc.add_paragraph()
            lp.paragraph_format.space_after = Pt(2)
            lp.paragraph_format.line_spacing = 1.2
            
            # Indentation
            base_indent = Inches(0.25)
            if leading_spaces >= 4:
                lp.paragraph_format.left_indent = Inches(0.65)
            elif leading_spaces >= 2:
                lp.paragraph_format.left_indent = Inches(0.45)
            else:
                lp.paragraph_format.left_indent = base_indent

            if list_match:
                bullet_symbol = "●  " if leading_spaces < 2 else "○  "
                b_run = lp.add_run(bullet_symbol)
                b_run.font.name = 'Arial'
                b_run.font.size = Pt(9.5)
                b_run.font.color.rgb = RGBColor(0x4F, 0x46, 0xE5) # Indigo
                content_text = list_match.group(2)
                parse_inline_markdown(lp, content_text, font_size=Pt(12))
            else:
                num_symbol = f"{num_match.group(1)}. "
                n_run = lp.add_run(num_symbol)
                n_run.font.name = 'Times New Roman'
                n_run.font.size = Pt(12)
                n_run.bold = True
                n_run.font.color.rgb = RGBColor(0x1A, 0x36, 0x5D)
                content_text = num_match.group(2)
                parse_inline_markdown(lp, content_text, font_size=Pt(12))

            i += 1
            continue

        # 8. Standard paragraph
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.25
        parse_inline_markdown(p, stripped, font_size=Pt(12))
        i += 1

    print(f"Saving to: {docx_path}")
    doc.save(docx_path)
    print(f"Saved successfully: {docx_path} ({os.path.getsize(docx_path)} bytes)")

if __name__ == '__main__':
    source_dir = r"f:\DO AN TOT NGHIEP 2026\DATN_CRM_GIA_SU\docs\nghiep-vu\bieu-do"
    target_dir = os.path.join(source_dir, "bieu-do-word")
    os.makedirs(target_dir, exist_ok=True)

    files_to_convert = [
        (os.path.join(source_dir, "BieuDoVaDacTaChiTietUseCase_3Cong.md"), os.path.join(target_dir, "BieuDoVaDacTaChiTietUseCase_3Cong.docx")),
        (os.path.join(source_dir, "BieuDoSequence_CRMGiaSu.md"), os.path.join(target_dir, "BieuDoSequence_CRMGiaSu.docx")),
        (os.path.join(source_dir, "PhanTichVaBieuDoLop_ClassDiagram.md"), os.path.join(target_dir, "PhanTichVaBieuDoLop_ClassDiagram.docx")),
        (os.path.join(source_dir, "BieuDoActivity_CRMGiaSu.md"), os.path.join(target_dir, "BieuDoActivity_CRMGiaSu.docx")),
        (os.path.join(source_dir, "BieuDoERD_Database_CRMGiaSu.md"), os.path.join(target_dir, "BieuDoERD_Database_CRMGiaSu.docx")),
        (r"f:\DO AN TOT NGHIEP 2026\DATN_CRM_GIA_SU\docs\nghiep-vu\Chuong2_PhanTichVaThietKeHeThong_NoiDungChinh.md", os.path.join(target_dir, "Chuong2_PhanTichVaThietKeHeThong.docx")),
    ]

    for md_file, docx_file in files_to_convert:
        if os.path.exists(md_file):
            convert_markdown_file_to_docx(md_file, docx_file)
        else:
            print(f"Warning: {md_file} not found!")
