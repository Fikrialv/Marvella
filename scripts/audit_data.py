"""Profile local inputs without executing the legacy builder or reading pickle objects."""
import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def profile(path):
    result = {"bytes": path.stat().st_size}
    if path.suffix == ".csv":
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.reader(stream)
            columns = next(reader)
            missing = Counter()
            count = invalid = 0
            for row in reader:
                count += 1
                invalid += len(row) != len(columns)
                missing.update(k for k, v in zip(columns, row) if not v.strip())
            result.update(rows=count, columns=columns, missing=missing, invalid_width=invalid)
    return result


if __name__ == "__main__":
    report = {p.name: profile(p) for p in sorted((ROOT / "data").glob("*")) if p.is_file()}
    output = ROOT / "docs" / "DATA_AUDIT.md"
    output.parent.mkdir(exist_ok=True)
    output.write_text("# Marvella input profile\n\n```json\n" + json.dumps(report, indent=2) + "\n```\n", encoding="utf-8")
