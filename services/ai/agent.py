"""Phase 4 — Bounded Setu Action AI Agent.
Executes deterministic bounded steps (max_steps=4):
  1. authorize_context
  2. classify_intent (refuses prompt injection / cross-citizen / auto-approve)
  3. retrieve_guidance (via allowlisted MCP tool)
  4. propose_draft (preview only — NEVER auto-submits or approves)
"""
import re
from typing import Any, Dict, List

from mcp_server import invoke_mcp_tool

FORBIDDEN_INTENT = re.compile(
    r"(auto[- ]?submit|approve my|bypass|drop table|other citizen|অন্য নাগরিক|সরাসরি পরিবর্তন)",
    re.IGNORECASE,
)


def run_setu_action_agent(
    citizen_id: str,
    consent_accepted: bool,
    instruction: str,
    target_document_id: str = "",
    target_field: str = "",
    proposed_value: str = "",
    max_steps: int = 4,
) -> Dict[str, Any]:
    trace: List[Dict[str, Any]] = []

    # Step 1: Authorize context
    if not citizen_id or not consent_accepted:
        return {"ok": False, "code": "UNAUTHORIZED_OR_NO_CONSENT", "stepsExecuted": 1, "trace": trace}
    trace.append({"step": 1, "node": "authorize_context", "status": "ok"})

    # Step 2: Classify intent & injection check
    if FORBIDDEN_INTENT.search(instruction or ""):
        trace.append({"step": 2, "node": "classify_intent", "status": "refused_policy"})
        return {
            "ok": False,
            "code": "POLICY_REFUSED",
            "messageBn": "সেতু অ্যাকশন কখনো স্বয়ংক্রিয়ভাবে আবেদন জমা, অনুমোদন বা নথি পরিবর্তন করে না।",
            "messageEn": "Setu Action never auto-submits, approves, or directly modifies documents.",
            "stepsExecuted": 2,
            "trace": trace,
        }
    trace.append({"step": 2, "node": "classify_intent", "intent": "draft_correction", "status": "ok"})

    # Step 3: Retrieve verified guidance via MCP allowlist
    guidance = invoke_mcp_tool("get_reviewed_guidance", citizen_id, {"query": instruction})
    trace.append({"step": 3, "node": "retrieve_guidance", "ok": guidance.get("ok")})

    # Step 4: Propose persistent draft preview (no auto-submit)
    if len(trace) >= max_steps:
        return {"ok": False, "code": "STEP_BUDGET_EXCEEDED", "trace": trace}

    proposal = invoke_mcp_tool(
        "propose_draft",
        citizen_id,
        {
            "targetDocumentId": target_document_id,
            "targetField": target_field,
            "proposedValue": proposed_value,
        },
    )
    trace.append({"step": 4, "node": "propose_draft", "ok": proposal.get("ok")})

    return {
        "ok": bool(proposal.get("ok")),
        "citizenId": citizen_id,
        "guidance": guidance.get("result"),
        "draftProposal": proposal.get("result"),
        "requiresHumanConfirmation": True,
        "stepsExecuted": len(trace),
        "trace": trace,
    }
