"""Máy chủ cục bộ cho bản mã nguồn. Chỉ phục vụ các tệp của game."""
import os
import webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
os.chdir(root)
allowed = {"/", "/index.html", "/style.css", "/art.js", "/gear.js", "/ui.js",
           "/sound.js", "/camera.js", "/game.js"}
allowed.update("/hands/" + f.name for f in (root / "hands").iterdir() if f.is_file())

class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        if urlsplit(self.path).path not in allowed:
            self.send_error(404)
            return None
        return super().send_head()

if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8415), Handler) as server:
        url = "http://127.0.0.1:8415/"
        print(url, "  Ctrl+C de dung")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
