const PESTANAS = [
  { id: "descubrir", nombre: "Descubrir Viajeros" },
  { id: "matches", nombre: "Mis Matches" },
  { id: "solicitudes", nombre: "Quieren Conectar" },
  { id: "guardados", nombre: "Guardados" },
  { id: "perfil", nombre: "Mi Perfil" }
];

export const PESTANAS_VALIDAS = PESTANAS.map((p) => p.id);

const CLASES_BADGE = {
  matches: "bg-success",
  solicitudes: "badge-dorado",
  guardados: "bg-secondary"
};

export default function Tabs({ activa, onCambiar, contadores }) {
  return (
    <ul
      className="nav nav-pills nav-fill mb-4 p-2 bg-white rounded-4 marco-filete gap-1 flex-wrap"
      id="tabs-principales"
      role="tablist"
      aria-label="Secciones de ViajARG"
    >
      {PESTANAS.map((pestana) => (
        <li
          className="nav-item"
          role="presentation"
          key={pestana.id}
        >
          <button
            type="button"
            id={`tab-${pestana.id}`}
            className={`nav-link fw-bold ${
              activa === pestana.id ? "active" : ""
            }`}
            role="tab"
            aria-selected={activa === pestana.id}
            aria-controls={`vista-${pestana.id}`}
            onClick={() => onCambiar(pestana.id)}
          >
            {pestana.nombre}
            {contadores && CLASES_BADGE[pestana.id] && (
              <span
                className={`badge rounded-pill ms-1 ${CLASES_BADGE[pestana.id]}`}
              >
                {contadores[pestana.id]}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
