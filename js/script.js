"use strict";

const CLAVE = "nodo-taller.solicitudes.v1";
const ESTADOS = {
  abierta: { etiqueta: "Abierta", siguiente: "revision", accion: "Iniciar revisión" },
  revision: { etiqueta: "En revisión", siguiente: "resuelta", accion: "Marcar resuelta" },
  resuelta: { etiqueta: "Resuelta", siguiente: null, accion: "" }
};

const ejemplos = [
  {
    id: 4, equipo: "PC-07", asunto: "El monitor enciende, pero pierde la imagen",
    detalle: "La imagen desaparece al mover el cable de video. El indicador de encendido permanece activo.",
    correo: "aula@example.com", fecha: "2026-11-30T15:20:00-05:00", estado: "abierta"
  },
  {
    id: 3, equipo: "PT-04", asunto: "El portátil se desconecta de la red",
    detalle: "La conexión inalámbrica se interrumpe durante la clase. Los equipos vecinos conservan la conexión.",
    correo: "turno.tarde@example.com", fecha: "2026-11-29T14:05:00-05:00", estado: "revision"
  },
  {
    id: 2, equipo: "PC-12", asunto: "La tecla de espacio responde de forma intermitente",
    detalle: "Al escribir un párrafo, algunos espacios aparecen solo después de pulsar la tecla dos veces.",
    correo: "laboratorio@example.com", fecha: "2026-11-28T09:40:00-05:00", estado: "abierta"
  },
  {
    id: 1, equipo: "PC-03", asunto: "El ratón se detiene al moverlo",
    detalle: "Se identificó un falso contacto en el cable. El ratón de reemplazo funcionó durante la prueba.",
    correo: "sala@example.com", fecha: "2026-11-27T16:00:00-05:00", estado: "resuelta"
  }
];

const lista = document.querySelector("#lista");
const plantilla = document.querySelector("#plantilla-solicitud");
const filtros = document.querySelectorAll("[data-filtro]");
const busqueda = document.querySelector("#busqueda");
const aviso = document.querySelector("#aviso");
const avisoMemoria = document.querySelector("#aviso-memoria");
const formulario = document.querySelector("#formulario");
const dialogo = document.querySelector("#dialogo");
const formatoFecha = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium", timeZone: "America/Bogota"
});
let estadoActivo = "todas";
let soloSesion = false;
let solicitudes = ejemplos.map(solicitud => ({ ...solicitud }));

function codigoSolicitud(id) {
  return "N-" + String(id).padStart(3, "0");
}

function textoBuscable(texto) {
  return texto.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function registroValido(dato) {
  return dato && Number.isSafeInteger(dato.id) && dato.id > 0
    && Object.hasOwn(ESTADOS, dato.estado)
    && ["asunto", "equipo", "detalle", "correo", "fecha"].every(campo => typeof dato[campo] === "string")
    && /^P[CT]-\d{2,3}$/.test(dato.equipo)
    && !Number.isNaN(Date.parse(dato.fecha));
}

function usarMemoria(mensaje) {
  soloSesion = true;
  avisoMemoria.textContent = mensaje;
}

function cargarSolicitudes() {
  if (soloSesion) return;
  try {
    const contenido = localStorage.getItem(CLAVE);
    if (contenido === null) {
      solicitudes = ejemplos.map(solicitud => ({ ...solicitud }));
      return;
    }
    const guardadas = JSON.parse(contenido);
    if (!Array.isArray(guardadas) || !guardadas.every(registroValido)
        || new Set(guardadas.map(solicitud => solicitud.id)).size !== guardadas.length) {
      throw new Error("Formato de solicitudes no válido");
    }
    solicitudes = guardadas;
  } catch {
    usarMemoria("No se pudieron leer los datos guardados. Los cambios de esta sesión son temporales.");
  }
}

function guardarSolicitudes() {
  if (soloSesion) return;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(solicitudes));
  } catch {
    usarMemoria("El navegador no pudo guardar los cambios. Seguirán visibles hasta cerrar o recargar la página.");
  }
}

