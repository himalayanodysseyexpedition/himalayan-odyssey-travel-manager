"""Exercise scoped recovery in disposable local Git repositories, never production."""
import pathlib
import subprocess
import tempfile
import unittest

def git(root, *args, ok=True):
    result = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True)
    if ok and result.returncode:
        raise AssertionError(result.stderr)
    return result

def write(root, name, content):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")

def commit(root, message):
    git(root, "add", ".")
    git(root, "commit", "-m", message)
    return git(root, "rev-parse", "HEAD").stdout.strip()

class RecoveryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = pathlib.Path(self.tmp.name)
        git(self.root, "init", "-b", "main")
        git(self.root, "config", "user.name", "Recovery fixture")
        git(self.root, "config", "user.email", "fixture@example.invalid")
        write(self.root, "plugin.js", "const state = 'healthy';\n")
        write(self.root, "admin.html", "<main>original</main>\n")
        self.good = commit(self.root, "known-good")
        write(self.root, "plugin.js", "const state = 'broken';\n")
        self.bad = commit(self.root, "faulty release")
        write(self.root, "admin.html", "<main>later independent improvement</main>\n")
        self.later = commit(self.root, "independent subsequent change")
    def test_scoped_revert_preserves_later_change_and_history(self):
        git(self.root, "switch", "-c", "recovery")
        git(self.root, "revert", "--no-edit", self.bad)
        self.assertEqual((self.root/"plugin.js").read_text(), "const state = 'healthy';\n")
        self.assertEqual((self.root/"admin.html").read_text(), "<main>later independent improvement</main>\n")
        self.assertEqual(git(self.root,"diff","--name-only",self.later,"HEAD").stdout.strip(),"plugin.js")
        self.assertEqual(git(self.root,"rev-parse","main").stdout.strip(),self.later)
        git(self.root,"merge-base","--is-ancestor",self.later,"HEAD")
        self.assertFalse(git(self.root,"status","--porcelain").stdout.strip())
    def test_conflicting_revert_aborts_without_losing_newer_work(self):
        write(self.root,"plugin.js","const state = 'newer legitimate fix';\n")
        latest=commit(self.root,"later overlapping change")
        git(self.root,"switch","-c","recovery")
        result=git(self.root,"revert","--no-edit",self.bad,ok=False)
        self.assertNotEqual(result.returncode,0)
        self.assertTrue(git(self.root,"diff","--name-only","--diff-filter=U").stdout.strip())
        git(self.root,"revert","--abort")
        self.assertEqual(git(self.root,"rev-parse","HEAD").stdout.strip(),latest)
        self.assertEqual((self.root/"plugin.js").read_text(),"const state = 'newer legitimate fix';\n")
        self.assertFalse(git(self.root,"status","--porcelain").stdout.strip())
    def test_failed_validation_keeps_main_unchanged(self):
        git(self.root,"switch","-c","candidate")
        write(self.root,"plugin.js","const state = 'bad candidate';\n")
        commit(self.root,"candidate")
        validation=subprocess.run(["python3","-c","import pathlib; assert \"healthy\" in pathlib.Path('plugin.js').read_text()"],cwd=self.root,capture_output=True)
        self.assertNotEqual(validation.returncode,0)
        self.assertEqual(git(self.root,"rev-parse","main").stdout.strip(),self.later)
        self.assertEqual(git(self.root,"branch","--show-current").stdout.strip(),"candidate")
    def test_recovery_uses_commit_revert_not_history_rewrite(self):
        git(self.root,"switch","-c","recovery")
        git(self.root,"revert","--no-edit",self.bad)
        self.assertEqual(git(self.root,"rev-list","--count",self.later+"..HEAD").stdout.strip(),"1")
        git(self.root,"merge-base","--is-ancestor",self.good,"HEAD")
        git(self.root,"merge-base","--is-ancestor",self.bad,"HEAD")
        self.assertEqual(git(self.root,"remote").stdout.strip(),"")
if __name__=="__main__":
    unittest.main(verbosity=2)
