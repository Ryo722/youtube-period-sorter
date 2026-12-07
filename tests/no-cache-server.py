# Static file server for tests/pwa-pause.mjs. Python's http.server answers If-Modified-Since by file time with
# one-second resolution, so a worker replaced within the test could be answered with 304 and never update.
# This server always sends the current file with Cache-Control: no-store.
# Usage: python3 tests/no-cache-server.py <port> <directory>
import functools
import http.server
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        del self.headers["If-Modified-Since"]
        del self.headers["If-None-Match"]
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


port, root = int(sys.argv[1]), sys.argv[2]
http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=root)).serve_forever()