// Las pestañas compatibles se turnan al escribir y consultan la última versión.
async function actualizarDatos(cambio) {
  function aplicarCambio() {
    cargarSolicitudes();
    cambio();
    guardarSolicitudes();
  }
  if (navigator.locks && !soloSesion) {
    try {
      await navigator.locks.request(CLAVE, aplicarCambio);
      return;
    } catch (error) {
      // Algunos navegadores restringen los bloqueos al abrir un archivo local.
      if (error.name !== "SecurityError" && error.name !== "NotSupportedError") throw error;
    }
  }
  aplicarCambio();
}

function crearFila(solicitud) {
  const fila = plantilla.content.firstElementChild.cloneNode(true);
  const estado = ESTADOS[solicitud.estado];
  const detalles = fila.querySelector("details");
  detalles.id = "solicitud-" + solicitud.id;
  fila.querySelector(".asunto-fila").textContent = solicitud.asunto;
  fila.querySelector(".id-fila").textContent = codigoSolicitud(solicitud.id);
  fila.querySelector(".equipo-fila").textContent = solicitud.equipo;
  if (solicitud.equipo.startsWith("PT")) fila.querySelector(".tipo-icono").classList.add("portatil");
  const marcaEstado = fila.querySelector(".estado");
  marcaEstado.textContent = estado.etiqueta;
  marcaEstado.classList.add(solicitud.estado);

  fila.querySelector(".descripcion-fila").textContent = solicitud.detalle || "Sin detalle adicional.";
  fila.querySelector(".correo-fila").textContent = solicitud.correo;
  const fecha = fila.querySelector("time");
  fecha.dateTime = solicitud.fecha;
  fecha.textContent = formatoFecha.format(new Date(solicitud.fecha));
  const boton = fila.querySelector(".cambiar-estado");
  boton.hidden = !estado.siguiente;
  boton.textContent = estado.accion;
  boton.dataset.id = String(solicitud.id);
  boton.dataset.origen = solicitud.estado;
  return fila;
}

function renderizar() {
  const termino = textoBuscable(busqueda.value.trim());
  const conteo = { abierta: 0, revision: 0, resuelta: 0 };
  const fragmento = document.createDocumentFragment();
  let visibles = 0;

  // Los indicadores abarcan todo el tablero; la lista combina búsqueda y estado.
  const ordenadas = [...solicitudes].sort((primera, segunda) => segunda.id - primera.id);
  for (const solicitud of ordenadas) {
    conteo[solicitud.estado] += 1;
    const referencia = [codigoSolicitud(solicitud.id), solicitud.equipo, solicitud.asunto].join(" ");
    const coincideEstado = estadoActivo === "todas" || estadoActivo === solicitud.estado;
    if (coincideEstado && textoBuscable(referencia).includes(termino)) {
      fragmento.append(crearFila(solicitud));
      visibles += 1;
    }
  }
  lista.replaceChildren(fragmento);
  for (const estado of Object.keys(conteo)) {
    document.querySelector("#total-" + estado).textContent = String(conteo[estado]);
  }
  for (const boton of filtros) {
    boton.setAttribute("aria-pressed", String(boton.dataset.filtro === estadoActivo));
  }
  document.querySelector("#cantidad").textContent = visibles === 1 ? "1 solicitud" : visibles + " solicitudes";
  document.querySelector("#vacio").hidden = visibles > 0;
}

function restablecerFiltros() {
  estadoActivo = "todas";
  busqueda.value = "";
}

for (const boton of filtros) {
  boton.addEventListener("click", () => {
    estadoActivo = boton.dataset.filtro;
    aviso.textContent = "";
    renderizar();
  });
}

busqueda.addEventListener("input", () => {
  aviso.textContent = "";
  renderizar();
});

document.querySelector("#limpiar-filtros").addEventListener("click", () => {
  restablecerFiltros();
  renderizar();
  busqueda.focus();
});

// Un único manejador sigue funcionando aunque se vuelvan a dibujar las filas.
lista.addEventListener("click", async evento => {
  const boton = evento.target.closest(".cambiar-estado");
  if (!boton || boton.disabled) return;
  boton.disabled = true;
  const id = Number(boton.dataset.id);
  let mensaje = "La solicitud cambió en otra pestaña. Se actualizó el tablero.";
  await actualizarDatos(() => {
    const actual = solicitudes.find(solicitud => solicitud.id === id);
    if (actual && actual.estado === boton.dataset.origen && ESTADOS[actual.estado].siguiente) {
      actual.estado = ESTADOS[actual.estado].siguiente;
      mensaje = codigoSolicitud(id) + " pasó al estado «" + ESTADOS[actual.estado].etiqueta + "».";
    }
  });
  renderizar();
  const fila = document.querySelector("#solicitud-" + id);
  if (fila) {
    fila.open = true;
    fila.querySelector("summary").focus();
  } else {
    document.querySelector("#titulo-lista").focus();
  }
  aviso.textContent = mensaje;
});

