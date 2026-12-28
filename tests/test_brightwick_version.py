"""Integration checks against the running Brightwick service."""
import json
import re
import runpy
from unittest.mock import patch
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
