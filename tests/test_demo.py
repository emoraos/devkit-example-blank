import hashlib
from http.client import HTTPConnection
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from urllib.parse import urlsplit
from zipfile import ZipFile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class DemoTest(unittest.TestCase):
    def test_release_runs_after_extraction(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            subprocess.run([sys.executable, str(ROOT/"tools/package.py"), "--repository",
                            "example/blank", "--output", str(folder)], check=True)
            for wrapper in sorted(folder.glob("*-offline.zip")):
                app = folder/wrapper.stem
                with ZipFile(wrapper) as outer:
                    manifest = json.loads(outer.read("demo-release.json"))
                    target = next(t for t in manifest["platforms"] if t in wrapper.name)
                    asset = manifest["platforms"][target]
                    payload = outer.read(asset["file"])
                    self.assertEqual(len(payload), asset["bytes"])
                    self.assertEqual(hashlib.sha256(payload).hexdigest(), asset["sha256"])
                    self.assertEqual(payload, (folder/asset["file"]).read_bytes())
                with ZipFile(folder/asset["file"]) as inner:
                    inner.extractall(app)
                child = subprocess.Popen([sys.executable, str(app/"launch.py")], cwd=folder,
                                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
                try:
                    ready = child.stdout.readline().strip()
                    self.assertTrue(ready.startswith("Demo: http://127.0.0.1:"))
                    conn = HTTPConnection("127.0.0.1", urlsplit(ready[6:]).port, timeout=4)
                    for path in ("/index.html", "/app.js", "/style.css", "/app.json"):
                        conn.request("GET", path)
                        reply = conn.getresponse()
                        self.assertEqual(reply.status, 200)
                        body = reply.read()
                        if path == "/app.json":
                            self.assertEqual(json.loads(body)["version"], manifest["version"])
                    conn.request("GET", "/app.json", headers={"Host":"outside.invalid"})
                    reply = conn.getresponse()
                    self.assertEqual(reply.status, 403)
                    reply.read()
                    conn.request("POST", "/quit", headers={"Origin": "http://outside.invalid"})
                    reply = conn.getresponse()
                    self.assertEqual(reply.status, 403)
                    reply.read()
                    conn.request("POST", "/quit", headers={"Origin": ready[6:]})
                    reply = conn.getresponse()
                    self.assertEqual(reply.status, 204)
                    reply.read()
                    conn.close()
                    self.assertEqual(child.wait(timeout=5), 0)
                finally:
                    child.terminate()
                    child.wait(timeout=5)
                    child.stdout.close()
