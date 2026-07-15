import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Lock, Unlock, Server, Globe, RefreshCw, Trash2, AlertTriangle,
  CheckCircle2, XCircle, Clock, ArrowRight, X, Database, Key,
  ShieldCheck, ShieldAlert, UserCog, Sparkles,
} from "lucide-react";

const tokens = {
  bgCanvas: "#0B0F14",
  bgPanel: "#121821",
  bgPanel2: "#171F2B",
  bgPanel3: "#1D2733",
  border: "#263241",
  borderSoft: "#1B2530",
  textPrimary: "#E8EDF2",
  textSecondary: "#8A97A6",
  textMuted: "#5B6675",
  browser: "#E8A33D",
  server: "#4FB6C4",
  provider: "#B388F0",
  attacker: "#E2574C",
  danger: "#E2574C",
  success: "#5FBF7A",
  mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  display: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
  body: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
};

const ACTOR_COLOR = {
  browser: tokens.browser,
  server: tokens.server,
  provider: tokens.provider,
  attacker: tokens.attacker,
};
const ACTOR_ICON = { browser: Globe, server: Server, provider: ShieldCheck, attacker: AlertTriangle };

const NODES = [
  { id: "session", label: "Session-based auth", cluster: "Credential-based", x: 12, y: 44 },
  { id: "jwt", label: "Token-based (JWT)", cluster: "Credential-based", x: 12, y: 66 },
  { id: "apikey", label: "API key management", cluster: "Credential-based", x: 30, y: 82 },
  { id: "oauth", label: "OAuth2 / OIDC", cluster: "Delegated", x: 55, y: 16 },
  { id: "rbac", label: "RBAC vs ABAC", cluster: "Authorization models", x: 80, y: 40 },
  { id: "csrf", label: "CSRF / CORS", cluster: "Browser security", x: 80, y: 70 },
];

function genId(len = 24) {
  const chars = "abcdef0123456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
const b64 = (obj) => btoa(JSON.stringify(obj)).replace(/=/g, "");
const stamp = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

function useFontLoader() {
  useEffect(() => {
    if (document.getElementById("auth-lab-font")) return;
    const link = document.createElement("link");
    link.id = "auth-lab-font";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap";
    document.head.appendChild(link);
  }, []);
}

function useLog() {
  const [log, setLog] = useState([]);
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [log]);
  const push = useCallback((actor, text) => setLog((l) => [...l, { time: stamp(), actor, text }]), []);
  const clear = useCallback(() => setLog([]), []);
  return { log, push, clear, ref };
}

function LogLine({ entry }) {
  const color = ACTOR_COLOR[entry.actor] || tokens.textMuted;
  const Icon = ACTOR_ICON[entry.actor] || Clock;
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderBottom: `1px solid ${tokens.borderSoft}` }}>
      <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, minWidth: 54, paddingTop: 1 }}>{entry.time}</span>
      <Icon size={13} color={color} style={{ marginTop: 2, flexShrink: 0 }} />
      <span style={{ fontFamily: tokens.mono, fontSize: 12.5, color: tokens.textPrimary, lineHeight: 1.5 }}>{entry.text}</span>
    </div>
  );
}

function LogPanel({ log, logRef, emptyText }) {
  return (
    <div style={{ flex: 1, minHeight: 0, margin: "0 20px 20px", background: tokens.bgPanel, border: `1px solid ${tokens.border}`, borderRadius: 12, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "10px 14px", borderBottom: `1px solid ${tokens.borderSoft}`, display: "flex", alignItems: "center", gap: 8 }}>
        <Database size={13} color={tokens.textMuted} />
        <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, letterSpacing: 0.5, textTransform: "uppercase" }}>event log</span>
      </div>
      <div ref={logRef} style={{ flex: 1, overflowY: "auto", padding: "4px 14px", maxHeight: 210 }}>
        {log.length === 0 && (
          <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textMuted, padding: "16px 0" }}>{emptyText}</div>
        )}
        {log.map((entry, i) => <LogLine key={i} entry={entry} />)}
      </div>
    </div>
  );
}

function btnStyle(color, disabled) {
  return {
    display: "flex", alignItems: "center", gap: 7,
    fontFamily: tokens.body, fontSize: 12.5, fontWeight: 500,
    padding: "8px 14px", borderRadius: 8,
    background: disabled ? "transparent" : `${color}15`,
    border: `1px solid ${disabled ? tokens.borderSoft : color}`,
    color: disabled ? tokens.textMuted : color,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "opacity 0.15s ease",
  };
}

function Header({ title, statusColor, statusText, onClose }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${tokens.border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: 999, background: statusColor }} />
        <span style={{ fontFamily: tokens.display, fontWeight: 600, fontSize: 15, color: tokens.textPrimary, letterSpacing: 0.2 }}>{title}</span>
        <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted }}>{statusText}</span>
      </div>
      <button onClick={onClose} aria-label="Close simulator" style={{ background: "none", border: "none", cursor: "pointer", color: tokens.textSecondary, padding: 4 }}>
        <X size={18} />
      </button>
    </div>
  );
}

function Banner({ result }) {
  if (!result) return null;
  const map = {
    ok: { text: result.text || "Access granted", color: tokens.success, Icon: CheckCircle2 },
    deny: { text: result.text || "Access denied", color: tokens.danger, Icon: XCircle },
  };
  const b = map[result.kind];
  return (
    <div style={{ margin: "0 20px 16px", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 8, background: `${b.color}1a`, border: `1px solid ${b.color}55` }}>
      <b.Icon size={15} color={b.color} />
      <span style={{ fontFamily: tokens.mono, fontSize: 12.5, color: b.color }}>{b.text}</span>
    </div>
  );
}

