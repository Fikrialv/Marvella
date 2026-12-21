"""Export the bilingual starter catalog after checking both supplied representations."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def catalog(rows):
    seen = set()
    for row in rows:
        if not all(isinstance(row.get(k), str) and row[k].strip() for k in ("id", "name", "nameId")):
            raise ValueError("Missing ingredient identity")
        if row["id"] in seen:
            raise ValueError("Duplicate ingredient ID")
        if not isinstance(row.get("aliases"), list) or not {row["name"], row["nameId"]}.issubset(row["aliases"]):
            raise ValueError("Missing bilingual aliases")
        seen.add(row["id"])
    return rows


if __name__ == "__main__":
    source = ROOT / "data"
    rows = catalog(json.loads((source / "ingredient_catalog.json").read_text(encoding="utf-8")))
    with (source / "ingredient_catalog.csv").open(encoding="utf-8-sig", newline="") as stream:
        mirror = list(csv.DictReader(stream))
    for row in mirror:
        row["aliases"] = json.loads(row["aliases"])
    if mirror != rows:
        raise ValueError("CSV and JSON catalog differ")
    target = ROOT / "public" / "data"
    target.mkdir(parents=True, exist_ok=True)
    (target / "ingredient_catalog.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
