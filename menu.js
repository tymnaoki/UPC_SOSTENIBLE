const botonMenu = document.querySelector('#boton-menu');
const navegacion = document.querySelector('#navegacion');
const textoMenu = document.querySelector('#texto-menu');
const submenu = document.querySelector('#resolver');
const pantallaMovil = window.matchMedia('(max-width: 600px)');

function cambiarMenu(abrir) {
  if (!navegacion || !botonMenu) return;
  navegacion.hidden = pantallaMovil.matches && !abrir;
  botonMenu.setAttribute('aria-expanded', String(abrir));
  botonMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  if (textoMenu) textoMenu.textContent = abrir ? 'Cerrar' : 'Menú';

  if (!abrir && submenu) {
    submenu.open = false;
  }
}

if (botonMenu) {
  botonMenu.addEventListener('click', function () {
    const estaAbierto = botonMenu.getAttribute('aria-expanded') === 'true';
    cambiarMenu(!estaAbierto);
  });
}

if (navegacion) {
  navegacion.addEventListener('click', function (evento) {
    const enlace = evento.target.closest('a');
    if (!enlace) return;

    cambiarMenu(false);

    const ruta = enlace.getAttribute('href') || '';
    const destino = ruta.startsWith('#') ? document.querySelector(ruta) : null;
    if (destino) {
      destino.focus({ preventScroll: true });
    }
  });
}

const marca = document.querySelector('.marca');
if (marca) {
  marca.addEventListener('click', function () {
    cambiarMenu(false);
    const inicio = document.querySelector('#inicio');
    if (inicio) inicio.focus({ preventScroll: true });
  });
}

function ajustarPantalla() {
  if (!navegacion || !botonMenu) return;
  const focoEstabaEnNavegacion = navegacion.contains(document.activeElement);
  const focoEstabaEnBoton = document.activeElement === botonMenu;
  cambiarMenu(false);

  if (pantallaMovil.matches && focoEstabaEnNavegacion) {
    botonMenu.focus();
  } else if (!pantallaMovil.matches && focoEstabaEnBoton) {
    const primerEnlace = navegacion.querySelector('a');
    if (primerEnlace) primerEnlace.focus();
  }
}
pantallaMovil.addEventListener('change', ajustarPantalla);
ajustarPantalla();

const STORAGE_PUNTOS = 'upc_sostenible_puntos_v1';
const STORAGE_CANJES = 'upc_sostenible_canjes_v1';
const STORAGE_SOLICITUD = 'upc_sostenible_solicitud_v1';

function leerPuntosGuardados() {
  const guardado = Number(localStorage.getItem(STORAGE_PUNTOS));
  return Number.isFinite(guardado) && guardado >= 0 ? guardado : 150;
}

function leerCanjesGuardados() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_CANJES) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

window.puntosActuales = leerPuntosGuardados();
window.canjesRealizados = leerCanjesGuardados();

const datosEstaciones = {
  "pabellon-a": {
    pabellon: "Pabellón A",
    titulo: "Estación A1 - Planta Baja",
    ubicacion: "Frente al ascensor principal",
    residuos: [
      { tipo: "Plástico (PET / Botellas)", clase: "tag-plastico" },
      { tipo: "Papel y Cartón", clase: "tag-papel" }
    ]
  },
  "pabellon-b": {
    pabellon: "Pabellón B",
    titulo: "Estación B2 - Piso 2",
    ubicacion: "Al lado de la escalera de emergencia",
    residuos: [
      { tipo: "Plástico", clase: "tag-plastico" },
      { tipo: "Orgánicos", clase: "tag-organico" },
      { tipo: "General / No reciclable", clase: "tag-general" }
    ]
  },
  "pabellon-c": {
    pabellon: "Pabellón C",
    titulo: "Estación C1 - Patio Central",
    ubicacion: "Salida hacia las áreas verdes",
    residuos: [
      { tipo: "Plástico", clase: "tag-plastico" },
      { tipo: "Papel y Cartón", clase: "tag-papel" },
      { tipo: "Orgánicos", clase: "tag-organico" }
    ]
  }
};

