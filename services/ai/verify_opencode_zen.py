"""Live OpenCode Zen (DeepSeek V4.1 Flash Free) verification script.
Reads LLM_API_KEY from environment — NEVER prints or logs the key.
Tests: English, Bengali, Structured JSON, and Native Tool Calling using synthetic data only.
"""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from providers import call_opencode_zen


def main() -> None:
    if not os.getenv("LLM_API_KEY", "").strip():
        print("LLM_API_KEY_STATUS: MISSING_IN_CURRENT_PROCESS")
        sys.exit(2)

    print("LLM_API_KEY_STATUS: PRESENT (redacted)")
    print("LLM_BASE_URL:", os.getenv("LLM_BASE_URL", "https://opencode.ai/zen/v1"))
    print("LLM_MODEL:", os.getenv("LLM_MODEL", "deepseek-v4.1-flash-free"))

    # 1. English synthetic test
    r_en = call_opencode_zen([
        {"role": "system", "content": "You are NothiSetu demo assistant. Answer briefly in English."},
        {"role": "user", "content": "What should a citizen do if their NID and Birth Registration have a spelling mismatch?"},
    ])
    print("TEST_1_ENGLISH:", "OK" if r_en.get("ok") else f"FAIL ({r_en.get('code')})")

    # 2. Bengali synthetic test
    r_bn = call_opencode_zen([
        {"role": "system", "content": "আপনি নথিসেতু ডেমো সহায়ক। সংক্ষেপে বাংলায় উত্তর দিন।"},
        {"role": "user", "content": "জন্মনিবন্ধন ও NID-তে পিতার নামের বানান অমিল থাকলে কী করতে হবে?"},
    ])
    print("TEST_2_BENGALI:", "OK" if r_bn.get("ok") else f"FAIL ({r_bn.get('code')})")

    # 3. Structured JSON test
    r_json = call_opencode_zen(
        [{"role": "user", "content": "Return JSON with keys status and summary for a synthetic spelling mismatch."}],
        response_format={"type": "json_object"},
    )
    print("TEST_3_STRUCTURED_JSON:", "OK" if r_json.get("ok") else f"FAIL ({r_json.get('code')})")

    # 4. Native Tool Calling test
    tools = [{
        "type": "function",
        "function": {
            "name": "get_reviewed_guidance",
            "description": "Retrieve reviewed NothiSetu demo guidance for a document topic.",
            "parameters": {
                "type": "object",
                "properties": {"topic": {"type": "string"}},
                "required": ["topic"],
            },
        },
    }]
    r_tool = call_opencode_zen(
        [{"role": "user", "content": "Look up reviewed guidance for passport date of birth mismatch."}],
        tools=tools,
    )
    print("TEST_4_TOOL_CALLING:", "OK" if r_tool.get("ok") else f"FAIL ({r_tool.get('code')})")


if __name__ == "__main__":
    main()
