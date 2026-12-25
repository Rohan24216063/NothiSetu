"""Phase 5 Controlled Local Performance Benchmark & Labeled RAG Evaluation."""
import json
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "services" / "ai"))
from knowledge_rag import retrieve_guidance


def bench(name: str, url: str, method: str = "GET", headers=None, body=None, n: int = 15):
    lat = []
    errs = 0
    for _ in range(n):
        t0 = time.perf_counter()
        req = urllib.request.Request(url, data=body, headers=headers or {}, method=method)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                r.read()
        except Exception:
            errs += 1
        lat.append((time.perf_counter() - t0) * 1000.0)
    lat.sort()
    p50 = lat[len(lat) // 2]
    p95 = lat[min(len(lat) - 1, int(len(lat) * 0.95))]
    p99 = lat[-1]
    print(f"BENCH {name}: n={n} errs={errs} p50={p50:.1f}ms p95={p95:.1f}ms p99={p99:.1f}ms")


def main():
    print("=== PERFORMANCE BENCHMARKS (LOCAL CONTROLLED) ===")
    bench("public_health", "http://127.0.0.1:8085/api/v1/public/health")
    bench("me_documents", "http://127.0.0.1:8085/api/v1/me/documents", headers={"X-Citizen-Id": "cz-0001"})
    bench("me_family", "http://127.0.0.1:8085/api/v1/me/family", headers={"X-Citizen-Id": "cz-0001"})
    bench("admin_dashboard", "http://127.0.0.1:8085/api/v1/admin/dashboard")
    bench("admin_mcp_status", "http://127.0.0.1:8085/api/v1/admin/mcp/status")
    cmp_body = json.dumps({"field": "father_name", "value_a": "Md. Kamal", "value_b": "Mohammad Kamal"}).encode("utf-8")
    bench("ai_compare", "http://127.0.0.1:8090/internal/compare", method="POST", headers={"Content-Type": "application/json"}, body=cmp_body)
    ask_body = json.dumps({"question": "NID father name spelling correction?", "locale": "en"}).encode("utf-8")
    bench("live_gemini_ask", "http://127.0.0.1:8085/api/v1/me/assistant/ask", method="POST", headers={"Content-Type": "application/json", "X-Citizen-Id": "cz-0001"}, body=ask_body, n=1)

    print("=== LABELED RAG EVALUATION ===")
    queries = [
        ("NID পিতার নাম বানান সংশোধন কীভাবে করব?", "KB-DEMO-001"),
        ("Passport date of birth mismatch review", "KB-DEMO-002"),
        ("BRN-only citizen mother NID phone registration", "KB-DEMO-003"),
        ("family relationship privacy rules", "KB-DEMO-004"),
        ("weather in Mars cryptocurrency", None),
        ("বিমান টিকেট ডিসকাউন্ট কোথায় পাব", None),
    ]
    hits = 0
    for i, (q, exp) in enumerate(queries, 1):
        res = retrieve_guidance(q, top_k=2)
        got = [p["sourceId"] for p in res["passages"]]
        ok = res["abstained"] if exp is None else (exp in got)
        hits += int(ok)
        print(f"RAG_Q{i}: exp={exp} got={got} abstained={res['abstained']} ok={ok}")
    print(f"RAG_EVAL_SCORE: {hits}/{len(queries)}")


if __name__ == "__main__":
    main()