const beneficios = [
  { id: 1, titulo: "10% de descuento en Menú Eco", categoria: "Descuento en Restaurante", puntosRequeridos: 100, descripcion: "Aplica en el Cafetín del Pabellón A mostrando tu código universitario." },
  { id: 2, titulo: "Bebida Caliente Extra / Café Gratis", categoria: "Comida Extra", puntosRequeridos: 200, descripcion: "Obtén un café americano o infusión gratis en EcoJuices trayendo tu vaso." },
  { id: 3, titulo: "Acceso Preferencial a Zona Lounge Eco", categoria: "Acceso Exclusivo", puntosRequeridos: 300, descripcion: "Reserva un espacio en la sala de estudio equipada con paneles solares." },
  { id: 4, titulo: "25% de descuento en Tomatodo UPC", categoria: "Descuento en Tienda", puntosRequeridos: 450, descripcion: "Canjeable en la tienda oficial del campus para adquirir tu tomatodo." }
];

function guardarEstadoPuntos() {
  localStorage.setItem(STORAGE_PUNTOS, String(window.puntosActuales));
  localStorage.setItem(STORAGE_CANJES, JSON.stringify(window.canjesRealizados));
}

function mostrarAvisoCanje(texto) {
  const aviso = document.getElementById('estado-canje');
  if (!aviso) return;
  aviso.textContent = texto;
  aviso.hidden = false;
}

function actualizarPantallaPuntos() {
  const marcadorPuntos = document.getElementById('marcador-puntos');
  const contenedorBeneficios = document.getElementById('contenedor-beneficios');

  if (marcadorPuntos) {
    marcadorPuntos.textContent = window.puntosActuales + " Pts";
  }

  if (!contenedorBeneficios) return;
  contenedorBeneficios.innerHTML = '';

  beneficios.forEach(function (beneficio) {
    const yaCanjeado = window.canjesRealizados.includes(beneficio.id);
    const alcanzaPuntos = window.puntosActuales >= beneficio.puntosRequeridos;
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta tarjeta-beneficio ' + ((alcanzaPuntos || yaCanjeado) ? 'desbloqueado' : 'bloqueado');

    let estadoHtml = '';
    if (yaCanjeado) {
      estadoHtml = `
        <div class="mensaje-desbloqueado">
          ✓ Canjeado en esta sesión (código demo: ECO-${beneficio.id}026)
        </div>
      `;
    } else if (alcanzaPuntos) {
      estadoHtml = `
        <div class="mensaje-desbloqueado">
          ¡Beneficio Disponible!
          <button type="button" class="boton btn-canjear boton-pequeno" data-id="${beneficio.id}" style="width:100%;">Canjear (${beneficio.puntosRequeridos} Pts)</button>
        </div>
      `;
    } else {
      const faltan = beneficio.puntosRequeridos - window.puntosActuales;
      estadoHtml = `
        <div class="mensaje-bloqueado">
          Te faltan ${faltan} Pts para desbloquear este beneficio
        </div>
      `;
    }

    tarjeta.innerHTML = `
      <div>
        <span class="tag-requerimiento">${beneficio.categoria} — ${beneficio.puntosRequeridos} Pts</span>
        <h3>${beneficio.titulo}</h3>
        <p>${beneficio.descripcion}</p>
      </div>
      ${estadoHtml}
    `;
    contenedorBeneficios.appendChild(tarjeta);
  });
}

