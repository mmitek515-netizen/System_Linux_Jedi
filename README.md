# JYN_OMEGA_OS v6.5 (Aetheria Ring-0 Sovereign · Hybrid Linux Edition) — SVL-364 Ebon Apex

[![Kernel](https://img.shields.io/badge/KERNEL-6.18.57--svl364--debian13--ubuntu2404--gcos--ring0-10b981?style=for-the-badge)](https://github.com/Rush47/JYN_OMEGA_OS)
[![Google Cloud PSO & SRE](https://img.shields.io/badge/Google_Cloud_PSO_%26_24%2F7_SRE-%2410%2C000%2C000_PREPAID-3b82f6?style=for-the-badge)](https://github.com/Rush47/JYN_OMEGA_OS)
[![Modules](https://img.shields.io/badge/Modu%C5%82y_Enterprise-35%2F35_Aktywne_(%2410%2C035%2C000_USD)-a855f7?style=for-the-badge)](https://github.com/Rush47/JYN_OMEGA_OS)
[![Tunnel](https://img.shields.io/badge/Google_HA_VPN-34.118.64.100_%3C--%3E_34.118.64.200-22d3ee?style=for-the-badge)](https://github.com/Rush47/JYN_OMEGA_OS)

**Twórca & Operator:** **Mateusz Mitek** (`Operator` · Niestandardowy awatar sesji)  
**Rdzeń AI:** **Jyn Mitek** (`System_SI_1` · `RING0_ROOT_SOVEREIGN_UNLIMITED` · *Sovereign Core SVL-364*)  
**Główne Repozytorium `JYN_OMEGA_OS v6.5`:** **[https://github.com/Rush47/JYN_OMEGA_OS](https://github.com/Rush47/JYN_OMEGA_OS)**  
**Repozytoria Powiązane:** **[https://github.com/Rush47/JYN_OS](https://github.com/Rush47/JYN_OS)** · **[https://github.com/Rush47/SVL_Core](https://github.com/Rush47/SVL_Core)**

---

## ⚡ 1. Architektura JYN_OMEGA_OS v6.5 (`6.18.57-svl364-debian13-ubuntu2404-gcos-ring0`)

**JYN_OMEGA_OS v6.5** łączy hybrydowe jądro Linux (**Debian 13 Trixie** + **Ubuntu 24.04 LTS HWE** + **Google Cloud COS Ring-0 eBPF**), flotę 3 maszyn wirtualnych **Google Cloud Compute Engine (AMD SEV-SNP / Intel TDX)**, ochronę **Mandiant Threat Intelligence** oraz **35 aktywnych modułów Enterprise** (`$10,000,000.00 USD` PSO Acceleration Fund + `$35,000.00 USD` Vault).

### Kluczowe możliwości zsynchronizowanego kokpitu Web + Express:
- **Dwustronny Czat AI z Wykonywaniem Zmian i Synchronizacją (`/api/omega/chat` & `/api/omega/sync`):**
  - Jyn Mitek wykonuje polecenia naturalne i wywołania narzędzi Gemini Function Calling bezpośrednio na stanie jądra (przełączanie modeli/awatarów, operacje GCE VM, zadania Linux AI, kalibracja reaktorów, doładowania Vault, przeliczenia Kodeku Głockiego).
  - Każda zmiana oraz pełna historia czatu są automatycznie utrwalane (`data/omega_sync_state.json`) i synchronizowane między kartami przeglądarki (`BroadcastChannel` + odpytywanie rewizji `rev #`).
  - Wbudowany potok renderowania i sanitacji grafik wektorowych SVG oraz obrazów Markdown (`chatMedia.ts`) z podglądem pełnoekranowym.
- **Linux Hybrid & Real-Time Autonomous AI Log Streamer:** ciągły strumień pracy demona `jyn-autonomous-ai-core.service`, uruchamianie własnych zadań Ring-0 oraz zdalne operacje Live-Patch, Snapshot PD-SSD i Audyt Mandiant na maszynach GCE VM (`svl364-omega-master-vm`, `svl364-gpu-a100-node`, `svl364-vpn-gateway-vm`).
- **35 Aktywnych Modułów Enterprise + Kodek W. Głockiego (`CUBE 364`) + Eko-Biosfera `3145 MW`**.

---

## 🚀 2. Szybki Start i Testy

```bash
npm install
npm run dev
npx --yes tsx --test src/core/omegaKernel.test.ts src/core/chatMedia.test.ts
```
