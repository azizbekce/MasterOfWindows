# -*- coding: utf-8 -*-
"""Local UTF-8 HTTP server for Windows Ustasi platform (port 8080)."""
import http.server
import mimetypes
import os
import socketserver
import sys

PORT = 8080
ROOT = os.path.dirname(os.path.abspath(__file__))

mimetypes.add_type("application/javascript; charset=utf-8", ".js")
mimetypes.add_type("text/css; charset=utf-8", ".css")
mimetypes.add_type("text/html; charset=utf-8", ".html")
mimetypes.add_type("application/json; charset=utf-8", ".json")
mimetypes.add_type("application/pdf", ".pdf")
mimetypes.add_type("text/markdown; charset=utf-8", ".md")


class QuietUTF8Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("127.0.0.1", PORT), QuietUTF8Handler) as httpd:
            sys.stdout.reconfigure(encoding="utf-8")
            print(f"Windows Ustasi server ishga tushdi: http://localhost:{PORT}")
            print("To‘xtatish uchun Ctrl + C bosing.")
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer to‘xtatildi.")
