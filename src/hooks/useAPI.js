import { useState, useEffect, useCallback } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

let _authToken = null;
export function setAuthToken(token) { _authToken = token; }

async function fetcher(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  if (_authToken) headers["Authorization"] = `Bearer ${_authToken}`;
  const res = await fetch(`${API}${path}`, { headers, ...options });
  if (res.status === 401) { localStorage.removeItem("corralito_auth"); window.location.reload(); throw new Error("Sesión expirada"); }
  if (!res.ok) { const err = await res.json().catch(() => ({ error: res.statusText })); throw new Error(err.error || "Error de red"); }
  return res.json();
}

const post  = (path, body) => fetcher(path, { method: "POST",  body: JSON.stringify(body) });
const put   = (path, body) => fetcher(path, { method: "PUT",   body: JSON.stringify(body) });
const patch = (path, body) => fetcher(path, { method: "PATCH", body: JSON.stringify(body) });
const del   = (path)       => fetcher(path, { method: "DELETE" });

export function useAPI() {
  const [proveedores, setProveedoresLocal]   = useState([]);
  const [productos, setProductosLocal]       = useState([]);
  const [presupuestos, setPresupuestosLocal] = useState([]);
  const [clientes, setClientesLocal]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    async function cargar() {
      try {
        setLoading(true);
        const [prov, prod, pres, cli] = await Promise.all([
          fetcher("/proveedores"), fetcher("/productos"), fetcher("/presupuestos"), fetcher("/clientes"),
        ]);
        setProveedoresLocal(prov); setProductosLocal(prod); setPresupuestosLocal(pres); setClientesLocal(cli);
      } catch (err) { console.error("Error cargando datos:", err); setError(err.message); }
      finally { setLoading(false); }
    }
    cargar();
  }, []);

  const setProveedores = useCallback((updater) => {
    setProveedoresLocal((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      next.forEach((p) => { const old = prev.find((o) => o.id === p.id); if (old && old.margen !== p.margen) patch(`/proveedores/${p.id}/margen`, { margen: p.margen }).catch(console.error); });
      return next;
    });
  }, []);

  const crearProveedor = useCallback(async (datos) => {
    const saved = await post("/proveedores", datos); saved.margen = parseFloat(saved.margen);
    setProveedoresLocal((prev) => [...prev, saved]); return saved;
  }, []);

  const editarProveedor = useCallback(async (id, datos) => {
    const saved = await put(`/proveedores/${id}`, datos); saved.margen = parseFloat(saved.margen);
    setProveedoresLocal((prev) => prev.map(p => p.id === id ? saved : p)); return saved;
  }, []);

  const eliminarProveedor = useCallback(async (id) => {
    await del(`/proveedores/${id}`);
    setProveedoresLocal((prev) => prev.filter(p => p.id !== id));
    setProductosLocal((prev) => prev.filter(p => p.proveedorId !== id));
  }, []);

  const setProductos = useCallback((updater) => {
    setProductosLocal((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      const cambios = [];
      next.forEach((p) => { const old = prev.find((o) => o.id === p.id); if (old && old.precioFabrica !== p.precioFabrica) cambios.push(p); });
      if (cambios.length === 1) patch(`/productos/${cambios[0].id}/precio`, { precioFabrica: cambios[0].precioFabrica }).catch(console.error);
      return next;
    });
  }, []);

  const crearProducto = useCallback(async (datos) => {
    const saved = await post("/productos", datos);
    setProductosLocal((prev) => [...prev, saved]); return saved;
  }, []);

  const editarProducto = useCallback(async (id, datos) => {
    const saved = await put(`/productos/${id}`, datos);
    setProductosLocal((prev) => prev.map(p => p.id === id ? saved : p));
    return saved;
  }, []);

  const eliminarProducto = useCallback(async (id) => {
    await del(`/productos/${id}`);
    setProductosLocal((prev) => prev.filter(p => p.id !== id));
  }, []);

  const asignarGrupo = useCallback(async (id, grupo) => {
    const saved = await patch(`/productos/${id}/grupo`, { grupo: grupo || null });
    setProductosLocal((prev) => prev.map(p => p.id === id ? saved : p));
    return saved;
  }, []);

  const ajusteMasivo = useCallback(async (proveedorId, porcentaje, direccion) => {
    await post("/productos/ajuste-masivo", { proveedorId, porcentaje, direccion });
    const prod = await fetcher("/productos"); setProductosLocal(prod); return prod;
  }, []);

  const setPresupuestos = useCallback((updater) => {
    setPresupuestosLocal((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      next.forEach((p) => { const old = prev.find((o) => o.id === p.id); if (old && old.estado !== p.estado) patch(`/presupuestos/${p.id}/estado`, { estado: p.estado }).catch(console.error); });
      prev.forEach((old) => { if (!next.find((n) => n.id === old.id)) del(`/presupuestos/${old.id}`).catch(console.error); });
      return next;
    });
  }, []);

  const guardarPresupuesto = useCallback(async (datos) => { const saved = await post("/presupuestos", datos); setPresupuestosLocal((prev) => [saved, ...prev]); return saved; }, []);
  const crearCliente = useCallback(async (cliente) => { const saved = await post("/clientes", cliente); setClientesLocal((prev) => [...prev, saved]); return saved; }, []);

  return {
    proveedores, productos, presupuestos, clientes,
    setProveedores, setProductos, setPresupuestos,
    ajusteMasivo, guardarPresupuesto,
    crearProveedor, editarProveedor, eliminarProveedor,
    crearProducto, editarProducto, eliminarProducto, asignarGrupo,
    crearCliente,
    loading, error,
  };
}