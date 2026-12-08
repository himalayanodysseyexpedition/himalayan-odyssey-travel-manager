from __future__ import annotations

import csv
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class MineOpportunitiesTest(unittest.TestCase):
    def test_mines_reports(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            current = tmp_path / "current.csv"
            previous = tmp_path / "previous.csv"
            out_dir = tmp_path / "report"
            for source, target in [
                (ROOT / "examples" / "gsc-current-export.csv", current),
                (ROOT / "examples" / "gsc-previous-export.csv", previous),
            ]:
                subprocess.run(
                    [
                        sys.executable,
                        str(ROOT / "scripts" / "normalize_gsc_export.py"),
                        "--input",
                        str(source),
                        "--out",
                        str(target),
                    ],
                    cwd=ROOT,
                    check=True,
                )
            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "scripts" / "mine_gsc_opportunities.py"),
                    "--input",
                    str(current),
                    "--previous",
                    str(previous),
                    "--out-dir",
                    str(out_dir),
                    "--min-impressions",
                    "100",
                ],
                cwd=ROOT,
                check=True,
            )
            self.assertTrue((out_dir / "summary.md").exists())
            self.assertTrue((out_dir / "opportunities.json").exists())
            with (out_dir / "opportunities.csv").open("r", encoding="utf-8", newline="") as handle:
                rows = list(csv.DictReader(handle))
            types = {row["opportunity_type"] for row in rows}
            self.assertIn("striking_distance", types)
            self.assertIn("low_ctr", types)
            self.assertIn("cannibalization", types)
            self.assertIn("content_decay", types)


if __name__ == "__main__":
    unittest.main()
