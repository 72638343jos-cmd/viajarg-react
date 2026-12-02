import { useEffect, useState } from "react";

import ViajeroCard from "../components/ViajeroCard.jsx";

import {
  obtenerGuardados,
  alternarGuardado,
  enviarSolicitud
} from "../services/viajerosService.js";

export default function Guardados({
  perfil,
  onDatosActualizados
}) {
  const perfilId = perfil?.id || perfil?._id;

  const [viajeros, setViajeros] = useState([]);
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
        const lista = await obtenerGuardados(perfilId);
        if (activo) setViajeros(lista);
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

  async function quitarGuardado(id) {
    setOcupadoId(id);
    setError("");
    setAviso("");

    try {
      await alternarGuardado(id);

      const listaActualizada = await obtenerGuardados(perfilId);
      setViajeros(listaActualizada);

      onDatosActualizados?.();
      setAviso("Perfil eliminado de tus guardados.");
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
      onDatosActualizados?.();

      setAviso(
        "Solicitud enviada correctamente. Podés consultar su estado en Quieren Conectar."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupadoId(null);
    }
  }

  return (
    <section className="marco-filete rounded-4 p-4">
      <h2 className="h4 titulo-fileteado mb-1">
        Viajeros Guardados
      </h2>

      <p className="small text-muted mb-4">
        Perfiles que guardaste para evaluar compatibilidad
        antes de enviar match.
      </p>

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

      {cargando ? (
        <p className="text-muted">
          Cargando tus perfiles guardados...
        </p>
      ) : viajeros.length === 0 ? (
        <div className="alert alert-light border text-center mb-0">
          No tenés viajeros guardados todavía.
        </div>
      ) : (
        <div className="row g-4">
          {viajeros.map((viajero) => (
            <div
              className="col-md-6 col-lg-4"
              key={viajero.id}
            >
              <ViajeroCard
                viajero={viajero}
                guardado={true}
                ocupado={ocupadoId !== null}
                onGuardar={quitarGuardado}
                onMatch={hacerMatch}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
