// ==================================================
// VIAJARG - ALGORITMO DE COMPATIBILIDAD
// ==================================================
//
// Destinos:    40 puntos
// Fechas:      30 puntos
// Presupuesto: 20 puntos
// Modalidad:   10 puntos
//
// Total:      100 puntos
// ==================================================

const UN_DIA = 24 * 60 * 60 * 1000;

const CATEGORIAS_PRESUPUESTO = [
  "mochilero",
  "moderado",
  "confort",
  "alto"
];

// Equivalencias geográficas conocidas.
// No convierte arbitrariamente todas las ciudades.
const DESTINOS_EQUIVALENTES = new Map([
  ["bariloche", "rio negro"],
  ["san carlos de bariloche", "rio negro"],
  ["ciudad autonoma de buenos aires", "caba"]
]);

// --------------------------------------------------
// 1. NORMALIZAR TEXTOS
// --------------------------------------------------

function normalizar(valor) {
  return String(valor ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// --------------------------------------------------
// 2. OBTENER TODOS LOS DESTINOS
// --------------------------------------------------

function obtenerDestinos(atributos = {}) {
  const multiples = Array.isArray(atributos?.destinos)
    ? atributos.destinos.filter(
        (destino) =>
          typeof destino === "string" &&
          destino.trim()
      )
    : [];

  // Preferir destinos nuevos.
  // Si no existen, recuperar el destino antiguo.
  const candidatos = multiples.length > 0
    ? multiples
    : [atributos?.destino];

  const normalizados = candidatos
    .map(normalizar)
    .filter(Boolean)
    .map(
      (destino) =>
        DESTINOS_EQUIVALENTES.get(destino) ??
        destino
    );

  // Eliminar provincias repetidas.
  return [...new Set(normalizados)];
}

// --------------------------------------------------
// 3. COMPARAR DESTINOS
// --------------------------------------------------

function compararDestinos(a, b) {
  const destinosA = obtenerDestinos(a);
  const destinosB = obtenerDestinos(b);

  if (!destinosA.length || !destinosB.length) {
    return 0;
  }

  const comunes = destinosA.filter(
    (destino) => destinosB.includes(destino)
  ).length;

  // Ejemplo:
  // A: Río Negro, Mendoza
  // B: Bariloche
  // 1 provincia común de un máximo de 2 = 50%.
  return comunes / Math.max(
    destinosA.length,
    destinosB.length
  );
}

// --------------------------------------------------
// 4. INTERPRETAR FECHAS
// --------------------------------------------------

function fechaUTC(valor) {
  if (
    typeof valor !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {
    return null;
  }

  const fecha = Date.parse(`${valor}T00:00:00Z`);

  if (!Number.isFinite(fecha)) {
    return null;
  }

  // Evitar fechas imposibles.
  const fechaVerificada = new Date(fecha)
    .toISOString()
    .slice(0, 10);

  return fechaVerificada === valor
    ? fecha
    : null;
}

// --------------------------------------------------
// 5. COMPARAR FECHAS
// --------------------------------------------------

function compararFechas(a, b) {
  const inicioA = fechaUTC(
    a?.fechaInicio || a?.fechaDesde
  );

  const finA = fechaUTC(
    a?.fechaFin || a?.fechaHasta
  );

  const inicioB = fechaUTC(
    b?.fechaInicio || b?.fechaDesde
  );

  const finB = fechaUTC(
    b?.fechaFin || b?.fechaHasta
  );

  if (
    [inicioA, finA, inicioB, finB].some(
      (fecha) => fecha === null
    ) ||
    inicioA > finA ||
    inicioB > finB
  ) {
    return 0;
  }

  const inicioCoincidencia = Math.max(
    inicioA,
    inicioB
  );

  const finCoincidencia = Math.min(
    finA,
    finB
  );

  const diasCoincidentes = Math.max(
    0,
    (finCoincidencia - inicioCoincidencia) /
      UN_DIA + 1
  );

  const diasTotales =
    (Math.max(finA, finB) -
      Math.min(inicioA, inicioB)) /
      UN_DIA + 1;

  return diasCoincidentes / diasTotales;
}

// --------------------------------------------------
// 6. INTERPRETAR PRESUPUESTOS
// --------------------------------------------------

function obtenerPresupuesto(atributos = {}) {
  const categoria = normalizar(
    atributos?.presupuestoCategoria ||
    atributos?.presupuesto
  );

  const indice = CATEGORIAS_PRESUPUESTO.indexOf(
    categoria
  );

  // Presupuesto moderno: categoría.
  if (indice !== -1) {
    return {
      tipo: "categoria",
      valor: indice
    };
  }

  const bruto = atributos?.presupuesto;

  // Presupuesto histórico: importe numérico.
  const monto = typeof bruto === "number"
    ? bruto
    : typeof bruto === "string" &&
      /^\d+(?:\.\d+)?$/.test(bruto.trim())
      ? Number(bruto.trim())
      : NaN;

  if (
    Number.isFinite(monto) &&
    monto > 0
  ) {
    return {
      tipo: "monto",
      valor: monto
    };
  }

  return null;
}

// --------------------------------------------------
// 7. COMPARAR PRESUPUESTOS
// --------------------------------------------------

function compararPresupuestos(a, b) {
  const presupuestoA = obtenerPresupuesto(a);
  const presupuestoB = obtenerPresupuesto(b);

  if (!presupuestoA || !presupuestoB) {
    return 0;
  }

  // No equiparar una categoría con un
  // importe antiguo sin clasificación.
  if (presupuestoA.tipo !== presupuestoB.tipo) {
    return 0;
  }

  // Comparación entre categorías.
  if (presupuestoA.tipo === "categoria") {
    const diferencia = Math.abs(
      presupuestoA.valor - presupuestoB.valor
    );

    if (diferencia === 0) return 1;
    if (diferencia === 1) return 0.5;

    return 0;
  }

  // Comparación entre dos importes históricos.
  return (
    Math.min(
      presupuestoA.valor,
      presupuestoB.valor
    ) /
    Math.max(
      presupuestoA.valor,
      presupuestoB.valor
    )
  );
}

// --------------------------------------------------
// 8. COMPARAR MODALIDADES
// --------------------------------------------------

function obtenerModalidad(atributos = {}) {
  const modalidad = normalizar(
    atributos?.modalidad ||
    atributos?.estiloViaje
  );

  // Compatibilidad con el valor antiguo.
  if (modalidad === "aventura") {
    return "turismo aventura";
  }

  return modalidad;
}

function compararModalidad(a, b) {
  const modalidadA = obtenerModalidad(a);
  const modalidadB = obtenerModalidad(b);

  return (
    modalidadA &&
    modalidadA === modalidadB
  ) ? 1 : 0;
}

// --------------------------------------------------
// 9. CALCULAR COMPATIBILIDAD TOTAL
// --------------------------------------------------

export function calcularCompatibilidad(a = {}, b = {}) {
  const puntosDestinos =
    compararDestinos(a, b) * 40;

  const puntosFechas =
    compararFechas(a, b) * 30;

  const puntosPresupuesto =
    compararPresupuestos(a, b) * 20;

  const puntosModalidad =
    compararModalidad(a, b) * 10;

  const total =
    puntosDestinos +
    puntosFechas +
    puntosPresupuesto +
    puntosModalidad;

  return Math.min(
    100,
    Math.max(0, Math.round(total))
  );
}
