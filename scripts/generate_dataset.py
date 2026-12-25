"""Reproducible synthetic dataset generator for NothiSetu (Phase 2).
Generates EXACTLY 5,000 synthetic citizens, 5,000 unique BRNs, and 5,000 birth registration records.
Ground truth for evaluation is written to a SEPARATE file (data/eval_ground_truth.json) and must never be fed to runtime AI.
"""
import json
import os
import random
from pathlib import Path

SEED = 20261225
TOTAL = 5000

FIRST_M = [("রাকিবুল", "Rakibul"), ("তাহমিদ", "Tahmid"), ("আব্দুল", "Abdul"), ("কামাল", "Kamal"), ("রফিকুল", "Rafiqul"), ("তানভীর", "Tanvir"), ("ইমরান", "Imran"), ("সাকিব", "Sakib")]
FIRST_F = [("নুসরাত", "Nusrat"), ("আনিকা", "Anika"), ("সাদিয়া", "Sadia"), ("রহিমা", "Rahima"), ("সালমা", "Salma"), ("নাজমা", "Nazma"), ("ফারজানা", "Farzana"), ("তাসনিম", "Tasnim")]
LAST = [("হাসান", "Hasan"), ("আহমেদ", "Ahmed"), ("করিম", "Karim"), ("ইসলাম", "Islam"), ("বেগম", "Begum"), ("আক্তার", "Akter"), ("রহমান", "Rahman"), ("হোসেন", "Hossain")]
AREAS = [("মিরপুর, ঢাকা", "Mirpur, Dhaka"), ("ধানমন্ডি, ঢাকা", "Dhanmondi, Dhaka"), ("উত্তরা, ঢাকা", "Uttara, Dhaka"), ("চট্টগ্রাম", "Chattogram"), ("রাজশাহী", "Rajshahi"), ("সিলেট", "Sylhet")]