window.addEventListener("storage", evento => {
  if (!soloSesion && (evento.key === CLAVE || evento.key === null)) {
    cargarSolicitudes();
    renderizar();
  }
});

const vistas = {
  escritorio: {
    archivo: "assets/escritorio.png",
    alt: "Computador de escritorio con la etiqueta PC-07 señalada en el costado de la torre.",
    pie: "Código de inventario en el costado de la torre."
  },
  portatil: {
    archivo: "assets/portatil.png",
    alt: "Portátil visto desde abajo, con la etiqueta PT-04 señalada en la base.",
    pie: "Código de inventario en la base del portátil."
  }
};

const botonesVista = document.querySelectorAll("[data-vista]");
for (const boton of botonesVista) {
  boton.addEventListener("click", () => {
    const vista = vistas[boton.dataset.vista];
    const imagen = document.querySelector("#imagen-equipo");
    imagen.src = vista.archivo;
    imagen.alt = vista.alt;
    document.querySelector("#pie-equipo").textContent = vista.pie;
    for (const opcion of botonesVista) {
      opcion.setAttribute("aria-pressed", String(opcion === boton));
    }
  });
}

document.querySelector("#abrir-formulario").addEventListener("click", () => dialogo.showModal());
document.querySelector("#cerrar-dialogo").addEventListener("click", () => dialogo.close());

const campos = [...formulario.querySelectorAll("input, textarea")];

function mensajeDeError(campo) {
  const valor = campo.value.trim();
  switch (campo.name) {
    case "equipo":
      if (!valor) return "Escribe el código de inventario del equipo.";
      if (!/^P[CT]-\d{2,3}$/i.test(valor)) return "Usa un código como PC-07 o PT-104.";
      break;
    case "correo":
      if (!valor) return "Escribe un correo de contacto.";
      if (campo.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
        return "Escribe un correo con usuario y dominio, como sala@example.com.";
      }
      break;
    case "asunto":
      if (valor.length < 8) return "Describe la falla con al menos 8 caracteres.";
      break;
  }
  if (valor.length > campo.maxLength) return "El límite es de " + campo.maxLength + " caracteres.";
  return "";
}

function validarCampo(campo) {
  const mensaje = mensajeDeError(campo);
  document.querySelector("#error-" + campo.name).textContent = mensaje;
  campo.setAttribute("aria-invalid", String(Boolean(mensaje)));
  return mensaje === "";
}

formulario.addEventListener("input", evento => {
  if (evento.target.getAttribute("aria-invalid") === "true") validarCampo(evento.target);
});

formulario.addEventListener("submit", async evento => {
  evento.preventDefault();
  const enviar = formulario.querySelector('[type="submit"]');
  if (enviar.disabled) return;

  // Se indican todos los errores y se lleva el foco al primero.
  const invalidos = campos.filter(campo => !validarCampo(campo));
  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }

  enviar.disabled = true;
  const datos = new FormData(formulario);
  let id;
  try {
    await actualizarDatos(() => {
      id = solicitudes.reduce((mayor, solicitud) => Math.max(mayor, solicitud.id), 0) + 1;
      solicitudes.push({
        id,
        equipo: datos.get("equipo").trim().toUpperCase(),
        correo: datos.get("correo").trim(),
        asunto: datos.get("asunto").trim(),
        detalle: datos.get("detalle").trim(),
        fecha: new Date().toISOString(),
        estado: "abierta"
      });
    });
  } finally {
    enviar.disabled = false;
  }

  formulario.reset();
  dialogo.close();
  restablecerFiltros();
  renderizar();
  document.querySelector("#solicitud-" + id + " summary").focus();
  aviso.textContent = codigoSolicitud(id) + " registrada para " + datos.get("equipo").trim().toUpperCase() + ".";
});

cargarSolicitudes();
renderizar();
