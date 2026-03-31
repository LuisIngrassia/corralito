import { MONEDA } from "./data-clientes.jsx";

export const PROVEEDORES_INIT = [
  { id: 1, nombre: "VLP – Hormigón Pretensado", short: "VLP", contacto: "11 3756-2516 · vlpventas@hotmail.com", margen: 12, tipo: "margen", moneda: MONEDA.ARS, vigencia: "25/03/25", categoria: "Viguetas", color: "#6366f1" },
  { id: 2, nombre: "Mallas SIMAS", short: "SIMAS", contacto: "", margen: 10, tipo: "margen", moneda: MONEDA.USD, vigencia: "Vigente", categoria: "Mallas", color: "#0ea5e9" },
  { id: 3, nombre: "Paduar / Acquatec", short: "Paduar", contacto: "+54 9 11 5458-1069 · andres@paduar.com.ar", margen: 8, tipo: "comision", moneda: MONEDA.ARS, vigencia: "Ene 2026", categoria: "Caños y bocas", color: "#10b981" },
  { id: 4, nombre: "Lo de Victor", short: "Victor", contacto: "", margen: 15, tipo: "margen", moneda: MONEDA.ARS, vigencia: "23/02/2026", categoria: "Materiales generales", color: "#f59e0b" },
];