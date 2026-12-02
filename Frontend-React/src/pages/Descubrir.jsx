import { useEffect, useMemo, useState } from "react";

import FiltrosViaje, {
  FILTROS_INICIALES,
  filtrarViajeros
} from "../components/FiltrosViaje.jsx";

import ViajeroCard from "../components/ViajeroCard.jsx";

import {
  obtenerViajeros,
  obtenerGuardados,
  alternarGuardado,
  enviarSolicitud
} from "../services/viajerosService.js";

export default function Descubrir({ perfil, onDatosActualizados }) {
  const perfilId = perfil?.id || perfil?._id;

  const [viajeros, setViajeros] = useState([]);
  const [guardados, setGuardados] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [cargando, setCargando] = useState(true);
  const [ocupadoId, setOcupadoId] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");

      try {
        const [feed, favoritos] = await Promise.all([
          obtenerViajeros(perfilId),
          obtenerGuardados(perfilId)
        ]);

        if (!activo) return;

        setViajeros(feed);
        setGuardados(favoritos.map((v) => v.id));
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    if (perfilId) cargar();

    return () => {
      activo = false;
    };
  }, [perfilId]);

  const fechaInvalida = Boolean(
    filtros.fechaDesde &&
    filtros.fechaHasta &&
    filtros.fechaDesde > filtros.fechaHasta
  );

  const visibles = useMemo(
    () => filtrarViajeros(viajeros, filtros),
    [viajeros, filtros]
  );

  async function guardar(id) {
    setOcupadoId(id);
    setError("");
    setAviso("");

    try {
      await alternarGuardado(id);
      const favoritos = await obtenerGuardados(perfilId);
      setGuardados(favoritos.map((v) => v.id));
      setAviso("Lista de guardados actualizada.");
      onDatosActualizados?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupadoId(null);
    }
  }

  async function hacerMatch(id) {
    setOcupadoId(id);
    setError("");
    setAviso("");

    try {
      await enviarSolicitud(id);
      const feed = await obtenerViajeros(perfilId);
      setViajeros(feed);
      setAviso("Solicitud de match enviada correctamente.");
      onDatosActualizados?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupadoId(null);
    }
  }

  return (
    <>
      <FiltrosViaje
        filtros={filtros}
        onCambiar={setFiltros}
        onLimpiar={() => setFiltros({ ...FILTROS_INICIALES })}
      />

      {fechaInvalida && (
        <div className="alert alert-warning" role="alert">
          La fecha final no puede ser anterior a la fecha inicial.
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {aviso && (
        <div className="alert alert-success" role="status">
          {aviso}
        </div>
      )}

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 titulo-fileteado mb-0">
            Viajeros Compatibles
          </h2>

          <span className="badge rounded-pill px-3 py-2 badge-contador">
            {cargando ? "..." : `${visibles.length} ${visibles.length === 1 ? "viajero" : "viajeros"}`}
          </span>
        </div>

        {cargando ? (
          <div className="text-center text-muted py-4">
            Cargando viajeros desde MongoDB Atlas...
          </div>
        ) : visibles.length === 0 ? (
          <div className="alert alert-light border text-center">
            No hay viajeros que coincidan con los criterios seleccionados.
          </div>
        ) : (
          <div className="row g-4">
            {visibles.map((viajero) => (
              <div className="col-md-6 col-lg-4" key={viajero.id}>
                <ViajeroCard
                  viajero={viajero}
                  guardado={guardados.includes(viajero.id)}
                  ocupado={ocupadoId !== null}
                  onGuardar={guardar}
                  onMatch={hacerMatch}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
