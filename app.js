const preguntasQuiz = [
  {
    q: "1. ¿Qué garantiza el ejercicio de los derechos sexuales y reproductivos en jóvenes?",
    options: [
      "Información confiable, confidencialidad y atención sin discriminación",
      "Falta de orientación médica",
      "Trámites con multa"
    ],
    ans: 0,
    fb: "La orientación y atención deben ser confidenciales, respetuosas y accesibles."
  },
  {
    q: "2. ¿Qué instituciones apoyan la salud y orientación en Villa Victoria?",
    options: [
      "IMSS Bienestar y Secretaría de Salud del EDOMEX",
      "Registro Civil vehicular",
      "Cámara de comercio"
    ],
    ans: 0,
    fb: "IMSS Bienestar y la Secretaría de Salud del Estado de México brindan orientación y servicios."
  },
  {
    q: "3. ¿Qué es cierto sobre hablar de salud sexual en la adolescencia?",
    options: [
      "Ayuda a tomar decisiones responsables y prevenir embarazos no planeados",
      "Provoca inicio sexual temprano",
      "No tiene relación con el bienestar"
    ],
    ans: 0,
    fb: "Contar con información clara y oportuna fortalece la prevención y el autocuidado."
  },
  {
    q: "4. ¿Existe riesgo de embarazo en la primera relación sexual sin protección?",
    options: [
      "Sí, existe probabilidad desde la primera relación",
      "No, nunca hay riesgo la primera vez",
      "Solo si es de noche"
    ],
    ans: 0,
    fb: "Puede ocurrir un embarazo desde la primera relación sin protección adecuada."
  },
  {
    q: "5. ¿Cómo influye la prevención del embarazo adolescente en el proyecto de vida?",
    options: [
      "Favorece la continuidad escolar, metas personales y bienestar socioemocional",
      "Impide acudir a centros de salud",
      "No afecta los planes a futuro"
    ],
    ans: 0,
    fb: "Tomar decisiones informadas ayuda a proteger los estudios, metas y bienestar."
  }
];

function marcarOpcion(idxPregunta, idxOpcion) {
  const input = document.getElementById(`q_${idxPregunta}_${idxOpcion}`);
  if (input) {
    input.checked = true;
  }

  preguntasQuiz[idxPregunta].options.forEach((_, j) => {
    const fila = document.getElementById(`fila_op_${idxPregunta}_${j}`);
    const btn = document.getElementById(`btn_op_${idxPregunta}_${j}`);
    if (!fila || !btn) return;

    if (j === idxOpcion) {
      fila.classList.add("border-primary", "bg-primary-subtle");
      btn.classList.remove("btn-outline-primary");
      btn.classList.add("btn-primary");
      btn.textContent = "Seleccionada";
    } else {
      fila.classList.remove("border-primary", "bg-primary-subtle");
      btn.classList.remove("btn-primary");
      btn.classList.add("btn-outline-primary");
      btn.textContent = "Seleccionar";
    }
  });
}

function obtenerRespuestasSeleccionadas() {
  return preguntasQuiz.map((item, idx) => {
    const marcada = document.querySelector(`input[name="quiz_${idx}"]:checked`);
    const elegida = marcada ? Number(marcada.value) : -1;
    return {
      pregunta: item.q,
      elegida,
      correcta: item.ans,
      esCorrecta: elegida === item.ans,
      textoElegido: elegida >= 0 ? item.options[elegida] : "Sin responder",
      textoCorrecto: item.options[item.ans],
      retro: item.fb
    };
  });
}

