/* ==========================================================================
   SALUDYA - INTERACTIVIDAD PARA EXAMEN DE HCI
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ------------------------------------------------------------------------
     1. MENSAJE DE CONFIRMACIÓN GENERAL EN CADA ACCIÓN
     ------------------------------------------------------------------------ */
  const avisoConfirmacion = document.getElementById("aviso-confirmacion");
  const textoConfirmacion = document.getElementById("texto-confirmacion");
  const btnCerrarAviso = document.getElementById("btn-cerrar-aviso");
  let temporizadorAviso = null;

  // Muestra un aviso claro en pantalla ante cada interacción del usuario
  function mostrarAviso(mensaje) {
    clearTimeout(temporizadorAviso);
    textoConfirmacion.textContent = mensaje;
    avisoConfirmacion.classList.remove("oculto");

    temporizadorAviso = setTimeout(() => {
      avisoConfirmacion.classList.add("oculto");
    }, 5000);
  }

  btnCerrarAviso.addEventListener("click", () => {
    avisoConfirmacion.classList.add("oculto");
  });


  /* ------------------------------------------------------------------------
     2. MENÚ SUPERIOR PARA CAMBIAR ENTRE "JÓVENES", "PADRES" Y "MAYORES"
     ------------------------------------------------------------------------ */
  const botonesSegmento = document.querySelectorAll(".tab-btn");
  const pantallas = document.querySelectorAll(".pantalla");

  botonesSegmento.forEach((boton) => {
    boton.addEventListener("click", () => {
      botonesSegmento.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      const idPantalla = boton.getAttribute("data-pantalla");
      pantallas.forEach((p) => {
        p.classList.toggle("activa", p.id === idPantalla);
      });

      // Detener voz si el usuario cambia de pantalla
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      mostrarAviso(`Pantalla activa: ${boton.textContent.trim()}`);
    });
  });


  /* ========================================================================
     3. PANTALLA 1 – JÓVENES (CELULAR)
     ======================================================================== */
  const inputBuscarJovenes = document.getElementById("input-buscar-jovenes");
  const chipsFiltro = document.querySelectorAll(".chip-filtro");
  const tarjetasJovenes = document.querySelectorAll("#lista-medicos-jovenes .tarjeta-medico");
  let filtroActivo = null;

  // Filtra la lista según texto y botones "Hoy", "Cerca de mí" y "Mi seguro"
  function aplicarFiltrosJovenes() {
    const consulta = inputBuscarJovenes.value.toLowerCase().trim();

    tarjetasJovenes.forEach((tarjeta) => {
      const textoTarjeta = tarjeta.getAttribute("data-texto").toLowerCase();
      const coincideTexto = textoTarjeta.includes(consulta);

      let coincideFiltro = true;
      if (filtroActivo === "hoy") {
        coincideFiltro = tarjeta.getAttribute("data-hoy") === "true";
      } else if (filtroActivo === "cerca") {
        coincideFiltro = tarjeta.getAttribute("data-cerca") === "true";
      } else if (filtroActivo === "seguro") {
        coincideFiltro = tarjeta.getAttribute("data-seguro") === "true";
      }

      tarjeta.classList.toggle("oculto", !(coincideTexto && coincideFiltro));
    });
  }

  inputBuscarJovenes.addEventListener("input", aplicarFiltrosJovenes);

  chipsFiltro.forEach((chip) => {
    chip.addEventListener("click", () => {
      const tipo = chip.getAttribute("data-filtro");
      if (filtroActivo === tipo) {
        filtroActivo = null;
        chip.classList.remove("activo");
        mostrarAviso("Filtro quitado: mostrando todos los médicos.");
      } else {
        chipsFiltro.forEach((c) => c.classList.remove("activo"));
        chip.classList.add("activo");
        filtroActivo = tipo;
        mostrarAviso(`Filtro aplicado: ${chip.textContent.trim()}`);
      }
      aplicarFiltrosJovenes();
    });
  });

  // IA de Jóvenes: "¿Por qué?", "Cambiar" y "Apagar"
  const btnPorqueJovenes = document.getElementById("btn-porque-jovenes");
  const btnCambiarJovenes = document.getElementById("btn-cambiar-jovenes");
  const btnApagarJovenes = document.getElementById("btn-apagar-jovenes");
  const iaMotivoJovenes = document.getElementById("ia-motivo-jovenes");
  const iaCambiarJovenes = document.getElementById("ia-cambiar-jovenes");
  const iaContenidoJovenes = document.getElementById("ia-contenido-jovenes");
  const iaTituloJovenes = document.getElementById("ia-titulo-jovenes");
  const iaTextoJovenes = document.getElementById("ia-texto-jovenes");
  const iaEstadoJovenes = document.getElementById("ia-estado-jovenes");
  const selectSintomaJovenes = document.getElementById("select-sintoma-jovenes");
  const btnAplicarSintomaJovenes = document.getElementById("btn-aplicar-sintoma-jovenes");
  let iaJovenesEncendida = true;

  btnPorqueJovenes.addEventListener("click", () => {
    if (!iaJovenesEncendida) return;
    iaCambiarJovenes.classList.add("oculto");
    iaMotivoJovenes.classList.toggle("oculto");
    mostrarAviso("Mostrando motivo de la sugerencia IA.");
  });

  btnCambiarJovenes.addEventListener("click", () => {
    if (!iaJovenesEncendida) return;
    iaMotivoJovenes.classList.add("oculto");
    iaCambiarJovenes.classList.toggle("oculto");
  });

  btnAplicarSintomaJovenes.addEventListener("click", () => {
    const [especialidad, descripcion] = selectSintomaJovenes.value.split("|");
    iaTituloJovenes.textContent = `🤖 Sugerido (IA): ${especialidad}`;
    iaTextoJovenes.textContent = descripcion;
    iaCambiarJovenes.classList.add("oculto");
    mostrarAviso(`Sugerencia actualizada a ${especialidad}.`);
  });

  btnApagarJovenes.addEventListener("click", () => {
    iaJovenesEncendida = !iaJovenesEncendida;
    iaContenidoJovenes.classList.toggle("oculto", !iaJovenesEncendida);
    iaEstadoJovenes.textContent = iaJovenesEncendida ? "Activa" : "Apagada";
    btnApagarJovenes.textContent = iaJovenesEncendida ? "⏹️ Apagar" : "▶️ Encender";
    mostrarAviso(iaJovenesEncendida ? "Sugerencia IA activada." : "Sugerencia IA apagada.");
  });

  // Botón "Guardar" (cambia a "Guardado") y botón principal "Reservar" ("Cita reservada")
  document.querySelectorAll(".btn-guardar-joven").forEach((btn) => {
    btn.addEventListener("click", () => {
      const estaGuardado = btn.getAttribute("data-guardado") === "true";
      if (estaGuardado) {
        btn.setAttribute("data-guardado", "false");
        btn.textContent = "🔖 Guardar";
        btn.classList.remove("guardado");
        mostrarAviso("Médico quitado de guardados.");
      } else {
        btn.setAttribute("data-guardado", "true");
        btn.textContent = "📌 Guardado";
        btn.classList.add("guardado");
        mostrarAviso("Guardado en tu lista.");
      }
    });
  });

  document.querySelectorAll(".btn-reservar-joven").forEach((btn) => {
    btn.addEventListener("click", () => {
      const medico = btn.getAttribute("data-medico");
      mostrarAviso(`Cita reservada con ${medico}. Te recordamos 1 día antes.`);
    });
  });

  // Menú inferior de Jóvenes
  document.querySelectorAll(".item-menu-movil").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".item-menu-movil").forEach((i) => i.classList.remove("activo"));
      item.classList.add("activo");
      mostrarAviso(`Sección: ${item.getAttribute("data-accion")}`);
    });
  });


  /* ========================================================================
     4. PANTALLA 2 – PADRES (COMPUTADORA)
     ======================================================================== */
  const btnPorquePadres = document.getElementById("btn-porque-padres");
  const btnElegirOtroPadres = document.getElementById("btn-elegir-otro-padres");
  const iaMotivoPadres = document.getElementById("ia-motivo-padres");
  const iaTituloPadres = document.getElementById("ia-titulo-padres");
  const iaTextoPadres = document.getElementById("ia-texto-padres");

  const panelConfirmacionPadre = document.getElementById("panel-confirmacion-padre");
  const textoConfirmacionPadre = document.getElementById("texto-confirmacion-padre");
  const selectIntegrantePadre = document.getElementById("select-integrante-padre");
  const btnConfirmarReservaPadre = document.getElementById("btn-confirmar-reserva-padre");
  const btnCancelarReservaPadre = document.getElementById("btn-cancelar-reserva-padre");
  const listaFamilia = document.getElementById("lista-familia");

  let medicoCandidatoPadre = { medico: "Dr. C", precio: "S/ 90" };
  let indiceSugerenciaPadre = 0;

  const sugerenciasPadres = [
    {
      titulo: "🤖 Sugerido (IA): Dr. C, más cerca y más barato",
      texto: "El Dr. C está a 10 minutos de casa, cuesta S/ 90 y tiene su orden lista. Nada se reserva sin que tú confirmes."
    },
    {
      titulo: "🤖 Sugerido (IA): Dr. A, tarifa más baja (S/ 80)",
      texto: "El Dr. A cuesta S/ 80 en Sede San Borja y tiene requisito listo. Nada se reserva sin que tú confirmes."
    }
  ];

  btnPorquePadres.addEventListener("click", () => {
    iaMotivoPadres.classList.toggle("oculto");
    mostrarAviso("Mostrando motivo de la sugerencia IA para padres.");
  });

  btnElegirOtroPadres.addEventListener("click", () => {
    indiceSugerenciaPadre = (indiceSugerenciaPadre + 1) % sugerenciasPadres.length;
    const actual = sugerenciasPadres[indiceSugerenciaPadre];
    iaTituloPadres.textContent = actual.titulo;
    iaTextoPadres.textContent = actual.texto;
    mostrarAviso("Mostrando otra opción sugerida por la IA.");
  });

  // Al pulsar "Reservar" en un médico habilitado, solicita confirmación explícita
  document.querySelectorAll(".btn-reservar-padre").forEach((btn) => {
    btn.addEventListener("click", () => {
      medicoCandidatoPadre = {
        medico: btn.getAttribute("data-medico"),
        precio: btn.getAttribute("data-precio")
      };
      textoConfirmacionPadre.textContent = `¿Confirmas reservar con ${medicoCandidatoPadre.medico} (${medicoCandidatoPadre.precio})?`;
      panelConfirmacionPadre.classList.remove("oculto");
      mostrarAviso("Confirma el integrante y pulsa 'Sí, confirmar cita'.");
    });
  });

  btnCancelarReservaPadre.addEventListener("click", () => {
    panelConfirmacionPadre.classList.add("oculto");
    mostrarAviso("Reserva cancelada. No se realizó ningún cambio.");
  });

  btnConfirmarReservaPadre.addEventListener("click", () => {
    const integrante = selectIntegrantePadre.value;
    const li = document.createElement("li");
    li.className = "item-familia";
    li.innerHTML = `
      <span><strong>${integrante}</strong> · ${medicoCandidatoPadre.medico} (${medicoCandidatoPadre.precio})</span>
      <span class="estado-confirmada">✅ Confirmada</span>
    `;
    listaFamilia.appendChild(li);

    panelConfirmacionPadre.classList.add("oculto");
    mostrarAviso(`Cita confirmada para ${integrante} con ${medicoCandidatoPadre.medico}.`);
  });

  // Menú superior de Padres
  document.querySelectorAll(".btn-menu-top").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".btn-menu-top").forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");
      mostrarAviso(`Sección de Padres: ${btn.getAttribute("data-secc-padres")}`);
    });
  });


  /* ========================================================================
     5. PANTALLA 3 – MAYORES (CELULAR, TODO GRANDE)
     ======================================================================== */
  const marcoMayores = document.getElementById("marco-mayores");
  const btnLetraGrande = document.getElementById("btn-letra-grande");
  const btnContraste = document.getElementById("btn-contraste");
  const btnEscuchar = document.getElementById("btn-escuchar");
  const textoCitaMayor = document.getElementById("texto-cita-mayor");

  const btnQueSignifica = document.getElementById("btn-que-significa");
  const explicacionCopago = document.getElementById("explicacion-copago");

  const btnMicrofonoIa = document.getElementById("btn-microfono-ia");
  const vozPreguntaMayor = document.getElementById("voz-pregunta-mayor");
  const btnEscribirMayor = document.getElementById("btn-escribir-mayor");
  const filaEscribirMayor = document.getElementById("fila-escribir-mayor");
  const inputvozMayor = document.getElementById("input-voz-mayor");
  const btnEnviarVozMayor = document.getElementById("btn-enviar-voz-mayor");
  const btnVozSi = document.getElementById("btn-voz-si");
  const btnVozNo = document.getElementById("btn-voz-no");

  const btnAbrirRegistro = document.getElementById("btn-abrir-registro");
  const asistenteRegistro = document.getElementById("asistente-registro");
  const btnCerrarRegistro = document.getElementById("btn-cerrar-registro");
  const tituloPasoRegistro = document.getElementById("titulo-paso-registro");
  const paso1 = document.getElementById("paso-1");
  const paso2 = document.getElementById("paso-2");
  const paso3 = document.getElementById("paso-3");
  const btnSiguientePaso1 = document.getElementById("btn-siguiente-paso-1");
  const btnSiguientePaso2 = document.getElementById("btn-siguiente-paso-2");
  const btnFinalizarRegistro = document.getElementById("btn-finalizar-registro");

  let escalaActual = 1;
  let pedidoActualVoz = "cardiología el lunes a las 9";

  // Botón "A+" (agranda la letra)
  btnLetraGrande.addEventListener("click", () => {
    escalaActual = escalaActual === 1 ? 1.2 : 1;
    marcoMayores.style.setProperty("--escala-mayores", String(escalaActual));
    const agrandada = escalaActual > 1;
    btnLetraGrande.setAttribute("aria-pressed", String(agrandada));
    mostrarAviso(agrandada ? "Letra agrandada." : "Tamaño de letra normal.");
  });

  // Botón "Contraste" (alto contraste)
  btnContraste.addEventListener("click", () => {
    const activo = marcoMayores.classList.toggle("alto-contraste");
    btnContraste.setAttribute("aria-pressed", String(activo));
    mostrarAviso(activo ? "Alto contraste activado." : "Colores normales activados.");
  });

  // Función auxiliar para leer en voz alta en español
  function leerTexto(texto) {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const enunciado = new SpeechSynthesisUtterance(texto);
      enunciado.lang = "es-PE";
      enunciado.rate = 0.9;
      window.speechSynthesis.speak(enunciado);
    }
  }

  // Botón "Escuchar" (lee en voz alta)
  btnEscuchar.addEventListener("click", () => {
    const textoLeer = `${textoCitaMayor.textContent.trim()}. Copago: S/ 20. ${vozPreguntaMayor.textContent.trim()}`;
    leerTexto(textoLeer);
    mostrarAviso("Leyendo la pantalla en voz alta.");
  });

  // Botón "¿Qué significa?" junto a Copago: S/ 20
  btnQueSignifica.addEventListener("click", () => {
    explicacionCopago.classList.toggle("oculto");
    mostrarAviso("Explicación simple de copago mostrada.");
  });

  // Botón grande de micrófono "Pedir cita hablando (IA)"
  btnMicrofonoIa.addEventListener("click", () => {
    pedidoActualVoz = "cardiología el lunes a las 9";
    vozPreguntaMayor.textContent = "¿Reservo cardiología el lunes a las 9?";
    leerTexto("Entendí: cardiología el lunes a las 9. ¿Reservo cardiología el lunes a las 9? Responde Sí o No.");
    mostrarAviso("Asistente por voz listo: ¿Reservo cardiología el lunes a las 9?");
  });

  // Botón "Escribir" dentro del asistente por voz
  btnEscribirMayor.addEventListener("click", () => {
    filaEscribirMayor.classList.toggle("oculto");
    if (!filaEscribirMayor.classList.contains("oculto")) {
      inputvozMayor.focus();
    }
  });

  btnEnviarVozMayor.addEventListener("click", () => {
    const escrito = inputvozMayor.value.trim() || "cardiología el lunes a las 9";
    pedidoActualVoz = escrito;
    vozPreguntaMayor.textContent = `¿Reservo ${escrito}?`;
    filaEscribirMayor.classList.add("oculto");
    inputvozMayor.value = "";
    leerTexto(`¿Reservo ${escrito}?`);
    mostrarAviso(`Pregunta lista: ¿Reservo ${escrito}?`);
  });

  // Botones "Sí" y "No" del asistente por voz
  btnVozSi.addEventListener("click", () => {
    textoCitaMayor.textContent = `Cita confirmada · ${pedidoActualVoz} · Te avisamos un día antes`;
    leerTexto(`Listo. ${textoCitaMayor.textContent}`);
    mostrarAviso("Cita confirmada.");
  });

  btnVozNo.addEventListener("click", () => {
    vozPreguntaMayor.textContent = "De acuerdo, no reservamos. Puedes pulsar el micrófono o Escribir.";
    mostrarAviso("No se reservó ninguna cita.");
  });

  // Botón "Crear cuenta" con registro en 3 pasos cortos y datos autocompletados
  function reiniciarPasosRegistro() {
    tituloPasoRegistro.textContent = "Paso 1 de 3: Tu nombre";
    paso1.classList.remove("oculto");
    paso2.classList.add("oculto");
    paso3.classList.add("oculto");
  }

  btnAbrirRegistro.addEventListener("click", () => {
    reiniciarPasosRegistro();
    asistenteRegistro.classList.remove("oculto");
    mostrarAviso("Registro iniciado: Paso 1 de 3 con datos listos para revisar.");
  });

  btnCerrarRegistro.addEventListener("click", () => {
    asistenteRegistro.classList.add("oculto");
    mostrarAviso("Registro cerrado.");
  });

  btnSiguientePaso1.addEventListener("click", () => {
    tituloPasoRegistro.textContent = "Paso 2 de 3: Tu teléfono";
    paso1.classList.add("oculto");
    paso2.classList.remove("oculto");
    mostrarAviso("Paso 2 de 3.");
  });

  btnSiguientePaso2.addEventListener("click", () => {
    tituloPasoRegistro.textContent = "Paso 3 de 3: Tu seguro";
    paso2.classList.add("oculto");
    paso3.classList.remove("oculto");
    mostrarAviso("Paso 3 de 3.");
  });

  btnFinalizarRegistro.addEventListener("click", () => {
    const nombre = document.getElementById("reg-nombre").value.trim() || "Usuario";
    asistenteRegistro.classList.add("oculto");
    mostrarAviso(`Cuenta creada para ${nombre}.`);
  });

  // Menú inferior de 3 botones grandes: Mis citas, Pedir cita, Ayuda
  document.querySelectorAll(".btn-grande-mayor").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".btn-grande-mayor").forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");
      const opcion = btn.getAttribute("data-mayor-btn");
      if (opcion === "Ayuda") {
        mostrarAviso("Ayuda activada: un asesor de SaludYa te apoyará paso a paso.");
      } else {
        mostrarAviso(`Abriendo: ${opcion}`);
      }
    });
  });

});