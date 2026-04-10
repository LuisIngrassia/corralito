import { useMemo } from "react";
import { G, BADGE, hoy, fmtARS, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
export function Dashboard({ presupuestos, proveedores, theme, onNuevo, onVerPres }) {
  const pendientes = presupuestos.filter(p => p.estado === "esperando").length;
  const vencidos   = presupuestos.filter(p => p.estado === "vencido").length;
  const aceptados  = presupuestos.filter(p => p.estado === "aceptado").length;

  const contadorPorCliente = useMemo(() => {
    const map = {};
    presupuestos.forEach(p => { map[p.cliente] = (map[p.cliente] || 0) + 1; });
    return Object.entries(map).sort((a,b) => b[1]-a[1]).slice(0,4);
  }, [presupuestos]);

  const maxCount = contadorPorCliente[0]?.[1] || 1;

  return (
    <div style={{ padding: "28px 32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 2, color: theme.text }}>Buenos días</div>
          <div style={{ fontSize: 13, color: theme.muted }}>{hoy()} · {vencidos > 0 ? `${vencidos} presupuesto${vencidos>1?"s":""} vencido${vencidos>1?"s":""}` : "Todo al día"}</div>
        </div>
        <button onClick={onNuevo} style={{ padding: "9px 20px", background: theme.text, color:"#fff", border:"none", borderRadius:8, fontSize:13, fontWeight:600, cursor:"pointer" }}>
          + Nuevo presupuesto
        </button>
      </div>

      {/* Métricas */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4, minmax(0,1fr))", gap:12, marginBottom:24 }}>
        {[
          { label:"Este mes",         value: presupuestos.length,           sub: "presupuestos",      color: theme.text },
          { label:"Pendientes",       value: pendientes,                    sub: "sin respuesta",     color: theme.warning, bg:"#fef9c3" },
          { label:"Aceptados",        value: aceptados,                     sub: "este mes",          color: theme.success, bg:"#dcfce7" },
          { label:"Vencidos",         value: vencidos,                      sub: "para renovar",      color: theme.error, bg:"#fee2e2" },
        ].map((m) => (
          <div key={m.label} style={{ background: m.bg || "#f1f0eb", borderRadius:10, padding:"14px 16px" }}>
            <div style={{ fontSize:11, color: m.color, fontWeight:500, marginBottom:6, opacity:.8 }}>{m.label}</div>
            <div style={{ fontSize:26, fontWeight:600, color: m.color, fontFamily: G.mono }}>{m.value}</div>
            <div style={{ fontSize:11, color: m.color, opacity:.7, marginTop:3 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:16 }}>

        {/* Últimos presupuestos */}
        <div style={card({ padding:0, overflow:"hidden" })}>
          <div style={{ padding:"16px 20px", borderBottom:`1px solid ${theme.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontWeight:500, fontSize:14 }}>Últimos presupuestos</span>
            <button onClick={onVerPres} style={{ fontSize:12, color:theme.accent, background:"none", border:"none", cursor:"pointer" }}>Ver todos →</button>
          </div>
          {presupuestos.slice(0,5).map((p) => {
            const b = BADGE[p.estado];
            return (
              <div key={p.id} className="row-hover" style={{ padding:"12px 20px", borderBottom:`1px solid ${theme.border2}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{p.cliente}</div>
                  <div style={{ fontSize:11, color:theme.muted }}>{p.nro} · {p.fecha}</div>
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
                  <span style={{ fontSize:11, padding:"2px 9px", borderRadius:20, background:b.bg, color:b.color, fontWeight:500 }}>{b.label}</span>
                  {(p.totalARS>0||p.totalUSD>0) && (
                    <span style={{ fontSize:12, fontFamily:theme.mono, color:theme.text }}>
                      {p.totalARS>0 ? fmtARS(p.totalARS) : `USD ${p.totalUSD.toFixed(2)}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Alertas */}
          <div style={card({ padding:"16px 20px" })}>
            <div style={{ fontWeight:500, fontSize:14, marginBottom:12 }}>Alertas</div>
            {vencidos > 0 && (
              <div style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"9px 12px", background:"#fee2e2", borderRadius:8, marginBottom:8, fontSize:12, color:"#991b1b" }}>
                <span style={{ marginTop:1 }}>●</span>
                <span>{vencidos} presupuesto{vencidos>1?"s":""} vencido{vencidos>1?"s":""}. Renovar antes de reenviar.</span>
              </div>
            )}
            {proveedores.map(p => {
              const diasDesdeVigencia = p.vigencia.includes("/") ? 45 : 0;
              if (diasDesdeVigencia < 30) return null;
              return (
                <div key={p.id} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"9px 12px", background:"#fef9c3", borderRadius:8, marginBottom:8, fontSize:12, color:"#854d0e" }}>
                  <span style={{ marginTop:1 }}>●</span>
                  <span>Lista {p.short} — verificar vigencia</span>
                </div>
              );
            }).filter(Boolean)}
            <div style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"9px 12px", background:"#e0f2fe", borderRadius:8, fontSize:12, color:"#075985" }}>
              <span style={{ marginTop:1 }}>●</span>
              <span>VLP · lista con vigencia 25/03/25 — actualizar precios</span>
            </div>
          </div>

          {/* Clientes activos */}
          <div style={card({ padding:"16px 20px", flex:1 })}>
            <div style={{ fontWeight:500, fontSize:14, marginBottom:14 }}>Clientes activos</div>
            {contadorPorCliente.map(([nombre, count]) => (
              <div key={nombre} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                  <span style={{ color:G.text }}>{nombre}</span>
                  <span style={{ color:G.muted }}>{count} pres.</span>
                </div>
                <div style={{ background:"#f1f0eb", borderRadius:4, height:6, overflow:"hidden" }}>
                  <div style={{ width:`${Math.round((count/maxCount)*100)}%`, height:"100%", background:"#1D9E75", borderRadius:4 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;