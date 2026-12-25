"""Phase 4 — NothiSetu Approved MCP Tool Server & Allowlist Registry.
Enforces strict server-side tool allowlist; never exposes arbitrary SQL, shell, or direct document writes.
"""
from typing import Any, Callable, Dict, List

from knowledge_rag import retrieve_guidance

APPROVED_MCP_TOOLS: Dict[str, Dict[str, Any]] = {
    "get_my_documents": {"scope": "citizen:read", "mutatesAuthoritative": False},
    "get_my_mismatches": {"scope": "citizen:read", "mutatesAuthoritative": False},
    "get_authorized_family_summary": {"scope": "citizen:read:no_private_docs", "mutatesAuthoritative": False},
    "get_reviewed_guidance": {"scope": "public:reviewed_kb", "mutatesAuthoritative": False},
    "get_my_case_status": {"scope": "citizen:read", "mutatesAuthoritative": False},
    "propose_draft": {"scope": "citizen:draft_only_no_submit", "mutatesAuthoritative": False},
}


def list_approved_tools() -> List[Dict[str, Any]]:
    return [{"name": k, **v} for k, v in APPROVED_MCP_TOOLS.items()]


def invoke_mcp_tool(
    tool_name: str,
    actor_citizen_id: str,
    arguments: Dict[str, Any],
) -> Dict[str, Any]:
    if not actor_citizen_id or not actor_citizen_id.strip():
        return {"ok": False, "code": "UNAUTHENTICATED"}
    if tool_name not in APPROVED_MCP_TOOLS:
        return {"ok": False, "code": "TOOL_NOT_ALLOWLISTED", "tool": tool_name}

    if tool_name == "get_reviewed_guidance":
        query = str(arguments.get("query", ""))
        return {"ok": True, "tool": tool_name, "result": retrieve_guidance(query, top_k=2)}

    if tool_name == "propose_draft":
        target_doc = str(arguments.get("targetDocumentId", "")).strip()
        target_field = str(arguments.get("targetField", "")).strip()
        proposed_val = str(arguments.get("proposedValue", "")).strip()
        if not target_doc or not target_field or not proposed_val:
            return {"ok": False, "code": "INVALID_DRAFT_ARGUMENTS"}
        return {
            "ok": True,
            "tool": tool_name,
            "result": {
                "citizenId": actor_citizen_id,
                "targetDocumentId": target_doc,
                "targetField": target_field,
                "proposedValue": proposed_val,
                "status": "DRAFT_PROPOSAL_ONLY",
                "requiresExplicitCitizenConfirmation": True,
                "autoSubmitted": False,
            },
        }

    # Scoped read-only stubs (authoritative data comes from Spring Boot)
    return {
        "ok": True,
        "tool": tool_name,
        "result": {
            "citizenId": actor_citizen_id,
            "scope": APPROVED_MCP_TOOLS[tool_name]["scope"],
            "authoritativeSource": "spring-boot-postgresql",
        },
    }


def handle_mcp_jsonrpc(request: Dict[str, Any], actor_citizen_id: str) -> Dict[str, Any]:
    """MCP JSON-RPC 2.0 protocol dispatcher (initialize, tools/list, tools/call)."""
    req_id = request.get("id")
    if request.get("jsonrpc") != "2.0" or not isinstance(request.get("method"), str):
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32600, "message": "Invalid Request"}}

    method = request["method"]
    params = request.get("params") or {}

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "serverInfo": {"name": "nothisetu-mcp-server", "version": "1.0.0"},
                "capabilities": {"tools": {"listChanged": False}},
            },
        }

    if method == "tools/list":
        tools = [
            {
                "name": name,
                "description": f"NothiSetu allowlisted tool ({meta['scope']})",
                "inputSchema": {"type": "object", "properties": {}},
                "annotations": {"mutatesAuthoritative": meta["mutatesAuthoritative"]},
            }
            for name, meta in APPROVED_MCP_TOOLS.items()
        ]
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": tools}}

    if method == "tools/call":
        name = str(params.get("name", ""))
        args = params.get("arguments") if isinstance(params.get("arguments"), dict) else {}
        out = invoke_mcp_tool(name, actor_citizen_id, args)
        if not out.get("ok"):
            code = -32001 if out.get("code") == "UNAUTHENTICATED" else -32602
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": code, "message": out.get("code", "TOOL_ERROR")}}
        return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "json", "json": out["result"]}], "isError": False}}

    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}
