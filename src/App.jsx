import { useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useAPI, setAuthToken } from "./hooks/useAPI";
import { G, BADGE, showToast as showToastUtil } from "./utils/globals.js";
import { Dashboard } from "./views/dashboard.jsx";
import { Listas } from "./views/lista-precios.jsx";
import { ListaPresupuestos } from "./views/presupuestos.jsx";
import { NuevoPresupuesto } from "./views/nuevo-presupuesto.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { LoginScreen } from "./components/LoginScreen.jsx";

export default function App() {
  const auth = useAuth();

  if (auth.loading) {
    return (
      <div style={{ fontFamily:"'DM Sans',sans-serif", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#f8f7f4", color:"#1a1a1a" }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:24, fontWeight:600, marginBottom:8 }}>Corralito App</div>
          <div style={{ fontSize:14, color:"#888" }}>Cargando...</div>
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <LoginScreen renderGoogleButton={auth.renderGoogleButton} error={auth.error} />;
  }

  setAuthToken(auth.token);
  return <AppContent user={auth.user} logout={auth.logout} />;
}

function AppContent({ user, logout }) {
  const [seccion, setSeccion] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const {
    proveedores, setProveedores,
    productos, setProductos,
    presupuestos, setPresupuestos,
    clientes, guardarPresupuesto,
    crearProveedor, editarProveedor, eliminarProveedor,
    crearProducto, eliminarProducto,
    loading, error,
  } = useAPI();

  const theme = G;
  const badges = BADGE;
  const showToast = (msg, tipo = "ok") => showToastUtil(setToast, msg, tipo);
  const getProv = (id) => proveedores.find((p) => p.id === id);
  const precioVenta = (prod) => {
    const p = getProv(prod.proveedorId);
    if (!p) return prod.precioFabrica;
    return p.tipo === "comision" ? prod.precioFabrica : prod.precioFabrica * (1 + p.margen / 100);
  };

  const navegar = (sec) => { setSeccion(sec); setMenuOpen(false); };

  if (loading) {
    return (
      <div style={{ fontFamily:"'DM Sans',sans-serif", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#f8f7f4", color:"#1a1a1a" }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:24, fontWeight:600, marginBottom:8 }}>Corralito App</div>
          <div style={{ fontSize:14, color:"#888" }}>Conectando con el servidor...</div>
          {error && <div style={{ marginTop:16, padding:"12px 20px", background:"#fee2e2", color:"#991b1b", borderRadius:8, fontSize:13 }}>Error: {error}</div>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily:theme.sans, minHeight:"100vh", background:theme.bg, color:theme.text }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
      <style>{`
        @media print { .no-print { display: none !important; } body { background: white; } }
        * { box-sizing: border-box; }
        input, button, select { font-family: inherit; }
        .row-hover:hover { background: #f8f7f4 !important; }
        .card-hover:hover { box-shadow: 0 4px 16px rgba(0,0,0,.07); }
        @media (min-width: 769px) { .mobile-header { display: none !important; } .sidebar-overlay { display: none !important; } .sidebar { transform: translateX(0) !important; } .main-content { margin-left: 240px !important; } }
        @media (max-width: 768px) { .sidebar { transform: translateX(-100%); } .sidebar.open { transform: translateX(0); } .main-content { margin-left: 0 !important; } }
      `}</style>

      {/* Mobile header */}
      <div className="mobile-header" style={{ position:"fixed", top:0, left:0, right:0, height:56, background:theme.white, borderBottom:`1px solid ${theme.border}`, display:"flex", alignItems:"center", padding:"0 16px", zIndex:20, gap:12 }}>
        <button onClick={() => setMenuOpen(!menuOpen)} style={{ background:"none", border:"none", fontSize:24, cursor:"pointer", padding:4, color:theme.text }}>☰</button>
        <span style={{ fontWeight:600, fontSize:15 }}>Corralito App</span>
      </div>

      {menuOpen && <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:25 }} />}

      <Sidebar seccion={seccion} setSeccion={navegar} theme={theme} user={user} logout={logout} isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="main-content" style={{ flex:1, marginLeft:240, paddingTop:"0px" }}>
        <style>{`@media (max-width: 768px) { .main-content { padding-top: 56px !important; } }`}</style>

        {seccion === "dashboard" && <Dashboard presupuestos={presupuestos} proveedores={proveedores} theme={theme} onNuevo={() => navegar("nuevo")} onVerPres={() => navegar("presupuestos")} />}

        {seccion === "listas" && (
          <Listas proveedores={proveedores} setProveedores={setProveedores}
            productos={productos} setProductos={setProductos}
            getProv={getProv} precioVenta={precioVenta} theme={theme} showToast={showToast}
            crearProveedor={crearProveedor} editarProveedor={editarProveedor} eliminarProveedor={eliminarProveedor}
            crearProducto={crearProducto} eliminarProducto={eliminarProducto} />
        )}

        {seccion === "presupuestos" && <ListaPresupuestos presupuestos={presupuestos} setPresupuestos={setPresupuestos} onNuevo={() => navegar("nuevo")} productos={productos} getProv={getProv} precioVenta={precioVenta} theme={theme} badges={badges} />}

        {seccion === "nuevo" && (
          <NuevoPresupuesto proveedores={proveedores} productos={productos} getProv={getProv} precioVenta={precioVenta} theme={theme}
            onGuardar={async (nuevo) => { try { await guardarPresupuesto(nuevo); navegar("presupuestos"); showToast("Presupuesto guardado","ok"); } catch(err) { showToast("Error: "+err.message,"error"); } }}
            onCancelar={() => navegar("dashboard")} clientes={clientes} />
        )}
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:24, right:24, background:toast.tipo==="ok"?"#10b981":"#ef4444", color:"#fff", padding:"12px 20px", borderRadius:8, fontSize:14, fontWeight:500, boxShadow:"0 4px 12px rgba(0,0,0,0.15)", zIndex:1000, animation:"slideIn 0.2s ease" }}>{toast.msg}</div>
      )}
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>
    </div>
  );
}