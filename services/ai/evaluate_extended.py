"""Independent Extended AI Evaluation (separate from the 242-case baseline).
Tests unseen Bengali names, honorifics, missing fields, conflicting DOBs, and formatting.
"""
from compare import compare_values

EXTENDED_CASES = [
    {"id": "EXT-01", "field": "name", "value_a": "মোঃ রফিকুল ইসলাম", "value_b": "রফিকুল ইসলাম", "expected": "spelling"},
    {"id": "EXT-02", "field": "father", "value_a": "Md. Abdul Karim", "value_b": "Abdul Karim", "expected": "spelling"},
    {"id": "EXT-03", "field": "name", "value_a": "Abdul Karim", "value_b": "Abdul Rahim", "expected": "critical_mismatch"},
    {"id": "EXT-04", "field": "dob", "value_a": "১৯৯৬-০৪-১৪", "value_b": "1996-04-14", "expected": "consistent"},
    {"id": "EXT-05", "field": "dob", "value_a": "1985-05-10", "value_b": "1958-05-10", "expected": "critical_mismatch"},
    {"id": "EXT-06", "field": "nid", "value_a": "1000000000", "value_b": "", "expected": "incomplete"},
    {"id": "EXT-07", "field": "mother", "value_a": "মোছাঃ ফাতেমা বেগম", "value_b": "ফাতেমা বেগম", "expected": "spelling"},
    {"id": "EXT-08", "field": "address", "value_a": "উত্তরা, ঢাকা", "value_b": "মিরপুর, ঢাকা", "expected": "critical_mismatch"},
]


def main():
    passed = 0
    for c in EXTENDED_CASES:
        pred = compare_values(c["field"], c["value_a"], c["value_b"])["label"]
        ok = pred == c["expected"]
        if ok:
            passed += 1
        print(f"{c['id']}: pred={pred:18s} expected={c['expected']:18s} {'PASS' if ok else 'FAIL'}")
    print(f"Extended independent evaluation: {passed}/{len(EXTENDED_CASES)} ({passed/len(EXTENDED_CASES):.4f})")


if __name__ == "__main__":
    main()
