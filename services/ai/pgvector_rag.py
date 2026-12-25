"""Phase 3.7 — Idempotent pgvector Knowledge Ingestion & Hybrid Retrieval (nothisetu-vector-db, port 5434).
Uses gemini-embedding-001 (768-dim) and stores embeddings in knowledge_chunks.
Combines pgvector cosine similarity with TF-IDF lexical retrieval.
"""
import os
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List

sys.path.insert(0, str(Path(__file__).parent))
from knowledge_rag import VERIFIED_KNOWLEDGE_BASE, retrieve_guidance
from providers import generate_gemini_embedding


def _psql_exec(sql: str) -> str:
    proc = subprocess.run(
        ["docker", "exec", "-i", "nothisetu-vector-db", "psql", "-U", "nothisetu_ai", "-d", "nothisetu_ai", "-t", "-A"],
        input=sql.encode("utf-8"),
        capture_output=True,
        check=True,
    )
    return proc.stdout.decode("utf-8").strip()


def ingest_verified_knowledge() -> Dict[str, Any]:
    if not os.getenv("GEMINI_API_KEY", "").strip():
        return {"ok": False, "code": "GEMINI_API_KEY_MISSING"}

    ingested = 0
    for doc in VERIFIED_KNOWLEDGE_BASE:
        emb = generate_gemini_embedding(
            f"{doc['title']} — {doc['content']}", output_dim=768, task_type="RETRIEVAL_DOCUMENT"
        )
        if not emb.get("ok") or emb.get("dimension") != 768:
            return {"ok": False, "code": emb.get("code", "EMBEDDING_FAILED")}

        vec_literal = "[" + ",".join(f"{v:.8f}" for v in emb["values"]) + "]"
        title_esc = doc["title"].replace("'", "''")
        content_esc = doc["content"].replace("'", "''")
        sql = (
            "INSERT INTO knowledge_chunks (id, source_id, title, version, locale, review_status, content, "
            "embedding_provider, embedding_model, embedding_dim, embedding) VALUES ("
            f"'{doc['sourceId']}-c1', '{doc['sourceId']}', '{title_esc}', '{doc['version']}', "
            f"'{doc['locale']}', '{doc['reviewStatus']}', '{content_esc}', "
            f"'gemini', '{emb['model']}', 768, '{vec_literal}'::vector"
            ") ON CONFLICT (id) DO UPDATE SET embedding = EXCLUDED.embedding, embedding_model = EXCLUDED.embedding_model;"
        )
        _psql_exec(sql)
        ingested += 1

    count_str = _psql_exec("SELECT COUNT(*) FROM knowledge_chunks;")
    return {"ok": True, "ingested": ingested, "totalChunksInPgvector": int(count_str or "0")}


def hybrid_retrieve(query: str, top_k: int = 2) -> Dict[str, Any]:
    lexical = retrieve_guidance(query, top_k=top_k)
    emb = generate_gemini_embedding(query, output_dim=768, task_type="RETRIEVAL_QUERY")
    if not emb.get("ok"):
        return {"mode": "lexical-only-fallback", "error": emb.get("code"), "lexical": lexical}

    vec_literal = "[" + ",".join(f"{v:.8f}" for v in emb["values"]) + "]"
    sql = (
        "SELECT source_id, version, title, ROUND((1 - (embedding <=> "
        f"'{vec_literal}'::vector))::numeric, 4) AS sim "
        "FROM knowledge_chunks WHERE review_status = 'reviewed' "
        f"ORDER BY embedding <=> '{vec_literal}'::vector LIMIT {top_k};"
    )
    out = _psql_exec(sql)
    semantic_hits: List[Dict[str, Any]] = []
    for line in out.splitlines():
        parts = line.split("|")
        if len(parts) == 4:
            semantic_hits.append({
                "sourceId": parts[0],
                "version": parts[1],
                "title": parts[2],
                "cosineSimilarity": float(parts[3]),
            })
    return {
        "mode": "hybrid-lexical-and-pgvector",
        "semanticHits": semantic_hits,
        "lexicalHits": lexical.get("passages", []),
    }


if __name__ == "__main__":
    print("INGEST:", ingest_verified_knowledge())
    print("HYBRID_BN:", hybrid_retrieve("NID পিতার নাম বানান সংশোধন কীভাবে করব?"))
    print("HYBRID_EN:", hybrid_retrieve("Passport date of birth mismatch review"))
