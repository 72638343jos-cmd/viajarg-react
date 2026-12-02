import { useState } from "react";
import { iniciarSesion } from "../services/authService.js";

export default function Login({ onAutenticado, onIrRegistro }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError("");
    setCargando(true);

    try {
      const perfil = await iniciarSesion(email.trim(), password);
      onAutenticado(perfil);
    } catch (err) {
      setError(
        err.status === 401
          ? "Email o contraseña incorrectos."
          : err.message
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h1 className="h4 titulo-fileteado text-center mb-3">
        Iniciar Sesión
      </h1>

      {error && (
        <div className="alert alert-danger small py-2" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={manejarEnvio}>
        <div className="mb-3">
          <label htmlFor="login-email" className="form-label fw-bold small">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="form-control border-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="login-password" className="form-label fw-bold small">
            Contraseña
          </label>
          <input
            id="login-password"
            type="password"
            className="form-control border-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-celeste-oro w-100 py-2 mb-3"
          disabled={cargando}
        >
          {cargando ? "Ingresando..." : "Entrar a ViajARG"}
        </button>
      </form>

      <div className="text-center border-top pt-3">
        <span className="small text-muted">¿No tenés cuenta?</span>
        <button
          type="button"
          onClick={onIrRegistro}
          className="btn btn-link link-patrio fw-bold p-0 ms-1"
        >
          Registrate acá
        </button>
      </div>
    </>
  );
}
