import { useState } from "react";
import { G, MONEDA, fmtARS, BADGE, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';

// ─── LISTA DE PRESUPUESTOS ─────────────────────────────────────────────────────
export function ListaPresupuestos({ presupuestos, setPresupuestos, onNuevo }) {
  const [filtro, setFiltro] = useState("todos");

  const filtrados = filtro === "todos" ? presupuestos : presupuestos.filter(p => p.estado === filtro);

  const cambiarEstado = (id, estado) => {
    setPresupuestos(prev => prev.map(p => p.id === id ? { ...p, estado } : p));
  };

  return (
    <div style={{ padding:"28px 32px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:600, marginBottom:2 }}>Presupuestos</div>
          <div style={{ fontSize:13, color:G.muted }}>{presupuestos.length} en total</div>
        </div>
        <button onClick={onNuevo} style={{ padding:"9px 20px", background:G.text, color:"#fff", border:"none", borderRadius:8, fontSize:13, fontWeight:600, cursor:"pointer" }}>
          + Nuevo
        </button>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        {[["todos","Todos"],["esperando","Esperando"],["aceptado","Aceptados"],["vencido","Vencidos"],["borrador","Borradores"]].map(([k,l]) => (
          <Pill key={k} active={filtro===k} onClick={() => setFiltro(k)}>{l}</Pill>
        ))}
      </div>

      <div style={card({ overflow:"hidden" })}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f8f7f4", borderBottom:`1px solid ${G.border}` }}>
              {["N° Presupuesto","Cliente","Fecha","Total","Estado","Acción"].map((h,i) => (
                <th key={i} style={{ padding:"10px 16px", textAlign:"left", fontWeight:500, color:G.muted, fontSize:11, textTransform:"uppercase", letterSpacing:".05em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p, i) => {
              const b = BADGE[p.estado];
              return (
                <tr key={p.id} className="row-hover" style={{ borderBottom:`1px solid ${G.border2}`, background: i%2===0?"#fff":"#fafaf8" }}>
                  <td style={{ padding:"11px 16px", fontFamily:G.mono, fontSize:12, color:G.accent, fontWeight:500 }}>{p.nro}</td>
                  <td style={{ padding:"11px 16px", fontWeight:500 }}>{p.cliente}</td>
                  <td style={{ padding:"11px 16px", color:G.muted, fontSize:12 }}>{p.fecha}</td>
                  <td style={{ padding:"11px 16px", fontFamily:G.mono }}>
                    {p.totalARS>0 ? fmtARS(p.totalARS) : p.totalUSD>0 ? `USD ${p.totalUSD.toFixed(2)}` : <span style={{ color:G.hint }}>—</span>}
                  </td>
                  <td style={{ padding:"11px 16px" }}>
                    <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:b.bg, color:b.color, fontWeight:500 }}>{b.label}</span>
                  </td>
                  <td style={{ padding:"11px 16px" }}>
                    <select value={p.estado} onChange={e => cambiarEstado(p.id, e.target.value)}
                      style={{ fontSize:11, padding:"3px 8px", border:`1px solid ${G.border}`, borderRadius:6, cursor:"pointer", background:"#fff" }}>
                      <option value="borrador">Borrador</option>
                      <option value="esperando">Esperando</option>
                      <option value="aceptado">Aceptado</option>
                      <option value="vencido">Vencido</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtrados.length === 0 && <div style={{ padding:32, textAlign:"center", color:G.hint }}>Sin presupuestos en esta categoría</div>}
      </div>
    </div>
  );
}

export default ListaPresupuestos;