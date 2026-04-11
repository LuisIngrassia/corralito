import { useEffect } from "react";
import { G } from "../utils/globals.js";

export function LoginScreen({ renderGoogleButton, error }) {
  useEffect(() => {
    renderGoogleButton("google-login-btn");
  }, [renderGoogleButton]);

  return (
    <div style={{
      fontFamily: G.sans,
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: G.bg,
      color: G.text,
    }}>
      <div style={{
        background: G.white,
        border: `1px solid ${G.border}`,
        borderRadius: 16,
        padding: "48px 40px",
        textAlign: "center",
        maxWidth: 400,
        width: "100%",
      }}>
        <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
          Corralito App
        </div>
        <div style={{ fontSize: 14, color: G.muted, marginBottom: 32 }}>
          Gestión de presupuestos
        </div>

        <div style={{ fontSize: 13, color: G.muted, marginBottom: 16 }}>
          Iniciá sesión para continuar
        </div>

        <div id="google-login-btn" style={{
          display: "flex",
          justifyContent: "center",
          minHeight: 44,
        }} />

        {error && (
          <div style={{
            marginTop: 20,
            padding: "10px 16px",
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: 8,
            fontSize: 13,
          }}>
            {error}
          </div>
        )}

        <div style={{
          marginTop: 32,
          paddingTop: 20,
          borderTop: `1px solid ${G.border}`,
          fontSize: 11,
          color: G.hint,
        }}>
          Solo usuarios autorizados pueden acceder
        </div>
      </div>
    </div>
  );
}