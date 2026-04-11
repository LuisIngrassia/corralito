export function Sidebar({ seccion, setSeccion, theme, user, logout }) {
  return (
    <div style={{ 
      width: 240, 
      background: theme.white, 
      borderRight: `1px solid ${theme.border}`, 
      padding: "20px 0",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      top: 0,
      left: 0,
      bottom: 0,
      zIndex: 10,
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
              if (seccion !== item.id) e.target.style.background = theme.bg;
            }}
            onMouseLeave={(e) => {
              if (seccion !== item.id) e.target.style.background = "transparent";
            }}
          >
            <span style={{ marginRight: 8 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: "12px 20px", borderTop: `1px solid ${theme.border}` }}>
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
            cursor: "pointer",
            marginBottom: 12,
          }}
        >
          + Nuevo presupuesto
        </button>

        {/* Usuario logueado */}
        {user && (
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 0", borderTop: `1px solid ${theme.border}`,
          }}>
            {user.picture ? (
              <img src={user.picture} alt="" style={{ width: 28, height: 28, borderRadius: "50%" }} referrerPolicy="no-referrer" />
            ) : (
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: theme.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600 }}>
                {user.name?.[0]?.toUpperCase() || "?"}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name}
              </div>
              <button onClick={logout} style={{
                fontSize: 11, color: theme.hint, background: "none", border: "none",
                cursor: "pointer", padding: 0,
              }}>
                Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}