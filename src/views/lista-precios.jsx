import { useState, useMemo } from "react";
import { G, MONEDA, fmtARS, fmtM, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';

export function Listas({ proveedores, setProveedores, productos, setProductos, getProv, precioVenta, theme, showToast, crearProveedor, editarProveedor, eliminarProveedor, crearProducto, editarProducto, eliminarProducto, asignarGrupo }) {
  const [tab, setTab] = useState("proveedores");
  const [filtroP, setFiltroP] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [editMargen, setEditMargen] = useState(null);
  const [nuevoMargen, setNuevoMargen] = useState("");
  const [ajDir, setAjDir] = useState("subir");
  const [ajPorc, setAjPorc] = useState("");
  const [ajTarget, setAjTarget] = useState(null);
  const [showNuevoProv, setShowNuevoProv] = useState(false);
  const [nuevoProv, setNuevoProv] = useState({ nombre:"", short:"", contacto:"", margen:"10", tipo:"margen", moneda:"ARS", vigencia:"", categoria:"", color:"#6366f1" });
  const [editProv, setEditProv] = useState(null);
  const [showNuevoProd, setShowNuevoProd] = useState(false);
  const [nuevoProd, setNuevoProd] = useState({ proveedorId:"", codigo:"", descripcion:"", medida:"", precioFabrica:"", unidad:"unidad", grupo:"" });
  
  // Editar producto completo
  const [editProd, setEditProd] = useState(null);

  const prodFiltrados = useMemo(() => {
    let base = filtroP ? productos.filter(p => p.proveedorId === filtroP) : productos;
    if (busqueda) { const q = busqueda.toLowerCase(); base = base.filter(p => p.descripcion.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q) || (p.grupo && p.grupo.toLowerCase().includes(q))); }
    return base;
  }, [productos, filtroP, busqueda]);

  // Mapa de comparación por grupo
  const grupoMap = useMemo(() => {
    const map = {};
    productos.forEach(prod => {
      if (!prod.grupo) return;
      const p = getProv(prod.proveedorId);
      if (!p) return;
      const pv = p.tipo === "comision" ? prod.precioFabrica : prod.precioFabrica * (1 + p.margen / 100);
      if (!map[prod.grupo]) map[prod.grupo] = [];
      map[prod.grupo].push({ id: prod.id, precioVenta: pv });
    });
    Object.keys(map).forEach(g => {
      if (map[g].length < 2) { delete map[g]; return; }
      const min = Math.min(...map[g].map(x => x.precioVenta));
      map[g].forEach(x => { x.esMejor = x.precioVenta === min; });
    });
    return map;
  }, [productos, proveedores]);

  const getPriceTag = (prod) => {
    if (!prod.grupo || !grupoMap[prod.grupo]) return null;
    const entry = grupoMap[prod.grupo].find(x => x.id === prod.id);
    if (!entry) return null;
    if (entry.esMejor) return { label: "Mejor precio", bg: "#dcfce7", color: "#166534" };
    return { label: "Más caro", bg: "#fee2e2", color: "#991b1b" };
  };

  const gruposExistentes = useMemo(() => {
    const set = new Set();
    productos.forEach(p => { if (p.grupo) set.add(p.grupo); });
    return [...set].sort();
  }, [productos]);

  const guardarMargen = (id) => {
    const v = parseFloat(nuevoMargen); if (isNaN(v) || v < 0) return;
    setProveedores(prev => prev.map(p => p.id === id ? { ...p, margen: v } : p));
    setEditMargen(null); showToast("Margen actualizado");
  };

  const aplicarAjuste = () => {
    const p = parseFloat(ajPorc); if (isNaN(p) || p <= 0) return;
    const factor = ajDir === "subir" ? 1 + p/100 : 1 - p/100;
    setProductos(prev => prev.map(prod => {
      if (ajTarget && prod.proveedorId !== ajTarget) return prod;
      return { ...prod, precioFabrica: prod.precioFabrica * factor };
    }));
    showToast(`${ajDir === "subir" ? "+" : "-"}${p}% aplicado a ${ajTarget ? proveedores.find(x => x.id === ajTarget)?.short : "todas las listas"}`);
    setAjPorc("");
  };

  // Proveedores CRUD
  const guardarNuevoProv = async () => {
    if (!nuevoProv.nombre || !nuevoProv.short) return showToast("Completá nombre y abreviatura", "error");
    try { await crearProveedor({ ...nuevoProv, margen: parseFloat(nuevoProv.margen) || 0 }); showToast("Proveedor creado"); setShowNuevoProv(false); setNuevoProv({ nombre:"", short:"", contacto:"", margen:"10", tipo:"margen", moneda:"ARS", vigencia:"", categoria:"", color:"#6366f1" }); }
    catch (err) { showToast("Error: " + err.message, "error"); }
  };
  const guardarEditProv = async () => {
    if (!editProv?.nombre || !editProv?.short) return showToast("Completá nombre y abreviatura", "error");
    try { await editarProveedor(editProv.id, { ...editProv, margen: parseFloat(editProv.margen) || 0 }); showToast("Proveedor actualizado"); setEditProv(null); }
    catch (err) { showToast("Error: " + err.message, "error"); }
  };
  const confirmarEliminarProv = async (prov) => {
    const cant = productos.filter(x => x.proveedorId === prov.id).length;
    if (window.confirm(`¿Eliminar "${prov.nombre}"?\n\nSe eliminarán también sus ${cant} productos.`)) {
      try { await eliminarProveedor(prov.id); showToast("Proveedor eliminado"); setEditProv(null); }
      catch (err) { showToast("Error: " + err.message, "error"); }
    }
  };

  // Productos CRUD
  const guardarNuevoProd = async () => {
    if (!nuevoProd.proveedorId || !nuevoProd.codigo || !nuevoProd.descripcion || !nuevoProd.precioFabrica) return showToast("Completá proveedor, código, descripción y precio", "error");
    try {
      await crearProducto({ ...nuevoProd, proveedorId: parseInt(nuevoProd.proveedorId), precioFabrica: parseFloat(nuevoProd.precioFabrica.toString().replace(",",".")), grupo: nuevoProd.grupo.trim() || null });
      showToast("Producto creado"); setShowNuevoProd(false); setNuevoProd({ proveedorId:"", codigo:"", descripcion:"", medida:"", precioFabrica:"", unidad:"unidad", grupo:"" });
    } catch (err) { showToast("Error: " + err.message, "error"); }
  };
  const guardarEditProd = async () => {
    if (!editProd?.codigo || !editProd?.descripcion || !editProd?.precioFabrica) return showToast("Completá código, descripción y precio", "error");
    try {
      await editarProducto(editProd.id, {
        proveedorId: parseInt(editProd.proveedorId),
        codigo: editProd.codigo,
        descripcion: editProd.descripcion,
        medida: editProd.medida,
        precioFabrica: parseFloat(editProd.precioFabrica.toString().replace(",",".")),
        unidad: editProd.unidad,
        grupo: editProd.grupo?.trim() || null,
      });
      showToast("Producto actualizado"); setEditProd(null);
    } catch (err) { showToast("Error: " + err.message, "error"); }
  };
  const confirmarEliminarProd = async (prod) => {
    if (window.confirm(`¿Eliminar "${prod.descripcion}"?\n\nEsta acción no se puede deshacer.`)) {
      try { await eliminarProducto(prod.id); showToast("Producto eliminado"); setEditProd(null); }
      catch (err) { showToast("Error: " + err.message, "error"); }
    }
  };

  const inputStyle = { width:"100%", fontSize:13, padding:"8px 12px", border:`1px solid ${theme.border}`, borderRadius:8, background:theme.white, color:theme.text };
  const btnStyle = (bg, color, extra = {}) => ({ padding:"8px 16px", fontSize:12, fontWeight:600, cursor:"pointer", background:bg, color, border:"none", borderRadius:6, ...extra });

  // Form reutilizable proveedor
  const ProveedorForm = ({ data, setData, onGuardar, onCancelar, titulo, onEliminar }) => (
    <div style={{ ...card(theme, { padding:20, marginBottom:16 }) }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontWeight:500, fontSize:14 }}>{titulo}</div>
        <button onClick={onCancelar} style={btnStyle(theme.border, theme.text)}>✕ Cancelar</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        {[{k:"nombre",l:"Nombre *",ph:"Ej: Mallas SIMAS"},{k:"short",l:"Abreviatura *",ph:"Ej: SIMAS"},{k:"categoria",l:"Categoría",ph:"Ej: Mallas"},{k:"contacto",l:"Contacto",ph:"Tel o email"}].map(f => (
          <div key={f.k}><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>{f.l}</label>
          <input value={data[f.k]} onChange={e => setData(p => ({...p, [f.k]:e.target.value}))} placeholder={f.ph} style={inputStyle} /></div>
        ))}
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Margen %</label>
        <input type="number" value={data.margen} onChange={e => setData(p => ({...p, margen:e.target.value}))} style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Tipo</label>
        <select value={data.tipo} onChange={e => setData(p => ({...p, tipo:e.target.value}))} style={inputStyle}><option value="margen">Margen</option><option value="comision">Comisión</option></select></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Moneda</label>
        <select value={data.moneda} onChange={e => setData(p => ({...p, moneda:e.target.value}))} style={inputStyle}><option value="ARS">ARS</option><option value="USD">USD</option></select></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Vigencia</label>
        <input value={data.vigencia} onChange={e => setData(p => ({...p, vigencia:e.target.value}))} placeholder="Ej: Vigente" style={inputStyle} /></div>
      </div>
      <div style={{ display:"flex", gap:8, marginTop:14 }}>
        <button onClick={onGuardar} style={btnStyle(theme.accent, "#fff")}>Guardar</button>
        {onEliminar && <button onClick={onEliminar} style={btnStyle("#dc2626", "#fff")}>🗑️ Eliminar proveedor</button>}
      </div>
    </div>
  );

  // Form reutilizable producto
  const ProductoForm = ({ data, setData, onGuardar, onCancelar, titulo, onEliminar }) => (
    <div style={{ ...card(theme, { padding:20, marginBottom:14 }) }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontWeight:500, fontSize:14 }}>{titulo}</div>
        <button onClick={onCancelar} style={btnStyle(theme.border, theme.text)}>✕ Cancelar</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Proveedor *</label>
        <select value={data.proveedorId} onChange={e => setData(p => ({...p, proveedorId:e.target.value}))} style={inputStyle}>
          <option value="">Seleccionar...</option>
          {proveedores.map(p => <option key={p.id} value={p.id}>{p.short} – {p.nombre}</option>)}
        </select></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Código *</label>
        <input value={data.codigo} onChange={e => setData(p => ({...p, codigo:e.target.value}))} placeholder="Ej: SER1-100" style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Descripción *</label>
        <input value={data.descripcion} onChange={e => setData(p => ({...p, descripcion:e.target.value}))} placeholder="Ej: Vigueta Serie 1" style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Medida</label>
        <input value={data.medida} onChange={e => setData(p => ({...p, medida:e.target.value}))} placeholder="Ej: 1,00 mts" style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Precio fábrica *</label>
        <input value={data.precioFabrica} onChange={e => setData(p => ({...p, precioFabrica:e.target.value}))} placeholder="Ej: 4750" style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Unidad</label>
        <input value={data.unidad} onChange={e => setData(p => ({...p, unidad:e.target.value}))} placeholder="unidad / bolsa / m³" style={inputStyle} /></div>
        <div><label style={{ fontSize:11, color:theme.muted, display:"block", marginBottom:4 }}>Grupo comparación</label>
        <input value={data.grupo || ""} onChange={e => setData(p => ({...p, grupo:e.target.value}))} placeholder="Ej: cemento-25" list="grupos-list" style={inputStyle} /></div>
      </div>
      <div style={{ display:"flex", gap:8, marginTop:14 }}>
        <button onClick={onGuardar} style={btnStyle(theme.accent, "#fff")}>Guardar</button>
        {onEliminar && <button onClick={onEliminar} style={btnStyle("#dc2626", "#fff")}>🗑️ Eliminar producto</button>}
      </div>
    </div>
  );

  return (
    <div style={{ padding:"28px 32px" }}>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22, fontWeight:600, marginBottom:2 }}>Listas de precios</div>
        <div style={{ fontSize:13, color:theme.muted }}>{proveedores.length} proveedores · {productos.length} productos</div>
      </div>

      <div style={{ display:"flex", gap:0, borderBottom:`1px solid ${theme.border}`, marginBottom:20 }}>
        {[["proveedores","Proveedores"],["productos","Productos"],["ajuste","Ajuste masivo"]].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ padding:"9px 18px", border:"none", background:"none", cursor:"pointer", fontSize:13, color:tab===k?theme.text:theme.muted, fontWeight:tab===k?500:400, borderBottom:tab===k?`2px solid ${theme.accent}`:"2px solid transparent", marginBottom:-1 }}>{l}</button>
        ))}
      </div>

      {/* PROVEEDORES */}
      {tab === "proveedores" && (
        <div>
          <div style={{ marginBottom:14 }}>
            <button onClick={() => { setShowNuevoProv(!showNuevoProv); setEditProv(null); }} style={btnStyle(showNuevoProv?theme.border:theme.text, showNuevoProv?theme.text:"#fff")}>
              {showNuevoProv ? "✕ Cancelar" : "+ Nuevo proveedor"}
            </button>
          </div>
          {showNuevoProv && <ProveedorForm data={nuevoProv} setData={setNuevoProv} onGuardar={guardarNuevoProv} onCancelar={() => setShowNuevoProv(false)} titulo="Nuevo proveedor" />}
          {editProv && <ProveedorForm data={editProv} setData={setEditProv} onGuardar={guardarEditProv} onCancelar={() => setEditProv(null)} titulo={`Editar: ${editProv.nombre}`} onEliminar={() => confirmarEliminarProv(editProv)} />}

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(270px,1fr))", gap:14 }}>
            {proveedores.map((p) => {
              const cant = productos.filter(x => x.proveedorId === p.id).length;
              return (
                <div key={p.id} className="card-hover" style={{ background:theme.white, border:`1px solid ${theme.border}`, borderRadius:12, padding:"18px 20px", borderLeft:`4px solid ${p.color}`, transition:"box-shadow .15s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <div style={{ cursor:"pointer", flex:1 }} onClick={() => { setTab("productos"); setFiltroP(p.id); }}>
                      <div style={{ fontWeight:600, fontSize:14, marginBottom:4 }}>{p.nombre}</div>
                      <span style={{ fontSize:11, background:theme.bg, padding:"2px 8px", borderRadius:20, color:theme.muted }}>{p.categoria}</span>
                    </div>
                    <div style={{ textAlign:"right", fontSize:11, color:theme.muted }}>
                      <div>Vigencia</div><div style={{ fontWeight:500, color:theme.text, marginTop:2 }}>{p.vigencia}</div>
                    </div>
                  </div>
                  {p.contacto && <div style={{ fontSize:11, color:theme.muted, marginBottom:10 }}>{p.contacto}</div>}
                  <div style={{ display:"flex", justifyContent:"space-between", borderTop:`1px solid ${theme.border2}`, paddingTop:10, marginTop:6 }}>
                    <div>
                      <div style={{ fontSize:11, color:theme.muted }}>{p.tipo === "margen" ? "Margen" : "Comisión"}</div>
                      {editMargen === p.id ? (
                        <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:4 }} onClick={e => e.stopPropagation()}>
                          <input autoFocus value={nuevoMargen} onChange={e => setNuevoMargen(e.target.value)} onKeyDown={e => e.key==="Enter"&&guardarMargen(p.id)} style={{ width:52, fontSize:13, padding:"3px 6px", border:`1px solid ${theme.accent}`, borderRadius:6, fontFamily:theme.mono }} />
                          <span style={{ fontSize:12 }}>%</span>
                          <button onClick={() => guardarMargen(p.id)} style={btnStyle(theme.accent, "#fff")}>OK</button>
                        </div>
                      ) : (
                        <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:2 }}>
                          <span style={{ fontWeight:600, fontSize:17, fontFamily:theme.mono, color:p.color }}>{p.margen}%</span>
                          <button onClick={e => { e.stopPropagation(); setEditMargen(p.id); setNuevoMargen(String(p.margen)); }} style={btnStyle("transparent", theme.hint)}>editar</button>
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign:"right" }}><div style={{ fontSize:11, color:theme.muted }}>Moneda</div><div style={{ fontWeight:600, fontSize:13, fontFamily:theme.mono }}>{p.moneda}</div></div>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:10 }}>
                    <span style={{ fontSize:12, color:theme.accent, fontWeight:500, cursor:"pointer" }} onClick={() => { setTab("productos"); setFiltroP(p.id); }}>{cant} productos →</span>
                    <button onClick={(e) => { e.stopPropagation(); setEditProv({...p, margen:String(p.margen)}); setShowNuevoProv(false); }} style={btnStyle(theme.white, theme.text, {border:`1px solid ${theme.border}`})}>✏️ Editar</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PRODUCTOS */}
      {tab === "productos" && (
        <div>
          <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              <Pill active={!filtroP} onClick={() => setFiltroP(null)}>Todos</Pill>
              {proveedores.map(p => <Pill key={p.id} active={filtroP===p.id} color={p.color} onClick={() => setFiltroP(p.id)}>{p.short}</Pill>)}
            </div>
            <button onClick={() => { setShowNuevoProd(!showNuevoProd); setEditProd(null); }} style={btnStyle(showNuevoProd?theme.border:theme.accent, showNuevoProd?theme.text:"#fff")}>
              {showNuevoProd ? "✕ Cancelar" : "+ Nuevo producto"}
            </button>
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar..." style={{ marginLeft:"auto", fontSize:13, padding:"7px 12px", border:`1px solid ${theme.border}`, borderRadius:8, width:200, background:theme.white, color:theme.text }} />
          </div>

          <datalist id="grupos-list">{gruposExistentes.map(g => <option key={g} value={g} />)}</datalist>

          {showNuevoProd && (
            <ProductoForm data={nuevoProd} setData={setNuevoProd} onGuardar={guardarNuevoProd} onCancelar={() => setShowNuevoProd(false)} titulo="Nuevo producto" />
          )}

          {editProd && (
            <ProductoForm data={editProd} setData={setEditProd} onGuardar={guardarEditProd} onCancelar={() => setEditProd(null)} titulo={`Editar: ${editProd.descripcion}`} onEliminar={() => confirmarEliminarProd(editProd)} />
          )}

          <div style={{ background:theme.white, border:`1px solid ${theme.border}`, borderRadius:12, overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:theme.bg, borderBottom:`1px solid ${theme.border}` }}>
                  {["Código","Descripción","Medida","Precio fábrica","Precio venta","Grupo","Proveedor",""].map((h,i) => (
                    <th key={i} style={{ padding:"9px 14px", textAlign:"left", fontWeight:500, color:theme.muted, fontSize:11, textTransform:"uppercase", letterSpacing:".05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prodFiltrados.map((prod, i) => {
                  const p = getProv(prod.proveedorId);
                  if (!p) return null;
                  const pv = precioVenta(prod);
                  const tag = getPriceTag(prod);
                  return (
                    <tr key={prod.id} className="row-hover" style={{ borderBottom:`1px solid ${theme.border2}`, background:i%2===0?theme.white:theme.bg }}>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono, fontSize:11, color:theme.muted }}>{prod.codigo}</td>
                      <td style={{ padding:"9px 14px", fontWeight:500 }}>{prod.descripcion}</td>
                      <td style={{ padding:"9px 14px", color:theme.muted, fontSize:12 }}>{prod.medida}</td>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono }}>{fmtM(prod.precioFabrica, p.moneda)}</td>
                      <td style={{ padding:"9px 14px", fontFamily:theme.mono, fontWeight:600 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          {p.tipo==="comision" ? <span style={{ fontSize:11, color:"#10b981" }}>comisión</span> : fmtM(pv, p.moneda)}
                          {tag && <span style={{ fontSize:9, padding:"2px 6px", borderRadius:10, background:tag.bg, color:tag.color, fontWeight:600, whiteSpace:"nowrap" }}>{tag.label}</span>}
                        </div>
                      </td>
                      <td style={{ padding:"9px 14px" }}>
                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background:prod.grupo?theme.accent+"18":theme.bg, color:prod.grupo?theme.accent:theme.hint }}>{prod.grupo || "—"}</span>
                      </td>
                      <td style={{ padding:"9px 14px" }}>
                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:20, background:p.color+"18", color:p.color, fontWeight:500 }}>{p.short}</span>
                      </td>
                      <td style={{ padding:"9px 14px" }}>
                        <button onClick={() => { setEditProd({ ...prod, precioFabrica: String(prod.precioFabrica), proveedorId: String(prod.proveedorId) }); setShowNuevoProd(false); }} style={btnStyle(theme.bg, theme.text)}>✏️ Editar</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {prodFiltrados.length === 0 && <div style={{ padding:32, textAlign:"center", color:theme.hint }}>Sin resultados</div>}
          </div>
          <div style={{ marginTop:8, fontSize:12, color:theme.hint }}>{prodFiltrados.length} productos</div>
        </div>
      )}

      {/* AJUSTE MASIVO */}
      {tab === "ajuste" && (
        <div style={{ maxWidth:520 }}>
          <div style={{ background:theme.white, border:`1px solid ${theme.border}`, borderRadius:12, padding:24, marginBottom:16 }}>
            <div style={{ fontWeight:500, fontSize:15, marginBottom:20 }}>Ajuste masivo de precios de fábrica</div>
            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Aplicar a</label>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
              <Pill active={!ajTarget} onClick={() => setAjTarget(null)}>Todas las listas</Pill>
              {proveedores.map(p => <Pill key={p.id} active={ajTarget===p.id} color={p.color} onClick={() => setAjTarget(p.id)}>{p.short}</Pill>)}
            </div>
            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Dirección</label>
            <div style={{ display:"flex", gap:8, marginBottom:20 }}>
              {[["subir","↑ Subir","#6366f1"],["bajar","↓ Bajar","#ef4444"]].map(([k,l,c]) => (
                <button key={k} onClick={() => setAjDir(k)} style={{ padding:"8px 20px", borderRadius:8, cursor:"pointer", background:ajDir===k?c:theme.white, color:ajDir===k?"#fff":theme.muted, border:`1px solid ${ajDir===k?c:theme.border}`, fontSize:13, fontWeight:500 }}>{l}</button>
              ))}
            </div>
            <label style={{ fontSize:12, color:theme.muted, display:"block", marginBottom:8, fontWeight:500 }}>Porcentaje</label>
            <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:24 }}>
              <input type="number" value={ajPorc} onChange={e => setAjPorc(e.target.value)} placeholder="ej: 15" style={{ fontSize:24, fontFamily:theme.mono, fontWeight:600, width:100, padding:"8px 12px", border:`1.5px solid ${theme.border}`, borderRadius:8, background:theme.white, color:theme.text }} />
              <span style={{ fontSize:22, color:theme.hint, fontFamily:theme.mono }}>%</span>
              {ajPorc && !isNaN(parseFloat(ajPorc)) && <div style={{ fontSize:12, color:theme.muted, background:theme.bg, padding:"8px 12px", borderRadius:8 }}>$10.000 → {fmtARS(10000*(ajDir==="subir"?1+parseFloat(ajPorc)/100:1-parseFloat(ajPorc)/100))}</div>}
            </div>
            <button onClick={aplicarAjuste} disabled={!ajPorc} style={{ width:"100%", padding:12, fontSize:14, fontWeight:600, borderRadius:8, border:"none", cursor:ajPorc?"pointer":"default", background:ajPorc?theme.text:theme.border, color:ajPorc?"#fff":theme.hint }}>
              Aplicar {ajPorc?`${ajDir==="subir"?"+":"-"}${ajPorc}%`:""} a {ajTarget?proveedores.find(p=>p.id===ajTarget)?.short:"todas las listas"}
            </button>
          </div>
          <div style={{ background:theme.white, border:`1px solid ${theme.border}`, borderRadius:12, padding:20 }}>
            <div style={{ fontWeight:500, fontSize:14, marginBottom:14 }}>Resumen actual</div>
            {proveedores.map(p => (
              <div key={p.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:`1px solid ${theme.border2}` }}>
                <div><div style={{ fontWeight:500, fontSize:13 }}>{p.short}</div><div style={{ fontSize:11, color:theme.muted }}>{p.categoria}</div></div>
                <div style={{ textAlign:"right" }}><div style={{ fontSize:12, color:theme.muted }}>{productos.filter(x => x.proveedorId === p.id).length} productos</div><div style={{ fontSize:13, fontFamily:theme.mono, color:theme.text }}>{p.margen}% {p.tipo==="margen"?"margen":"comisión"}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Listas;