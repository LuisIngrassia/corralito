import { useState, useMemo } from "react";
// CLIENTES_INIT ya no se importa — viene por props como "clientes"
import { G, MONEDA, VENDEDOR, TEL, fmtARS, fmtM, hoy, diasHasta, nroPres, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';

// ─── NUEVO PRESUPUESTO ─────────────────────────────────────────────────────────
export function NuevoPresupuesto({ proveedores, productos, getProv, precioVenta, theme, onGuardar, onCancelar, clientes }) {
  const [paso, setPaso] = useState(1);
  const [cliente, setCliente] = useState({ nombre:"", tipo:"", tel:"", dir:"" });
  const [clienteSel, setClienteSel] = useState(null);
  const [items, setItems] = useState([]);
  const [flete, setFlete] = useState({ incluir:false, monto:"", descripcion:"Flete" });
  const [validez, setValidez] = useState(5);
  const [busqueda, setBusqueda] = useState("");
  const [filtroProv, setFiltroProv] = useState(null);
  const [nro] = useState(nroPres());
  const [fecha] = useState(hoy());

  const prodFiltrados = useMemo(() => {
    let base = filtroProv ? productos.filter(p => p.proveedorId === filtroProv) : productos;
    if (busqueda) { const q = busqueda.toLowerCase(); base = base.filter(p => p.descripcion.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)); }
    return base;
  }, [busqueda, filtroProv, productos]);

  const agregar = (prod) => setItems(prev => {
    const e = prev.find(i => i.prodId === prod.id);
    if (e) return prev.map(i => i.prodId === prod.id ? { ...i, cantidad: i.cantidad+1 } : i);
    return [...prev, { prodId: prod.id, cantidad: 1, precioCustom: null }];
  });

  const setCantidad = (prodId, v) => {
    const n = parseInt(v);
    if (isNaN(n) || n <= 0) setItems(prev => prev.filter(i => i.prodId !== prodId));
    else setItems(prev => prev.map(i => i.prodId === prodId ? { ...i, cantidad: n } : i));
  };

  const setPrecioC = (prodId, v) => setItems(prev =>
    prev.map(i => i.prodId === prodId ? { ...i, precioCustom: v===""?null:parseFloat(v.replace(",",".")) } : i)
  );

  const fleteNum = parseFloat(flete.monto) || 0;

  const subtotalARS = useMemo(() => items.reduce((a, item) => {
    const prod = productos.find(p => p.id === item.prodId);
    const p = getProv(prod.proveedorId);
    if (p.moneda === MONEDA.USD) return a;
    return a + (item.precioCustom ?? precioVenta(prod)) * item.cantidad;
  }, 0), [items, productos, getProv, precioVenta]);

  const subtotalUSD = useMemo(() => items.reduce((a, item) => {
    const prod = productos.find(p => p.id === item.prodId);
    const p = getProv(prod.proveedorId);
    if (p.moneda !== MONEDA.USD) return a;
    return a + (item.precioCustom ?? precioVenta(prod)) * item.cantidad;
  }, 0), [items, productos, getProv, precioVenta]);

  const totalARS = subtotalARS + (flete.incluir ? fleteNum : 0);

  const selCliente = (c) => { setClienteSel(c.id); setCliente({ nombre:c.nombre, tipo:c.tipo, tel:c.tel, dir:"" }); };

  const guardar = () => onGuardar({
    nro,
    cliente: cliente.nombre,
    fecha,
    estado: "borrador",
    totalARS,
    totalUSD: subtotalUSD,
    validezDias: validez,
    items: items.map(i => ({
      prodId: i.prodId,
      cantidad: i.cantidad,
      precioCustom: i.precioCustom,
    })),
    flete: {
      incluir: flete.incluir,
      monto: fleteNum,
      descripcion: flete.descripcion,
    },
  });

  return (
    <div style={{ padding:"28px 32px" }}>
      {/* Header pasos */}
      <div className="no-print" style={{ display:"flex", alignItems:"center", gap:16, marginBottom:28 }}>
        <button onClick={onCancelar} style={{ fontSize:13, color:G.muted, background:"none", border:"none", cursor:"pointer" }}>← Cancelar</button>
        <div style={{ flex:1, display:"flex", gap:0 }}>
          {[{n:1,l:"Cliente"},{n:2,l:"Productos"},{n:3,l:"Vista previa"}].map((s,i) => (
            <div key={s.n} style={{ display:"flex", alignItems:"center" }}>
              <div onClick={() => paso > s.n && setPaso(s.n)} style={{
                display:"flex", alignItems:"center", gap:8, padding:"0 16px", height:40,
                borderBottom: paso===s.n ? `2px solid ${G.accent}` : "2px solid transparent",
                cursor: paso>s.n ? "pointer":"default", color: paso===s.n ? G.text : paso>s.n ? G.accent : G.hint,
              }}>
                <div style={{ width:22, height:22, borderRadius:"50%", fontSize:11, fontWeight:600, display:"flex", alignItems:"center", justifyContent:"center", background: paso>s.n?G.accent:paso===s.n?G.text:"#e0e0e0", color:"#fff" }}>
                  {paso>s.n?"✓":s.n}
                </div>
                <span style={{ fontSize:13 }}>{s.l}</span>
              </div>
              {i<2 && <div style={{ width:24, height:1, background:"#ddd" }} />}
            </div>
          ))}
        </div>
      </div>

      {/* PASO 1: CLIENTE */}
      {paso === 1 && (
        <div style={{ maxWidth:560 }}>
          <div style={{ fontSize:18, fontWeight:600, marginBottom:4 }}>¿Para quién es el presupuesto?</div>
          <div style={{ color:G.muted, fontSize:13, marginBottom:20 }}>Seleccioná un cliente frecuente o ingresá uno nuevo</div>

          <div style={{ marginBottom:20 }}>
            <div style={{ fontSize:11, color:G.muted, fontWeight:500, marginBottom:8, textTransform:"uppercase", letterSpacing:".05em" }}>Clientes frecuentes</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {(clientes || []).map(c => (
                <button key={c.id} onClick={() => selCliente(c)} style={{
                  padding:"8px 14px", borderRadius:8, cursor:"pointer", fontSize:13, fontWeight:500,
                  background: clienteSel===c.id ? G.accent : "#fff",
                  color: clienteSel===c.id ? "#fff" : G.text,
                  border:`1px solid ${clienteSel===c.id ? G.accent : G.border}`,
                }}>
                  {c.nombre} <span style={{ fontSize:11, opacity:.7 }}>{c.tipo}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={card({ padding:20, display:"grid", gap:14 })}>
            <div style={{ fontSize:11, color:G.muted, fontWeight:500, textTransform:"uppercase", letterSpacing:".05em" }}>Datos del cliente</div>
            {[
              { k:"nombre", l:"Nombre / Razón social", ph:"Ej: Corralón San Martín" },
              { k:"tipo",   l:"Tipo",                  ph:"Corralón / Arquitecto / Particular" },
              { k:"tel",    l:"Teléfono (opcional)",   ph:"" },
              { k:"dir",    l:"Dirección (opcional)",  ph:"" },
            ].map(f => (
              <div key={f.k}>
                <label style={{ fontSize:12, color:G.muted, display:"block", marginBottom:4, fontWeight:500 }}>{f.l}</label>
                <input value={cliente[f.k]} onChange={e => { setClienteSel(null); setCliente(prev => ({...prev,[f.k]:e.target.value})); }} placeholder={f.ph}
                  style={{ width:"100%", fontSize:14, padding:"9px 12px", border:`1px solid ${G.border}`, borderRadius:8 }} />
              </div>
            ))}
            <div>
              <label style={{ fontSize:12, color:G.muted, display:"block", marginBottom:6, fontWeight:500 }}>Validez</label>
              <div style={{ display:"flex", gap:8 }}>
                {[3,5,7,10].map(d => (
                  <button key={d} onClick={() => setValidez(d)} style={{ padding:"7px 14px", borderRadius:8, cursor:"pointer", fontSize:13, background: validez===d?G.text:"#fff", color: validez===d?"#fff":G.muted, border:`1px solid ${validez===d?G.text:G.border}` }}>{d} días</button>
                ))}
              </div>
            </div>
          </div>

          <button disabled={!cliente.nombre} onClick={() => setPaso(2)} style={{
            marginTop:20, width:"100%", padding:13, fontSize:14, fontWeight:600,
            background: cliente.nombre ? G.text : "#ddd", color: cliente.nombre ? "#fff" : G.hint,
            border:"none", borderRadius:10, cursor: cliente.nombre?"pointer":"default",
          }}>Siguiente — Agregar productos →</button>
        </div>
      )}

      {/* PASO 2: PRODUCTOS */}
      {paso === 2 && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:16 }}>
          <div>
            <div style={{ fontWeight:600, fontSize:16, marginBottom:14 }}>Seleccioná los productos</div>
            <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap" }}>
              <Pill active={!filtroProv} onClick={() => setFiltroProv(null)}>Todos</Pill>
              {proveedores.map(p => <Pill key={p.id} active={filtroProv===p.id} color={p.color} onClick={() => setFiltroProv(p.id)}>{p.short}</Pill>)}
            </div>
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar producto..." style={{ width:"100%", fontSize:13, padding:"9px 14px", border:`1px solid ${G.border}`, borderRadius:8, marginBottom:10 }} />
            <div style={card({ overflow:"hidden", maxHeight:460, overflowY:"auto" })}>
              {prodFiltrados.map(prod => {
                const p = getProv(prod.proveedorId);
                const pv = precioVenta(prod);
                const en = items.find(i => i.prodId === prod.id);
                return (
                  <div key={prod.id} className="row-hover" style={{ display:"flex", alignItems:"center", padding:"10px 14px", borderBottom:`1px solid ${G.border2}`, cursor:"pointer", background: en?"#f0f0ff":"transparent" }} onClick={() => agregar(prod)}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500 }}>{prod.descripcion}</div>
                      <div style={{ fontSize:11, color:G.muted, marginTop:2 }}>{prod.codigo} · {prod.medida}</div>
                    </div>
                    <div style={{ textAlign:"right", marginRight:12 }}>
                      <div style={{ fontSize:13, fontFamily:G.mono, fontWeight:600 }}>{fmtM(pv, p.moneda)}</div>
                      <div style={{ fontSize:10, color:G.hint }}>por {prod.unidad}</div>
                    </div>
                    <div style={{ width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background: en?G.accent:"#f0f0f0", color: en?"#fff":G.muted, fontSize:18 }}>{en?"✓":"+"}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel derecho */}
          <div>
            <div style={{ fontWeight:600, fontSize:15, marginBottom:14 }}>
              Para <span style={{ color:G.accent, fontFamily:G.mono, fontSize:13 }}>{cliente.nombre}</span>
            </div>
            <div style={card({ overflow:"hidden", marginBottom:12 })}>
              {items.length === 0 && <div style={{ padding:24, textAlign:"center", color:G.hint, fontSize:13 }}>Click en un producto para agregarlo</div>}
              {items.map(item => {
                const prod = productos.find(p => p.id === item.prodId);
                const p = getProv(prod.proveedorId);
                const pv = item.precioCustom ?? precioVenta(prod);
                return (
                  <div key={item.prodId} style={{ padding:"10px 14px", borderBottom:`1px solid ${G.border2}` }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                      <div style={{ flex:1, paddingRight:8 }}>
                        <div style={{ fontSize:12, fontWeight:500 }}>{prod.descripcion}</div>
                        <div style={{ fontSize:10, color:G.hint }}>{prod.medida}</div>
                      </div>
                      <button onClick={() => setItems(prev => prev.filter(i => i.prodId !== item.prodId))} style={{ background:"none", border:"none", cursor:"pointer", color:G.hint, fontSize:16 }}>×</button>
                    </div>
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <input type="number" min="1" value={item.cantidad} onChange={e => setCantidad(item.prodId, e.target.value)}
                        style={{ width:52, fontSize:13, padding:"4px 6px", border:`1px solid ${G.border}`, borderRadius:6, fontFamily:G.mono, textAlign:"center" }} />
                      <span style={{ fontSize:12, color:G.muted }}>×</span>
                      <input type="text" value={item.precioCustom !== null ? item.precioCustom : pv.toFixed(p.moneda===MONEDA.USD?2:0)} onChange={e => setPrecioC(item.prodId, e.target.value)}
                        style={{ width:80, fontSize:12, padding:"4px 6px", border:`1px solid ${G.border}`, borderRadius:6, fontFamily:G.mono, color: item.precioCustom!==null?G.accent:G.text }} />
                      <span style={{ fontSize:11, color:G.hint }}>{p.moneda}</span>
                      <span style={{ marginLeft:"auto", fontSize:13, fontFamily:G.mono, fontWeight:600 }}>{fmtM(pv*item.cantidad, p.moneda)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Flete */}
            <div style={card({ padding:14, marginBottom:12 })}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom: flete.incluir?12:0 }}>
                <input type="checkbox" id="flete" checked={flete.incluir} onChange={e => setFlete(f => ({...f, incluir:e.target.checked}))} style={{ width:16, height:16, cursor:"pointer" }} />
                <label htmlFor="flete" style={{ fontSize:13, fontWeight:500, cursor:"pointer" }}>Incluir flete</label>
              </div>
              {flete.incluir && (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  <div>
                    <label style={{ fontSize:11, color:G.muted, display:"block", marginBottom:4 }}>Descripción</label>
                    <input value={flete.descripcion} onChange={e => setFlete(f => ({...f, descripcion:e.target.value}))} style={{ width:"100%", fontSize:13, padding:"6px 10px", border:`1px solid ${G.border}`, borderRadius:6 }} />
                  </div>
                  <div>
                    <label style={{ fontSize:11, color:G.muted, display:"block", marginBottom:4 }}>Monto $</label>
                    <input type="number" value={flete.monto} onChange={e => setFlete(f => ({...f, monto:e.target.value}))} placeholder="0" style={{ width:"100%", fontSize:13, padding:"6px 10px", border:`1px solid ${G.border}`, borderRadius:6, fontFamily:G.mono }} />
                  </div>
                </div>
              )}
            </div>

            {/* Totales */}
            <div style={{ background:"#f8f7f4", borderRadius:10, padding:14, marginBottom:14 }}>
              {subtotalARS > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6 }}>
                  <span style={{ color:G.muted }}>Subtotal ARS</span>
                  <span style={{ fontFamily:G.mono }}>{fmtARS(subtotalARS)}</span>
                </div>
              )}
              {subtotalUSD > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6 }}>
                  <span style={{ color:G.muted }}>Subtotal USD</span>
                  <span style={{ fontFamily:G.mono }}>USD {subtotalUSD.toFixed(2)}</span>
                </div>
              )}
              {flete.incluir && fleteNum > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6 }}>
                  <span style={{ color:G.muted }}>{flete.descripcion}</span>
                  <span style={{ fontFamily:G.mono }}>{fmtARS(fleteNum)}</span>
                </div>
              )}
              {(subtotalARS > 0 || flete.incluir) && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:15, fontWeight:600, borderTop:`1px solid #e0e0d8`, paddingTop:10, marginTop:6 }}>
                  <span>Total ARS</span>
                  <span style={{ fontFamily:G.mono, color:G.accent }}>{fmtARS(totalARS)}</span>
                </div>
              )}
              {subtotalUSD > 0 && (
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:15, fontWeight:600, marginTop:4 }}>
                  <span>Total USD</span>
                  <span style={{ fontFamily:G.mono, color:"#0ea5e9" }}>USD {subtotalUSD.toFixed(2)}</span>
                </div>
              )}
            </div>

            <button disabled={items.length===0} onClick={() => setPaso(3)} style={{
              width:"100%", padding:12, fontSize:14, fontWeight:600, borderRadius:10, border:"none",
              background: items.length>0?G.text:"#ddd", color: items.length>0?"#fff":G.hint, cursor: items.length>0?"pointer":"default",
            }}>Ver vista previa →</button>
          </div>
        </div>
      )}

      {/* PASO 3: VISTA PREVIA */}
      {paso === 3 && (
        <div>
          <div className="no-print" style={{ display:"flex", gap:10, marginBottom:20, alignItems:"center" }}>
            <button onClick={() => setPaso(2)} style={{ fontSize:13, padding:"8px 16px", border:`1px solid ${G.border}`, borderRadius:8, background:"#fff", cursor:"pointer" }}>← Volver a editar</button>
            <button onClick={() => window.print()} style={{ fontSize:13, padding:"8px 20px", border:"none", borderRadius:8, background:G.text, color:"#fff", cursor:"pointer", fontWeight:600 }}>Imprimir / Guardar PDF</button>
            <button onClick={guardar} style={{ fontSize:13, padding:"8px 20px", border:`1px solid ${G.accent}`, borderRadius:8, background:"#fff", color:G.accent, cursor:"pointer", fontWeight:600 }}>Guardar en la app</button>
            <span style={{ marginLeft:"auto", fontSize:12, color:G.muted }}>Se puede compartir por WhatsApp o Email</span>
          </div>

          {/* Documento */}
          <div className="print-area" style={{ background:"#fff", borderRadius:12, border:`1px solid ${G.border}`, padding:"40px 48px", maxWidth:720, margin:"0 auto" }}>
            {/* Encabezado */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:32, paddingBottom:24, borderBottom:"2px solid #1a1a1a" }}>
              <div>
                <div style={{ fontSize:24, fontWeight:700, letterSpacing:"-.5px", marginBottom:4 }}>{VENDEDOR}</div>
                <div style={{ fontSize:13, color:"#666" }}>Materiales de construcción</div>
                <div style={{ fontSize:12, color:"#888", marginTop:4 }}>{TEL}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:11, color:"#888", textTransform:"uppercase", letterSpacing:".08em", marginBottom:4 }}>Presupuesto</div>
                <div style={{ fontSize:20, fontWeight:700, fontFamily:G.mono, color:G.accent }}>{nro}</div>
                <div style={{ fontSize:12, color:"#888", marginTop:6 }}>Fecha: {fecha}</div>
                <div style={{ fontSize:12, color:"#888" }}>Válido hasta: {diasHasta(validez)}</div>
              </div>
            </div>

            {/* Cliente */}
            <div style={{ marginBottom:28 }}>
              <div style={{ fontSize:11, color:"#888", textTransform:"uppercase", letterSpacing:".08em", marginBottom:8 }}>Para</div>
              <div style={{ fontSize:16, fontWeight:600 }}>{cliente.nombre}</div>
              {cliente.tipo && <div style={{ fontSize:13, color:"#666" }}>{cliente.tipo}</div>}
              {cliente.tel  && <div style={{ fontSize:13, color:"#666" }}>Tel: {cliente.tel}</div>}
              {cliente.dir  && <div style={{ fontSize:13, color:"#666" }}>{cliente.dir}</div>}
            </div>

            {/* Tabla */}
            <table style={{ width:"100%", borderCollapse:"collapse", marginBottom:16 }}>
              <thead>
                <tr style={{ background:"#1a1a1a", color:"#fff" }}>
                  {["Descripción","Medida","Cant.","Precio unit.","Total"].map((h,i) => (
                    <th key={h} style={{ padding:"9px 12px", fontSize:11, fontWeight:600, textAlign: i>=2?"right":"left", textTransform:"uppercase", letterSpacing:".05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const prod = productos.find(p => p.id === item.prodId);
                  const p = getProv(prod.proveedorId);
                  const pv = item.precioCustom ?? precioVenta(prod);
                  return (
                    <tr key={item.prodId} style={{ background: idx%2===0?"#fff":"#f8f7f4", borderBottom:"1px solid #f0f0ec" }}>
                      <td style={{ padding:"10px 12px", fontSize:13, fontWeight:500 }}>{prod.descripcion}</td>
                      <td style={{ padding:"10px 12px", fontSize:12, color:"#666" }}>{prod.medida}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, textAlign:"right", fontFamily:G.mono }}>{item.cantidad}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, textAlign:"right", fontFamily:G.mono }}>{fmtM(pv, p.moneda)}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, textAlign:"right", fontFamily:G.mono, fontWeight:600 }}>{fmtM(pv*item.cantidad, p.moneda)}</td>
                    </tr>
                  );
                })}
                {flete.incluir && fleteNum > 0 && (
                  <tr style={{ background:"#fff", borderBottom:"1px solid #f0f0ec" }}>
                    <td style={{ padding:"10px 12px", fontSize:13, fontStyle:"italic", color:"#555" }}>{flete.descripcion}</td>
                    <td colSpan={3} style={{ padding:"10px 12px" }}></td>
                    <td style={{ padding:"10px 12px", fontSize:13, textAlign:"right", fontFamily:G.mono, fontWeight:600 }}>{fmtARS(fleteNum)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totales */}
            <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:28 }}>
              <div style={{ minWidth:280 }}>
                {subtotalARS > 0 && (
                  <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", fontSize:13, borderBottom:"1px solid #f0f0ec" }}>
                    <span style={{ color:"#666" }}>Subtotal ARS</span>
                    <span style={{ fontFamily:G.mono }}>{fmtARS(subtotalARS)}</span>
                  </div>
                )}
                {flete.incluir && fleteNum > 0 && (
                  <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", fontSize:13, borderBottom:"1px solid #f0f0ec" }}>
                    <span style={{ color:"#666" }}>{flete.descripcion}</span>
                    <span style={{ fontFamily:G.mono }}>{fmtARS(fleteNum)}</span>
                  </div>
                )}
                {(subtotalARS > 0 || (flete.incluir && fleteNum > 0)) && (
                  <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0 6px", fontSize:16, fontWeight:700 }}>
                    <span>Total ARS</span>
                    <span style={{ fontFamily:G.mono, color:G.accent }}>{fmtARS(totalARS)}</span>
                  </div>
                )}
                {subtotalUSD > 0 && (
                  <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", fontSize:16, fontWeight:700 }}>
                    <span>Total USD</span>
                    <span style={{ fontFamily:G.mono, color:"#0ea5e9" }}>USD {subtotalUSD.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pie */}
            <div style={{ borderTop:"1px solid #e8e8e4", paddingTop:18, display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
              <div style={{ fontSize:11, color:"#aaa", maxWidth:360 }}>
                Precios sujetos a variación sin previo aviso. El pago confirma y congela los valores indicados. Presupuesto válido por {validez} días desde la fecha de emisión.
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:12, color:"#888", marginBottom:20 }}>Firma y aclaración</div>
                <div style={{ width:160, borderTop:"1px solid #888", paddingTop:6, fontSize:11, color:"#aaa", textAlign:"center" }}>{VENDEDOR}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NuevoPresupuesto;