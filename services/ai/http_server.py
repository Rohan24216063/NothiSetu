"""Zero-dependency HTTP server for NothiSetu Python AI Service (port 8090).
Allows real HTTP Java-to-Python integration even when fastapi is not installed.
Enforces X-Internal-AI-Key authentication on all /internal/* endpoints.
"""
import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

from compare import compare_values
from knowledge_rag import retrieve_guidance
from providers import get_provider_status
from setu_ask import answer_setu_ask

INTERNAL_KEY = os.getenv("AI_INTERNAL_KEY", "nothisetu-internal-demo-key")
PORT = int(os.getenv("AI_PORT", "8090"))


class AiRequestHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_GET(self):
        if self.path == "/health":
            self._send_json(200, {
                "status": "ok",
                "version": "0.3.1",
                "providers": get_provider_status(),
            })
            return
        self._send_json(404, {"code": "NOT_FOUND"})

    def do_POST(self):
        if self.path.startswith("/internal/"):
            if self.headers.get("X-Internal-AI-Key") != INTERNAL_KEY:
                self._send_json(401, {"code": "UNAUTHORIZED_INTERNAL_AI_CALL"})
                return

        data = self._read_json()

        if self.path in ("/compare", "/internal/compare"):
            res = compare_values(
                data.get("field", ""),
                data.get("value_a", ""),
                data.get("value_b", ""),
            )
            res["engineVersion"] = "compare-0.3.1"
            self._send_json(200, res)
            return

        if self.path == "/internal/assistant/ask":
            res = answer_setu_ask(
                data.get("citizen_id", ""),
                data.get("question", ""),
                data.get("locale", "bn"),
                data.get("authorized_mismatches"),
            )
            self._send_json(200, res)
            return

        if self.path == "/internal/guidance":
            res = retrieve_guidance(data.get("query", ""))
            self._send_json(200, res)
            return

        self._send_json(404, {"code": "NOT_FOUND"})


if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", PORT), AiRequestHandler)
    print(f"NothiSetu Python AI HTTP Server listening on http://127.0.0.1:{PORT}", flush=True)
    server.serve_forever()