def main() -> None:
    rng = random.Random(SEED)
    out_dir = Path("data/generated")
    out_dir.mkdir(parents=True, exist_ok=True)

    citizens = []
    documents = []
    phones = []
    ground_truth = []

    # Create 3 generational buckets so parent/child links are always older->younger (no cycles)
    for i in range(TOTAL):
        cid = f"cz-{i + 1:04d}"
        is_male = (i % 2 == 0)
        if i < 1200:
            birth_year = rng.randint(1955, 1978)
        elif i < 3200:
            birth_year = rng.randint(1979, 2002)
        else:
            birth_year = rng.randint(2003, 2022)

        month = rng.randint(1, 12)
        day = rng.randint(1, 28)
        dob = f"{birth_year:04d}-{month:02d}-{day:02d}"
        brn = f"{birth_year:04d}{month:02d}{day:02d}{i + 1:09d}"

        fn_bn, fn_en = rng.choice(FIRST_M if is_male else FIRST_F)
        ln_bn, ln_en = rng.choice(LAST)
        prefix_bn, prefix_en = ("মোঃ ", "Md. ") if is_male else ("মোছাঃ ", "Mst. ")
        name_bn = f"{prefix_bn}{fn_bn} {ln_bn}"
        name_en = f"{prefix_en}{fn_en} {ln_en}"
        addr_bn, addr_en = rng.choice(AREAS)

        has_nid = birth_year <= 2007 and rng.random() < 0.9
        nid = f"{1000000000 + i:010d}" if has_nid else None

        father_id = None
        mother_id = None
        if 1200 <= i < 3200:
            father_id = f"cz-{rng.randrange(0, 1200, 2) + 1:04d}"
            mother_id = f"cz-{rng.randrange(1, 1200, 2) + 1:04d}"
        elif i >= 3200:
            father_id = f"cz-{rng.randrange(1200, 3200, 2) + 1:04d}"
            mother_id = f"cz-{rng.randrange(1201, 3200, 2) + 1:04d}"

        citizens.append({
            "citizen_id": cid,
            "brn": brn,
            "nid": nid,
            "name_bn": name_bn,
            "name_en": name_en,
            "dob": dob,
        })

        # Phone ownership (multiple numbers for ~25% of NID holders; shared phone for some families)
        if has_nid:
            base_num = f"017{10000000 + (i // 2 if i % 5 == 0 else i):08d}"[:11]
            phones.append({"citizen_id": cid, "phone": base_num, "active": True})
            if i % 4 == 0:
                alt_num = f"018{10000000 + i:08d}"[:11]
                phones.append({"citizen_id": cid, "phone": alt_num, "active": True})

        base_fields = {
            "name": {"bn": name_bn, "en": name_en},
            "father": {"bn": father_id or "অজানা", "en": father_id or "Unknown"},
            "mother": {"bn": mother_id or "অজানা", "en": mother_id or "Unknown"},
            "dob": {"bn": dob, "en": dob},
            "address": {"bn": addr_bn, "en": addr_en},
        }

        # Every citizen gets EXACTLY 1 birth registration record
        documents.append({
            "doc_id": f"doc-birth-{i + 1:04d}",
            "citizen_id": cid,
            "kind": "birth",
            "doc_number": brn,
            "father_id": father_id,
            "mother_id": mother_id,
            "versions": [{"version": 1, "date": dob, "fields": base_fields}],
        })

        if has_nid:
            documents.append({
                "doc_id": f"doc-nid-{i + 1:04d}",
                "citizen_id": cid,
                "kind": "nid",
                "doc_number": nid,
                "versions": [{"version": 1, "date": f"{min(birth_year + 18, 2026):04d}-06-01", "fields": base_fields}],
            })

        # SSC for ~60% of citizens born <= 2009, with controlled spelling/critical mismatch injection for eval
        if birth_year <= 2009 and rng.random() < 0.6:
            ssc_fields = json.loads(json.dumps(base_fields))
            label = "consistent"
            if i % 20 == 0:
                # Spelling/honorific variation
                ssc_fields["name"]["en"] = f"{fn_en} {ln_en}"
                ssc_fields["name"]["bn"] = f"{fn_bn} {ln_bn}"
                label = "spelling"
            elif i % 33 == 0:
                # Substantive DOB mismatch
                ssc_fields["dob"]["en"] = f"{birth_year + 1:04d}-{month:02d}-{day:02d}"
                ssc_fields["dob"]["bn"] = ssc_fields["dob"]["en"]
                label = "critical_mismatch"
            documents.append({
                "doc_id": f"doc-ssc-{i + 1:04d}",
                "citizen_id": cid,
                "kind": "ssc",
                "doc_number": f"SSC-{birth_year + 16}-{i + 1:04d}",
                "versions": [{"version": 1, "date": f"{min(birth_year + 16, 2026):04d}-05-10", "fields": ssc_fields}],
            })
            if label != "consistent" or (len(ground_truth) < 120 and i % 10 == 1):
                field = "dob" if label == "critical_mismatch" else "name"
                ground_truth.append({
                    "citizen_id": cid,
                    "field": field,
                    "value_a": base_fields[field]["en"],
                    "value_b": ssc_fields[field]["en"],
                    "expected_label": label,
                })

        # Passport with v1->v2 historical address change for ~20%
        if has_nid and rng.random() < 0.2:
            v1_fields = json.loads(json.dumps(base_fields))
            v1_fields["address"] = {"bn": "ঢাকা", "en": "Dhaka"}
            documents.append({
                "doc_id": f"doc-passport-{i + 1:04d}",
                "citizen_id": cid,
                "kind": "passport",
                "doc_number": f"SYN-P-{i + 1:06d}",
                "versions": [
                    {"version": 1, "date": "2019-02-11", "fields": v1_fields},
                    {"version": 2, "date": "2023-08-04", "fields": base_fields},
                ],
            })

    # Synthetic marriage records (explicitly paired; never inferred from children)
    married_pairs = 0
    for i in range(1200, 2600, 2):
        if i + 1 < TOTAL and rng.random() < 0.55:
            a, b = f"cz-{i + 1:04d}", f"cz-{i + 2:04d}"
            mnum = f"MRG-2020-{i + 1:04d}"
            documents.append({"doc_id": f"doc-marriage-{i + 1:04d}", "citizen_id": a, "kind": "marriage", "doc_number": mnum, "spouse_id": b, "versions": [{"version": 1, "date": "2020-11-12", "fields": {}}]})
            documents.append({"doc_id": f"doc-marriage-{i + 2:04d}", "citizen_id": b, "kind": "marriage", "doc_number": mnum, "spouse_id": a, "versions": [{"version": 1, "date": "2020-11-12", "fields": {}}]})
            married_pairs += 1

    (out_dir / "citizens.json").write_text(json.dumps(citizens, ensure_ascii=False), encoding="utf-8")
    (out_dir / "documents.json").write_text(json.dumps(documents, ensure_ascii=False), encoding="utf-8")
    (out_dir / "phones.json").write_text(json.dumps(phones, ensure_ascii=False), encoding="utf-8")
    (out_dir / "eval_ground_truth.json").write_text(json.dumps(ground_truth, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Generated: {len(citizens)} citizens, {len(documents)} documents, {len(phones)} phone links, {married_pairs} married pairs, {len(ground_truth)} eval cases (seed={SEED})")


if __name__ == "__main__":
    main()
