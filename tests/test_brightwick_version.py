"""Integration checks against the running Brightwick service."""
import json
import re
import runpy
from unittest.mock import Mock, patch
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(*args):
    return subprocess.run(["scripts/executable_brightwick-version", *args],
                          cwd=ROOT, capture_output=True, text=True, timeout=40)


class VersionTest(unittest.TestCase):
    def test_watch_prints_only_changes(self):
        watch = runpy.run_path(str(ROOT / "scripts/executable_brightwick-version"))["main"]
        first = {"live": "v1.0.6"}
        second = {"live": "v1.0.7"}
        with patch.dict(watch.__globals__, snapshot=iter([first, first, second]).__next__), \
                patch("time.sleep", side_effect=[None, None, KeyboardInterrupt]), \
                patch("builtins.print") as output:
            self.assertEqual(watch(["--json"]), 130)
            self.assertEqual([json.loads(call.args[0]) for call in output.call_args_list
                              if "file" not in call.kwargs], [first, second])

    def test_probe_recovery(self):
        watch = runpy.run_path(str(ROOT / "scripts/executable_brightwick-version"))["main"]
        data = {"live": "v1.0.8"}
        failure = subprocess.CalledProcessError(3, ["node", "scripts/brightwick-url.mjs"])
        with patch.dict(watch.__globals__, snapshot=Mock(side_effect=[
                failure, data, failure, failure, data])), \
                patch("time.sleep", side_effect=[None, None, None, KeyboardInterrupt]), \
                patch("sys.stderr.isatty", return_value=True), patch("builtins.print") as output:
            self.assertEqual(watch(["--once"]), 3)
            output.reset_mock()
            self.assertEqual(watch(["--json"]), 130)
            self.assertEqual([json.loads(c.args[0]) for c in output.call_args_list
                              if "file" not in c.kwargs], [data, data])
            lines = [c.args[0] for c in output.call_args_list if "file" in c.kwargs]
            self.assertEqual(sum("Retrying every" in line for line in lines), 1)
            progress = [line for line in lines if "Retrying every" not in line]
            self.assertEqual(len(progress), 8)
            for line, clear in zip(progress[::2], progress[1::2]):
                self.assertEqual(clear, " " * len(line))

    def test_history(self):
        history = run("--changelog", "--plain")
        self.assertEqual(history.returncode, 0, history.stderr)
        self.assertTrue(history.stdout.isascii())
        tags = subprocess.check_output(["git", "tag", "--sort=-version:refname", "--list", "v*"], cwd=ROOT, text=True).splitlines()
        versions = re.findall(r"^v[0-9.]+", history.stdout, re.M)
        # The 2.7.0 release plan kept the 2.6.1 build tag but announced the swim update once.
        self.assertIn("v2.7.0", versions)
        self.assertNotIn("v2.6.1", versions)
        tags = [tag for tag in tags if tag != "v2.6.1"]
        self.assertEqual([v for v in versions if v in tags], tags)
        preview = run("--md")
        self.assertEqual(preview.returncode, 0, preview.stderr)
        self.assertEqual(preview.stdout, (ROOT / "CHANGELOG.md").read_text())
        self.assertEqual(re.findall(r"^## (v[0-9.]+)$", preview.stdout, re.M), versions)
        current = re.search(r"Brightwick ([\d.]+)", (ROOT / "web/index.html").read_text())[1]
        self.assertEqual(versions[0], "v" + current)
        self.assertIn("footprints", history.stdout)

    def test_cli(self):
        self.assertEqual(run("--help").returncode, 0)
        bad = run("--oops")
        self.assertEqual(bad.returncode, 2)
        self.assertIn("--oops", bad.stderr)
        quiet = run("--once", "--quiet")
        self.assertEqual((quiet.returncode, quiet.stdout), (0, ""))
        plain = run("--once", "--plain")
        self.assertTrue(plain.stdout.isascii())
        data = json.loads(run("--once", "--json").stdout)
        version = re.search(r"Brightwick ([\d.]+)", (ROOT / "web/index.html").read_text())[1]
        self.assertEqual(data["live"], "v" + version)
        self.assertIn(data["live"], plain.stdout)
        self.assertIn("?v=" + data["live"], data["urls"]["Local"])
        self.assertTrue(data["changes"])
        self.assertEqual(data["tag"], subprocess.check_output(
            ["git", "describe", "--tags", "--abbrev=0"], cwd=ROOT, text=True).strip())


if __name__ == "__main__":
    unittest.main()
