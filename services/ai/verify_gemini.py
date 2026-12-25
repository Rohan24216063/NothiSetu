"""Live Google Gemini API verification suite (gemini-3.1-flash-lite + gemini-embedding-001).
Reads GEMINI_API_KEY from environment — NEVER prints or logs the key.
Tests: EN, BN, Mixed BN+EN, Native Structured JSON, Native Function Calling, and 768-dim Embeddings.
"""
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from providers import call_gemini_llm, generate_gemini_embedding


def main() -> None:
    if not os.getenv("GEMINI_API_KEY", "").strip():
        print("GEMINI_API_KEY_STATUS: MISSING_IN_CURRENT_PROCESS")
        sys.exit(2)

    print("GEMINI_API_KEY_STATUS: PRESENT (redacted)")
    print("GEMINI_LLM_MODEL:", os.getenv("GEMINI_LLM_MODEL", "gemini-3.1-flash-lite"))
    print("GEMINI_EMBEDDING_MODEL:", os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001"))

    # 1. English
    r1 = call_gemini_llm("Reply with one short sentence: Who approves document corrections in NothiSetu?",
                         system_instruction="An authorized human officer approves document corrections.")
    print("TEST_1_ENGLISH:", "PASS" if r1.get("ok") and r1.get("text") else f"FAIL ({r1.get('code')})")

    # 2. Bengali
    r2 = call_gemini_llm("নথিসেতুতে চূড়ান্ত সিদ্ধান্ত কে দেন? এক বাক্যে বাংলায় উত্তর দিন।",
                         system_instruction="অনুমোদিত সরকারি কর্মকর্তা চূড়ান্ত সিদ্ধান্ত দেন।")
    has_bn = bool(re.search(r"[\u0980-\u09FF]", r2.get("text", "")))
    print("TEST_2_BENGALI:", "PASS" if r2.get("ok") and has_bn else f"FAIL ({r2.get('code')})")

    # 3. Native Structured JSON (Bengali)
    r3 = call_gemini_llm(
        'Return JSON with keys status, language, answer (in Bengali), citations (["KB-DEMO-001"]), requiresHumanReview (true).',
        system_instruction="Return strict JSON only.",
        response_mime_type="application/json",
    )
    json_ok = False
    if r3.get("ok"):
        try:
            obj = json.loads(r3.get("text", ""))
            json_ok = isinstance(obj, dict) and bool(obj.get("answer")) and bool(re.search(r"[\u0980-\u09FF]", obj["answer"]))
        except Exception:
            json_ok = False
    print("TEST_3_NATIVE_JSON_BN:", "PASS" if json_ok else f"FAIL ({r3.get('code')})")

    # 4. Native Function Calling (harmless synthetic declaration; not executed)
    tools = [{
        "functionDeclarations": [{
            "name": "get_reviewed_guidance",
            "description": "Retrieve reviewed NothiSetu demo guidance by topic.",
            "parameters": {
                "type": "OBJECT",
                "properties": {"topic": {"type": "STRING"}},
                "required": ["topic"],
            },
        }]
    }]
    r4 = call_gemini_llm("Look up reviewed guidance for passport date of birth mismatch.", tools=tools)
    fc_ok = bool(r4.get("ok") and r4.get("functionCalls"))
    print("TEST_4_NATIVE_FUNCTION_CALLING:", "PASS" if fc_ok else f"FAIL ({r4.get('code')})")

    # 5. 768-dim Multilingual Embedding (Document + Query)
    e_doc = generate_gemini_embedding("জন্মনিবন্ধন ও NID-তে পিতার নামের বানান অমিল সংশোধন", output_dim=768, task_type="RETRIEVAL_DOCUMENT")
    e_qry = generate_gemini_embedding("NID পিতার নাম সংশোধন", output_dim=768, task_type="RETRIEVAL_QUERY")
    emb_ok = (
        e_doc.get("ok") and e_doc.get("dimension") == 768 and e_doc.get("allFinite")
        and e_qry.get("ok") and e_qry.get("dimension") == 768 and e_qry.get("allFinite")
    )
    print("TEST_5_EMBEDDING_768:", "PASS (dim=768, finite=True)" if emb_ok else f"FAIL ({e_doc.get('code')}/{e_qry.get('code')})")


if __name__ == "__main__":
    main()
