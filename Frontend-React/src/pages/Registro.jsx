import { useState } from "react";
import { registrarUsuario } from "../services/authService.js";

const inicial = {
  nombre: "",
  apellido: "",
  email: "",
  password: "",
  confirmacion: ""
};

export default function Registro({ onAutenticado, onIrLogin }) {
  const [datos, setDatos] = useState(inicial);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  function actualizar(campo, valor) {
    setDatos((anterior) => ({ ...anterior, [campo]: valor }));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError("");

    if (datos.password !== datos.confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      const perfil = await registrarUsuario({
        nombre: datos.nombre,
        apellido: datos.apellido,
        email: datos.email.trim(),
        password: datos.password
      });

      onAutenticado(perfil);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h2 className="h4 titulo-fileteado text-center mb-3">
        Crear Cuenta
      </h2>

      {error && (
        <div className="alert alert-danger small py-2" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={manejarEnvio}>
        <div className="row g-2 mb-2">
          {["nombre", "apellido"].map((campo) => (
            <div className="col-md-6" key={campo}>
              <label htmlFor={`reg-${campo}`} className="form-label fw-bold small">
                {campo === "nombre" ? "Nombre" : "Apellido"} *
              </label>
              <input
                id={`reg-${campo}`}
                type="text"
                className="form-control border-2"
                value={datos[campo]}
                onChange={(e) => actualizar(campo, e.target.value)}
                required
              />
            </div>
          ))}
        </div>

        <div className="mb-2">
          <label htmlFor="reg-email" className="form-label fw-bold small">
            Email único (sensible a mayúsculas/minúsculas) *
          </label>
          <input
            id="reg-email"
            type="email"
            className="form-control border-2"
            value={datos.email}
            onChange={(e) => actualizar("email", e.target.value)}
            required
          />
        </div>

        <div className="mb-2">
          <label htmlFor="reg-password" className="form-label fw-bold small">
            Contraseña (mínimo 8 caracteres) *
          </label>
          <input
            id="reg-password"
            type="password"
            className="form-control border-2"
            minLength={8}
            value={datos.password}
            onChange={(e) => actualizar("password", e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="reg-password-confirm" className="form-label fw-bold small">
            Reconfirmar contraseña *
          </label>
          <input
            id="reg-password-confirm"
            type="password"
            className="form-control border-2"
            minLength={8}
            value={datos.confirmacion}
            onChange={(e) => actualizar("confirmacion", e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-celeste-oro w-100 py-2 mb-3"
          disabled={cargando}
        >
          {cargando ? "Registrando..." : "Continuar al Perfil"}
        </button>
      </form>

      <div className="text-center border-top pt-3">
        <span className="small text-muted">¿Ya tenés cuenta?</span>
        <button
          type="button"
          onClick={onIrLogin}
          className="btn btn-link link-patrio fw-bold p-0 ms-1"
        >
          Volver al login
        </button>
      </div>
    </>
  );
}
