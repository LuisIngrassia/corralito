import { PRODUCTOS_INIT } from "./data-productos.jsx";

export const PRESUPUESTOS_DEMO = [
  { 
    id: 1, 
    nro: "PRES-2026-341", 
    cliente: "Corralón San Martín", 
    fecha: "28/03/2026", 
    estado: "esperando", 
    totalARS: 487200, 
    totalUSD: 0,
    items: [
      { prodId: 1, cantidad: 50, precioCustom: null },
      { prodId: 3, cantidad: 25, precioCustom: null },
      { prodId: 5, cantidad: 100, precioCustom: null }
    ],
    flete: { incluir: true, monto: 15000, descripcion: "Flete y descarga" }
  },
  { 
    id: 2, 
    nro: "PRES-2026-298", 
    cliente: "Arq. González", 
    fecha: "25/03/2026", 
    estado: "aceptado", 
    totalARS: 312500, 
    totalUSD: 0,
    items: [
      { prodId: 2, cantidad: 30, precioCustom: null },
      { prodId: 4, cantidad: 15, precioCustom: null }
    ],
    flete: { incluir: false, monto: 0, descripcion: "Flete" }
  },
  { 
    id: 3, 
    nro: "PRES-2026-275", 
    cliente: "Distribuidora Luján", 
    fecha: "20/03/2026", 
    estado: "aceptado", 
    totalARS: 0, 
    totalUSD: 185.40,
    items: [
      { prodId: 6, cantidad: 10, precioCustom: null },
      { prodId: 7, cantidad: 5, precioCustom: null }
    ],
    flete: { incluir: false, monto: 0, descripcion: "Flete" }
  },
  { 
    id: 4, 
    nro: "PRES-2026-251", 
    cliente: "Corralón Flores", 
    fecha: "15/03/2026", 
    estado: "vencido", 
    totalARS: 95600, 
    totalUSD: 0,
    items: [
      { prodId: 8, cantidad: 20, precioCustom: null }
    ],
    flete: { incluir: false, monto: 0, descripcion: "Flete" }
  },
  { 
    id: 5, 
    nro: "PRES-2026-240", 
    cliente: "Arq. Méndez", 
    fecha: "12/03/2026", 
    estado: "borrador", 
    totalARS: 0, 
    totalUSD: 0,
    items: [],
    flete: { incluir: false, monto: 0, descripcion: "Flete" }
  },
  { 
    id: 6, 
    nro: "PRES-2026-235", 
    cliente: "Constructora del Norte", 
    fecha: "10/03/2026", 
    estado: "aceptado", 
    totalARS: 245000, 
    totalUSD: 320.50,
    items: [
      { prodId: 1, cantidad: 25, precioCustom: null },
      { prodId: 2, cantidad: 15, precioCustom: null },
      { prodId: 6, cantidad: 8, precioCustom: null }
    ],
    flete: { incluir: true, monto: 12000, descripcion: "Flete especial" }
  },
  { 
    id: 7, 
    nro: "PRES-2026-228", 
    cliente: "Obra Sur", 
    fecha: "08/03/2026", 
    estado: "esperando", 
    totalARS: 178300, 
    totalUSD: 150.00,
    items: [
      { prodId: 3, cantidad: 40, precioCustom: null },
      { prodId: 7, cantidad: 12, precioCustom: null }
    ],
    flete: { incluir: true, monto: 8000, descripcion: "Transporte" }
  }
];