function renderQuiz(contenedorId = "contenedorQuiz", supabaseClient = null, usuarioId = null) {
  const cont = document.getElementById(contenedorId);
  if (!cont) return;

  cont.innerHTML =
    preguntasQuiz
      .map(
        (item, idx) => `
        <div class="mb-3 p-3 rounded-3 border bg-white" id="bloque_pregunta_${idx}">
          <p class="fw-semibold small mb-2">${item.q}</p>
          <div class="d-flex flex-column gap-2">
            ${item.options
              .map(
                (op, i) => `
                <div
                  id="fila_op_${idx}_${i}"
                  class="d-flex justify-content-between align-items-center gap-2 p-2 rounded-3 border"
                >
                  <div class="form-check m-0">
                    <input
                      class="form-check-input"
                      type="radio"
                      name="quiz_${idx}"
                      id="q_${idx}_${i}"
                      value="${i}"
                      onchange="marcarOpcion(${idx},${i})"
                    >
                    <label class="form-check-label small" for="q_${idx}_${i}">${op}</label>
                  </div>
                  <button
                    type="button"
                    id="btn_op_${idx}_${i}"
                    class="btn btn-outline-primary btn-sm rounded-pill px-3 flex-shrink-0"
                    onclick="marcarOpcion(${idx},${i})"
                  >
                    Seleccionar
                  </button>
                </div>
              `
              )
              .join("")}
          </div>
          <div id="revision_pregunta_${idx}" class="mt-2 small"></div>
        </div>
      `
      )
      .join("") +
    `
      <div class="d-flex flex-wrap gap-2 mt-2">
        <button type="button" id="btnCalcularQuiz" class="btn btn-primary btn-sm rounded-pill px-3">
          Calcular resultado
        </button>
        <button type="button" id="btnRevisarBienMal" class="btn btn-outline-dark btn-sm rounded-pill px-3">
          Ver cuáles están bien o mal
        </button>
      </div>
      <div id="salidaQuiz" class="mt-3"></div>
    `;

  document.getElementById("btnCalcularQuiz").addEventListener("click", async () => {
    const detalle = obtenerRespuestasSeleccionadas();
    const puntaje = detalle.filter((d) => d.esCorrecta).length;

    if (supabaseClient) {
      try {
        await supabaseClient.from("resultados_cuestionario").insert({
          usuario_id: usuarioId || null,
          puntaje,
          total_preguntas: preguntasQuiz.length
        });
      } catch (_) {}
    }

    document.getElementById("salidaQuiz").innerHTML = `
      <div class="alert alert-success small rounded-3 mb-0">
        <strong>Puntaje obtenido: ${puntaje} / ${preguntasQuiz.length}</strong>.
        Presiona <strong>"Ver cuáles están bien o mal"</strong> para revisar cada pregunta.
      </div>
    `;
  });

  document.getElementById("btnRevisarBienMal").addEventListener("click", () => {
    const detalle = obtenerRespuestasSeleccionadas();
    const aciertos = detalle.filter((d) => d.esCorrecta).length;

    detalle.forEach((d, idx) => {
      const revEl = document.getElementById(`revision_pregunta_${idx}`);
      const bloqueEl = document.getElementById(`bloque_pregunta_${idx}`);
      if (!revEl || !bloqueEl) return;

      if (d.esCorrecta) {
        bloqueEl.classList.remove("border-danger");
        bloqueEl.classList.add("border-success");
        revEl.innerHTML = `
          <span class="badge bg-success me-1">Bien</span>
          <span class="text-success fw-semibold">Respuesta correcta: ${d.textoCorrecto}.</span>
          <div class="text-secondary mt-1">${d.retro}</div>
        `;
      } else {
        bloqueEl.classList.remove("border-success");
        bloqueEl.classList.add("border-danger");
        revEl.innerHTML = `
          <span class="badge bg-danger me-1">Mal</span>
          <span class="text-danger fw-semibold">Tu respuesta: ${d.textoElegido}.</span>
          <div class="text-success fw-semibold mt-1">Correcta: ${d.textoCorrecto}</div>
          <div class="text-secondary mt-1">${d.retro}</div>
        `;
      }
    });

    document.getElementById("salidaQuiz").innerHTML = `
      <div class="alert alert-info small rounded-3 mb-0">
        Revisión completada: <strong>${aciertos} bien</strong> y <strong>${preguntasQuiz.length - aciertos} mal / sin responder</strong> de ${preguntasQuiz.length}.
      </div>
    `;
  });
}

window.marcarOpcion = marcarOpcion;
window.renderQuiz = renderQuiz;

document.addEventListener("DOMContentLoaded", () => {
  renderQuiz("contenedorQuiz");
});