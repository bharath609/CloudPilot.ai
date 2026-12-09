"""Build the printable HTML version of docs/PROJECT_REPORT.md.

Usage: python scripts/build_report.py
"""

from __future__ import annotations

import html
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SOURCE = DOCS / "PROJECT_REPORT.md"
OUTPUT = DOCS / "project_report.html"

raw = SOURCE.read_text(encoding="utf-8")
body_md = "## Contents" + raw.split("## Contents", 1)[1]
body = markdown.markdown(
    body_md,
    extensions=["tables", "fenced_code", "sane_lists", "attr_list"],
    output_format="html5",
)

COVER = """
<section class="cover">
  <div class="cover-top">
    <img class="cover-logo" src="../frontend/assets/logo-256.png" alt="CloudPilot AI" />
    <div class="cover-brand">CloudPilot AI</div>
  </div>
  <div class="cover-main">
    <div class="cover-kicker">PROJECT REPORT</div>
    <h1>CloudPilot AI</h1>
    <p class="cover-sub">
      A local-first FinOps console for cloud cost intelligence,
      investigation, and verification.
    </p>
    <img class="cover-hero" src="brief.png" alt="CloudPilot AI Executive Brief" />
  </div>
  <div class="cover-meta">
    <div><span>Version</span><b>2.2.0</b></div>
    <div><span>Platform</span><b>Windows 10/11 x64</b></div>
    <div><span>Document date</span><b>December 2026</b></div>
    <div><span>Status</span><b>Released</b></div>
  </div>
  <div class="cover-foot">Local-first &middot; USD / EUR / INR native &middot; Offline by design</div>
</section>
"""

TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CloudPilot AI — Project Report</title>
<style>
  :root {{
    --ink: #0f172a;
    --muted: #64748b;
    --line: #e2e8f0;
    --brand: #0ea5e9;
    --indigo: #6366f1;
    --navy: #0b1220;
  }}
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; }}
  body {{
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
    color: var(--ink);
    font-size: 10.4pt;
    line-height: 1.55;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  a {{ color: #0369a1; text-decoration: none; }}
  p {{ margin: 0 0 8px; }}
  h2 {{
    font-size: 17pt;
    color: var(--navy);
    margin: 26px 0 10px;
    padding-bottom: 6px;
    border-bottom: 2px solid var(--line);
    break-after: avoid;
  }}
  h3 {{
    font-size: 12.4pt;
    color: #1e293b;
    margin: 18px 0 6px;
    break-after: avoid;
  }}
  h4 {{ font-size: 11pt; margin: 14px 0 4px; break-after: avoid; }}
  ul, ol {{ margin: 4px 0 10px; padding-left: 20px; }}
  li {{ margin: 3px 0; }}
  strong {{ color: #0b1220; }}
  hr {{ border: 0; border-top: 1px solid var(--line); margin: 20px 0; }}
  blockquote {{
    margin: 10px 0;
    padding: 10px 14px;
    background: #f0f9ff;
    border-left: 4px solid var(--brand);
    color: #0c4a6e;
    border-radius: 6px;
  }}
  blockquote p {{ margin: 0; }}
  code {{
    background: #f1f5f9;
    padding: 1px 5px;
    border-radius: 4px;
    font-family: "Cascadia Code", Consolas, monospace;
    font-size: 9pt;
  }}
  pre {{
    background: #0b1220;
    color: #e2e8f0;
    padding: 12px 14px;
    border-radius: 8px;
    overflow: hidden;
    font-size: 8.6pt;
    line-height: 1.45;
    break-inside: avoid;
  }}
  pre code {{ background: transparent; color: inherit; padding: 0; }}
  table {{
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px;
    font-size: 8.6pt;
    break-inside: avoid;
  }}
  thead {{ display: table-header-group; }}
  th {{
    background: #f1f5f9;
    text-align: left;
    padding: 6px 8px;
    border: 1px solid var(--line);
    color: #334155;
  }}
  td {{
    padding: 6px 8px;
    border: 1px solid var(--line);
    vertical-align: top;
  }}
  tr {{ break-inside: avoid; }}
  img {{
    max-width: 100%;
    border: 1px solid var(--line);
    border-radius: 8px;
    break-inside: avoid;
  }}
  /* Cover */
  .cover {{
    height: 246mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    break-after: page;
    background: linear-gradient(150deg, #0b1220 0%, #0f2138 45%, #122a45 100%);
    color: #e2e8f0;
    margin: 0;
    padding: 16mm;
    border-radius: 12px;
  }}
  .cover-top {{ display: flex; align-items: center; gap: 12px; }}
  .cover-logo {{ width: 52px; height: 52px; border: 0; border-radius: 12px; }}
  .cover-brand {{ font-size: 15pt; font-weight: 700; letter-spacing: 0.4px; }}
  .cover-kicker {{
    color: #7dd3fc;
    font-size: 10pt;
    font-weight: 700;
    letter-spacing: 3px;
    margin-bottom: 4px;
  }}
  .cover h1 {{
    font-size: 40pt;
    margin: 0 0 6px;
    color: #ffffff;
    letter-spacing: -0.5px;
  }}
  .cover-sub {{
    font-size: 13pt;
    color: #bae6fd;
    max-width: 150mm;
    line-height: 1.45;
    margin: 0 0 14px;
  }}
  .cover-hero {{
    width: 88%;
    display: block;
    margin: 0 auto;
    border: 1px solid #1e3a5f;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  }}
  .cover-meta {{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    border-top: 1px solid #1e3a5f;
    padding-top: 12px;
  }}
  .cover-meta div {{ display: flex; flex-direction: column; gap: 2px; }}
  .cover-meta span {{ color: #7dd3fc; font-size: 8pt; text-transform: uppercase; letter-spacing: 1px; }}
  .cover-meta b {{ font-size: 10.5pt; color: #ffffff; }}
  .cover-foot {{ color: #94a3b8; font-size: 9pt; }}
  .report {{ padding-top: 4px; }}
  .report > h2:first-child {{ margin-top: 0; }}
</style>
</head>
<body>
{cover}
<main class="report">
{body}
</main>
</body>
</html>
"""

OUTPUT.write_text(
    TEMPLATE.format(cover=COVER, body=body), encoding="utf-8"
)
print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")
