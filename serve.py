# Local preview server for the built site.
#   python3 serve.py            -> http://localhost:8811
#   python3 serve.py 9000       -> http://localhost:9000
# Serves ./dist, so run `node build.mjs` first.
import http.server, socketserver, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist')
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8811

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)
    def send_head(self):
        p = self.translate_path(self.path)
        if os.path.isdir(p):
            idx = os.path.join(p, 'index.html')
            if not os.path.exists(idx):
                self.path = '/404.html'
        return super().send_head()
    def log_message(self, *a):
        pass

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', PORT), H) as httpd:
    print(f'Serving {ROOT} on http://localhost:{PORT}')
    httpd.serve_forever()
