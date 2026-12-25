"""Evaluates compare.py on the held-out synthetic evaluation set (data/generated/eval_ground_truth.json).
Reports REAL measured accuracy and per-class precision/recall.
"""
import json
from collections import Counter
from pathlib import Path
from compare import compare_values


def main() -> None:
    gt_path = Path("data/generated/eval_ground_truth.json")
    cases = json.loads(gt_path.read_text(encoding="utf-8"))

    correct = 0
    tp, fp, fn = Counter(), Counter(), Counter()
    for c in cases:
        pred = compare_values(c["field"], c["value_a"], c["value_b"])["label"]
        exp = c["expected_label"]
        if pred == exp:
            correct += 1
            tp[exp] += 1
        else:
            fp[pred] += 1
            fn[exp] += 1

    total = len(cases)
    print(f"Evaluated {total} held-out synthetic cases")
    print(f"Overall accuracy: {correct}/{total} ({correct / total:.4f})")
    for label in sorted(set(tp.keys()) | set(fn.keys())):
        p = tp[label] / (tp[label] + fp[label]) if (tp[label] + fp[label]) else 0.0
        r = tp[label] / (tp[label] + fn[label]) if (tp[label] + fn[label]) else 0.0
        print(f"  {label:18s} tp={tp[label]:3d} fp={fp[label]:3d} fn={fn[label]:3d} precision={p:.3f} recall={r:.3f}")


if __name__ == "__main__":
    main()
