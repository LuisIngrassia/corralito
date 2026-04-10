import { G } from '../utils/globals.js';

export function Sidebar({ seccion, setSeccion, theme, isDarkMode, setIsDarkMode }) {
  return (
    <div style={{ 
      width: 240, 
      background: theme.white, 
      borderRight: `1px solid ${theme.border}`, 
      padding: "20px 0",
      display: "flex",
      flexDirection: "column"
    }}>
      <div style={{ padding: "0 20px", marginBottom: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: theme.text, marginBottom: 4 }}>
          Corralito App
        </div>
        <div style={{ fontSize: 12, color: theme.muted }}>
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
              background: seccion === item.id ? theme.accent : "transparent",
              color: seccion === item.id ? "#fff" : theme.text,
              fontSize: 14,
              fontWeight: 500,
              textAlign: "left",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              if (seccion !== item.id) {
                e.target.style.background = theme.bg;
              }
            }}
            onMouseLeave={(e) => {
              if (seccion !== item.id) {
                e.target.style.background = "transparent";
              }
            }}
          >
            <span style={{ marginRight: 8 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: "20px", borderTop: `1px solid ${theme.border}` }}>
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          style={{
            width: "100%",
            padding: "10px",
            border: `1px solid ${theme.border}`,
            borderRadius: 6,
            background: theme.bg,
            color: theme.text,
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.target.style.background = theme.border;
          }}
          onMouseLeave={(e) => {
            e.target.style.background = theme.bg;
          }}
        >
          {isDarkMode ? "☀️" : "🌙"} {isDarkMode ? "Modo claro" : "Modo nocturno"}
        </button>
        <button
          onClick={() => setSeccion("nuevo")}
          style={{
            width: "100%",
            padding: "12px",
            background: theme.text,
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
