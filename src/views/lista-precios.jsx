import { useState, useMemo } from "react";
import { G, MONEDA, fmtARS, fmtM, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';

// ─── LISTAS DE PRECIOS ────────────────────────────────────────────────────────
export function Listas({ proveedores, setProveedores, productos, setProductos, getProv, precioVenta, theme, showToast }) {
  const [tab, setTab] = useState("proveedores");
  const [filtroP, setFiltroP] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [editMargen, setEditMargen] = useState(null);
  const [nuevoMargen, setNuevoMargen] = useState("");
  const [editPrecio, setEditPrecio] = useState(null);
  const [nuevoPrecio, setNuevoPrecio] = useState("");
  const [ajDir, setAjDir] = useState("subir");
  const [ajPorc, setAjPorc] = useState("");
  const [ajTarget, setAjTarget] = useState(null);

  const prodFiltrados = useMemo(() => {
    let base = filtroP ? productos.filter(p => p.proveedorId === filtroP) : productos;
    if (busqueda) { const q = busqueda.toLowerCase(); base = base.filter(p => p.descripcion.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)); }
    return base;
  }, [productos, filtroP, busqueda]);

  const guardarMargen = (id) => {
    const v = parseFloat(nuevoMargen);
    if (isNaN(v) || v < 0) return;
    setProveedores(prev => prev.map(p => p.id === id ? { ...p, margen: v } : p));
    setEditMargen(null);
    showToast("Margen actualizado");
  };

  const guardarPrecio = (id) => {
    const v = parseFloat(nuevoPrecio.replace(",","."));
    if (isNaN(v) || v <= 0) return;
    setProductos(prev => prev.map(p => p.id === id ? { ...p, precioFabrica: v } : p));
    setEditPrecio(null);
    showToast("Precio actualizado");
  };

  const aplicarAjuste = () => {
    const p = parseFloat(ajPorc);
    if (isNaN(p) || p <= 0) return;
    const factor = ajDir === "subir" ? 1 + p/100 : 1 - p/100;
    setProductos(prev => prev.map(prod => {
      if (ajTarget && prod.proveedorId !== ajTarget) return prod;
      return { ...prod, precioFabrica: prod.precioFabrica * factor };
    }));
    const nombre = ajTarget ? proveedores.find(x => x.id === ajTarget)?.short : "todas las listas";
    showToast(`${ajDir === "subir" ? "+" : "-"}${p}% aplicado a ${nombre}`);
    setAjPorc("");
  };

  return (
    <div style={{ padding:"28px 32px" }}>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22, fontWeight:600, marginBottom:2 }}>Listas de precios</div>
        <div style={{ fontSize:13, color:theme.muted }}>{proveedores.length} proveedores · {productos.length} productos</div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:0, borderBottom:`1px solid ${theme.border}`, marginBottom:20 }}>
        {[["proveedores","Proveedores"],["productos","Productos"],["ajuste","Ajuste masivo"]].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            padding:"9px 18px", border:"none", background:"none", cursor:"pointer", fontSize:13,
            color: tab===k ? theme.text : theme.muted, fontWeight: tab===k ? 500 : 400,
            borderBottom: tab===k ? `2px solid ${theme.accent}` : "2px solid transparent",
            marginBottom:-1,
          }}>{l}</button>
        ))}
      </div>

      {/* TAB: PROVEEDORES */}
      {tab === "proveedores" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(270px,1fr))", gap:14 }}>
          {proveedores.map((p) => {
            const cant = productos.filter(x => x.proveedorId === p.id).length;
            return (
              <div key={p.id} className="card-hover" style={{ background: theme.white, border: `1px solid ${theme.border}`, borderRadius: 12, padding:"18px 20px", borderLeft:`4px solid ${p.color}`, transition:"box-shadow .15s", cursor:"pointer" }}
                onClick={() => { setTab("productos"); setFiltroP(p.id); }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <div>
                    <div style={{ fontWeight:600, fontSize:14, marginBottom:4 }}>{p.nombre}</div>
                    <span style={{ fontSize:11, background:theme.bg, padding:"2px 8px", borderRadius:20, color:theme.muted }}>{p.categoria}</span>
                  </div>
                  <div style={{ textAlign:"right", fontSize:11, color:theme.muted }}>
                    <div>Vigencia</div>
                    <div style={{ fontWeight:500, color:theme.text, marginTop:2 }}>{p.vigencia}</div>
                  </div>
                </div>
                {p.contacto && <div style={{ fontSize:11, color:theme.muted, marginBottom:10 }}>{p.contacto}</div>}
                <div style={{ display:"flex", justifyContent:"space-between", borderTop:`1px solid ${theme.border2}`, paddingTop:10, marginTop:6 }}>
                  <div>
                    <div style={{ fontSize:11, color:theme.muted }}>{p.tipo === "margen" ? "Margen" : "Comisión"}</div>
                    {editMargen === p.id ? (
                      <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:4 }} onClick={e => e.stopPropagation()}>
                        <input autoFocus value={nuevoMargen} onChange={e => setNuevoMargen(e.target.value)} onKeyDown={e => e.key==="Enter"&&guardarMargen(p.id)}
                          style={{ width:52, fontSize:13, padding:"3px 6px", border:`1px solid ${theme.accent}`, borderRadius:6, fontFamily:theme.mono }} placeholder={String(p.margen)} />
                        <span style={{ fontSize:12 }}>%</span>
                        <button onClick={() => guardarMargen(p.id)} style={{ fontSize:11, padding:"3px 8px", background:theme.accent, color:"#fff", border:"none", borderRadius:6, cursor:"pointer" }}>OK</button>
                      </div>
                    ) : (
                      <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:2 }}>
                        <span style={{ fontWeight:600, fontSize:17, fontFamily:theme.mono, color:p.color }}>{p.margen}%</span>
                        <button onClick={e => { e.stopPropagation(); setEditMargen(p.id); setNuevoMargen(String(p.margen)); }} style={{ fontSize:10, color:theme.hint, background:"none", border:"none", cursor:"pointer" }}>editar</button>
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:11, color:theme.muted }}>Moneda</div>
                    <div style={{ fontWeight:600, fontSize:13, fontFamily:theme.mono }}>{p.moneda}</div>
                  </div>
                </div>
                <div style={{ marginTop:10, fontSize:12, color:theme.accent, fontWeight:500 }}>{cant} productos →</div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: PRODUCTOS */}
      {tab === "productos" && (
        <div>
          <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              <Pill active={!filtroP} onClick={() => setFiltroP(null)}>Todos</Pill>
              {proveedores.map(p => <Pill key={p.id} active={filtroP===p.id} color={p.color} onClick={() => setFiltroP(p.id)}>{p.short}</Pill>)}
            </div>
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar..." style={{ marginLeft:"auto", fontSize:13, padding:"7px 12px", border:`1px solid ${theme.border}`, borderRadius:8, width:200, background: theme.white, color: theme.text }} />
          </div>
          <div style={{ background: theme.white, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: "hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:theme.bg, borderBottom:`1px solid ${theme.border}` }}>
                  {["Código","Descripción","Medida","Precio fábrica","Precio venta","Proveedor",""].map((h,i) => (
                    <th key={i} style={{ padding:"9px 14px", textAlign:"left", fontWeight:500, color:theme.muted, fontSize:11, textTransform:"uppercase", letterSpacing:".05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prodFiltrados.map((prod, i) => {
                  const p = getProv(prod.proveedorId);
                  const pv = precioVenta(prod);
                  return (
                    <tr key={prod.id} className="row-hover" style={{ borderBottom:`1px solid ${theme.border2}`, background: i%2===0?theme.white:theme.bg }}>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono, fontSize:11, color:theme.muted }}>{prod.codigo}</td>
                      <td style={{ padding:"9px 14px", fontWeight:500 }}>{prod.descripcion}</td>
                      <td style={{ padding:"9px 14px", color:theme.muted, fontSize:12 }}>{prod.medida}</td>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono }}>
                        {editPrecio === prod.id ? (
                          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                            <input autoFocus value={nuevoPrecio} onChange={e => setNuevoPrecio(e.target.value)} onKeyDown={e => e.key==="Enter"&&guardarPrecio(prod.id)}
                              style={{ width:90, fontSize:12, padding:"3px 6px", border:`1px solid ${theme.accent}`, borderRadius:6, fontFamily:theme.mono, background: theme.white, color: theme.text }} />
                            <button onClick={() => guardarPrecio(prod.id)} style={{ fontSize:11, padding:"2px 7px", background:theme.accent, color:"#fff", border:"none", borderRadius:5, cursor:"pointer" }}>OK</button>
                            <button onClick={() => setEditPrecio(null)} style={{ fontSize:11, padding:"2px 7px", background:theme.border, border:"none", borderRadius:5, cursor:"pointer", color: theme.text }}>✕</button>
                          </div>
                        ) : (
                          <span title="Doble click para editar" style={{ cursor:"pointer" }} onDoubleClick={() => { setEditPrecio(prod.id); setNuevoPrecio(String(prod.precioFabrica)); }}>
                            {fmtM(prod.precioFabrica, p.moneda)}
                          </span>
                        )}
                      </td>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono, fontWeight:600 }}>
                        {p.tipo==="comision" ? <span style={{ fontSize:11, color:"#10b981" }}>comisión fábrica</span> : fmtM(pv, p.moneda)}
                      </td>
                      <td style={{ padding:"9px 14px" }}>
                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:20, background:p.color+"18", color:p.color, fontWeight:500 }}>{p.short}</span>
                      </td>
                      <td style={{ padding:"9px 14px" }}>
                        <button onClick={() => { setEditPrecio(prod.id); setNuevoPrecio(String(prod.precioFabrica)); }} style={{ fontSize:11, color:theme.hint, background:"none", border:"none", cursor:"pointer" }}>editar</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {prodFiltrados.length === 0 && <div style={{ padding:32, textAlign:"center", color:theme.hint }}>Sin resultados</div>}
          </div>
          <div style={{ marginTop:8, fontSize:12, color:theme.hint }}>{prodFiltrados.length} productos · doble click en precio para editar</div>
        </div>
      )}

      {/* TAB: AJUSTE MASIVO */}
      {tab === "ajuste" && (
        <div style={{ maxWidth:520 }}>
          <div style={{ background: theme.white, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 24, marginBottom: 16 }}>
            <div style={{ fontWeight:500, fontSize:15, marginBottom:20 }}>Ajuste masivo de precios de fábrica</div>

            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Aplicar a</label>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
              <Pill active={!ajTarget} onClick={() => setAjTarget(null)}>Todas las listas</Pill>
              {proveedores.map(p => <Pill key={p.id} active={ajTarget===p.id} color={p.color} onClick={() => setAjTarget(p.id)}>{p.short}</Pill>)}
            </div>

            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Dirección</label>
            <div style={{ display:"flex", gap:8, marginBottom:20 }}>
              {[["subir","↑ Subir","#6366f1"],["bajar","↓ Bajar","#ef4444"]].map(([k,l,c]) => (
                <button key={k} onClick={() => setAjDir(k)} style={{
                  padding:"8px 20px", borderRadius:8, cursor:"pointer",
                  background: ajDir===k ? c : theme.white, color: ajDir===k ? "#fff" : theme.muted,
                  border:`1px solid ${ajDir===k ? c : theme.border}`, fontSize:13, fontWeight:500,
                }}>{l}</button>
              ))}
            </div>

            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Porcentaje</label>
            <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:24 }}>
              <input type="number" value={ajPorc} onChange={e => setAjPorc(e.target.value)} placeholder="ej: 15" min="0" max="200"
                style={{ fontSize:24, fontFamily:theme.mono, fontWeight:600, width:100, padding:"8px 12px", border:`1.5px solid ${theme.border}`, borderRadius:8, background: theme.white, color: theme.text }} />
              <span style={{ fontSize:22, color:theme.hint, fontFamily:theme.mono }}>%</span>
              {ajPorc && !isNaN(parseFloat(ajPorc)) && (
                <div style={{ fontSize:12, color:theme.muted, background:theme.bg, padding:"8px 12px", borderRadius:8 }}>
                  $10.000 → {fmtARS(10000 * (ajDir==="subir" ? 1+parseFloat(ajPorc)/100 : 1-parseFloat(ajPorc)/100))}
                </div>
              )}
            </div>

            <button onClick={aplicarAjuste} disabled={!ajPorc} style={{
              width:"100%", padding:12, fontSize:14, fontWeight:600, borderRadius:8, border:"none", cursor: ajPorc?"pointer":"default",
              background: ajPorc ? theme.text : theme.border, color: ajPorc ? "#fff" : theme.hint,
            }}>
              Aplicar {jPorc ? `${ajDir==="subir"?"+":"-"}${ajPorc}%` : ""} a {ajTarget ? proveedores.find(p=>p.id===ajTarget)?.short : "todas las listas"}
            </button>
          </div>

          <div style={{ background: theme.white, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontWeight:500, fontSize:14, marginBottom:14 }}>Resumen actual</div>
            {proveedores.map(p => (
              <div key={p.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:`1px solid ${theme.border2}` }}>
                <div>
                  <div style={{ fontWeight:500, fontSize:13 }}>{p.short}</div>
                  <div style={{ fontSize:11, color:theme.muted }}>{p.categoria}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:12, color:theme.muted }}>{productos.filter(x => x.proveedorId === p.id).length} productos</div>
                  <div style={{ fontSize:13, fontFamily:theme.mono, color:theme.text }}>{p.margen}% {p.tipo === "margen" ? "margen" : "comisión"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Listas;
