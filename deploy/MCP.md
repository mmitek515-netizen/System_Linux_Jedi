# SVL Universal MCP Hub — wszystkie usługi systemu bez stałego IP (jak Hamachi)

Zmodernizowany serwer MCP (`src/mcp/` + `/mcp`) służy jako **centralny punkt sterowania systemem** — działając przez internet bez stałego IP, bez przekierowania portów i bez zmian w routerze. Wszystkie skonfigurowane usługi (`svl-coreos2`, `svl-python-os`, `svl-gateway`, `svl-sentinel`, `ollama`, `svl-comfyui`, `docker`) są dostępne przez MCP.

## Jak działa połączenie bez stałego IP (Zero-IP / Mesh)

`MCP_TUNNEL="auto"` automatycznie dobiera najlepszy działający transport i wykrywa sieci overlay/mesh:

| Tryb `MCP_TUNNEL` | Konto | Adres | Charakterystyka |
|---|---|---|---|
| `auto` (zalecany) | auto | HTTPS + Mesh IP | Kolejność: nazwany Cloudflare → Tailscale Funnel → Cloudflare Quick Tunnel → ngrok → `ssh-reverse`. Dodatkowo wykrywa interfejsy mesh (Tailscale `100.64.0.0/10`, ZeroTier `zt*`, WireGuard `wg*`, Hamachi `25.x`). |
| `cloudflared` | nie (Quick) / Cloudflare (Named) | `https://<losowe>.trycloudflare.com/mcp` lub stała domena | Działa za każdym NAT/CGNAT; jeśli UDP 7844 jest zablokowany, watchdog automatycznie przełącza na `--protocol http2` (TCP 443). |
| `tailscale` | Tailscale (darmowe) | stały `https://<host>.<tailnet>.ts.net/mcp` + `http://100.x.y.z:3334/mcp` | Najbliższy odpowiednik nowoczesnego Hamachi: szyfrowana sieć mesh WireGuard + publiczny HTTPS Funnel bez stałego IP. |
| `ngrok` | ngrok (darmowe) | darmowa stała domena (`MCP_PUBLIC_URL`) | Wymaga `ngrok config add-authtoken …`. |
| `ssh-reverse` | własny serwer relay | `MCP_PUBLIC_URL` przez `MCP_SSH_REVERSE_TARGET` | Tunel zwrotny `ssh -NT -R` z automatycznym keepalive i ponownym łączeniem. |
| `none` | – | tylko lokalnie (`127.0.0.1:3334`) | Nadal raportuje wykryte lokalne adresy mesh. |

## Narzędzia Universal MCP Hub (`src/mcp/tools.ts`)

| Grupa | Narzędzia | Opis |
|---|---|---|
| Pliki i kod (`MCP_ROOT`) | `read_file`, `list_dir`, `search`, `stat`, `write_file`, `edit_file`, `make_dir`, `move_path`, `delete_path` | Pełny odczyt/zapis w `MCP_ROOT` z ochroną przed wyjściem poza katalog i ucieczką przez symlinki |
| Powłoka i lokalne API | `run_command`, `svl_http_local` | Polecenia bash z limitem czasu oraz kontrolowane żądania HTTP do lokalnych usług (`127.0.0.1` / `localhost`) |
| Usługi systemu | `svl_status`, `svl_services_status`, `svl_service_control` | Status i sterowanie usługami (`svl-coreos2`, `svl-python-os`, `svl-gateway`, `svl-sentinel`, `svl-mcp`, `svl-comfyui`, `ollama`, `tailscaled`, `cloudflared`, `docker`) |
| AI, czat i pamięć | `svl_chat`, `svl_conversation`, `svl_memory_search`, `svl_memory_add` | Czat przez JEDI Omni-OS v12 / Ollama Lokalna (:11434) / Gemini (`Jyn`, `SI_Sphere`, `JEDI_Omni_OS`) i pamięć 128D + SQLite |
| Ollama Lokalna i ComfyUI | `svl_ollama`, `svl_comfyui` | Router lokalnej Ollamy (:11434), lista/pobieranie modeli oraz status/kolejka ComfyUI |
| Terminale, GitHub, bezpieczeństwo, logi | `svl_terminal`, `svl_github`, `svl_security_report`, `svl_logs`, `mcp_info` | Wszystkie terminale SVL, synchronizacja i `gh` dla `Rush47/SVL_Core`, antywirus SVL-365, raporty, logi i stan tunelu |

Dodatkowo serwer udostępnia **MCP Resources** (`svl://mcp/info`, `svl://services/catalog`, `svl://system/status`, `svl://logs/system`) oraz **MCP Prompts** (`svl_full_audit`, `svl_zero_ip_check`).

## Bezpieczeństwo

- Każde żądanie `/mcp` wymaga tokenu: `Authorization: Bearer <MCP_TOKEN>` (lub `X-MCP-Token`), a dla klientów bez nagłówków `/mcp/k/<MCP_TOKEN>` (`MCP_ALLOW_URL_TOKEN=0` wyłącza wariant URL).
- Brak `MCP_TOKEN` w `.env` → token generuje się automatycznie do `data/svl_mcp_token.secret` (`0600`) i jest maskowany w logach.
- `MCP_READ_ONLY=1` ukrywa i blokuje wszystkie narzędzia modyfikujące. `MCP_ALLOW_SHELL=0` wyłącza `run_command` i modyfikacje usług systemd.
- Serwer nasłuchuje wyłącznie na `127.0.0.1:3334` — ruch z internetu przechodzi wyłącznie przez szyfrowany tunel wychodzący.

## Instalacja na hoście systemu (`/opt/svl-python-os`)

```bash
sudo bash deploy/install-mcp.sh /opt/svl-python-os svlos
# Opcjonalnie również z Tailscale (sieć mesh jak Hamachi + stały HTTPS):
sudo SVL_INSTALL_TAILSCALE=1 bash deploy/install-mcp.sh /opt/svl-python-os svlos
sudo svl-mcp-info
```

## Podgląd na żywo i konfiguracja klientów

- W interfejsie webowym SVL: zakładka **Zdalny Pulpit / Flota → Serwer MCP** (odczytuje `GET /api/mcp/hub/status` i `GET /api/mcp/hub/connector`).
- Z terminala hosta: `sudo svl-mcp-info` albo `cat data/svl_mcp_tunnel.json`.
- Gotowe sekcje JSON w `data/svl_mcp_connector.secret`: `geminiCli`, `vscodeCopilot`, `genericStreamableHttp`, `meshUrls`, `urlWithKey`.
