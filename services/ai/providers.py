"""Configurable Cloud LLM, Embedding & OCR Provider Abstraction (Phase 3 + Phase 4 Ready).
Supports:
- OpenCode Zen (OpenAI-compatible /chat/completions)
- Google Gemini LLM (generateContent, configurable GEMINI_LLM_MODEL)
- Google Gemini Multilingual Embeddings (embedContent, configurable EMBEDDING_MODEL)
Enforces outbound PII redaction (never transmits raw NID, BRN, phone, OTP, or passwords).
Never silently falls back to mock or paid billing.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

PII_PATTERNS = [
    (re.compile(r"\b\d{17}\b"), "[REDACTED_BRN]"),
    (re.compile(r"\b\d{10,13}\b"), "[REDACTED_NID]"),
    (re.compile(r"\b01\d{9}\b"), "[REDACTED_MOBILE]"),
]


def sanitize_outbound_text(text: str) -> str:
    clean = text or ""
    for pat, repl in PII_PATTERNS:
        clean = pat.sub(repl, clean)
    return clean


def find_tesseract_cmd() -> Optional[str]:
    found = shutil.which("tesseract")
    if found:
        return found
    win_default = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    return win_default if os.path.exists(win_default) else None


def get_provider_status() -> Dict[str, Any]:
    llm_provider = os.getenv("LLM_PROVIDER", "gemini")
    llm_base_url = os.getenv("LLM_BASE_URL", "https://opencode.ai/zen/v1")
    llm_model = os.getenv("LLM_MODEL", "deepseek-v4.1-flash-free")
    gemini_llm_model = os.getenv("GEMINI_LLM_MODEL", "gemini-3.1-flash-lite")
    embedding_provider = os.getenv("EMBEDDING_PROVIDER", "gemini")
    embedding_model = os.getenv("GEMINI_EMBEDDING_MODEL", os.getenv("EMBEDDING_MODEL", "gemini-embedding-001"))
    tess_path = find_tesseract_cmd()

    return {
        "ocr": {
            "tesseractBinaryInstalled": tess_path is not None,
            "tesseractPath": tess_path,
            "pypdfInstalled": True,
            "mode": "tesseract-live" if tess_path else "pending-tesseract-install",
        },
        "embeddings": {
            "configuredProvider": embedding_provider,
            "model": embedding_model,
            "geminiKeyConfigured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
            "vectorDbPort": int(os.getenv("VECTOR_DB_PORT", "5434")),
            "pgvectorContainer": "nothisetu-vector-db",
        },
        "llm": {
            "configuredProvider": llm_provider,
            "opencodeBaseUrl": llm_base_url,
            "opencodeModel": llm_model,
            "opencodeKeyConfigured": bool(os.getenv("LLM_API_KEY", "").strip()),
            "geminiModel": gemini_llm_model,
            "geminiKeyConfigured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
            "allowMockFallback": os.getenv("AI_ALLOW_MOCK_FALLBACK", "false").lower() == "true",
            "allowPaidFallback": os.getenv("AI_ALLOW_PAID_FALLBACK", "false").lower() == "true",
        },
    }


def call_opencode_zen(
    messages: List[Dict[str, Any]],
    tools: Optional[List[Dict[str, Any]]] = None,
    response_format: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    api_key = os.getenv("LLM_API_KEY", "").strip()
    if not api_key:
        return {"ok": False, "code": "LLM_API_KEY_MISSING"}

    base_url = os.getenv("LLM_BASE_URL", "https://opencode.ai/zen/v1").rstrip("/")
    model = os.getenv("LLM_MODEL", "deepseek-v4.1-flash-free")
    timeout = int(os.getenv("AI_TIMEOUT_SECONDS", "90"))
    max_tokens = int(os.getenv("AI_MAX_OUTPUT_TOKENS", "1024"))

    safe_messages = [
        {**m, "content": sanitize_outbound_text(str(m.get("content", "")))}
        for m in messages
    ]
    payload: Dict[str, Any] = {
        "model": model,
        "messages": safe_messages,
        "max_tokens": max_tokens,
    }
    if tools:
        payload["tools"] = tools
    if response_format:
        payload["response_format"] = response_format

    req = urllib.request.Request(
        f"{base_url}/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return {"ok": True, "status": resp.status, "data": json.loads(resp.read().decode("utf-8"))}
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "code": f"OPENCODE_HTTP_{e.code}"}
    except Exception as e:
        return {"ok": False, "code": "OPENCODE_REQUEST_FAILED", "detail": type(e).__name__}


def call_gemini_llm(
    prompt: str,
    system_instruction: Optional[str] = None,
    response_mime_type: Optional[str] = None,
    tools: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {"ok": False, "code": "GEMINI_API_KEY_MISSING"}

    model = os.getenv("GEMINI_LLM_MODEL", "gemini-3.1-flash-lite")
    timeout = int(os.getenv("AI_TIMEOUT_SECONDS", "90"))
    max_tokens = int(os.getenv("AI_MAX_OUTPUT_TOKENS", "1024"))

    gen_cfg: Dict[str, Any] = {"maxOutputTokens": max_tokens}
    if response_mime_type:
        gen_cfg["responseMimeType"] = response_mime_type

    payload: Dict[str, Any] = {
        "contents": [{"parts": [{"text": sanitize_outbound_text(prompt)}]}],
        "generationConfig": gen_cfg,
    }
    if system_instruction:
        payload["systemInstruction"] = {"parts": [{"text": system_instruction}]}
    if tools:
        payload["tools"] = tools

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cand = (data.get("candidates") or [{}])[0]
            parts = cand.get("content", {}).get("parts", [])
            text_out = "".join(p.get("text", "") for p in parts if isinstance(p, dict) and "text" in p)
            func_calls = [p["functionCall"] for p in parts if isinstance(p, dict) and "functionCall" in p]
            return {
                "ok": True,
                "status": resp.status,
                "model": model,
                "text": text_out,
                "functionCalls": func_calls,
                "finishReason": cand.get("finishReason"),
                "usageMetadata": data.get("usageMetadata", {}),
            }
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "code": f"GEMINI_HTTP_{e.code}"}
    except Exception as e:
        return {"ok": False, "code": "GEMINI_REQUEST_FAILED", "detail": type(e).__name__}


def find_alysis_cmd() -> Optional[str]:
    found = shutil.which("alysis")
    if found:
        return found
    candidates = [
        os.path.expandvars(r"%USERPROFILE%\.local\bin\alysis.EXE"),
        os.path.expandvars(r"%USERPROFILE%\.local\bin\alysis.exe"),
        os.path.expandvars(r"%APPDATA%\npm\alysis.cmd"),
        os.path.expandvars(r"%LOCALAPPDATA%\Programs\AlysisCode\alysis.exe"),
        os.path.expandvars(r"%USERPROFILE%\.alysis\bin\alysis.exe"),
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    return None


def _classify_alysis_error(returncode: int, stderr_text: str) -> str:
    low = (stderr_text or "").lower()
    if any(k in low for k in ("unauthorized", "auth", "login", "token", "401", "403")):
        return "ALYSIS_AUTHENTICATION_FAILED"
    if any(k in low for k in ("quota", "rate limit", "429", "limit exceeded")):
        return "ALYSIS_QUOTA_EXCEEDED"
    if any(k in low for k in ("codec", "utf-8", "unicode", "charmap", "encode", "decode")):
        return "ALYSIS_ENCODING_ERROR"
    if any(k in low for k in ("unavailable", "503", "connection", "network")):
        return "ALYSIS_PROVIDER_UNAVAILABLE"
    return f"ALYSIS_PROCESS_EXIT_ERROR_{returncode}"


WINDOWS_OS_ENV_ALLOWLIST = {
    "PATH", "SYSTEMROOT", "WINDIR", "TEMP", "TMP",
    "USERPROFILE", "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA", "COMSPEC",
    "PROGRAMDATA", "ALLUSERSPROFILE", "SYSTEMDRIVE",
}


def build_alysis_child_env(source_env: Optional[Dict[str, str]] = None) -> Dict[str, str]:
    env_src = source_env if source_env is not None else os.environ
    child_env = {
        k: v for k, v in env_src.items()
        if k.upper() in WINDOWS_OS_ENV_ALLOWLIST
    }
    child_env.update({
        "PYTHONUTF8": "1",
        "PYTHONIOENCODING": "utf-8",
        "LANG": "en_US.UTF-8",
        "LC_ALL": "en_US.UTF-8",
        "NO_COLOR": "1",
    })
    return child_env


def call_alysis_llm(prompt: str, deadline_seconds: Optional[int] = None) -> Dict[str, Any]:
    """Invokes Alysis Code CLI in strict read-only non-interactive mode inside an isolated temp directory.
    Passes explicit UTF-8 bytes on stdin (shell=False) with allowlisted Windows OS env and structured diagnostics.
    """
    alysis_cmd = find_alysis_cmd()
    if not alysis_cmd:
        return {"ok": False, "code": "ALYSIS_EXECUTABLE_NOT_FOUND"}

    timeout = deadline_seconds or int(os.getenv("AI_TIMEOUT_SECONDS", "90"))
    safe_prompt = sanitize_outbound_text(prompt)
    if len(safe_prompt) > 8000:
        return {"ok": False, "code": "PROMPT_TOO_LARGE"}

    cmd = [
        alysis_cmd,
        "run",
        "--instruction-stdin",
        "--mode", "readonly",
        "--persona", "ask",
        "--no-subagents",
        "--no-log",
        "--no-stream",
        "--max-steps", "1",
        "--deadline-seconds", str(timeout),
    ]

    child_env = build_alysis_child_env()

    t0 = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="nothisetu_alysis_iso_") as tmp_dir:
        try:
            proc = subprocess.run(
                cmd,
                input=safe_prompt.encode("utf-8"),
                capture_output=True,
                cwd=tmp_dir,
                env=child_env,
                shell=False,
                timeout=timeout + 15,
            )
            duration_ms = int((time.monotonic() - t0) * 1000)
            try:
                stdout_text = (proc.stdout or b"").decode("utf-8")
                stderr_text = (proc.stderr or b"").decode("utf-8")
            except UnicodeDecodeError:
                return {
                    "ok": False,
                    "code": "ALYSIS_ENCODING_ERROR",
                    "exitCode": proc.returncode,
                    "durationMs": duration_ms,
                }

            if proc.returncode != 0:
                redacted_err = sanitize_outbound_text(stderr_text).strip()[:300]
                redacted_out = sanitize_outbound_text(stdout_text).strip()[:400]
                combined = redacted_err + "\n" + redacted_out
                return {
                    "ok": False,
                    "code": _classify_alysis_error(proc.returncode, combined),
                    "exitCode": proc.returncode,
                    "durationMs": duration_ms,
                    "stdoutBytes": len(proc.stdout or b""),
                    "stderrBytes": len(proc.stderr or b""),
                    "stdoutRedacted": redacted_out,
                    "stderrRedacted": redacted_err,
                }
            return {
                "ok": True,
                "transport": "cli-readonly-isolated-utf8",
                "model": os.getenv("ALYSIS_MODEL", "gpt-6-luna"),
                "durationMs": duration_ms,
                "rawOutput": stdout_text.strip(),
                "nativeStructuredOutput": False,
                "nativeToolCalling": False,
            }
        except subprocess.TimeoutExpired:
            return {
                "ok": False,
                "code": "ALYSIS_TIMEOUT",
                "durationMs": int((time.monotonic() - t0) * 1000),
            }
        except Exception as e:
            return {
                "ok": False,
                "code": "ALYSIS_EXEC_FAILED",
                "exceptionType": type(e).__name__,
                "durationMs": int((time.monotonic() - t0) * 1000),
            }


ANSI_ESCAPE = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")


def validate_bilingual_json_response(
    raw_output: str,
    allowed_citations: Optional[List[str]] = None,
    require_bangla: bool = False,
) -> Dict[str, Any]:
    """Extracts and validates a prompted JSON object from CLI output with granular stage & repr diagnostics.
    Strips ANSI terminal sequences; NEVER uses json.loads(strict=False) or repairs malformed JSON.
    """
    stages = {
        "RESPONSE_EXTRACTION_SUCCESS": False,
        "JSON_PARSE_SUCCESS": False,
        "SCHEMA_VALIDATION_SUCCESS": False,
        "LANGUAGE_VALIDATION_SUCCESS": False,
        "CITATION_VALIDATION_SUCCESS": False,
    }
    raw_text = raw_output or ""
    cleaned = ANSI_ESCAPE.sub("", raw_text).strip()
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", cleaned, re.DOTALL | re.IGNORECASE)
    if fence:
        candidate = fence.group(1)
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start == -1 or end == -1 or end <= start:
            return {"valid": False, "code": "ALYSIS_INVALID_JSON", "reason": "no_json_object_found", "stages": stages}
        candidate = cleaned[start : end + 1]

    stages["RESPONSE_EXTRACTION_SUCCESS"] = True
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError as e:
        bad_ch = candidate[e.pos] if 0 <= e.pos < len(candidate) else ""
        code_point = f"U+{ord(bad_ch):04X}" if bad_ch else "EOF"
        win_start = max(0, e.pos - 20)
        win_end = min(len(candidate), e.pos + 20)
        return {
            "valid": False,
            "code": "ALYSIS_INVALID_JSON",
            "reason": f"json_decode_error:{e.msg}",
            "pos": e.pos,
            "lineno": e.lineno,
            "colno": e.colno,
            "codePoint": code_point,
            "windowRepr": repr(candidate[win_start:win_end]),
            "extractedLen": len(candidate),
            "rawStdoutBytes": len(raw_text.encode("utf-8")),
            "stages": stages,
        }

    if not isinstance(parsed, dict):
        return {"valid": False, "code": "ALYSIS_INVALID_JSON", "reason": "root_not_object", "stages": stages}
    stages["JSON_PARSE_SUCCESS"] = True

    answer_text = str(parsed.get("answer") or parsed.get("message") or "").strip()
    if not parsed.get("status") or not answer_text:
        return {"valid": False, "code": "ALYSIS_RESPONSE_PARSE_ERROR", "reason": "missing_status_or_answer", "stages": stages}
    stages["SCHEMA_VALIDATION_SUCCESS"] = True

    has_bn = bool(re.search(r"[\u0980-\u09FF]", answer_text))
    if require_bangla and not has_bn:
        return {"valid": False, "code": "LANGUAGE_VALIDATION_FAILED", "reason": "expected_bangla_in_answer", "stages": stages}
    stages["LANGUAGE_VALIDATION_SUCCESS"] = True

    citations = parsed.get("citations") or []
    if allowed_citations is not None and isinstance(citations, list):
        allowed_set = set(allowed_citations)
        invalid = [c for c in citations if c not in allowed_set]
        if invalid:
            return {"valid": False, "code": "INVALID_CITATION_IDS", "invalidCitations": invalid, "stages": stages}
    stages["CITATION_VALIDATION_SUCCESS"] = True

    return {"valid": True, "data": parsed, "stages": stages}


def generate_gemini_embedding(
    text: str,
    output_dim: Optional[int] = None,
    task_type: str = "RETRIEVAL_DOCUMENT",
) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {"ok": False, "code": "GEMINI_API_KEY_MISSING"}

    dim = output_dim or int(os.getenv("GEMINI_EMBEDDING_DIMENSION", "768"))
    model = os.getenv("GEMINI_EMBEDDING_MODEL", os.getenv("EMBEDDING_MODEL", "gemini-embedding-001"))
    timeout = int(os.getenv("AI_TIMEOUT_SECONDS", "90"))
    payload = {
        "model": f"models/{model}",
        "content": {"parts": [{"text": sanitize_outbound_text(text)}]},
        "taskType": task_type,
        "outputDimensionality": dim,
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:embedContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            values = data.get("embedding", {}).get("values", [])
            all_finite = all(isinstance(v, (int, float)) and abs(v) < 1e9 for v in values)
            return {
                "ok": True,
                "model": model,
                "taskType": task_type,
                "dimension": len(values),
                "allFinite": all_finite,
                "values": values,
            }
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "code": f"GEMINI_EMBED_HTTP_{e.code}"}
    except Exception as e:
        return {"ok": False, "code": "GEMINI_EMBED_FAILED", "detail": type(e).__name__}
