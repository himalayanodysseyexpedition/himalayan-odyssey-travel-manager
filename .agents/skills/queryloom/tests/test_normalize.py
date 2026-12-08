from __future__ import annotations

import csv
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class NormalizeTest(unittest.TestCase):
    def test_normalizes_export(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "normalized.csv"
            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "scripts" / "normalize_gsc_export.py"),
                    "--input",
                    str(ROOT / "examples" / "gsc-current-export.csv"),
                    "--out",
                    str(out),
                ],
                cwd=ROOT,
                check=True,
            )
            with out.open("r", encoding="utf-8", newline="") as handle:
                rows = list(csv.DictReader(handle))
            self.assertEqual(len(rows), 10)
            self.assertEqual(rows[0]["query"], "internal linking tool")
            self.assertIn("position", rows[0])
            self.assertLess(float(rows[0]["ctr"]), 1)

    def test_normalizes_turkish_percent_and_thousands(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "tr.csv"
            source.write_text(
                "Sorgu,Sayfa,Tıklamalar,Gösterimler,TO,Ortalama konum\n"
                'iç linkleme aracı,https://example.com/ic-linkleme/,12,1.200,"%1,5","7,2"\n',
                encoding="utf-8",
            )
            out = Path(tmp) / "normalized.csv"
            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "scripts" / "normalize_gsc_export.py"),
                    "--input",
                    str(source),
                    "--out",
                    str(out),
                ],
                cwd=ROOT,
                check=True,
            )
            with out.open("r", encoding="utf-8", newline="") as handle:
                rows = list(csv.DictReader(handle))
            self.assertEqual(float(rows[0]["impressions"]), 1200)
            self.assertAlmostEqual(float(rows[0]["ctr"]), 0.015)
            self.assertAlmostEqual(float(rows[0]["position"]), 7.2)


if __name__ == "__main__":
    unittest.main()
