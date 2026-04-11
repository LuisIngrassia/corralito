import { useState, useEffect, useCallback } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export function useAuth() {
  const [user, setUser] = useState(null);    // { email, name, picture }
  const [token, setToken] = useState(null);  // JWT
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar sesión guardada al iniciar
  useEffect(() => {
    const saved = localStorage.getItem("corralito_auth");
    if (saved) {
      try {
        const { token, user } = JSON.parse(saved);
        setToken(token);
        setUser(user);
      } catch {}
    }
    setLoading(false);
  }, []);

  // Inicializar Google Identity Services
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Callback cuando Google devuelve el credential
  const handleGoogleResponse = useCallback(async (response) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: response.credential }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error de autenticación");
        setLoading(false);
        return;
      }

      // Guardar en estado y localStorage
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("corralito_auth", JSON.stringify(data));
    } catch (err) {
      setError("Error conectando con el servidor");
    } finally {
      setLoading(false);
    }
  }, []);

  // Renderizar botón de Google
  const renderGoogleButton = useCallback((elementId) => {
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el && window.google) {
        window.google.accounts.id.renderButton(el, {
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "rectangular",
          width: 300,
        });
      }
    }, 100);
  }, []);

  // Logout
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("corralito_auth");
    window.google?.accounts.id.disableAutoSelect();
  }, []);

  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
    loading,
    error,
    logout,
    renderGoogleButton,
  };
}