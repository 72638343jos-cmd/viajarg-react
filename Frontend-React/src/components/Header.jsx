import Logo from "./Logo.jsx";

export default function Header({
  perfil,
  tema,
  onCambiarTema,
  onSalir,
  onInicio
}) {
  const nombre = perfil?.nombre || perfil?.usuario || "Viajera";

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom border-2 sticky-top py-2 shadow-sm navbar-viajarg">
      <div className="container">
        <button
          type="button"
          className="border-0 bg-transparent p-0"
          title="Volver a Descubrir"
          onClick={onInicio}
        >
          <Logo className="justify-content-start" />
        </button>

        <div className="d-flex align-items-center gap-2">
          <span className="small fw-bold d-none d-md-inline me-2 saludo-patrio">
            Hola, {nombre}
          </span>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm fw-bold py-2"
            onClick={onCambiarTema}
          >
            {tema === "oscuro" ? "Modo Día" : "Modo Noche"}
          </button>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm fw-bold py-2"
            onClick={onSalir}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
}
