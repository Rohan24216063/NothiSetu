"""Phase 3.6 & 3.7 — Verified Knowledge Base & Lexical/Vector-Ready RAG Retrieval.
Only reviewed sources are returned. Never fabricates government fees, rules, or timelines.
"""
import math
import re
from collections import Counter
from typing import Any, Dict, List

VERIFIED_KNOWLEDGE_BASE: List[Dict[str, Any]] = [
    {
        "sourceId": "KB-DEMO-001",
        "title": "NID পিতার নাম বানান সংশোধন নির্দেশিকা (NothiSetu Demo)",
        "issuingAuthority": "NothiSetu Reviewed Demo Guide",
        "urlRef": "demo://knowledge/nid-father-name-v1.2",
        "updatedAt": "2026-12-20",
        "retrievedAt": "2026-12-25",
        "locale": "bn",
        "version": "v1.2",
        "reviewStatus": "reviewed",
        "content": "জাতীয় পরিচয়পত্র (NID) পিতার নাম বানান অমিল থাকলে জন্মনিবন্ধন (BRN) ও SSC সনদ সহায়ক প্রমাণ হিসেবে যুক্ত করে সংশোধনের খসড়া তৈরি করুন। চূড়ান্ত সিদ্ধান্ত সরকারি কর্মকর্তা দেবেন।",
    },
    {
        "sourceId": "KB-DEMO-002",
        "title": "Passport Date of Birth Mismatch Review Guide (NothiSetu Demo)",
        "issuingAuthority": "NothiSetu Reviewed Demo Guide",
        "urlRef": "demo://knowledge/passport-dob-v1.2",
        "updatedAt": "2026-12-20",
        "retrievedAt": "2026-12-25",
        "locale": "en",
        "version": "v1.2",
        "reviewStatus": "reviewed",
        "content": "Passport date of birth discrepancies against NID and Birth Registration (BRN) are classified as critical mismatches requiring officer review and supporting NID, BRN, and SSC evidence.",
    },
    {
        "sourceId": "KB-DEMO-003",
        "title": "পরিবার গ্রাফ ও গোপনীয়তা নীতি (NothiSetu Demo)",
        "issuingAuthority": "NothiSetu Reviewed Demo Guide",
        "urlRef": "demo://knowledge/family-privacy-v1.0",
        "updatedAt": "2026-12-18",
        "retrievedAt": "2026-12-25",
        "locale": "bn",
        "version": "v1.0",
        "reviewStatus": "reviewed",
        "content": "পারিবারিক সম্পর্ক কেবল জন্মনিবন্ধন ও বিবাহ নিবন্ধনের প্রমাণ থেকে তৈরি হয়। সম্পর্ক থাকলেই অন্য সদস্যের ব্যক্তিগত নথিতে প্রবেশাধিকার পাওয়া যায় না।",
    },
    {
        "sourceId": "KB-DEMO-004",
        "title": "Birth Registration (BRN) Identity Anchor & Correction Workflow (NothiSetu Demo)",
        "issuingAuthority": "NothiSetu Reviewed Demo Guide",
        "urlRef": "demo://knowledge/brn-workflow-v1.1",
        "updatedAt": "2026-12-19",
        "retrievedAt": "2026-12-25",
        "locale": "en",
        "version": "v1.1",
        "reviewStatus": "reviewed",
        "content": "Birth Registration (BRN) is the unique identity anchor in NothiSetu. Citizens view documents read-only and submit correction drafts for officer approval; approved changes create immutable new document versions.",
    },
]


STOPWORDS = {"in", "of", "the", "a", "an", "to", "for", "is", "and", "or", "on", "at"}


def _tokenize(text: str) -> List[str]:
    return [t for t in re.findall(r"[\w\u0980-\u09FF]+", (text or "").lower()) if t not in STOPWORDS]


def _cosine(c1: Counter, c2: Counter) -> float:
    common = set(c1.keys()) & set(c2.keys())
    num = sum(c1[k] * c2[k] for k in common)
    den = math.sqrt(sum(v * v for v in c1.values())) * math.sqrt(sum(v * v for v in c2.values()))
    return num / den if den > 0 else 0.0


def retrieve_guidance(query: str, top_k: int = 2) -> Dict[str, Any]:
    q_tokens = Counter(_tokenize(query))
    scored = []
    for doc in VERIFIED_KNOWLEDGE_BASE:
        if doc.get("reviewStatus") != "reviewed":
            continue
        d_tokens = Counter(_tokenize(doc["title"] + " " + doc["content"]))
        score = _cosine(q_tokens, d_tokens)
        if score >= 0.12:
            scored.append((score, doc))

    scored.sort(key=lambda x: x[0], reverse=True)
    top = scored[:top_k]

    if not top:
        return {
            "found": False,
            "messageBn": "যাচাইকৃত নির্দেশনা পাওয়া যায়নি। অনুগ্রহ করে কর্মকর্তার পরামর্শ নিন।",
            "messageEn": "No verified guidance found for this query. Please consult an officer.",
            "passages": [],
            "retrievalMode": "lexical-tfidf-demo",
        }

    return {
        "found": True,
        "retrievalMode": "lexical-tfidf-demo",
        "passages": [
            {
                "sourceId": d["sourceId"],
                "title": d["title"],
                "version": d["version"],
                "issuingAuthority": d["issuingAuthority"],
                "urlRef": d["urlRef"],
                "score": round(s, 4),
                "excerpt": d["content"],
            }
            for s, d in top
        ],
    }
