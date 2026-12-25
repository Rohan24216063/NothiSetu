"""Live Alysis Code CLI provider verification script (Phase 3).
Bounded 2-request JSON retest with exact repr-style JSONDecodeError diagnostics.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from providers import call_alysis_llm, find_alysis_cmd, validate_bilingual_json_response

TESTS = [
    (
        "TEST_1_JSON_BN",
        "This is a self-contained text generation task. No workspace tools are needed. "
        "Return a single-line valid JSON object with NO markdown fences and NO unescaped newlines: "
        '{"status":"SUCCESS","language":"bn","answer":"অনুমোদিত মানব কর্মকর্তা চূড়ান্ত সিদ্ধান্ত দেন।","citations":["KB-DEMO-001"],"requiresHumanReview":true,"insufficientEvidence":false}',
        ["KB-DEMO-001"],
    ),
    (
        "TEST_2_JSON_MIXED_BN_EN",
        "This is a self-contained text generation task. No workspace tools are needed. "
        "Return a single-line valid JSON object with NO markdown fences and NO unescaped newlines explaining in Bengali "
        "that NID DOB ১৯৯৬-০৪-১৪ and Passport DOB 1996-04-24 require officer review. "
        'Keys: status, language, answer, citations (use ["KB-DEMO-002"]), requiresHumanReview, insufficientEvidence.',
        ["KB-DEMO-002"],
    ),
]


def main() -> None:
    cmd = find_alysis_cmd()
    if not cmd:
        print("ALYSIS_STATUS: ALYSIS_EXECUTABLE_NOT_FOUND")
        sys.exit(2)

    print("ALYSIS_CLI_PATH:", cmd)
    passed = 0
    for label, prompt, allowed in TESTS:
        res = call_alysis_llm(prompt, deadline_seconds=60)
        if not res.get("ok"):
            print(
                f"{label}: FAIL code={res.get('code')} exitCode={res.get('exitCode')} "
                f"durationMs={res.get('durationMs')} stdoutRedacted={res.get('stdoutRedacted')!r}"
            )
            continue

        val = validate_bilingual_json_response(
            res.get("rawOutput", ""), allowed_citations=allowed, require_bangla=True
        )
        if val.get("valid"):
            passed += 1
            print(f"{label}: PASS ({res.get('durationMs')}ms, stages={val.get('stages')})")
        else:
            print(
                f"{label}: FAIL ({res.get('durationMs')}ms) code={val.get('code')} reason={val.get('reason')} "
                f"pos={val.get('pos')} line={val.get('lineno')} col={val.get('colno')} "
                f"codePoint={val.get('codePoint')} windowRepr={val.get('windowRepr')} stages={val.get('stages')}"
            )

    print(f"SUMMARY: {passed}/{len(TESTS)} passed (nativeStructuredOutput=False, nativeToolCalling=False)")


if __name__ == "__main__":
    main()
