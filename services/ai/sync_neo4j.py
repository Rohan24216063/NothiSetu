"""Phase 3.5 — Idempotent PostgreSQL -> Neo4j Evidence-Based Family Graph Projection.
Projects ONLY canonical citizen_id (no PII, no NID/BRN/phone), PARENT_OF (parent_refs),
and SPOUSE_OF (marriages) from PostgreSQL nothisetu_canonical into nothisetu-neo4j.
"""
import base64
import json
import os
import subprocess
import urllib.request
from typing import Any, Dict, List

NEO4J_HTTP_URL = os.getenv("NEO4J_HTTP_URL", "http://127.0.0.1:7474/db/neo4j/tx/commit")
NEO4J_USER = os.getenv("NEO4J_USER", "neo4j")
NEO4J_PASS = os.getenv("NEO4J_PASSWORD", "nothisetu_neo4j_demo")


def _cypher(statements: List[Dict[str, Any]]) -> Dict[str, Any]:
    token = base64.b64encode(f"{NEO4J_USER}:{NEO4J_PASS}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        NEO4J_HTTP_URL,
        data=json.dumps({"statements": statements}).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Basic {token}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _pg_rows(sql: str) -> List[List[str]]:
    proc = subprocess.run(
        ["docker", "exec", "nothisetu-postgres", "psql", "-U", "nothisetu", "-d", "nothisetu_canonical", "-t", "-A", "-F", "|", "-c", sql],
        capture_output=True,
        check=True,
    )
    lines = [ln for ln in proc.stdout.decode("utf-8").splitlines() if ln.strip()]
    return [ln.split("|") for ln in lines]


def sync_family_graph() -> Dict[str, Any]:
    # 1. Unique constraint on Citizen.citizen_id
    _cypher([{"statement": "CREATE CONSTRAINT citizen_id_unique IF NOT EXISTS FOR (c:Citizen) REQUIRE c.citizen_id IS UNIQUE"}])

    # 2. Project 5000 Citizen nodes (citizen_id only — zero PII)
    citizens = [{"id": r[0]} for r in _pg_rows("SELECT id FROM citizens ORDER BY id")]
    _cypher([{
        "statement": "UNWIND $rows AS r MERGE (:Citizen {citizen_id: r.id})",
        "parameters": {"rows": citizens},
    }])

    # 3. Project verified PARENT_OF edges
    parents = [
        {"parent_id": r[0], "child_id": r[1], "relation": r[2], "ref": r[3]}
        for r in _pg_rows("SELECT parent_id, child_id, relation, raw_reference FROM parent_refs WHERE parent_id IS NOT NULL")
    ]
    _cypher([{
        "statement": (
            "UNWIND $rows AS r "
            "MATCH (p:Citizen {citizen_id: r.parent_id}), (c:Citizen {citizen_id: r.child_id}) "
            "MERGE (p)-[rel:PARENT_OF {relation: r.relation}]->(c) SET rel.sourceRef = r.ref"
        ),
        "parameters": {"rows": parents},
    }])

    # 4. Project active SPOUSE_OF edges
    marriages = [
        {"a": r[0], "b": r[1], "doc": r[2]}
        for r in _pg_rows("SELECT spouse_a_id, spouse_b_id, source_document_id FROM marriages WHERE status = 'active'")
    ]
    _cypher([{
        "statement": (
            "UNWIND $rows AS r "
            "MATCH (a:Citizen {citizen_id: r.a}), (b:Citizen {citizen_id: r.b}) "
            "MERGE (a)-[rel:SPOUSE_OF]->(b) SET rel.sourceDoc = r.doc"
        ),
        "parameters": {"rows": marriages},
    }])

    counts = _cypher([
        {"statement": "MATCH (c:Citizen) RETURN count(c)"},
        {"statement": "MATCH ()-[r:PARENT_OF]->() RETURN count(r)"},
        {"statement": "MATCH ()-[r:SPOUSE_OF]->() RETURN count(r)"},
    ])
    return {"ok": True, "results": counts.get("results", [])}


if __name__ == "__main__":
    print(sync_family_graph())