document.addEventListener('DOMContentLoaded', function () {
  const pinsMapa = document.querySelectorAll('.pin-reciclaje');
  const filtroPabellon = document.querySelector('#filtro-pabellon');
  const btnLimpiarPabellon = document.querySelector('#btn-limpiar-pabellon');
  const tarjetasEstaciones = document.querySelectorAll('.tarjeta-estacion');

  const badgePabellon = document.querySelector('#mapa-badge-pabellon');
  const tituloEstacion = document.querySelector('#mapa-titulo-estacion');
  const ubicacionEstacion = document.querySelector('#mapa-ubicacion-estacion');
  const listaResiduos = document.querySelector('#mapa-residuos-lista');

  function seleccionarPabellonEnMapa(idPabellon, mostrarTodos = false) {
    const pinActivo = mostrarTodos ? 'pabellon-a' : idPabellon;

    pinsMapa.forEach(pin => {
      const esActivo = pin.getAttribute('data-pabellon') === pinActivo;
      pin.classList.toggle('activo', esActivo);
      pin.setAttribute('aria-pressed', String(esActivo));
    });

    const info = datosEstaciones[pinActivo];
    if (info && badgePabellon) {
      badgePabellon.textContent = info.pabellon;
      tituloEstacion.textContent = info.titulo;
      ubicacionEstacion.textContent = info.ubicacion;
      listaResiduos.innerHTML = info.residuos
        .map(r => `<li class="${r.clase}">${r.tipo}</li>`)
        .join('');
    }

    tarjetasEstaciones.forEach(tarjeta => {
      const pab = tarjeta.getAttribute('data-pabellon');
      tarjeta.hidden = !(mostrarTodos || idPabellon === 'todos' || pab === idPabellon);
    });

    if (btnLimpiarPabellon) {
      btnLimpiarPabellon.hidden = mostrarTodos || idPabellon === 'todos';
    }
  }

  window.aplicarFiltroPabellonExterno = function (valor) {
    if (!filtroPabellon) return;
    filtroPabellon.value = valor;
    if (valor === 'todos') {
      seleccionarPabellonEnMapa('pabellon-a', true);
    } else {
      seleccionarPabellonEnMapa(valor, false);
    }
  };

  pinsMapa.forEach(pin => {
    pin.addEventListener('click', function () {
      const pabellon = this.getAttribute('data-pabellon');
      if (filtroPabellon) filtroPabellon.value = pabellon;
      seleccionarPabellonEnMapa(pabellon, false);
    });
  });

  if (filtroPabellon) {
    filtroPabellon.addEventListener('change', function () {
      window.aplicarFiltroPabellonExterno(this.value);
    });
  }

  if (btnLimpiarPabellon) {
    btnLimpiarPabellon.addEventListener('click', function () {
      window.aplicarFiltroPabellonExterno('todos');
    });
  }

  const filtroEmpaque = document.querySelector('#filtro-empaque');
  const btnLimpiarEmpaque = document.querySelector('#btn-limpiar-empaque');
  const btnResetVacioEco = document.querySelector('#btn-reset-vacio-eco');
  const mensajeVacioEco = document.querySelector('#mensaje-vacio-eco');

  function aplicarFiltroEmpaque(valor) {
    const tarjetasEstablecimientos = document.querySelectorAll('.tarjeta-eco');
    let contadorVisibles = 0;

    tarjetasEstablecimientos.forEach(function (tarjeta) {
      const empaque = tarjeta.getAttribute('data-empaque');
      const visible = valor === 'todos' || valor === empaque;
      tarjeta.hidden = !visible;
      if (visible) contadorVisibles++;
    });

    if (mensajeVacioEco) mensajeVacioEco.hidden = contadorVisibles > 0;
    if (btnLimpiarEmpaque) btnLimpiarEmpaque.hidden = valor === 'todos';
  }

  window.aplicarFiltroEmpaqueExterno = function (valor) {
    if (!filtroEmpaque) return;
    filtroEmpaque.value = valor;
    aplicarFiltroEmpaque(valor);
  };

  if (filtroEmpaque) {
    filtroEmpaque.addEventListener('change', function () {
      aplicarFiltroEmpaque(filtroEmpaque.value);
    });
  }

  function limpiarEmpaque() {
    if (filtroEmpaque) filtroEmpaque.value = 'todos';
    aplicarFiltroEmpaque('todos');
  }

  if (btnLimpiarEmpaque) btnLimpiarEmpaque.addEventListener('click', limpiarEmpaque);
  if (btnResetVacioEco) btnResetVacioEco.addEventListener('click', limpiarEmpaque);

  const formSugerencia = document.querySelector('#form-sugerencia');
  const confirmacionSugerencia = document.querySelector('#confirmacion-sugerencia');
  const contenedorLista = document.querySelector('#lista-establecimientos');

  if (formSugerencia) {
    formSugerencia.addEventListener('submit', function (evento) {
      evento.preventDefault();
      const nombre = document.querySelector('#nombre-proveedor').value.trim();
      const tipoEmpaque = document.querySelector('#tipo-empaque-sugerido').value;
      const detalles = document.querySelector('#detalles-proveedor').value.trim();
      if (!nombre || !tipoEmpaque) return;

      const nuevaTarjeta = document.createElement('article');
      nuevaTarjeta.className = 'tarjeta tarjeta-eco';
      nuevaTarjeta.setAttribute('data-empaque', tipoEmpaque);

      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = tipoEmpaque.charAt(0).toUpperCase() + tipoEmpaque.slice(1);

      const h3 = document.createElement('h3');
      h3.textContent = nombre;

      const pUb = document.createElement('p');
      pUb.innerHTML = '<strong>Ubicación:</strong> ';
      pUb.appendChild(document.createTextNode(detalles || 'Campus UPC'));

      const pNota = document.createElement('p');
      pNota.textContent = 'Sugerido recientemente por un estudiante.';

      nuevaTarjeta.append(badge, h3, pUb, pNota);
      if (contenedorLista) contenedorLista.appendChild(nuevaTarjeta);

      formSugerencia.reset();
      if (filtroEmpaque && filtroEmpaque.value !== 'todos' && filtroEmpaque.value !== tipoEmpaque) {
        aplicarFiltroEmpaque(filtroEmpaque.value);
      }
      if (confirmacionSugerencia) {
        confirmacionSugerencia.hidden = false;
      }
    });
  }

  const btnReciclar = document.getElementById('btn-simular-reciclaje');
  const btnCompra = document.getElementById('btn-simular-compra');
  const btnReiniciarPuntos = document.getElementById('btn-reiniciar-puntos');
  const contenedorBeneficios = document.getElementById('contenedor-beneficios');

  if (btnReciclar) {
    btnReciclar.onclick = function () {
      window.puntosActuales += 50;
      guardarEstadoPuntos();
      actualizarPantallaPuntos();
      mostrarAvisoCanje('+50 Pts sumados por clasificación de residuos. ¡Sigue así!');
    };
  }

  if (btnCompra) {
    btnCompra.onclick = function () {
      window.puntosActuales += 30;
      guardarEstadoPuntos();
      actualizarPantallaPuntos();
      mostrarAvisoCanje('+30 Pts sumados por consumo en local eco-amigable.');
    };
  }

  if (btnReiniciarPuntos) {
    btnReiniciarPuntos.onclick = function () {
      window.puntosActuales = 150;
      window.canjesRealizados = [];
      guardarEstadoPuntos();
      actualizarPantallaPuntos();
      mostrarAvisoCanje('Marcador restablecido a 150 Pts iniciales.');
    };
  }

  if (contenedorBeneficios) {
    contenedorBeneficios.onclick = function (e) {
      const btn = e.target.closest('.btn-canjear');
      if (!btn) return;
      const idBeneficio = Number(btn.getAttribute('data-id'));
      const item = beneficios.find(b => b.id === idBeneficio);
      if (item && !window.canjesRealizados.includes(item.id) && window.puntosActuales >= item.puntosRequeridos) {
        window.puntosActuales -= item.puntosRequeridos;
        window.canjesRealizados.push(item.id);
        guardarEstadoPuntos();
        actualizarPantallaPuntos();
        mostrarAvisoCanje(`Canjeaste "${item.titulo}" (-${item.puntosRequeridos} Pts). Código demo: ECO-${item.id}026.`);
      }
    };
  }

  actualizarPantallaPuntos();

  const formContacto = document.getElementById('form-contacto');
  if (formContacto) {
    formContacto.addEventListener('submit', function () {
      const datos = {
        nombre: document.getElementById('nombre')?.value.trim() || '',
        correo: document.getElementById('correo')?.value.trim() || '',
        actividad: document.getElementById('actividad')?.value || '',
        detalle: document.getElementById('detalle')?.value.trim() || ''
      };
      localStorage.setItem(STORAGE_SOLICITUD, JSON.stringify(datos));
    });
  }

  const resumenBox = document.getElementById('resumen-solicitud');
  if (resumenBox) {
    try {
      const datos = JSON.parse(localStorage.getItem(STORAGE_SOLICITUD) || 'null');
      if (datos && datos.nombre) {
        resumenBox.innerHTML = '';
        const items = [
          ['Participante', datos.nombre],
          ['Correo', datos.correo],
          ['Tema de interés', datos.actividad],
          ['Mensaje', datos.detalle]
        ];
        items.forEach(([etiqueta, valor]) => {
          const p = document.createElement('p');
          const strong = document.createElement('strong');
          strong.textContent = etiqueta + ': ';
          p.appendChild(strong);
          p.appendChild(document.createTextNode(valor || '-'));
          resumenBox.appendChild(p);
        });
      }
    } catch {
      // Mantiene mensaje por defecto
    }
  }
});