function SidePanel({ icon: Icon, label, color, children }) {
  return (
    <div style={{ background: tokens.bgPanel2, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: 16, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <Icon size={15} color={color} />
        <span style={{ fontFamily: tokens.display, fontWeight: 600, fontSize: 13, color }}>{label}</span>
      </div>
      {children}
    </div>
  );
}

function DataBox({ children, muted }) {
  return (
    <div style={{ fontFamily: tokens.mono, fontSize: 12, color: muted ? tokens.textMuted : tokens.textPrimary, background: tokens.bgCanvas, border: `1px solid ${tokens.borderSoft}`, borderRadius: 6, padding: "8px 10px", wordBreak: "break-all", minHeight: 20 }}>
      {children}
    </div>
  );
}

function Boundary({ pulse, fromColor, toColor }) {
  return (
    <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
      <div style={{ width: 1, background: tokens.border, height: "100%" }} />
      {pulse && (
        <div style={{
          position: "absolute", top: "50%", width: 10, height: 10, borderRadius: 999,
          background: pulse === "fwd" ? fromColor : toColor,
          transform: "translateY(-50%)",
          animation: `authlab-pulse-${pulse} 0.55s ease-in-out forwards`,
          boxShadow: `0 0 8px ${pulse === "fwd" ? fromColor : toColor}`,
        }} />
      )}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes authlab-pulse-fwd { from { left: 0; opacity: 1; } to { left: 100%; opacity: 0.3; } }
          @keyframes authlab-pulse-back { from { left: 100%; opacity: 1; } to { left: 0; opacity: 0.3; } }
        }
      `}</style>
    </div>
  );
}

function usePulse() {
  const [pulse, setPulse] = useState(null);
  const run = (dir) => new Promise((resolve) => { setPulse(dir); setTimeout(() => { setPulse(null); resolve(); }, 550); });
  return { pulse, run };
}

/* ---------------- LIVE TOPOLOGY GRAPH ---------------- */
const TWO_ACTOR_ENTITIES = [
  { id: "browser", label: "Browser", short: "BR", x: 100, y: 85 },
  { id: "server", label: "Server", short: "SV", x: 400, y: 85 },
];
const TWO_ACTOR_EDGES = [{ from: "browser", to: "server" }];

const OAUTH_ENTITIES = [
  { id: "browser", label: "Browser", short: "BR", x: 90, y: 140 },
  { id: "provider", label: "Provider", short: "ID", x: 280, y: 40 },
  { id: "server", label: "App backend", short: "AP", x: 470, y: 140 },
];
const OAUTH_EDGES = [{ from: "browser", to: "provider" }, { from: "browser", to: "server" }, { from: "provider", to: "server" }];

const CSRF_ENTITIES = [
  { id: "browser", label: "Browser", short: "BR", x: 90, y: 140 },
  { id: "attacker", label: "evil.com", short: "EV", x: 280, y: 40 },
  { id: "server", label: "bank.com", short: "BK", x: 470, y: 140 },
];
const CSRF_EDGES = [{ from: "browser", to: "attacker" }, { from: "browser", to: "server" }];

function truncate(s, n) { return s.length > n ? s.slice(0, n - 1) + "\u2026" : s; }

function EntityGraph({ entities, edges, log, nodeData = {} }) {
  const [pulseEdge, setPulseEdge] = useState(null);
  const [activeEntity, setActiveEntity] = useState(null);
  const prevLen = useRef(0);

  useEffect(() => {
    if (log.length === 0) { prevLen.current = 0; setActiveEntity(null); setPulseEdge(null); return; }
    if (log.length === prevLen.current) return;
    const last = log[log.length - 1];
    const prev = log.length > 1 ? log[log.length - 2] : null;
    setActiveEntity(last.actor);
    if (prev && prev.actor !== last.actor) {
      setPulseEdge({ from: prev.actor, to: last.actor, key: log.length, label: truncate(last.text, 34) });
    }
    prevLen.current = log.length;
    const t1 = setTimeout(() => setActiveEntity(null), 900);
    const t2 = setTimeout(() => setPulseEdge(null), 850);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [log]);

  const findEntity = (id) => entities.find((e) => e.id === id);

  return (
    <div style={{ margin: "0 20px 4px", background: tokens.bgPanel, border: `1px solid ${tokens.border}`, borderRadius: 12, padding: "12px 8px 4px" }}>
      <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, letterSpacing: 0.5, textTransform: "uppercase", padding: "0 10px 8px" }}>
        live topology
      </div>
      <svg width="100%" viewBox="0 0 500 210" style={{ display: "block", overflow: "visible" }}>
        {edges.map((edge, i) => {
          const a = findEntity(edge.from), b = findEntity(edge.to);
          if (!a || !b) return null;
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={tokens.borderSoft} strokeWidth="1" />;
        })}

        {pulseEdge && (() => {
          const a = findEntity(pulseEdge.from), b = findEntity(pulseEdge.to);
          if (!a || !b) return null;
          const color = ACTOR_COLOR[pulseEdge.to] || tokens.textMuted;
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          return (
            <g key={pulseEdge.key}>
              <circle r="5" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }}>
                <animate attributeName="cx" from={a.x} to={b.x} dur="0.65s" fill="freeze" />
                <animate attributeName="cy" from={a.y} to={b.y} dur="0.65s" fill="freeze" />
              </circle>
              <rect x={mx - Math.min(pulseEdge.label.length * 3.6, 100)} y={my - 22} width={Math.min(pulseEdge.label.length * 7.2, 200)} height="16" rx="4"
                fill={tokens.bgCanvas} stroke={color} strokeWidth="0.5" opacity="0.95" />
              <text x={mx} y={my - 11} textAnchor="middle" style={{ fontFamily: tokens.mono, fontSize: 9, fill: color }}>{pulseEdge.label}</text>
            </g>
          );
        })()}

        {entities.map((e) => {
          const active = activeEntity === e.id;
          const color = ACTOR_COLOR[e.id] || tokens.textSecondary;
          const data = nodeData[e.id];
          return (
            <g key={e.id}>
              <circle cx={e.x} cy={e.y} r={active ? 22 : 18} fill={tokens.bgPanel2} stroke={color}
                strokeWidth={active ? 2 : 1} style={active ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined} />
              <text x={e.x} y={e.y + 4} textAnchor="middle" style={{ fontFamily: tokens.mono, fontSize: 9, fill: color }}>{e.short}</text>
              <text x={e.x} y={e.y + 36} textAnchor="middle" style={{ fontFamily: tokens.mono, fontSize: 10, fill: tokens.textSecondary }}>{e.label}</text>
              {data && (
                <>
                  <rect x={e.x - Math.min(data.length * 3.4, 95)} y={e.y + 44} width={Math.min(data.length * 6.8, 190)} height="16" rx="4"
                    fill={tokens.bgCanvas} stroke={tokens.borderSoft} strokeWidth="0.5" />
                  <text x={e.x} y={e.y + 55} textAnchor="middle" style={{ fontFamily: tokens.mono, fontSize: 9, fill: color }}>{data}</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------------- 1. SESSION ---------------- */
function SessionSimulator({ onClose }) {
  const [session, setSession] = useState(null);
  const [cookie, setCookie] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const { log, push, ref } = useLog();
  const { pulse, run } = usePulse();
  const ttlMs = 20000;
  const [, tick] = useState(0);
  useEffect(() => { if (!session) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [session]);

  const handleLogin = useCallback(async () => {
    if (busy) return; setBusy(true); setResult(null);
    push("browser", "POST /login  { user, pass }");
    await run("fwd");
    const id = genId(); const created = Date.now();
    push("server", "credentials verified");
    push("server", `session created in store: sid=${id.slice(0, 10)}...`);
    await run("back");
    push("browser", `Set-Cookie received: sid=${id.slice(0, 10)}... (HttpOnly)`);
    setSession({ id, createdAt: created, expiresAt: created + ttlMs });
    setCookie(id); setBusy(false);
  }, [busy]);

  const handleAccess = useCallback(async () => {
    if (busy) return; setBusy(true);
    if (!cookie) { push("browser", "GET /profile (no cookie set)"); setResult({ kind: "deny", text: "No cookie held by browser" }); setBusy(false); return; }
    push("browser", `GET /profile  Cookie: sid=${cookie.slice(0, 10)}...`);
    await run("fwd");
    const valid = session && cookie === session.id && Date.now() < session.expiresAt;
    if (valid) {
      push("server", "lookup sid in session store -> found, not expired");
      await run("back"); push("browser", "200 OK { profile data }");
      setResult({ kind: "ok", text: "Access granted — session valid" });
    } else if (session && cookie !== session.id) {
      push("server", "lookup sid in session store -> no match (tampered)");
      await run("back"); push("browser", "401 Unauthorized");
      setResult({ kind: "deny", text: "Cookie does not match any stored session" });
    } else {
      push("server", "lookup sid in session store -> not found or expired");
      await run("back"); push("browser", "401 Unauthorized");
      setResult({ kind: "deny", text: "Session missing or expired" });
    }
    setBusy(false);
  }, [busy, cookie, session]);

  const handleLogout = useCallback(async () => {
    if (busy || !session) return; setBusy(true);
    push("browser", `POST /logout  Cookie: sid=${cookie.slice(0, 10)}...`);
    await run("fwd"); push("server", "session removed from store");
    await run("back"); push("browser", "Set-Cookie: sid=; Max-Age=0 (cleared)");
    setSession(null); setCookie(null); setResult(null); setBusy(false);
  }, [busy, session, cookie]);

  const handleTamper = () => {
    if (!cookie || busy) return;
    const t = genId(); setCookie(t);
    push("browser", `client edits cookie value locally: sid=${t.slice(0, 10)}...`);
  };

  const remaining = session ? Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000)) : null;

  return (
    <>
      <Header title="Session-based auth" statusColor={session ? tokens.success : tokens.textMuted} statusText={session ? "session active" : "no session"} onClose={onClose} />
      <EntityGraph entities={TWO_ACTOR_ENTITIES} edges={TWO_ACTOR_EDGES} log={log} nodeData={{ browser: cookie ? `cookie sid=${cookie.slice(0,8)}...` : null, server: session ? `store sid=${session.id.slice(0,8)}...` : null }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 1fr", padding: 20 }}>
        <SidePanel icon={Globe} label="Browser" color={tokens.browser}>
          <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, marginBottom: 6 }}>cookie held</div>
          <DataBox muted={!cookie}>{cookie ? `sid=${cookie}` : "(empty)"}</DataBox>
        </SidePanel>
        <Boundary pulse={pulse} fromColor={tokens.browser} toColor={tokens.server} />
        <SidePanel icon={Server} label="Server — session store" color={tokens.server}>
          {session ? (
            <>
              <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, marginBottom: 4 }}>sid</div>
              <DataBox>{session.id}</DataBox>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, color: remaining < 6 ? tokens.danger : tokens.textSecondary, fontFamily: tokens.mono, fontSize: 12 }}>
                <Clock size={12} /><span>expires in {remaining}s</span>
              </div>
            </>
          ) : <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textMuted }}>store empty</div>}
        </SidePanel>
      </div>
      <Banner result={result} />
      <div style={{ display: "flex", gap: 10, padding: "0 20px 16px", flexWrap: "wrap" }}>
        <button onClick={handleLogin} disabled={busy || !!session} style={btnStyle(tokens.browser, busy || !!session)}><Lock size={14} /> Login</button>
        <button onClick={handleAccess} disabled={busy} style={btnStyle(tokens.server, busy)}><ArrowRight size={14} /> Access protected route</button>
        <button onClick={handleTamper} disabled={busy || !cookie} style={btnStyle(tokens.textSecondary, busy || !cookie)}><AlertTriangle size={14} /> Tamper cookie</button>
        <button onClick={handleLogout} disabled={busy || !session} style={btnStyle(tokens.danger, busy || !session)}><Unlock size={14} /> Logout</button>
      </div>
      <LogPanel log={log} logRef={ref} emptyText="No requests yet. Click Login to begin." />
    </>
  );
}

/* ---------------- 2. JWT ---------------- */
function JwtSimulator({ onClose }) {
  const [token, setToken] = useState(null); // { header, payload, sig, validSig }
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const { log, push, ref } = useLog();
  const { pulse, run } = usePulse();
  const ttlMs = 20000;
  const [, tick] = useState(0);
  useEffect(() => { if (!token) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [token]);

  const handleLogin = useCallback(async () => {
    if (busy) return; setBusy(true); setResult(null);
    push("browser", "POST /login { user, pass }");
    await run("fwd");
    const header = { alg: "HS256", typ: "JWT" };
    const payload = { sub: "user_42", role: "user", exp: Math.floor((Date.now() + ttlMs) / 1000) };
    const sig = genId(16);
    push("server", "credentials verified, signs JWT with server secret");
    await run("back");
    push("browser", "token received, stored client-side (no server record)");
    setToken({ header, payload, sig, validSig: true });
    setBusy(false);
  }, [busy]);

  const handleAccess = useCallback(async () => {
    if (busy) return; setBusy(true);
    if (!token) { push("browser", "GET /profile (no token held)"); setResult({ kind: "deny", text: "No token held by client" }); setBusy(false); return; }
    push("browser", `GET /profile  Authorization: Bearer ${b64(token.header)}.${b64(token.payload)}.${token.sig.slice(0,8)}...`);
    await run("fwd");
    const expired = Date.now() / 1000 > token.payload.exp;
    if (!token.validSig) {
      push("server", "recompute signature over header+payload -> mismatch");
      await run("back"); push("browser", "401 Unauthorized");
      setResult({ kind: "deny", text: "Signature mismatch — payload was modified after signing" });
    } else if (expired) {
      push("server", "signature valid, but exp claim is in the past");
      await run("back"); push("browser", "401 Unauthorized");
      setResult({ kind: "deny", text: "Token expired" });
    } else {
      push("server", "signature verified locally — no DB lookup needed");
      await run("back"); push("browser", `200 OK { role: ${token.payload.role} }`);
      setResult({ kind: "ok", text: `Access granted as role=${token.payload.role}` });
    }
    setBusy(false);
  }, [busy, token]);

  const handleTamper = () => {
    if (!token || busy) return;
    const newPayload = { ...token.payload, role: "admin" };
    push("browser", 'client edits payload locally: role "user" -> "admin" (signature unchanged)');
    setToken({ ...token, payload: newPayload, validSig: false });
  };

  const handleLogout = () => {
    if (!token || busy) return;
    push("browser", "token discarded client-side (server holds nothing to revoke)");
    setToken(null); setResult(null);
  };

  const remaining = token ? Math.max(0, Math.ceil(token.payload.exp - Date.now() / 1000)) : null;

  return (
    <>
      <Header title="Token-based auth (JWT)" statusColor={token ? tokens.success : tokens.textMuted} statusText={token ? "token held" : "no token"} onClose={onClose} />
      <EntityGraph entities={TWO_ACTOR_ENTITIES} edges={TWO_ACTOR_EDGES} log={log} nodeData={{ browser: token ? `token ...${token.sig.slice(0,6)}` : null, server: token ? "verifies sig, no store" : null }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 1fr", padding: 20 }}>
        <SidePanel icon={Globe} label="Browser" color={tokens.browser}>
          {token ? (
            <>
              <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, marginBottom: 4 }}>decoded payload</div>
              <DataBox>{JSON.stringify(token.payload)}</DataBox>
              {!token.validSig && <div style={{ marginTop: 8, fontFamily: tokens.mono, fontSize: 11, color: tokens.danger }}>signature no longer matches payload</div>}
            </>
          ) : <DataBox muted>(no token)</DataBox>}
        </SidePanel>
        <Boundary pulse={pulse} fromColor={tokens.browser} toColor={tokens.server} />
        <SidePanel icon={Server} label="Server — stateless" color={tokens.server}>
          <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textMuted, marginBottom: 8 }}>no session store — verifies signature only</div>
          {token && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: remaining < 6 ? tokens.danger : tokens.textSecondary, fontFamily: tokens.mono, fontSize: 12 }}>
              <Clock size={12} /><span>exp in {remaining}s</span>
            </div>
          )}
        </SidePanel>
      </div>
      <Banner result={result} />
      <div style={{ display: "flex", gap: 10, padding: "0 20px 16px", flexWrap: "wrap" }}>
        <button onClick={handleLogin} disabled={busy || !!token} style={btnStyle(tokens.browser, busy || !!token)}><Lock size={14} /> Login</button>
        <button onClick={handleAccess} disabled={busy} style={btnStyle(tokens.server, busy)}><ArrowRight size={14} /> Access protected route</button>
        <button onClick={handleTamper} disabled={busy || !token || !token.validSig} style={btnStyle(tokens.textSecondary, busy || !token || !token.validSig)}><AlertTriangle size={14} /> Tamper payload</button>
        <button onClick={handleLogout} disabled={busy || !token} style={btnStyle(tokens.danger, busy || !token)}><Unlock size={14} /> Discard token</button>
      </div>
      <LogPanel log={log} logRef={ref} emptyText="No requests yet. Click Login to begin." />
    </>
  );
}

/* ---------------- 3. OAUTH2 / OIDC ---------------- */
function OAuthSimulator({ onClose }) {
  const [step, setStep] = useState(0); // 0 idle,1 redirected,2 consented,3 exchanged
  const [code, setCode] = useState(null);
  const [usedCodes, setUsedCodes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const { log, push, ref } = useLog();

  const start = async () => {
    if (busy) return; setBusy(true); setResult(null);
    push("browser", "clicks Login with Provider");
    push("server", `redirects browser to provider with client_id, state=${genId(6)}, scope=openid`);
    setStep(1); setBusy(false);
  };
  const approve = async () => {
    if (busy) return; setBusy(true);
    push("provider", "shows consent screen: this app wants profile, email");
    push("browser", "user clicks Approve");
    const c = genId(10);
    push("provider", `redirects browser back to app with code=${c.slice(0,8)}... and state`);
    setCode(c); setStep(2); setBusy(false);
  };
  const exchange = async () => {
    if (busy || !code) return; setBusy(true);
    push("server", `verifies state matches, then POSTs code + client_secret to provider (server-to-server)`);
    if (usedCodes.includes(code)) {
      push("provider", "code already used -> reject");
      setResult({ kind: "deny", text: "Authorization code already used — one-time use only" });
      setBusy(false); return;
    }
    push("provider", "issues access_token + id_token");
    push("server", "verifies id_token signature (JWKS), aud, iss, exp");
    push("server", "creates local session for user, mints app session/JWT");
    setUsedCodes((u) => [...u, code]);
    setStep(3);
    setResult({ kind: "ok", text: "Login complete — app session established" });
    setBusy(false);
  };
  const replay = async () => {
    if (busy || !code) return; setBusy(true);
    push("attacker", `attempts to replay intercepted code=${code.slice(0,8)}...`);
    push("provider", "code already used -> reject");
    setResult({ kind: "deny", text: "Replay blocked — authorization codes are single-use" });
    setBusy(false);
  };
  const reset = () => { setStep(0); setCode(null); setResult(null); };

  return (
    <>
      <Header title="OAuth2 / OIDC" statusColor={step === 3 ? tokens.success : tokens.textMuted} statusText={step === 3 ? "session established" : `step ${step}/3`} onClose={onClose} />
      <EntityGraph entities={OAUTH_ENTITIES} edges={OAUTH_EDGES} log={log} nodeData={{ browser: step >= 3 ? "app session cookie" : (code ? `code=${code.slice(0,8)}...` : null), provider: step >= 2 ? "consent granted" : null, server: step >= 3 ? "id_token verified" : null }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, padding: 20 }}>
        <SidePanel icon={Globe} label="Browser" color={tokens.browser}>
          <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>{step >= 1 ? "redirected to provider" : "on app login page"}</div>
        </SidePanel>
        <SidePanel icon={ShieldCheck} label="Provider" color={tokens.provider}>
          <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>{step >= 2 ? "consent granted" : "awaiting consent"}</div>
        </SidePanel>
        <SidePanel icon={Server} label="App backend" color={tokens.server}>
          <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>{step >= 3 ? "session active" : "no session yet"}</div>
        </SidePanel>
      </div>
      <Banner result={result} />
      <div style={{ display: "flex", gap: 10, padding: "0 20px 16px", flexWrap: "wrap" }}>
        <button onClick={start} disabled={busy || step >= 1} style={btnStyle(tokens.browser, busy || step >= 1)}><Lock size={14} /> 1. Start login</button>
        <button onClick={approve} disabled={busy || step !== 1} style={btnStyle(tokens.provider, busy || step !== 1)}><ShieldCheck size={14} /> 2. Approve consent</button>
        <button onClick={exchange} disabled={busy || step !== 2} style={btnStyle(tokens.server, busy || step !== 2)}><ArrowRight size={14} /> 3. Exchange code</button>
        <button onClick={replay} disabled={busy || step < 3} style={btnStyle(tokens.attacker, busy || step < 3)}><AlertTriangle size={14} /> Replay old code</button>
        <button onClick={reset} disabled={busy || step === 0} style={btnStyle(tokens.textSecondary, busy || step === 0)}><RefreshCw size={14} /> Reset</button>
      </div>
      <LogPanel log={log} logRef={ref} emptyText="Click Start login to begin the authorization code flow." />
    </>
  );
}

/* ---------------- 4. API KEY ---------------- */
function ApiKeySimulator({ onClose }) {
  const [key, setKey] = useState(null); // raw key held by client
  const [record, setRecord] = useState(null); // { hash, revoked }
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const { log, push, ref } = useLog();
  const { pulse, run } = usePulse();

  const generate = async () => {
    if (busy) return; setBusy(true); setResult(null);
    const raw = genId(20);
    push("browser", "requests new API key");
    await run("fwd");
    push("server", "generates key, stores only a hash of it");
    await run("back");
    push("browser", "raw key shown once — must be saved now");
    setKey(raw); setRecord({ hash: genId(12), revoked: false }); setBusy(false);
  };
  const use = async () => {
    if (busy) return; setBusy(true);
    if (!key) { push("browser", "request sent with no key"); setResult({ kind: "deny", text: "No key held" }); setBusy(false); return; }
    push("browser", `GET /data  x-api-key: ${key.slice(0,8)}...`);
    await run("fwd");
    if (!record || record.revoked) {
      push("server", "hash lookup -> revoked or unknown");
      await run("back"); push("browser", "401 Unauthorized");
      setResult({ kind: "deny", text: "Key revoked or invalid" });
    } else {
      push("server", "hash lookup -> match, within rate limit");
      await run("back"); push("browser", "200 OK { data }");
      setResult({ kind: "ok", text: "Access granted" });
    }
    setBusy(false);
  };
  const revoke = () => {
    if (!record || busy) return;
    push("server", "key marked revoked in store");
    setRecord({ ...record, revoked: true });
  };
  const rotate = async () => {
    if (busy || !record) return; setBusy(true);
    const raw = genId(20);
    push("server", "old key invalidated");
    push("server", "new key generated, new hash stored");
    setKey(raw); setRecord({ hash: genId(12), revoked: false }); setResult(null); setBusy(false);
  };

  return (
    <>
      <Header title="API key management" statusColor={record && !record.revoked ? tokens.success : tokens.textMuted} statusText={record ? (record.revoked ? "revoked" : "key active") : "no key"} onClose={onClose} />
      <EntityGraph entities={TWO_ACTOR_ENTITIES} edges={TWO_ACTOR_EDGES} log={log} nodeData={{ browser: key ? `key ${key.slice(0,8)}...` : null, server: record ? `hash ${record.hash}${record.revoked ? " (revoked)" : ""}` : null }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 1fr", padding: 20 }}>
        <SidePanel icon={Globe} label="Client" color={tokens.browser}>
          <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, marginBottom: 6 }}>raw key held</div>
          <DataBox muted={!key}>{key || "(none)"}</DataBox>
        </SidePanel>
        <Boundary pulse={pulse} fromColor={tokens.browser} toColor={tokens.server} />
        <SidePanel icon={Key} label="Server — key store" color={tokens.server}>
          {record ? (
            <>
              <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted, marginBottom: 4 }}>stored hash</div>
              <DataBox>{record.hash}</DataBox>
              <div style={{ marginTop: 8, fontFamily: tokens.mono, fontSize: 12, color: record.revoked ? tokens.danger : tokens.success }}>{record.revoked ? "revoked" : "active"}</div>
            </>
          ) : <div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textMuted }}>store empty</div>}
        </SidePanel>
      </div>
      <Banner result={result} />
      <div style={{ display: "flex", gap: 10, padding: "0 20px 16px", flexWrap: "wrap" }}>
        <button onClick={generate} disabled={busy || !!key} style={btnStyle(tokens.browser, busy || !!key)}><Key size={14} /> Generate key</button>
        <button onClick={use} disabled={busy} style={btnStyle(tokens.server, busy)}><ArrowRight size={14} /> Use key</button>
        <button onClick={revoke} disabled={busy || !record || record.revoked} style={btnStyle(tokens.attacker, busy || !record || record.revoked)}><Trash2 size={14} /> Revoke</button>
        <button onClick={rotate} disabled={busy || !record} style={btnStyle(tokens.textSecondary, busy || !record)}><RefreshCw size={14} /> Rotate</button>
      </div>
      <LogPanel log={log} logRef={ref} emptyText="Click Generate key to begin." />
    </>
  );
}

/* ---------------- 5. RBAC vs ABAC ---------------- */
const ROLE_PERMS = { viewer: ["read"], editor: ["read", "write"], admin: ["read", "write", "delete"] };
function AccessControlSimulator({ onClose }) {
  const [role, setRole] = useState("editor");
  const [dept, setDept] = useState("engineering");
  const [clearance, setClearance] = useState(2);
  const [afterHours, setAfterHours] = useState(false);
  const [action, setAction] = useState("delete");
  const [result, setResult] = useState(null);
  const { log, push, ref, clear } = useLog();

  const evaluate = () => {
    clear(); setResult(null);
    push("browser", `request: action=${action}`);
    const rbacAllow = ROLE_PERMS[role].includes(action);
    push("server", `RBAC: role=${role} permissions=[${ROLE_PERMS[role].join(",")}] -> ${rbacAllow ? "allow" : "deny"}`);
    const abacAllow = dept === "engineering" && clearance >= 2 && !(afterHours && action === "delete");
    push("server", `ABAC: dept=${dept}, clearance=${clearance}, afterHours=${afterHours} -> policy ${abacAllow ? "allow" : "deny"}`);
    setResult({ rbacAllow, abacAllow });
  };

  const selectStyle = { fontFamily: tokens.mono, fontSize: 12, background: tokens.bgCanvas, color: tokens.textPrimary, border: `1px solid ${tokens.borderSoft}`, borderRadius: 6, padding: "6px 8px" };
  const row = { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, gap: 8 };
  const labelStyle = { fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted };

  return (
    <>
      <Header title="RBAC vs ABAC" statusColor={tokens.textMuted} statusText="policy sandbox" onClose={onClose} />
      <EntityGraph entities={TWO_ACTOR_ENTITIES} edges={TWO_ACTOR_EDGES} log={log} nodeData={{ browser: `requesting: ${action}`, server: result ? `RBAC:${result.rbacAllow ? "allow" : "deny"} ABAC:${result.abacAllow ? "allow" : "deny"}` : null }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "20px 20px 0" }}>
        <SidePanel icon={UserCog} label="RBAC" color={tokens.server}>
          <div style={row}><span style={labelStyle}>role</span>
            <select style={selectStyle} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="viewer">viewer</option><option value="editor">editor</option><option value="admin">admin</option>
            </select>
          </div>
          <div style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted }}>permissions: {ROLE_PERMS[role].join(", ")}</div>
          {result && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, color: result.rbacAllow ? tokens.success : tokens.danger, fontFamily: tokens.mono, fontSize: 12 }}>
              {result.rbacAllow ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {result.rbacAllow ? "allowed" : "denied"}
            </div>
          )}
        </SidePanel>
        <SidePanel icon={Sparkles} label="ABAC" color={tokens.provider}>
          <div style={row}><span style={labelStyle}>department</span>
            <select style={selectStyle} value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="engineering">engineering</option><option value="sales">sales</option>
            </select>
          </div>
          <div style={row}><span style={labelStyle}>clearance</span>
            <select style={selectStyle} value={clearance} onChange={(e) => setClearance(Number(e.target.value))}>
              <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
            </select>
          </div>
          <div style={row}><span style={labelStyle}>after hours</span>
            <select style={selectStyle} value={afterHours ? "yes" : "no"} onChange={(e) => setAfterHours(e.target.value === "yes")}>
              <option value="no">no</option><option value="yes">yes</option>
            </select>
          </div>
          {result && (
            <div style={{ marginTop: 2, display: "flex", alignItems: "center", gap: 6, color: result.abacAllow ? tokens.success : tokens.danger, fontFamily: tokens.mono, fontSize: 12 }}>
              {result.abacAllow ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {result.abacAllow ? "allowed" : "denied"}
            </div>
          )}
        </SidePanel>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 20px" }}>
        <span style={labelStyle}>action being attempted</span>
        <select style={selectStyle} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="read">read</option><option value="write">write</option><option value="delete">delete</option>
        </select>
        <button onClick={evaluate} style={btnStyle(tokens.browser, false)}><ArrowRight size={14} /> Evaluate</button>
      </div>
      <LogPanel log={log} logRef={ref} emptyText="Set role and attributes, then click Evaluate." />
    </>
  );
}

/* ---------------- 6. CSRF / CORS ---------------- */
function CsrfCorsSimulator({ onClose }) {
  const [mode, setMode] = useState("csrf");
  const [csrfProtected, setCsrfProtected] = useState(false);
  const [corsAllowed, setCorsAllowed] = useState(false);
  const [result, setResult] = useState(null);
  const { log, push, ref, clear } = useLog();

  const runCsrf = () => {
    clear(); setResult(null);
    push("browser", "logged into bank.com, cookie present");
    push("attacker", "hosts evil.com with a hidden auto-submit form to bank.com/transfer");
    push("browser", "auto-submits form, cookies attached automatically by browser");
    if (csrfProtected) {
      push("server", "checks CSRF token in request body -> missing/invalid");
      setResult({ kind: "ok", text: "Transfer blocked — CSRF token missing" });
    } else {
      push("server", "no CSRF token check -> cookie alone treated as authorization");
      setResult({ kind: "deny", text: "Transfer executed without user intent (CSRF succeeded)" });
    }
  };

  const runCors = () => {
    clear(); setResult(null);
    push("browser", "app.com JS calls fetch('https://api.other.com/data')");
    push("server", corsAllowed ? "responds with Access-Control-Allow-Origin: app.com" : "responds with no CORS header");
    if (corsAllowed) {
      push("browser", "origin header matches -> response readable by JS");
      setResult({ kind: "ok", text: "Response readable — origin explicitly allowed" });
    } else {
      push("browser", "no matching header -> browser blocks JS from reading response");
      setResult({ kind: "deny", text: "Request sent, but browser blocked reading the response" });
    }
  };

  const tabStyle = (active) => ({ ...btnStyle(active ? tokens.browser : tokens.textSecondary, false), background: active ? `${tokens.browser}15` : "transparent" });

  return (
    <>
      <Header title="CSRF / CORS" statusColor={tokens.textMuted} statusText={mode === "csrf" ? "CSRF attack" : "CORS request"} onClose={onClose} />
      <EntityGraph entities={mode === "csrf" ? CSRF_ENTITIES : TWO_ACTOR_ENTITIES} edges={mode === "csrf" ? CSRF_EDGES : TWO_ACTOR_EDGES} log={log}
        nodeData={mode === "csrf"
          ? { browser: "cookie: sid=... (bank.com)", attacker: "hidden form -> /transfer", server: result ? (csrfProtected ? "csrf token: missing" : "transfer executed") : null }
          : { browser: null, server: corsAllowed ? "Allow-Origin: app.com" : "no CORS header" }} />
      <div style={{ display: "flex", gap: 10, padding: "20px 20px 0" }}>
        <button onClick={() => { setMode("csrf"); clear(); setResult(null); }} style={tabStyle(mode === "csrf")}>CSRF attack</button>
        <button onClick={() => { setMode("cors"); clear(); setResult(null); }} style={tabStyle(mode === "cors")}>CORS request</button>
      </div>

      {mode === "csrf" ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, padding: 20 }}>
          <SidePanel icon={Globe} label="Browser" color={tokens.browser}><div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>session cookie: present</div></SidePanel>
          <SidePanel icon={AlertTriangle} label="evil.com" color={tokens.attacker}><div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>hidden form -&gt; bank.com/transfer</div></SidePanel>
          <SidePanel icon={Server} label="bank.com" color={tokens.server}>
            <div style={row2()}>
              <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted }}>CSRF token required</span>
              <button onClick={() => setCsrfProtected((v) => !v)} style={{ ...btnStyle(tokens.server, false), padding: "4px 10px" }}>{csrfProtected ? "on" : "off"}</button>
            </div>
          </SidePanel>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 20 }}>
          <SidePanel icon={Globe} label="app.com (JS)" color={tokens.browser}><div style={{ fontFamily: tokens.mono, fontSize: 12, color: tokens.textSecondary }}>calls fetch() to another origin</div></SidePanel>
          <SidePanel icon={Server} label="api.other.com" color={tokens.server}>
            <div style={row2()}>
              <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted }}>send Allow-Origin header</span>
              <button onClick={() => setCorsAllowed((v) => !v)} style={{ ...btnStyle(tokens.server, false), padding: "4px 10px" }}>{corsAllowed ? "on" : "off"}</button>
            </div>
          </SidePanel>
        </div>
      )}

      <Banner result={result} />
      <div style={{ display: "flex", gap: 10, padding: "0 20px 16px" }}>
        {mode === "csrf"
          ? <button onClick={runCsrf} style={btnStyle(tokens.attacker, false)}><ArrowRight size={14} /> Trigger attack</button>
          : <button onClick={runCors} style={btnStyle(tokens.browser, false)}><ArrowRight size={14} /> Send cross-origin request</button>}
      </div>
      <LogPanel log={log} logRef={ref} emptyText="Toggle the server setting, then run the request." />
    </>
  );
}
function row2() { return { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }; }

/* ---------------- GRAPH + SHELL ---------------- */
const SIMULATORS = { session: SessionSimulator, jwt: JwtSimulator, oauth: OAuthSimulator, apikey: ApiKeySimulator, rbac: AccessControlSimulator, csrf: CsrfCorsSimulator };

function GraphNode({ node, onOpen }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={() => onOpen(node.id)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      aria-label={`Open ${node.label} simulator`}
      style={{ position: "absolute", left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
      <div style={{ width: 16, height: 16, borderRadius: 999, background: tokens.browser, border: `2px solid ${tokens.browser}`, boxShadow: hover ? `0 0 14px ${tokens.browser}` : `0 0 8px ${tokens.browser}66`, transition: "box-shadow 0.2s ease" }} />
      <span style={{ fontFamily: tokens.mono, fontSize: 11.5, whiteSpace: "nowrap", color: tokens.textPrimary, background: hover ? tokens.bgPanel3 : "transparent", padding: "2px 8px", borderRadius: 5 }}>{node.label}</span>
    </button>
  );
}

export default function AuthLab() {
  useFontLoader();
  const [openNode, setOpenNode] = useState(null);
  const clusters = [...new Set(NODES.map((n) => n.cluster))];
  const Active = openNode ? SIMULATORS[openNode] : null;

  return (
    <div style={{ width: "100%", fontFamily: tokens.body, background: tokens.bgCanvas, borderRadius: 16, border: `1px solid ${tokens.border}`, overflow: "hidden" }}>
      <div style={{ padding: "20px 24px 8px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <h1 style={{ fontFamily: tokens.display, fontWeight: 700, fontSize: 20, color: tokens.textPrimary, margin: 0, letterSpacing: 0.2 }}>auth lab</h1>
          <span style={{ fontFamily: tokens.mono, fontSize: 11, color: tokens.textMuted }}>6 methods · 6 online</span>
        </div>
        <p style={{ fontFamily: tokens.body, fontSize: 13, color: tokens.textSecondary, margin: "6px 0 0", maxWidth: 520 }}>
          Click any node to open a live simulation of that auth method, with real client/server message traces.
        </p>
      </div>

      <div style={{ position: "relative", height: 340, margin: "12px 24px 24px" }}>
        {clusters.map((c) => {
          const pts = NODES.filter((n) => n.cluster === c);
          const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
          const topY = Math.min(...pts.map((p) => p.y));
          return (
            <span key={c} style={{ position: "absolute", left: `${cx}%`, top: `${topY - 12}%`, transform: "translate(-50%, -50%)", fontFamily: tokens.mono, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase", color: tokens.textMuted, whiteSpace: "nowrap" }}>{c}</span>
          );
        })}
        {NODES.map((n) => <GraphNode key={n.id} node={n} onOpen={setOpenNode} />)}
      </div>

      {Active && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(4,6,9,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 20 }}>
          <div style={{ width: "100%", maxWidth: 780, maxHeight: "88vh", overflowY: "auto", background: tokens.bgCanvas, border: `1px solid ${tokens.border}`, borderRadius: 16, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
            <Active onClose={() => setOpenNode(null)} />
          </div>
        </div>
      )}
    </div>
  );
}