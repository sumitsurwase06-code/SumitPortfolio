"""Serve the public build only, leaving the Blender recovery files private."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import os,webbrowser
os.chdir(Path(__file__).resolve().parent/'dist')
with ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler) as server:
    url=f'http://127.0.0.1:{server.server_port}/'
    print('Preview',url,'  Press Ctrl+C to exit.',flush=True)
    webbrowser.open(url)
    server.serve_forever()