(function () {
  const BASE_CONOCIMIENTO = [
    {
      palabras: ['reciclar', 'reciclaje', 'mapa', 'pabellon', 'estacion', 'plastico', 'pet', 'botella', 'papel', 'carton', 'organico'],
      respuesta: 'Contamos con estaciones de reciclaje en Pabellón A (Planta Baja: plástico y papel/cartón), Pabellón B (Piso 2: plástico, orgánicos y general) y Pabellón C (Patio Central: plástico, papel/cartón y orgánicos).',
      seccionId: 'orientador',
      pabellonFiltro: 'todos',
      textoBoton: 'Ir al mapa de reciclaje'
    },
    {
      palabras: ['empaque', 'empaques', 'cafetin', 'comida', 'biodegradable', 'reutilizable', 'compostable', 'establecimiento', 'local'],
      respuesta: 'Puedes filtrar locales eco-amigables según su empaque: Biodegradable (Cafetín Pabellón A), Reutilizable (EcoJuices Campus) y Compostable (Green Coffee UPC).',
      seccionId: 'servicios',
      textoBoton: 'Ver establecimientos eco'
    },
    {
      palabras: ['punto', 'puntos', 'green', 'canjear', 'beneficio', 'descuento', 'cafe', 'tomatodo'],
      respuesta: 'Simula reciclaje (+50 Pts) o compras eco (+30 Pts) en la sección Green Points para desbloquear descuentos en Menú Eco, café o tomatodo.',
      seccionId: 'puntos-verde',
      textoBoton: 'Ver mis Green Points'
    },
    {
      palabras: ['video', 'guia', 'ods', 'ods 12', 'consumo', 'responsable'],
      respuesta: 'En "Video y guía" encontrarás el contexto del ODS 12 y los pasos para reducir plásticos de un solo uso en el campus.',
      urlDestino: 'recursos.html',
      textoBoton: 'Abrir Video y guía'
    },
    {
      palabras: ['contacto', 'voluntariado', 'proponer', 'sugerir', 'formulario'],
      respuesta: 'Puedes enviar tu propuesta o interés en voluntariado desde la sección "Contáctanos" (es una simulación académica sin envío real).',
      seccionId: 'contacto',
      textoBoton: 'Ir a Contáctanos'
    }
  ];

  const SUGERENCIAS_RAPIDAS = [
    '¿Dónde reciclo en el campus?',
    'Empaques biodegradables',
    '¿Cómo sumo Green Points?',
    'Ver video y guía ODS 12'
  ];

  const launcher = document.getElementById('hai-launcher');
  const panel = document.getElementById('hai-panel');
  const btnCerrar = document.getElementById('hai-cerrar');
  const btnReiniciar = document.getElementById('hai-reiniciar');
  const alertaBox = document.getElementById('hai-alerta');
  const mensajesBox = document.getElementById('hai-mensajes');
  const sugerenciasBox = document.getElementById('hai-sugerencias');
  const formHai = document.getElementById('hai-formulario');
  const entradaHai = document.getElementById('hai-entrada');
  const btnVoz = document.getElementById('hai-voz');

  if (!launcher || !panel) return;

  let recognition = null;
  let escuchando = false;

  function ocultarAlerta() {
    if (!alertaBox) return;
    alertaBox.hidden = true;
    alertaBox.textContent = '';
  }

  function mostrarAlerta(mensaje) {
    if (!alertaBox) return;
    alertaBox.textContent = mensaje;
    alertaBox.hidden = false;
  }

  function detenerVoz() {
    if (recognition && escuchando) {
      try { recognition.stop(); } catch { /* ignorar */ }
    }
    escuchando = false;
    btnVoz?.classList.remove('escuchando');
    btnVoz?.setAttribute('aria-pressed', 'false');
    if (entradaHai) entradaHai.placeholder = 'Pregunta por reciclaje, empaques o puntos...';
  }

  function agregarMensaje(autor, texto, accion = null) {
    if (!mensajesBox) return;
    const burbuja = document.createElement('div');
    burbuja.className = 'hai-msg ' + (autor === 'usuario' ? 'hai-msg-usuario' : 'hai-msg-ia');
    burbuja.appendChild(document.createTextNode(texto));

    if (accion && accion.textoBoton) {
      const btnAccion = document.createElement('button');
      btnAccion.type = 'button';
      btnAccion.className = 'hai-btn-accion';
      btnAccion.textContent = accion.textoBoton;
      btnAccion.addEventListener('click', function () {
        if (accion.urlDestino) {
          window.location.href = accion.urlDestino;
          return;
        }
        if (accion.seccionId) {
          const destino = document.getElementById(accion.seccionId);
          if (destino) {
            if (accion.pabellonFiltro && typeof window.aplicarFiltroPabellonExterno === 'function') {
              window.aplicarFiltroPabellonExterno(accion.pabellonFiltro);
            }
            alternarPanel(false);
            destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
            destino.focus({ preventScroll: true });
          } else {
            window.location.href = 'index.html#' + accion.seccionId;
          }
        }
      });
      burbuja.appendChild(document.createElement('br'));
      burbuja.appendChild(btnAccion);
    }

    mensajesBox.appendChild(burbuja);
    mensajesBox.scrollTop = mensajesBox.scrollHeight;
  }

  function renderizarSugerencias() {
    if (!sugerenciasBox) return;
    sugerenciasBox.innerHTML = '';
    SUGERENCIAS_RAPIDAS.forEach(function (texto) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'hai-chip';
      chip.textContent = texto;
      chip.addEventListener('click', function () {
        procesarConsulta(texto);
      });
      sugerenciasBox.appendChild(chip);
    });
  }

  function iniciarChat() {
    ocultarAlerta();
    if (mensajesBox) mensajesBox.innerHTML = '';
    agregarMensaje(
      'ia',
      'Hola, soy tu asistente orientativo de Mi UPC Sostenible. Te ayudo a ubicar estaciones de reciclaje, locales eco-amigables y Green Points. Para trámites oficiales o canjes reales, consulta con la administración del campus.'
    );
    renderizarSugerencias();
  }

  function alternarPanel(forzarEstado) {
    const abrir = typeof forzarEstado === 'boolean' ? forzarEstado : panel.hidden;
    panel.hidden = !abrir;
    launcher.setAttribute('aria-expanded', String(abrir));

    if (abrir) {
      if (mensajesBox && mensajesBox.children.length === 0) {
        iniciarChat();
      }
      entradaHai?.focus();
    } else {
      detenerVoz();
      launcher.focus();
    }
  }

  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function procesarConsulta(consultaRaw) {
    const consulta = (consultaRaw || '').trim();
    if (!consulta) return;

    ocultarAlerta();
    agregarMensaje('usuario', consulta);
    if (entradaHai) entradaHai.value = '';

    const textoNorm = normalizar(consulta);
    const hallazgo = BASE_CONOCIMIENTO.find(item =>
      item.palabras.some(palabra => textoNorm.includes(palabra))
    );

    if (hallazgo) {
      agregarMensaje('ia', hallazgo.respuesta, hallazgo);
    } else {
      agregarMensaje(
        'ia',
        'No encontré una coincidencia exacta para tu consulta. Prueba con las sugerencias rápidas de abajo o escribe palabras como "reciclaje", "empaques", "puntos" o "video".'
      );
    }
  }

  launcher.addEventListener('click', function () {
    alternarPanel();
  });

  btnCerrar?.addEventListener('click', function () {
    alternarPanel(false);
  });

  btnReiniciar?.addEventListener('click', function () {
    detenerVoz();
    iniciarChat();
    if (entradaHai) {
      entradaHai.value = '';
      entradaHai.focus();
    }
  });

  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape') {
      if (!panel.hidden) {
        alternarPanel(false);
      } else if (pantallaMovil && pantallaMovil.matches && navegacion && !navegacion.hidden) {
        cambiarMenu(false);
        botonMenu?.focus();
      } else if (submenu && submenu.open) {
        submenu.open = false;
        submenu.querySelector('summary')?.focus();
      }
    }
  });

  formHai?.addEventListener('submit', function (evento) {
    evento.preventDefault();
    procesarConsulta(entradaHai?.value || '');
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (btnVoz) {
    if (!SpeechRecognition) {
      btnVoz.title = 'Voz no soportada en este navegador; usa el campo de texto';
      btnVoz.addEventListener('click', function () {
        mostrarAlerta('Tu navegador no admite reconocimiento de voz. Escribe tu consulta directamente en el cuadro de texto.');
        entradaHai?.focus();
      });
    } else {
      recognition = new SpeechRecognition();
      recognition.lang = 'es-PE';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = function () {
        escuchando = true;
        ocultarAlerta();
        btnVoz.classList.add('escuchando');
        btnVoz.setAttribute('aria-pressed', 'true');
        if (entradaHai) entradaHai.placeholder = 'Escuchando... habla ahora';
      };

      recognition.onresult = function (event) {
        const transcripcion = event.results?.[0]?.[0]?.transcript || '';
        if (entradaHai) entradaHai.value = transcripcion;
        procesarConsulta(transcripcion);
      };

      recognition.onerror = function (event) {
        const mensajesError = {
          'not-allowed': 'El permiso del micrófono está bloqueado o denegado. Habilítalo en tu navegador o escribe tu consulta aquí abajo.',
          'no-speech': 'No se detectó voz. Inténtalo de nuevo cerca del micrófono o escribe tu pregunta.',
          'audio-capture': 'No se detectó un micrófono disponible. Puedes escribir tu consulta sin inconvenientes.',
          'network': 'Hubo un problema de red con el servicio de voz. Usa el campo de texto para continuar.'
        };
        mostrarAlerta(mensajesError[event.error] || 'No se pudo completar el dictado por voz. Escribe tu consulta en el campo de texto.');
        entradaHai?.focus();
      };

      recognition.onend = function () {
        detenerVoz();
      };

      btnVoz.addEventListener('click', function () {
        if (escuchando) {
          detenerVoz();
        } else {
          try {
            recognition.start();
          } catch {
            detenerVoz();
            mostrarAlerta('No se pudo iniciar el micrófono. Escribe tu consulta en el campo de texto.');
            entradaHai?.focus();
          }
        }
      });
    }
  }
})();
