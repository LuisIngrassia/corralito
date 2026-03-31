// ─── VARIABLES GLOBALES ─────────────────────────────────────────────────────
export const G = {
  bg:     "#f8f7f4",
  white:  "#fff",
  border: "#e8e8e4",
  border2:"#f0f0ec",
  text:   "#1a1a1a",
  muted:  "#888",
  hint:   "#aaa",
  accent: "#6366f1",
  mono:   "'DM Mono', monospace",
  sans:   "'DM Sans', sans-serif",
};

export const MONEDA = { ARS: "ARS", USD: "USD" };
export const VENDEDOR = "Martín Ingrassia";
export const TEL = "+54 9 11 5912-6327";

export const BADGE = {
  esperando: { bg:"#fef9c3", color:"#854d0e", label:"Esperando" },
  aceptado:  { bg:"#dcfce7", color:"#166534", label:"Aceptado"  },
  vencido:   { bg:"#fee2e2", color:"#991b1b", label:"Vencido"   },
  borrador:  { bg:"#e0f2fe", color:"#075985", label:"Borrador"  },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
export const fmtARS = (n) => `$ ${Math.round(n).toLocaleString("es-AR")}`;
export const fmtM   = (n, m) => m === MONEDA.USD ? `USD ${n.toFixed(2)}` : fmtARS(n);
export const hoy    = () => new Date().toLocaleDateString("es-AR", { day:"2-digit", month:"2-digit", year:"numeric" });
export const diasHasta = (dias) => { const d = new Date(); d.setDate(d.getDate()+dias); return d.toLocaleDateString("es-AR", { day:"2-digit", month:"2-digit", year:"numeric" }); };
export const nroPres = () => `PRES-${new Date().getFullYear()}-${Math.floor(Math.random()*900)+100}`;

// ─── UTILIDADES ─────────────────────────────────────────────────────────────
export const card = (extra = {}) => ({
  background: G.white, borderRadius: 12,
  border: `1px solid ${G.border}`, ...extra,
});

export const showToast = (setToast, msg, tipo = "ok") => {
  setToast({ msg, tipo });
  setTimeout(() => setToast(null), 2600);
};
