# Linux_Jedi v17.0 VM Client

Linux_Jedi v17.0 is an operator-facing noVNC client for a Linux_Jedi VM. The version selector exposes only v17.0; older version IDs are retained for snapshot compatibility and are migrated to v17.0.

## Runtime policy

- AI inference and agent execution are hard-disabled at runtime. Legacy integration code remains in the repository but is blocked by the permanent zero-AI policy.
- Background jobs and automatic service startup are disabled at startup.
- The system chat is deterministic and does not call an AI model.
- The full terminal is available only to an authenticated operator. It can execute local host commands, so do not expose the server to untrusted networks.
- MCP is operator-authenticated and exposes only Linux_Jedi status, kernel command, remote telemetry, and gateway health tools. The MCP command tool is not a shell.
- SSH is not invoked by this application. `LINUX_JEDI_SSH_TARGET` and `LINUX_JEDI_SSH_HOST` are display-only.
- The VM screen uses noVNC/RFB over the authenticated WebSocket proxy. MCP is for status/telemetry, not for transporting screen frames.
- The remote desktop endpoint is optional and must be a `wss://` URL without embedded credentials, query parameters, or fragments. The operator starts a session explicitly; the application does not create an SSH tunnel or auto-connect in the background.
- A VNC password is required for client connections. Configure VNC authentication on the VM before exposing its WebSocket tunnel.
- Keep VNC and websockify ports private; expose only the TLS-protected WebSocket tunnel. The operator token protects the configuration and one-time WebSocket ticket.

## Setup

Requirements: Node.js 22 or newer and npm.

```bash
npm ci
cp .env.example .env
```

Set `LINUX_JEDI_OPERATOR_TOKEN` in `.env` to a unique random value of at least 32 characters. For example:

```bash
openssl rand -base64 48
```

Configure `LINUX_JEDI_REMOTE_DESKTOP_URL` with the VM's `wss://` noVNC/websockify endpoint. `LINUX_JEDI_SSH_TARGET` and `LINUX_JEDI_SSH_HOST` are display-only; this application does not run SSH commands. Do not commit `.env` or operator tokens.

Run the application:

```bash
npm run dev
```

The status page is available at `http://localhost:3000`. The terminal, remote desktop controls, and MCP requests require the configured operator token.

## MCP

The HTTP MCP endpoint is `/mcp/linux-jedi`. `.mcp.json` includes a local client configuration using `LINUX_JEDI_OPERATOR_TOKEN`. Its tools are `linux_jedi_status`, `linux_jedi_command`, `linux_jedi_remote_telemetry`, and `linux_jedi_mcp_ping`.

## Verification

```bash
npm run lint
npm run test:unit
npm run build
```
