import { G } from '../utils/globals.js';

export function Sidebar({ seccion, setSeccion }) {
  return (
    <div style={{ 
      width: 240, 
      background: G.white, 
      borderRight: `1px solid ${G.border}`, 
      padding: "20px 0",
      display: "flex",
      flexDirection: "column"
    }}>
      <div style={{ padding: "0 20px", marginBottom: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: G.text, marginBottom: 4 }}>
          Corralito App
        </div>
        <div style={{ fontSize: 12, color: G.muted }}>
          Gestión de presupuestos
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {[
          { id: "dashboard", label: "Dashboard", icon: "📊" },
          { id: "listas", label: "Listas de precios", icon: "📋" },
          { id: "presupuestos", label: "Presupuestos", icon: "📄" },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setSeccion(item.id)}
            style={{
              width: "100%",
              padding: "12px 20px",
              border: "none",
              background: seccion === item.id ? G.accent : "transparent",
              color: seccion === item.id ? "#fff" : G.text,
              fontSize: 14,
              fontWeight: 500,
              textAlign: "left",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            <span style={{ marginRight: 8 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: "20px" }}>
        <button
          onClick={() => setSeccion("nuevo")}
          style={{
            width: "100%",
            padding: "12px",
            background: G.text,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          + Nuevo presupuesto
        </button>
      </div>
    </div>
  );
}
