"""FastAPI service boundary for NothiSetu Phase 3.
Provides internal authenticated endpoints for comparison, OCR candidate extraction,
verified knowledge retrieval (RAG), and Setu Ask.
"""
import os
from typing import Any, Dict, List, Optional

try:
    from fastapi import FastAPI, Header, HTTPException
    from pydantic import BaseModel
except ImportError:
    FastAPI = None  # type: ignore

from compare import compare_values
from knowledge_rag import retrieve_guidance
from mcp_server import handle_mcp_jsonrpc
from ocr import extract_fields_from_fixture
from setu_ask import answer_setu_ask

INTERNAL_KEY = os.getenv("AI_INTERNAL_KEY", "nothisetu-internal-demo-key")

if FastAPI is not None:
    app = FastAPI(title="NothiSetu AI Service (Phase 3)", version="0.3.0")

    class CompareRequest(BaseModel):
        field: str
        value_a: str
        value_b: str

    class AskRequest(BaseModel):
        citizen_id: str
        question: str
        locale: str = "bn"
        authorized_mismatches: Optional[List[Dict[str, Any]]] = None

    class ExtractRequest(BaseModel):
        document_type: str
        mime_type: str
        synthetic_text: Optional[str] = None

    def _require_internal_key(x_internal_ai_key: Optional[str]):
        if x_internal_ai_key != INTERNAL_KEY:
            raise HTTPException(status_code=401, detail="Unauthorized internal AI call")

    @app.get("/health")
    def health():
        return {
            "status": "ok",
            "version": "0.3.0",
            "mode": "deterministic-rule-and-rag-demo",
            "ocr": "synthetic-fixture-adapter",
            "rag": "lexical-tfidf-verified-kb",
            "setuAsk": "active-grounded-demo",
            "langgraph": "planned-phase-4",
            "mcp": "planned-phase-4",
        }

    @app.post("/compare")
    @app.post("/internal/compare")
    def compare(req: CompareRequest):
        res = compare_values(req.field, req.value_a, req.value_b)
        res["engineVersion"] = "compare-0.3.0"
        return res

    @app.post("/internal/guidance")
    def guidance(query: str, x_internal_ai_key: Optional[str] = Header(default=None)):
        _require_internal_key(x_internal_ai_key)
        return retrieve_guidance(query)

    @app.post("/internal/assistant/ask")
    def assistant_ask(req: AskRequest, x_internal_ai_key: Optional[str] = Header(default=None)):
        _require_internal_key(x_internal_ai_key)
        return answer_setu_ask(req.citizen_id, req.question, req.locale, req.authorized_mismatches)

    @app.post("/internal/extract")
    def extract(req: ExtractRequest, x_internal_ai_key: Optional[str] = Header(default=None)):
        _require_internal_key(x_internal_ai_key)
        raw = (req.synthetic_text or "").encode("utf-8")
        return extract_fields_from_fixture(req.document_type, req.mime_type, raw, req.synthetic_text)

    @app.post("/internal/mcp/rpc")
    def mcp_rpc(
        payload: Dict[str, Any],
        x_internal_ai_key: Optional[str] = Header(default=None),
        x_citizen_id: Optional[str] = Header(default=None),
    ):
        _require_internal_key(x_internal_ai_key)
        return handle_mcp_jsonrpc(payload, x_citizen_id or "")
