import { useState, useEffect } from "react";
import { G, MONEDA, VENDEDOR, TEL, fmtARS, fmtM, hoy, diasHasta, card } from '../utils/globals.js';
import { Pill } from '../components/Pill.jsx';
import { CLIENTES_INIT } from "../data/data-clientes.jsx";

export function VerPresupuesto({ presupuesto, productos, getProv, precioVenta, onCerrar, onEditar, onEliminar, onImprimir, theme }) {
  const [mostrarDetalles, setMostrarDetalles] = useState(true);

  // Add print styles
  useEffect(() => {
    const styleId = 'print-styles-ver-presupuesto';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    return () => {
      const style = document.getElementById(styleId);
      if (style) {
        style.remove();
      }
    };
  }, []);

  // Reconstruir items desde el presupuesto (simulado - en realidad vendrían del presupuesto)
  const items = presupuesto.items || [];
  
  const subtotalARS = items.reduce((a, item) => {
    const prod = productos.find(p => p.id === item.prodId);
    if (!prod) return a;
    const p = getProv(prod.proveedorId);
    if (p.moneda === MONEDA.USD) return a;
    return a + (item.precioCustom ?? precioVenta(prod)) * item.cantidad;
  }, 0);

  const subtotalUSD = items.reduce((a, item) => {
    const prod = productos.find(p => p.id === item.prodId);
    if (!prod) return a;
    const p = getProv(prod.proveedorId);
    if (p.moneda !== MONEDA.USD) return a;
    return a + (item.precioCustom ?? precioVenta(prod)) * item.cantidad;
  }, 0);

  const fleteNum = presupuesto.flete?.monto || 0;
  const totalARS = subtotalARS + (presupuesto.flete?.incluir ? fleteNum : 0);

  const cliente = CLIENTES_INIT.find(c => c.nombre === presupuesto.cliente) || {
    nombre: presupuesto.cliente,
    tipo: "",
    tel: "",
    dir: ""
  };

  return (
    <>
      <div style={{ 
        position: "fixed", 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0, 
        background: "rgba(0,0,0,0.5)", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        zIndex: 1000
      }}>
        <div className="print-area" style={{ 
          background: theme.white, 
          borderRadius: 12, 
          width: "95%", 
          maxWidth: 900, 
          maxHeight: "95vh", 
          overflow: "hidden",
          display: "flex",
          flexDirection: "column"
        }}>
        
        {/* Header */}
        <div className="no-print" style={{ 
          padding: "20px 24px", 
          borderBottom: `1px solid ${theme.border}`, 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center" 
        }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
              Presupuesto {presupuesto.nro}
            </div>
            <div style={{ fontSize: 13, color: theme.muted }}>
              {presupuesto.cliente} • {presupuesto.fecha}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button 
              onClick={onImprimir}
              style={{ 
                padding: "8px 16px", 
                background: theme.text, 
                color: "#fff", 
                border: "none", 
                borderRadius: 6, 
                fontSize: 13, 
                cursor: "pointer" 
              }}
            >
              🖨️ Imprimir
            </button>
            <button 
              onClick={onEditar}
              style={{ 
                padding: "8px 16px", 
                background: theme.accent, 
                color: "#fff", 
                border: "none", 
                borderRadius: 6, 
                fontSize: 13, 
                cursor: "pointer" 
              }}
            >
              ✏️ Editar
            </button>
            <button 
              onClick={onEliminar}
              style={{ 
                padding: "8px 16px", 
                background: "#dc2626", 
                color: "#fff", 
                border: "none", 
                borderRadius: 6, 
                fontSize: 13, 
                cursor: "pointer" 
              }}
            >
              🗑️ Eliminar
            </button>
            <button 
              onClick={onCerrar}
              style={{ 
                padding: "8px 16px", 
                background: "#f3f4f6", 
                color: G.text, 
                border: "none", 
                borderRadius: 6, 
                fontSize: 13, 
                cursor: "pointer" 
              }}
            >
              ✕ Cerrar
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "auto", padding: "24px" }}>
          
          {/* Document Header */}
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "flex-start", 
            marginBottom: 32, 
            paddingBottom: 24, 
            borderBottom: "2px solid #1a1a1a" 
          }}>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-.5px", marginBottom: 4 }}>
                {VENDEDOR}
              </div>
              <div style={{ fontSize: 13, color: theme.muted }}>Materiales de construcción</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{TEL}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 4 }}>
                Presupuesto
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, fontFamily: theme.mono, color: theme.accent }}>
                {presupuesto.nro}
              </div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>
                Fecha: {presupuesto.fecha}
              </div>
              <div style={{ fontSize: 12, color: "#888" }}>
                Válido hasta: {diasHasta(15)}
              </div>
            </div>
          </div>

          {/* Cliente */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 8 }}>
              Para
            </div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{cliente.nombre}</div>
            {cliente.tipo && <div style={{ fontSize: 13, color: theme.muted }}>{cliente.tipo}</div>}
            {cliente.tel && <div style={{ fontSize: 13, color: theme.muted }}>Tel: {cliente.tel}</div>}
            {cliente.dir && <div style={{ fontSize: 13, color: theme.muted }}>{cliente.dir}</div>}
          </div>

          {/* Tabla de items */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16 }}>
            <thead>
              <tr style={{ background: theme.text, color: "#fff" }}>
                {["Descripción", "Medida", "Cant.", "Precio unit.", "Total"].map((h, i) => (
                  <th key={h} style={{ 
                    padding: "9px 12px", 
                    fontSize: 11, 
                    fontWeight: 600, 
                    textAlign: i >= 2 ? "right" : "left", 
                    textTransform: "uppercase", 
                    letterSpacing: ".05em" 
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const prod = productos.find(p => p.id === item.prodId);
                if (!prod) return null;
                const p = getProv(prod.proveedorId);
                const pv = item.precioCustom ?? precioVenta(prod);
                return (
                  <tr key={item.prodId} style={{ 
                    background: idx % 2 === 0 ? theme.white : theme.bg, 
                    borderBottom: `1px solid ${theme.border2}` 
                  }}>
                    <td style={{ padding: "10px 12px", fontSize: 13, fontWeight: 500 }}>
                      {prod.descripcion}
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 12, color: theme.muted }}>
                      {prod.medida}
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13, textAlign: "right", fontFamily: theme.mono }}>
                      {item.cantidad}
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13, textAlign: "right", fontFamily: theme.mono }}>
                      {fmtM(pv, p.moneda)}
                    </td>
                    <td style={{ padding: "10px 12px", fontSize: 13, textAlign: "right", fontFamily: theme.mono, fontWeight: 600 }}>
                      {fmtM(pv * item.cantidad, p.moneda)}
                    </td>
                  </tr>
                );
              })}
              {presupuesto.flete?.incluir && presupuesto.flete?.monto > 0 && (
                <tr style={{ background: "#fff", borderBottom: `1px solid ${theme.border2}` }}>
                  <td style={{ padding: "10px 12px", fontSize: 13, fontStyle: "italic", color: "#555" }}>
                    {presupuesto.flete.descripcion}
                  </td>
                  <td colSpan={3} style={{ padding: "10px 12px" }}></td>
                  <td style={{ padding: "10px 12px", fontSize: 13, textAlign: "right", fontFamily: theme.mono, fontWeight: 600 }}>
                    {fmtARS(presupuesto.flete.monto)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totales */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 28 }}>
            <div style={{ minWidth: 280 }}>
              {subtotalARS > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: `1px solid ${theme.border2}` }}>
                  <span style={{ color: theme.muted }}>Subtotal ARS</span>
                  <span style={{ fontFamily: theme.mono }}>{fmtARS(subtotalARS)}</span>
                </div>
              )}
              {subtotalUSD > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: `1px solid ${theme.border2}` }}>
                  <span style={{ color: theme.muted }}>Subtotal USD</span>
                  <span style={{ fontFamily: theme.mono }}>USD {subtotalUSD.toFixed(2)}</span>
                </div>
              )}
              {presupuesto.flete?.incluir && presupuesto.flete?.monto > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: `1px solid ${theme.border2}` }}>
                  <span style={{ color: theme.muted }}>{presupuesto.flete.descripcion}</span>
                  <span style={{ fontFamily: theme.mono }}>{fmtARS(presupuesto.flete.monto)}</span>
                </div>
              )}
              
              {/* Mostrar ambos totales si hay ARS y USD */}
              {(subtotalARS > 0 || (presupuesto.flete?.incluir && presupuesto.flete?.monto > 0)) && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 6px", fontSize: 16, fontWeight: 700 }}>
                  <span>Total ARS</span>
                  <span style={{ fontFamily: theme.mono, color: theme.accent }}>{fmtARS(totalARS)}</span>
                </div>
              )}
              {subtotalUSD > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 16, fontWeight: 700 }}>
                  <span>Total USD</span>
                  <span style={{ fontFamily: theme.mono, color: "#0ea5e9" }}>USD {subtotalUSD.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Pie */}
          <div style={{ borderTop: `1px solid ${theme.border}`, paddingTop: 18, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ fontSize: 11, color: theme.hint, maxWidth: 360 }}>
              Precios sujetos a variación sin previo aviso. El pago confirma y congela los valores indicados. Presupuesto válido por 15 días desde la fecha de emisión.
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 20 }}>Firma y aclaración</div>
              <div style={{ width: 160, borderTop: "1px solid #888", paddingTop: 6, fontSize: 11, color: "#aaa", textAlign: "center" }}>
                {VENDEDOR}
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
