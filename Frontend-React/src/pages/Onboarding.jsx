import { useState } from "react";

import CampoFormulario from "../components/CampoFormulario.jsx";
import ListaChecks from "../components/ListaChecks.jsx";

import {
  PROVINCIAS_ARGENTINA,
  MODALIDADES_VIAJE,
  PRESUPUESTOS_NIVEL,
  HOBBYS_COMUNES
} from "../data/catalogos.js";

import { guardarOnboarding } from "../services/perfilService.js";

function fechaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function fechaMaximaNacimiento() {
  const fecha = new Date();
  fecha.setFullYear(fecha.getFullYear() - 18);
  return fechaLocal(fecha);
}

function valoresIniciales(perfil) {
  const atributos = perfil?.atributos || {};
  const viaje = perfil?.infoViaje || {};

  const presupuestoAnterior =
    atributos.presupuestoCategoria || viaje.presupuesto;

  const modalidadAnterior =
    atributos.modalidad || viaje.modalidad;

  return {
    fotoUrl: perfil?.fotoUrl || "",
    telefono: atributos.telefono || perfil?.telefono || "",
    fechaNacimiento: atributos.fechaNacimiento || "",
    genero: atributos.genero || "femenino",
    empleo: atributos.empleo || "",
    ciudad: atributos.ciudad || "",
    provincia: atributos.provincia || PROVINCIAS_ARGENTINA[0],
    idiomas: atributos.idiomas || "",
    hobbys: Array.isArray(atributos.hobbys)
      ? atributos.hobbys : [],
    galeriaFotos: Array.isArray(atributos.galeriaFotos)
      ? atributos.galeriaFotos.join(", ") : "",
    fechaDesde: atributos.fechaDesde || atributos.fechaInicio || "",
    fechaHasta: atributos.fechaHasta || atributos.fechaFin || "",
    presupuesto: PRESUPUESTOS_NIVEL.includes(presupuestoAnterior)
      ? presupuestoAnterior
      : "Moderado",
    modalidad: MODALIDADES_VIAJE.includes(modalidadAnterior)
      ? modalidadAnterior
      : MODALIDADES_VIAJE[0],
    destinos: Array.isArray(atributos.destinos)
      ? atributos.destinos : []
  };
}

