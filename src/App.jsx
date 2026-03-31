import { useState } from "react";
import { CLIENTES_INIT } from "./data/data-clientes.jsx";
import { PROVEEDORES_INIT } from "./data/data-proveedores.jsx";
import { PRODUCTOS_INIT } from "./data/data-productos.jsx";
import { PRESUPUESTOS_DEMO } from "./data/data-presupuestos.jsx";
import { G, showToast as showToastUtil } from "./utils/globals.js";
import { Dashboard } from "./views/dashboard.jsx";
import { Listas } from "./views/lista-precios.jsx";
import { ListaPresupuestos } from "./views/presupuestos.jsx";
import { NuevoPresupuesto } from "./views/nuevo-presupuesto.jsx";
import { Sidebar } from "./components/Sidebar.jsx";

export default function App() {
  const [seccion, setSeccion] = useState("dashboard"); // dashboard | listas | presupuestos | nuevo
  const [proveedores, setProveedores] = useState(PROVEEDORES_INIT);
  const [productos, setProductos]     = useState(PRODUCTOS_INIT);
  const [presupuestos, setPresupuestos] = useState(PRESUPUESTOS_DEMO);
  const [toast, setToast] = useState(null);

  const showToast = (msg, tipo = "ok") => showToastUtil(setToast, msg, tipo);

  const getProv = (id) => proveedores.find((p) => p.id === id);
  const precioVenta = (prod) => {
    const p = getProv(prod.proveedorId);
    return p.tipo === "comision" ? prod.precioFabrica : prod.precioFabrica * (1 + p.margen / 100);
  };

  return (
    <div style={{ fontFamily: G.sans, minHeight: "100vh", background: G.bg, color: G.text }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
        }
        * { box-sizing: border-box; }
        input, button { font-family: inherit; }
        .row-hover:hover { background: #f8f7f4 !important; }
        .card-hover:hover { box-shadow: 0 4px 16px rgba(0,0,0,.07); }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar seccion={seccion} setSeccion={setSeccion} />
        
        <div style={{ flex: 1, marginLeft: 240 }}>
          {/* ── DASHBOARD ── */}
          {seccion === "dashboard" && (
            <Dashboard
              presupuestos={presupuestos}
              proveedores={proveedores}
              onNuevo={() => setSeccion("nuevo")}
              onVerPres={() => setSeccion("presupuestos")}
            />
          )}

          {/* ── LISTAS DE PRECIOS ── */}
          {seccion === "listas" && (
            <Listas
              proveedores={proveedores}
              setProveedores={setProveedores}
              productos={productos}
              setProductos={setProductos}
              getProv={getProv}
              precioVenta={precioVenta}
              showToast={showToast}
            />
          )}

          {/* ── LISTA DE PRESUPUESTOS ── */}
          {seccion === "presupuestos" && (
            <ListaPresupuestos
              presupuestos={presupuestos}
              setPresupuestos={setPresupuestos}
              onNuevo={() => setSeccion("nuevo")}
            />
          )}

          {/* ── NUEVO PRESUPUESTO ── */}
          {seccion === "nuevo" && (
            <NuevoPresupuesto
              proveedores={proveedores}
              productos={productos}
              getProv={getProv}
              precioVenta={precioVenta}
              onGuardar={(nuevo) => {
                setPresupuestos(prev => [nuevo, ...prev]);
                setSeccion("presupuestos");
                showToast("Presupuesto guardado", "ok");
              }}
              onCancelar={() => setSeccion("dashboard")}
            />
          )}
        </div>
      </div>

      {/* Toast notifications */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24,
          background: toast.tipo === "ok" ? "#10b981" : "#ef4444",
          color: "#fff", padding: "12px 20px", borderRadius: 8,
          fontSize: 14, fontWeight: 500, boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          zIndex: 1000, animation: "slideIn 0.2s ease"
        }}>
          {toast.msg}
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}