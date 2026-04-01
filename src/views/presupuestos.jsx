import { useState } from "react";
import { G, MONEDA, fmtARS, BADGE, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';
import { VerPresupuesto } from './ver-presupuesto.jsx';
import { NuevoPresupuesto } from './nuevo-presupuesto.jsx';

// ─── LISTA DE PRESUPUESTOS ─────────────────────────────────────────────────────
export function ListaPresupuestos({ presupuestos, setPresupuestos, onNuevo, productos, getProv, precioVenta, theme, badges }) {
  const [filtro, setFiltro] = useState("todos");
  const [presupuestoSeleccionado, setPresupuestoSeleccionado] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(null);

  const filtrados = filtro === "todos" ? presupuestos : presupuestos.filter(p => p.estado === filtro);

  const cambiarEstado = (id, estado) => {
    setPresupuestos(prev => prev.map(p => p.id === id ? { ...p, estado } : p));
  };

  const eliminarPresupuesto = (presupuesto) => {
    if (window.confirm(`¿Está seguro que desea eliminar el presupuesto ${presupuesto.nro} de ${presupuesto.cliente}?`)) {
      setPresupuestos(prev => prev.filter(p => p.id !== presupuesto.id));
      setPresupuestoSeleccionado(null);
    }
  };

  return (
    <div style={{ padding:"28px 32px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:600, marginBottom:4 }}>Presupuestos</div>
          <div style={{ fontSize:13, color:theme.muted }}>Gestionar todos los presupuestos</div>
        </div>
        <button onClick={onNuevo} style={{ padding:"10px 20px", background:theme.text, color:"#fff", border:"none", borderRadius:8, fontSize:14, fontWeight:600, cursor:"pointer" }}>
          + Nuevo presupuesto
        </button>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        {[["todos","Todos"],["esperando","Esperando"],["aceptado","Aceptados"],["vencido","Vencidos"],["borrador","Borradores"]].map(([k,l]) => (
          <Pill key={k} active={filtro===k} onClick={() => setFiltro(k)}>{l}</Pill>
        ))}
      </div>

      <div style={{ background: theme.white, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", background:theme.white, border:`1px solid ${theme.border}`, borderRadius:12 }}>
          <thead>
            <tr style={{ background:theme.bg }}>
              <th style={{ padding:"12px 16px", textAlign:"left", fontWeight:600 }}>N°</th>
              <th style={{ padding:"12px 16px", textAlign:"left", fontWeight:600 }}>Cliente</th>
              <th style={{ padding:"12px 16px", textAlign:"left", fontWeight:600 }}>Fecha</th>
              <th style={{ padding:"12px 16px", textAlign:"right", fontWeight:600 }}>Total</th>
              <th style={{ padding:"12px 16px", textAlign:"center", fontWeight:600 }}>Estado</th>
              <th style={{ padding:"12px 16px", textAlign:"center", fontWeight:600 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p, i) => {
              const b = badges[p.estado];
              return (
                <tr key={p.id} className="row-hover" style={{ borderBottom:`1px solid ${theme.border2}`, background: i%2===0?theme.white:theme.bg }}>
                  <td style={{ padding:"11px 16px", fontFamily:theme.mono, fontSize:12, color:theme.accent, fontWeight:500 }}>{p.nro}</td>
                  <td style={{ padding:"11px 16px", fontWeight:500 }}>{p.cliente}</td>
                  <td style={{ padding:"11px 16px", color:theme.muted, fontSize:12 }}>{p.fecha}</td>
                  <td style={{ padding:"11px 16px", fontFamily:theme.mono, textAlign:"right" }}>
                    {p.totalARS > 0 && p.totalUSD > 0 ? (
                      <div>
                        <div>{fmtARS(p.totalARS)}</div>
                        <div style={{ fontSize: 11, color: theme.muted }}>USD {p.totalUSD.toFixed(2)}</div>
                      </div>
                    ) : p.totalARS > 0 ? (
                      fmtARS(p.totalARS)
                    ) : p.totalUSD > 0 ? (
                      `USD ${p.totalUSD.toFixed(2)}`
                    ) : (
                      <span style={{ color: theme.hint }}>—</span>
                    )}
                  </td>
                  <td style={{ padding:"11px 16px", textAlign:"center" }}>
                    <span style={{ fontSize:11, padding:"3px 10px", borderRadius:20, background:b.bg, color:b.color, fontWeight:500 }}>{b.label}</span>
                  </td>
                  <td style={{ padding:"11px 16px" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", position: "relative" }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button
                          onClick={() => setPresupuestoSeleccionado(p)}
                          style={{
                            fontSize: 11,
                            padding: "4px 10px",
                            border: `1px solid ${theme.border}`,
                            borderRadius: 4,
                            background: theme.white,
                            color: theme.text,
                            cursor: "pointer",
                            transition: "all 0.2s"
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = theme.accent;
                            e.target.style.color = "#fff";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = theme.white;
                            e.target.style.color = theme.text;
                          }}
                        >
                          👁️ Ver
                        </button>
                        <select value={p.estado} onChange={e => cambiarEstado(p.id, e.target.value)}
                          style={{ fontSize: 11, padding: "3px 8px", border: `1px solid ${theme.border}`, borderRadius: 6, cursor: "pointer", background: theme.white }}>
                          <option value="borrador">Borrador</option>
                          <option value="esperando">Esperando</option>
                          <option value="aceptado">Aceptado</option>
                          <option value="vencido">Vencido</option>
                        </select>
                      </div>
                      <div style={{ position: "absolute", right: 0 }}>
                        <button
                          onClick={() => eliminarPresupuesto(p)}
                          style={{
                            fontSize: 11,
                            padding: "4px 10px",
                            border: `1px solid #dc2626`,
                            borderRadius: 4,
                            background: theme.white,
                            color: "#dc2626",
                            cursor: "pointer",
                            transition: "all 0.2s"
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = "#dc2626";
                            e.target.style.color = "#fff";
                            const tooltip = e.target.nextElementSibling;
                            if (tooltip) tooltip.style.display = "block";
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = "#fff";
                            e.target.style.color = "#dc2626";
                            const tooltip = e.target.nextElementSibling;
                            if (tooltip) tooltip.style.display = "none";
                          }}
                        >
                          ❌
                        </button>
                        <div
                          style={{
                            position: "absolute",
                            top: "-35px",
                            right: "0",
                            background: "#333",
                            color: "#fff",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            fontSize: "11px",
                            whiteSpace: "nowrap",
                            display: "none",
                            zIndex: 1000,
                            pointerEvents: "none"
                          }}
                        >
                          Eliminar presupuesto
                          <div
                            style={{
                              position: "absolute",
                              bottom: "-4px",
                              right: "8px",
                              width: "0",
                              height: "0",
                              borderLeft: "4px solid transparent",
                              borderRight: "4px solid transparent",
                              borderTop: "4px solid #333"
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtrados.length === 0 && <div style={{ padding:32, textAlign:"center", color:theme.hint }}>Sin presupuestos en esta categoría</div>}
      </div>
      
      {/* Modal de visualización de presupuesto */}
      {presupuestoSeleccionado && (
        <VerPresupuesto
          presupuesto={presupuestoSeleccionado}
          productos={productos || []}
          getProv={getProv || (() => {})}
          precioVenta={precioVenta || (() => 0)}
          theme={theme}
          onCerrar={() => setPresupuestoSeleccionado(null)}
          onEditar={() => {
            setModoEdicion(presupuestoSeleccionado);
            setPresupuestoSeleccionado(null);
          }}
          onEliminar={() => eliminarPresupuesto(presupuestoSeleccionado)}
          onImprimir={() => {
            window.print();
          }}
        />
      )}

      {/* Modal de edición de presupuesto */}
      {modoEdicion && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: theme.white,
            borderRadius: 12,
            width: "95%",
            maxWidth: 900,
            maxHeight: "95vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column"
          }}>
            <div style={{
              padding: "20px 24px",
              borderBottom: `1px solid ${theme.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                  Editar Presupuesto {modoEdicion.nro}
                </div>
                <div style={{ fontSize: 13, color: theme.muted }}>
                  {modoEdicion.cliente} • {modoEdicion.fecha}
                </div>
              </div>
              <button
                onClick={() => setModoEdicion(null)}
                style={{
                  padding: "8px 16px",
                  background: theme.border,
                  color: theme.text,
                  border: "none",
                  borderRadius: 6,
                  fontSize: 13,
                  cursor: "pointer"
                }}
              >
                ✖️ Cancelar
              </button>
            </div>
            <div style={{ padding: "24px", fontSize: 14, color: theme.muted, textAlign: "center" }}>
              Función de edición en desarrollo. Por ahora, puede crear un nuevo presupuesto con los datos deseados.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ListaPresupuestos;
