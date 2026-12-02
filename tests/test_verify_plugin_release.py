import unittest
import tempfile
from pathlib import Path
from verify_plugin_release import ASSETS, difference_summary, verify

def fixture(version="1"):
    return ('<section id="app" hidden><section id="aiControlCentre"></section>'+''.join(f'<script src="{name}?v={version}"></script>' for name in ASSETS)).encode()

class VerificationTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        (self.root/"admin.html").write_bytes(fixture())
        for name in ASSETS:
            (self.root/name).write_bytes(b"fixture\n")
    def fetch(self,path):
        return (fixture(),"text/html") if path=="/admin.html" else (b"fixture\r\n","text/javascript")
    def test_matching_assets(self):
        self.assertEqual([x[1] for x in verify(self.fetch,self.root)],["PASS"]*3)
    def test_stale_version(self):
        def fetch(path):
            return (fixture("0"),"text/html") if path=="/admin.html" else self.fetch(path)
        self.assertEqual([x[1] for x in verify(fetch,self.root)],["MISMATCH","MISMATCH","MISMATCH"])
    def test_stale_shell_with_current_script_versions(self):
        def fetch(path):
            if path == "/admin.html":
                return fixture() + b"<!-- previous release -->", "text/html"
            return self.fetch(path)

        rows = verify(fetch, self.root)
        self.assertEqual([row[1] for row in rows], ["MISMATCH", "PASS", "PASS"])
        self.assertRegex(rows[0][2], r"live=[0-9a-f]{64} expected=[0-9a-f]{64}$")

    def test_difference_spans_and_privacy(self):
        source = b"public\r\n|old|end"
        live = b"public\n|<script src='/cdn-cgi/example'>secret</script>|end"
        detail = difference_summary(source, live)
        self.assertEqual(detail, f"source_line=2 source_span=[8,11) "
                                 f"live_span=[8,{len(live) - 4}) live_span_markers=cdn-cgi")

    def test_insertion_and_deletion_do_not_overlap_suffix(self):
        self.assertIn("source_span=[2,2) live_span=[2,3)", difference_summary(b"aa", b"aaa"))
        self.assertIn("source_span=[0,1) live_span=[0,0)", difference_summary(b"Xend", b"end"))

    def test_different_script_bytes(self):
        def fetch(path):
            return (b"stale","text/javascript") if path.startswith(ASSETS[0]) else self.fetch(path)
        self.assertEqual([x[1] for x in verify(fetch,self.root)],["PASS","MISMATCH","PASS"])
    def test_html_fallback_is_not_script(self):
        def fetch(path):
            return (b"<html>","text/html") if path.startswith(ASSETS[1]) else self.fetch(path)
        self.assertEqual([x[1] for x in verify(fetch,self.root)],["PASS","PASS","FAIL"])
    def test_network_blocked_is_not_pass(self):
        def fetch(path):
            raise OSError("unavailable")
        self.assertEqual([x[1] for x in verify(fetch,self.root)],["BLOCKED"])
    def test_unexpected_admin_shell(self):
        self.assertEqual([x[1] for x in verify(lambda path:(b"<html>","text/html"),self.root)],["FAIL"])

if __name__=="__main__":
    unittest.main()
