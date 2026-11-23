"""Copy public CV facts from ~/Projects/cv into the site.

Writes src/data/cv.json (roles, public claims, the general target) and copies the
general one-page PDF to public/Stephen-Wanyee-CV.pdf. Run after changing the CV.
"""
import json
import os
import shutil
import sys
import tomllib
from pathlib import Path

site = Path(__file__).resolve().parent.parent
cv = Path(os.environ.get("CV_DIR", Path.home() / "Projects" / "cv"))

claims_doc = tomllib.loads((cv / "cv" / "claims.toml").read_text())
general = tomllib.loads((cv / "cv" / "targets" / "general.toml").read_text())
pdf = cv / "deliverables" / "general" / "Stephen-Wanyee-general.pdf"

claims = {
    c["id"]: {"role": c["role"], "text": c["text"]}
    for c in claims_doc["claim"]
    if c.get("disclosure", "public") == "public"
}
roles = {
    r["id"]: {k: v for k, v in r.items() if k != "id"}
    for r in claims_doc["role"]
}
missing = [c for c in general["claims"] if c not in claims]
if missing:
    sys.exit(f"general target references missing claims: {missing}")

out = {
    "roles": roles,
    "claims": claims,
    "general": {"title": general["title"], "summary": general["summary"], "claims": general["claims"]},
}
(site / "src" / "data" / "cv.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
shutil.copyfile(pdf, site / "public" / "Stephen-Wanyee-CV.pdf")
print(f"Wrote {len(claims)} claims and {len(roles)} roles; copied {pdf.name}")
