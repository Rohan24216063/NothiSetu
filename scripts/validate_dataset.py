"""Validates the generated 5,000-citizen synthetic dataset."""
import json
from pathlib import Path

def main() -> None:
    d = Path("data/generated")
    citizens = json.loads((d / "citizens.json").read_text(encoding="utf-8"))
    documents = json.loads((d / "documents.json").read_text(encoding="utf-8"))
    gt = json.loads((d / "eval_ground_truth.json").read_text(encoding="utf-8"))

    assert len(citizens) == 5000, f"Expected 5000 citizens, got {len(citizens)}"
    brns = {c["brn"] for c in citizens}
    assert len(brns) == 5000, f"Expected 5000 unique BRNs, got {len(brns)}"

    nids = [c["nid"] for c in citizens if c["nid"]]
    assert len(nids) == len(set(nids)), "Duplicate NIDs detected"

    births = [doc for doc in documents if doc["kind"] == "birth"]
    assert len(births) == 5000, f"Expected 5000 birth records, got {len(births)}"
    birth_owners = {b["citizen_id"] for b in births}
    assert len(birth_owners) == 5000, "Duplicate or missing birth record owner"

    # Verify no parent/child age cycles (parent must be strictly older than child)
    by_id = {c["citizen_id"]: c for c in citizens}
    for b in births:
        child_year = int(by_id[b["citizen_id"]]["dob"][:4])
        for pk in ("father_id", "mother_id"):
            pid = b.get(pk)
            if pid:
                assert pid in by_id, f"Missing parent {pid}"
                parent_year = int(by_id[pid]["dob"][:4])
                assert parent_year < child_year, f"Invalid age relation: {pid} ({parent_year}) -> {b['citizen_id']} ({child_year})"

    print(f"VALIDATION PASSED: citizens={len(citizens)}, unique_brns={len(brns)}, unique_nids={len(nids)}, birth_records={len(births)}, total_docs={len(documents)}, eval_cases={len(gt)}")


if __name__ == "__main__":
    main()
