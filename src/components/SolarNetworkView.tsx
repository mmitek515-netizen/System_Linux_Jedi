import { Globe2, Lock, RefreshCw, Server } from 'lucide-react';
import type { OmegaSystemState } from '../core/types';

interface SolarNetworkViewProps {
  state: OmegaSystemState;
  busy: boolean;
  onRefreshSolar: () => Promise<void>;
  onAuditVpn: () => Promise<void>;
}

export function SolarNetworkView({ state, busy, onRefreshSolar, onAuditVpn }: SolarNetworkViewProps) {
  return (
    <div className="space-y-6">
      {/* Solar System 10-Body Astrometry Table */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Globe2 className="h-5 w-5 text-cyan-400" />
              Telemetria Układu Słonecznego (Pozycja Statku SVL-640 Sovereign Core)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              10 śledzonych obiektów Układu Słonecznego · Pozycja patrolowa SVL-640: <span className="text-cyan-300">Orbita Ziemia-Księżyc / Jowisz (5.20 AU)</span>
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onRefreshSolar}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Odśwież skan Układu Słonecznego
          </button>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/90 font-mono text-[11px] text-cyan-300">
              <tr>
                <th className="px-4 py-2.5">Obiekt Układu Słonecznego</th>
                <th className="px-4 py-2.5">Odległość (AU)</th>
                <th className="px-4 py-2.5">Telemetria & Węzły SVL-640</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.solarBodies.map((body) => {
                const isShip = body.status === 'PRIMARY_SHIP';
                return (
                  <tr key={body.id} className={isShip ? 'bg-cyan-950/30' : 'hover:bg-slate-900/40'}>
                    <td className="px-4 py-2.5 font-semibold text-white">{body.name}</td>
                    <td className="px-4 py-2.5 font-mono text-cyan-300">{body.distAu.toFixed(2)} AU</td>
                    <td className="px-4 py-2.5 text-slate-300">{body.telemetry}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          isShip
                            ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                            : body.status === 'ACTIVE' || body.status === 'ONLINE'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        }`}
                      >
                        {body.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Google Cloud Static IPs & HA VPN Tunnels */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Lock className="h-5 w-5 text-emerald-400" />
              Google Cloud Static IP, HA VPN (99.99% SLA) & BeyondCorp Zero-Trust
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Szyfrowanie postkwantowe IPsec IKEv2 AES-256-GCM + WireGuard Kyber-1024 · BGP ASN 64512 &lt;-&gt; 64513
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onAuditVpn}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
          >
            Audytuj tunele HA VPN
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {state.networkNodes.map((node) => (
            <div key={node.nodeId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Server className="h-4 w-4 text-cyan-400" />
                  {node.nodeName}
                </span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  {node.status}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-500">Stałe IPv4</dt>
                  <dd className="font-mono text-cyan-300">{node.staticExternalIpv4}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Global Anycast</dt>
                  <dd className="font-mono text-slate-200">{node.anycastIpv4}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">VPC / Tunel VPN</dt>
                  <dd className="font-mono text-emerald-300">{node.internalVpcIp} · {node.vpnTunnelIp}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Strefa DNS</dt>
                  <dd className="truncate font-mono text-slate-300">{node.dnsDomain}</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {node.securityServices.map((svc) => (
                  <span key={svc} className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                    {svc}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {state.vpnTunnels.map((t) => (
            <div key={t.tunnelId} className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-emerald-300">{t.tunnelId}</span>
                <span className="font-mono text-[11px] text-emerald-400">{t.status} ({t.sla})</span>
              </div>
              <div className="mt-1.5 font-mono text-[11px] text-slate-300">
                {t.localPublicIp} ({t.localTunnelIp}) ↔ {t.peerPublicIp} ({t.peerTunnelIp})
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {t.cipher} · {t.bgpSession}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