export default function Onboarding({
  perfil,
  onCompletado,
  onSalir
}) {
  const [datos, setDatos] = useState(
    () => valoresIniciales(perfil)
  );

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const hoy = fechaLocal(new Date());
  const maxNacimiento = fechaMaximaNacimiento();

  function actualizar(campo, valor) {
    setDatos((anteriores) => ({
      ...anteriores,
      [campo]: valor
    }));
  }

  function cambiarFechaDesde(valor) {
    setDatos((anteriores) => ({
      ...anteriores,
      fechaDesde: valor,
      fechaHasta:
        anteriores.fechaHasta &&
        anteriores.fechaHasta < valor
          ? valor
          : anteriores.fechaHasta
    }));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError("");

    if (
      !datos.fechaNacimiento ||
      datos.fechaNacimiento > maxNacimiento
    ) {
      setError(
        "Debés ser mayor de 18 años para completar tu perfil de viajero."
      );
      return;
    }

    if (datos.fechaDesde < hoy) {
      setError(
        "La fecha de inicio del viaje no puede ser anterior a la fecha actual."
      );
      return;
    }

    if (
      !datos.fechaDesde ||
      !datos.fechaHasta ||
      datos.fechaHasta < datos.fechaDesde
    ) {
      setError(
        "Completá correctamente las fechas de inicio y finalización."
      );
      return;
    }

    if (datos.hobbys.length === 0) {
      setError("Seleccioná al menos un hobby de la lista.");
      return;
    }

    if (datos.destinos.length === 0) {
      setError(
        "Seleccioná al menos una provincia de destino."
      );
      return;
    }

    setGuardando(true);

    try {
      const actualizado = await guardarOnboarding(perfil, datos);
      onCompletado(actualizado);
    } catch (err) {
      setError(
        err.message || "No se pudo guardar el onboarding."
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="container my-4">
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="marco-filete rounded-4 p-4 p-md-5">

            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
              <h1 className="h3 titulo-fileteado mb-0">
                Completá tu Perfil de Viajero
              </h1>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm fw-semibold"
                onClick={onSalir}
              >
                Salir
              </button>
            </div>

            {error && (
              <div className="alert alert-danger small py-2" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={manejarEnvio}>
              <h2 className="h6 subtitulo-porteno border-bottom pb-1 mb-3">
                1. Datos Personales y Contacto
              </h2>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <CampoFormulario
                    id="onb-foto"
                    etiqueta="Foto de perfil visible para todos (URL) *"
                    tipo="url"
                    valor={datos.fotoUrl}
                    cambiar={(v) => actualizar("fotoUrl", v)}
                    placeholder="https://..."
                    obligatorio
                  />
                </div>

                <div className="col-md-6">
                  <CampoFormulario
                    id="onb-telefono"
                    etiqueta="Número de teléfono / WhatsApp *"
                    tipo="tel"
                    valor={datos.telefono}
                    cambiar={(v) => actualizar("telefono", v)}
                    placeholder="Ej: +54 9 11 5555-1234"
                    obligatorio
                  />
                  <div className="form-text text-primary fw-semibold">
                    🔒 Tus matchs tendrán acceso a esta información
                    para coordinar un viaje.
                  </div>
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <CampoFormulario
                    id="onb-nacimiento"
                    etiqueta="Fecha de nacimiento (mayores de 18) *"
                    tipo="date"
                    valor={datos.fechaNacimiento}
                    cambiar={(v) => actualizar("fechaNacimiento", v)}
                    max={maxNacimiento}
                    obligatorio
                  />
                </div>

                <div className="col-md-4">
                  <label
                    htmlFor="onb-genero"
                    className="form-label fw-bold small"
                  >
                    Género *
                  </label>
                  <select
                    id="onb-genero"
                    className="form-select border-2"
                    value={datos.genero}
                    onChange={(e) =>
                      actualizar("genero", e.target.value)
                    }
                    required
                  >
                    <option value="femenino">Femenino</option>
                    <option value="masculino">Masculino</option>
                    <option value="no_especificado">
                      Prefiero no decirlo
                    </option>
                  </select>
                </div>

                <div className="col-md-4">
                  <CampoFormulario
                    id="onb-empleo"
                    etiqueta="Empleo (Opcional)"
                    valor={datos.empleo}
                    cambiar={(v) => actualizar("empleo", v)}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <CampoFormulario
                    id="onb-ciudad"
                    etiqueta="Ciudad de residencia *"
                    valor={datos.ciudad}
                    cambiar={(v) => actualizar("ciudad", v)}
                    obligatorio
                  />
                </div>

                <div className="col-md-4">
                  <label
                    htmlFor="onb-provincia"
                    className="form-label fw-bold small"
                  >
                    Provincia de residencia *
                  </label>
                  <select
                    id="onb-provincia"
                    className="form-select border-2"
                    value={datos.provincia}
                    onChange={(e) =>
                      actualizar("provincia", e.target.value)
                    }
                    required
                  >
                    {PROVINCIAS_ARGENTINA.map((provincia) => (
                      <option key={provincia} value={provincia}>
                        {provincia}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <CampoFormulario
                    id="onb-idiomas"
                    etiqueta="Idiomas (Opcional)"
                    valor={datos.idiomas}
                    cambiar={(v) => actualizar("idiomas", v)}
                    placeholder="Ej: Español, Inglés"
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="form-label fw-bold small">
                  Hobbys (elegí todos los que te identifiquen) *
                </div>

                <ListaChecks
                  opciones={HOBBYS_COMUNES}
                  seleccionados={datos.hobbys}
                  cambiar={(lista) => actualizar("hobbys", lista)}
                />
              </div>

              <div className="mb-4">
                <label
                  htmlFor="onb-galeria"
                  className="form-label fw-bold small"
                >
                  Galería de fotos de confianza
                  (URLs separadas por coma - Opcional)
                </label>

                <textarea
                  id="onb-galeria"
                  className="form-control border-2"
                  rows={2}
                  value={datos.galeriaFotos}
                  onChange={(e) =>
                    actualizar("galeriaFotos", e.target.value)
                  }
                />
              </div>

              <h2 className="h6 subtitulo-porteno border-bottom pb-1 mb-3">
                2. Información del Viaje
              </h2>

              <div className="row g-3 mb-3">
                <div className="col-md-3">
                  <CampoFormulario
                    id="onb-fecha-desde"
                    etiqueta="Disponible desde *"
                    tipo="date"
                    valor={datos.fechaDesde}
                    cambiar={cambiarFechaDesde}
                    min={hoy}
                    obligatorio
                  />
                </div>

                <div className="col-md-3">
                  <CampoFormulario
                    id="onb-fecha-hasta"
                    etiqueta="Disponible hasta *"
                    tipo="date"
                    valor={datos.fechaHasta}
                    cambiar={(v) => actualizar("fechaHasta", v)}
                    min={datos.fechaDesde || hoy}
                    obligatorio
                  />
                </div>

                <div className="col-md-3">
                  <label
                    htmlFor="onb-presupuesto"
                    className="form-label fw-bold small"
                  >
                    Presupuesto *
                  </label>

                  <select
                    id="onb-presupuesto"
                    className="form-select border-2"
                    value={datos.presupuesto}
                    onChange={(e) =>
                      actualizar("presupuesto", e.target.value)
                    }
                    required
                  >
                    {PRESUPUESTOS_NIVEL.map((presupuesto) => (
                      <option key={presupuesto} value={presupuesto}>
                        {presupuesto}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label
                    htmlFor="onb-modalidad"
                    className="form-label fw-bold small"
                  >
                    Modalidad de viaje *
                  </label>

                  <select
                    id="onb-modalidad"
                    className="form-select border-2"
                    value={datos.modalidad}
                    onChange={(e) =>
                      actualizar("modalidad", e.target.value)
                    }
                    required
                  >
                    {MODALIDADES_VIAJE.map((modalidad) => (
                      <option key={modalidad} value={modalidad}>
                        {modalidad}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <div className="form-label fw-bold small">
                  Destino (provincias a visitar — podés elegir más
                  de una) *
                </div>

                <ListaChecks
                  opciones={PROVINCIAS_ARGENTINA}
                  seleccionados={datos.destinos}
                  cambiar={(lista) => actualizar("destinos", lista)}
                  columnas="row-cols-2 row-cols-md-4"
                />
              </div>

              <button
                type="submit"
                className="btn btn-celeste-oro w-100 py-2"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando..."
                  : "Guardar y Buscar Compañeros"}
              </button>
            </form>

          </div>
        </div>
      </div>
    </section>
  );
}
