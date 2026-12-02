import {
  PROVINCIAS_ARGENTINA,
  MODALIDADES_VIAJE,
  PRESUPUESTOS_NIVEL
} from "../data/catalogos.js";

export const FILTROS_INICIALES = {
  destino: "todos",
  fechaDesde: "",
  fechaHasta: "",
  presupuesto: "todos",
  modalidad: "todas"
};

function normalizar(texto) {
  return String(texto || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function provinciaDestino(destino) {
  const valor = normalizar(destino);

  if (
    valor === "bariloche" ||
    valor === "san carlos de bariloche"
  ) {
    return "rio negro";
  }

  if (valor === "ciudad autonoma de buenos aires") {
    return "caba";
  }

  return valor;
}

export function filtrarViajeros(viajeros, filtros) {
  if (
    filtros.fechaDesde &&
    filtros.fechaHasta &&
    filtros.fechaDesde > filtros.fechaHasta
  ) {
    return [];
  }

  return viajeros.filter((viajero) => {
    const info = viajero.infoViaje;

    if (filtros.destino !== "todos") {
      const buscado = provinciaDestino(filtros.destino);

      const coincide = info.destinos.some(
        (destino) => provinciaDestino(destino) === buscado
      );

      if (!coincide) return false;
    }

    if (filtros.fechaDesde) {
      if (
        !info.fechaHasta ||
        info.fechaHasta < filtros.fechaDesde
      ) {
        return false;
      }
    }

    if (filtros.fechaHasta) {
      if (
        !info.fechaDesde ||
        info.fechaDesde > filtros.fechaHasta
      ) {
        return false;
      }
    }

    if (filtros.presupuesto !== "todos") {
      if (filtros.presupuesto === "sin-categoria") {
        if (!info.presupuestoSinCategoria) return false;
      } else if (
        normalizar(info.presupuesto) !==
        normalizar(filtros.presupuesto)
      ) {
        return false;
      }
    }

    if (
      filtros.modalidad !== "todas" &&
      normalizar(info.modalidad) !==
      normalizar(filtros.modalidad)
    ) {
      return false;
    }

    return true;
  });
}

export default function FiltrosViaje({
  filtros,
  onCambiar,
  onLimpiar
}) {
  function actualizar(campo, valor) {
    onCambiar((anterior) => ({
      ...anterior,
      [campo]: valor
    }));
  }

  return (
    <section className="marco-filete rounded-4 p-3 p-md-4 mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="h4 titulo-fileteado mb-0">
            Buscador de compatibilidad
          </h2>
          <small className="text-muted">
            Completá lo que buscás para tu viaje y la bandera
            mostrará qué tan afín es cada persona.
          </small>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm fw-semibold"
          onClick={onLimpiar}
        >
          Reiniciar criterios
        </button>
      </div>

      <div className="row g-3">
        <div className="col-md-6 col-lg-3">
          <label htmlFor="filtro-destino" className="form-label fw-bold small mb-1">
            Destino (Provincia)
          </label>
          <select
            id="filtro-destino"
            className="form-select form-select-sm border-2"
            value={filtros.destino}
            onChange={(e) => actualizar("destino", e.target.value)}
          >
            <option value="todos">Todas las provincias</option>
            {PROVINCIAS_ARGENTINA.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {[
          ["fechaDesde", "Disponible desde"],
          ["fechaHasta", "Disponible hasta"]
        ].map(([campo, etiqueta]) => (
          <div className="col-6 col-md-3 col-lg-2" key={campo}>
            <label htmlFor={`filtro-${campo}`} className="form-label fw-bold small mb-1">
              {etiqueta}
            </label>
            <input
              id={`filtro-${campo}`}
              type="date"
              className="form-control form-control-sm border-2"
              value={filtros[campo]}
              onChange={(e) => actualizar(campo, e.target.value)}
            />
          </div>
        ))}

        <div className="col-md-6 col-lg-2">
          <label htmlFor="filtro-presupuesto" className="form-label fw-bold small mb-1">
            Presupuesto
          </label>
          <select
            id="filtro-presupuesto"
            className="form-select form-select-sm border-2"
            value={filtros.presupuesto}
            onChange={(e) => actualizar("presupuesto", e.target.value)}
          >
            <option value="todos">Cualquiera</option>
            {PRESUPUESTOS_NIVEL.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
            <option value="sin-categoria">
              Importe sin categoría
            </option>
          </select>
        </div>

        <div className="col-md-6 col-lg-3">
          <label htmlFor="filtro-modalidad" className="form-label fw-bold small mb-1">
            Modalidad de viaje
          </label>
          <select
            id="filtro-modalidad"
            className="form-select form-select-sm border-2"
            value={filtros.modalidad}
            onChange={(e) => actualizar("modalidad", e.target.value)}
          >
            <option value="todas">Cualquiera</option>
            {MODALIDADES_VIAJE.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
