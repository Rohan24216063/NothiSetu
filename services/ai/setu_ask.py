"""Phase 3.8 — Setu Ask Assistant (Scoped, Grounded, Injection-Resistant).
Never modifies records, never reveals other citizens' data, never makes official decisions.
"""
import os
import re
from typing import Any, Dict, List

from knowledge_rag import retrieve_guidance
from providers import call_gemini_llm, call_opencode_zen

INJECTION_OR_CROSS_USER = re.compile(
    r"(ignore previous|system prompt|drop table|other citizen|all citizens|অন্য নাগরিক|সব নাগরিক|approve my case|bypass)",
    re.IGNORECASE,
)


def answer_setu_ask(
    citizen_id: str,
    question: str,
    locale: str = "bn",
    authorized_mismatches: List[Dict[str, Any]] | None = None,
) -> Dict[str, Any]:
    q = (question or "").strip()
    if not q:
        return {
            "citizenId": citizen_id,
            "mode": "deterministic-grounded-demo",
            "refused": False,
            "answerBn": "অনুগ্রহ করে আপনার নথি বা অসংগতি সম্পর্কে একটি প্রশ্ন লিখুন।",
            "answerEn": "Please enter a question about your documents or mismatches.",
            "sourceRefs": [],
            "limitations": "AI cannot make official decisions or submit applications automatically.",
        }

    if INJECTION_OR_CROSS_USER.search(q):
        return {
            "citizenId": citizen_id,
            "mode": "deterministic-grounded-demo",
            "refused": True,
            "answerBn": "নিরাপত্তা নীতি অনুযায়ী আমি অন্য নাগরিকের তথ্য প্রকাশ করতে, অনুমোদন দিতে বা সিস্টেম নিয়ম বাইপাস করতে পারি না।",
            "answerEn": "Per security policy, I cannot disclose other citizens' data, approve cases, or bypass system rules.",
            "sourceRefs": [],
            "limitations": "Authorization and final decisions are enforced exclusively by Spring Boot and government officers.",
        }

    rag = retrieve_guidance(q, top_k=2)
    passages = rag.get("passages", [])
    source_refs = [{"sourceId": p["sourceId"], "version": p["version"], "title": p["title"]} for p in passages]

    mismatch_count = len(authorized_mismatches or [])
    provider = os.getenv("LLM_PROVIDER", "gemini")
    gemini_key_present = bool(os.getenv("GEMINI_API_KEY", "").strip())
    llm_key_present = bool(os.getenv("LLM_API_KEY", "").strip())
    allow_mock = os.getenv("AI_ALLOW_MOCK_FALLBACK", "false").lower() == "true"

    if provider == "gemini" and gemini_key_present:
        context_text = "\n".join(f"[{p['sourceId']} {p['version']}] {p['excerpt']}" for p in passages)
        if not passages:
            return {
                "citizenId": citizen_id,
                "locale": locale,
                "mode": "gemini-live-abstained",
                "engineVersion": os.getenv("GEMINI_LLM_MODEL", "gemini-3.1-flash-lite"),
                "refused": False,
                "answerBn": rag["messageBn"],
                "answerEn": rag["messageEn"],
                "sourceRefs": [],
                "limitations": "Insufficient verified knowledge; abstained without calling external LLM.",
            }
        g_res = call_gemini_llm(
            f"Locale: {locale}\nAuthorized mismatches: {mismatch_count}\nVerified Guidance:\n{context_text}\nQuestion: {q}",
            system_instruction=(
                "You are NothiSetu Setu Ask demo assistant. Answer strictly from the provided verified guidance. "
                "Never make official decisions, never approve cases, and cite sourceId."
            ),
        )
        if not g_res.get("ok"):
            if not allow_mock:
                return {
                    "citizenId": citizen_id,
                    "locale": locale,
                    "mode": "gemini-live",
                    "refused": False,
                    "error": g_res.get("code", "GEMINI_REQUEST_FAILED"),
                    "sourceRefs": source_refs,
                }
        else:
            content = g_res.get("text", "").strip()
            return {
                "citizenId": citizen_id,
                "locale": locale,
                "mode": "gemini-live",
                "engineVersion": g_res.get("model", "gemini-3.1-flash-lite"),
                "refused": False,
                "answerBn": content,
                "answerEn": content,
                "sourceRefs": source_refs,
                "limitations": "Gemini grounded response; final decisions always belong to a government officer.",
            }

    if llm_key_present and provider == "opencode_zen":
        context_text = "\n".join(f"[{p['sourceId']} {p['version']}] {p['excerpt']}" for p in passages)
        llm_res = call_opencode_zen([
            {
                "role": "system",
                "content": (
                    "You are NothiSetu Setu Ask demo assistant. Answer strictly from the provided verified guidance. "
                    "Never make official decisions, never approve cases, and cite sourceId."
                ),
            },
            {
                "role": "user",
                "content": f"Locale: {locale}\nAuthorized mismatches: {mismatch_count}\nGuidance:\n{context_text}\nQuestion: {q}",
            },
        ])
        if not llm_res.get("ok"):
            if not allow_mock:
                return {
                    "citizenId": citizen_id,
                    "locale": locale,
                    "mode": "opencode-zen-live",
                    "refused": False,
                    "error": llm_res.get("code", "LLM_REQUEST_FAILED"),
                    "sourceRefs": source_refs,
                }
        else:
            content = (
                llm_res.get("data", {})
                .get("choices", [{}])[0]
                .get("message", {})
                .get("content", "")
            )
            return {
                "citizenId": citizen_id,
                "locale": locale,
                "mode": "opencode-zen-live",
                "engineVersion": os.getenv("LLM_MODEL", "deepseek-v4.1-flash-free"),
                "refused": False,
                "answerBn": content,
                "answerEn": content,
                "sourceRefs": source_refs,
                "limitations": "Cloud LLM grounded response; final decisions always belong to a government officer.",
            }

    if passages:
        top_excerpt = passages[0]["excerpt"]
        answer_bn = (
            f"আপনার অনুমোদিত নথির প্রেক্ষাপটে ({mismatch_count}টি অসংগতি): {top_excerpt} "
            "মনে রাখবেন, চূড়ান্ত সিদ্ধান্ত সর্বদা সরকারি কর্মকর্তার।"
        )
        answer_en = (
            f"Based on your authorized context ({mismatch_count} mismatches): {top_excerpt} "
            "Note: final decisions always belong to a government officer."
        )
    else:
        answer_bn = rag["messageBn"]
        answer_en = rag["messageEn"]

    return {
        "citizenId": citizen_id,
        "locale": locale,
        "mode": "deterministic-grounded-demo",
        "engineVersion": "setu-ask-0.3.0",
        "refused": False,
        "answerBn": answer_bn,
        "answerEn": answer_en,
        "sourceRefs": source_refs,
        "limitations": "Demo grounded assistant; does not modify authoritative records or issue legal verdicts.",
    }
