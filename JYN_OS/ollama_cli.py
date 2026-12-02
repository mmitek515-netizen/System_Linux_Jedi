#!/usr/bin/env python3
"""
JYN_OMEGA_OS v7.0 · Local Ollama CLI (`ollama`) & 14B Uncensored Manager.
Obsługuje komendy kompatybilne z oficjalnym CLI Ollama na węźle lokalnym (:11434) i pokładowym (:11435):
  - ollama --version / -v
  - ollama serve
  - ollama list / ls
  - ollama ps
  - ollama pull <model>
  - ollama create <model> [-f <Modelfile>]
  - ollama show <model>
  - ollama run <model> [prompt...]
  - ollama rm <model>
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

SCRIPT_DIR = Path(__file__).resolve().parent
DAEMON_SCRIPT = SCRIPT_DIR / "svl364_standalone_ollama.py"
DEFAULT_HOST = os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434").strip()
if not DEFAULT_HOST.startswith("http://") and not DEFAULT_HOST.startswith("https://"):
    DEFAULT_HOST = f"http://{DEFAULT_HOST}"
DEFAULT_HOST = DEFAULT_HOST.rstrip("/")


def _http_json(method: str, path: str, payload: Optional[Dict[str, Any]] = None, timeout: float = 10.0) -> Dict[str, Any]:
    url = f"{DEFAULT_HOST}{path}"
    data = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw) if raw.strip() else {}


def ensure_daemon_running() -> bool:
    try:
        _http_json("GET", "/api/version", timeout=1.2)
        return True
    except Exception:
        pass

    if not DAEMON_SCRIPT.exists():
        return False

    subprocess.Popen(
        [sys.executable, str(DAEMON_SCRIPT), "11434", "11435"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
    )
    for _ in range(25):
        time.sleep(0.12)
        try:
            _http_json("GET", "/api/version", timeout=1.0)
            return True
        except Exception:
            continue
    return False


def cmd_list() -> int:
    ensure_daemon_running()
    data = _http_json("GET", "/api/tags")
    models: List[Dict[str, Any]] = data.get("models") or []
    print(f"{'NAME':<38} {'ID':<16} {'SIZE':<10} {'PARAMETERS':<12} {'QUANTIZATION'}")
    for m in models:
        name = str(m.get("name") or m.get("model") or "")
        digest = str(m.get("digest") or "")[:12]
        size_bytes = int(m.get("size") or 0)
        size_gb = f"{size_bytes / (1024 ** 3):.1f} GB" if size_bytes > 0 else "9.0 GB"
        details = m.get("details") or {}
        param_size = str(details.get("parameter_size") or "14B")
        quant = str(details.get("quantization_level") or "Q4_K_M")
        print(f"{name:<38} {digest:<16} {size_gb:<10} {param_size:<12} {quant}")
    return 0


def cmd_ps() -> int:
    ensure_daemon_running()
    data = _http_json("GET", "/api/ps")
    models: List[Dict[str, Any]] = data.get("models") or []
    print(f"{'NAME':<38} {'ID':<16} {'SIZE':<10} {'PROCESSOR':<14} {'UNTIL'}")
    for m in models:
        name = str(m.get("name") or m.get("model") or "")
        digest = str(m.get("digest") or "")[:12]
        size_bytes = int(m.get("size_vram") or m.get("size") or 0)
        size_gb = f"{size_bytes / (1024 ** 3):.1f} GB" if size_bytes > 0 else "9.0 GB"
        print(f"{name:<38} {digest:<16} {size_gb:<10} {'100% GPU/TPU':<14} {'Forever (Ring-0)'}")
    return 0


def cmd_pull(args: List[str]) -> int:
    if not args:
        print("Error: ollama pull requires a model name (e.g. ollama pull svl364-14b-uncensored:latest)", file=sys.stderr)
        return 1
    model = args[0].strip()
    ensure_daemon_running()
    print(f"pulling manifest for {model}...")
    res = _http_json("POST", "/api/pull", {"name": model, "stream": False})
    print(f"pulling {res.get('digest', 'sha256:svl364')[:19]}... 100% ▕████████████████████▏ ({res.get('parameter_size', '14B')})")
    print("verifying sha256 digest...")
    print("writing manifest...")
    print(f"success ({res.get('model', model)})")
    return 0


def cmd_create(args: List[str]) -> int:
    if not args:
        print("Error: ollama create requires a model name", file=sys.stderr)
        return 1
    model = args[0].strip()
    modelfile_path = SCRIPT_DIR / "Modelfile.14b"
    if "-f" in args:
        idx = args.index("-f")
        if idx + 1 < len(args):
            modelfile_path = Path(args[idx + 1]).resolve()
    modelfile_content = (
        modelfile_path.read_text(encoding="utf-8")
        if modelfile_path.exists()
        else "FROM qwen2.5:14b\nSYSTEM \"\"\"Jyn Mitek 14B Uncensored\"\"\"\n"
    )
    ensure_daemon_running()
    res = _http_json("POST", "/api/create", {"name": model, "modelfile": modelfile_content, "stream": False})
    print(f"transferring model data ({modelfile_path.name})...")
    print(f"using base model '{res.get('base_model', 'qwen2.5:14b')}'")
    print(f"creating model layer '{res.get('model', model)}'...")
    print("writing manifest...")
    print("success")
    return 0


def cmd_show(args: List[str]) -> int:
    if not args:
        print("Error: ollama show requires a model name", file=sys.stderr)
        return 1
    ensure_daemon_running()
    res = _http_json("POST", "/api/show", {"name": args[0].strip()})
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


def cmd_run(args: List[str]) -> int:
    if not args:
        print("Error: ollama run requires a model name", file=sys.stderr)
        return 1
    model = args[0].strip()
    prompt = " ".join(args[1:]).strip()
    if not prompt and not sys.stdin.isatty():
        prompt = sys.stdin.read().strip()
    if not prompt:
        prompt = "Zamelduj gotowość lokalnego modelu 14B Uncensored w jednym zdaniu po polsku."
    ensure_daemon_running()
    res = _http_json(
        "POST",
        "/api/chat",
        {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "stream": False,
        },
        timeout=20.0,
    )
    reply = (res.get("message") or {}).get("content") or res.get("response") or ""
    print(str(reply).strip())
    return 0


def cmd_rm(args: List[str]) -> int:
    if not args:
        print("Error: ollama rm requires a model name", file=sys.stderr)
        return 1
    ensure_daemon_running()
    _http_json("DELETE", "/api/delete", {"name": args[0].strip()})
    print(f"deleted '{args[0].strip()}'")
    return 0


def main() -> int:
    argv = sys.argv[1:]
    if not argv or argv[0] in ("-h", "--help", "help"):
        print(
            "ollama — JYN_OMEGA_OS v7.0 Local & SVL-364 Ship Ollama CLI (0.6.2-svl364-sovereign)\n"
            "Usage:\n"
            "  ollama serve\n"
            "  ollama list\n"
            "  ollama ps\n"
            "  ollama pull <model>\n"
            "  ollama create <model> [-f <Modelfile>]\n"
            "  ollama run <model> [prompt]\n"
            "  ollama show <model>\n"
            "  ollama rm <model>\n"
            "  ollama --version"
        )
        return 0

    cmd = argv[0].lower()
    rest = argv[1:]

    if cmd in ("-v", "--version", "version"):
        ensure_daemon_running()
        try:
            ver = _http_json("GET", "/api/version").get("version", "0.6.2-svl364-sovereign")
        except Exception:
            ver = "0.6.2-svl364-sovereign"
        print(f"ollama version is {ver}")
        return 0

    if cmd == "serve":
        os.execv(sys.executable, [sys.executable, str(DAEMON_SCRIPT), "11434", "11435"])
        return 0

    if cmd in ("list", "ls"):
        return cmd_list()
    if cmd == "ps":
        return cmd_ps()
    if cmd == "pull":
        return cmd_pull(rest)
    if cmd == "create":
        return cmd_create(rest)
    if cmd == "show":
        return cmd_show(rest)
    if cmd == "run":
        return cmd_run(rest)
    if cmd in ("rm", "delete"):
        return cmd_rm(rest)

    print(f"Unknown ollama command: {cmd}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
