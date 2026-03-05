const API_BASE_URL = "http://127.0.0.1:8000";

const form = document.getElementById("apod-form");
const birthdateInput = document.getElementById("birthdate");
const statusEl = document.getElementById("status");

const resultSection = document.getElementById("result");
const imageEl = document.getElementById("apod-image");
const videoEl = document.getElementById("apod-video");
const titleEl = document.getElementById("apod-title");
const dateEl = document.getElementById("apod-date");
const explanationEl = document.getElementById("apod-explanation");
const creditEl = document.getElementById("apod-credit");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const date = birthdateInput.value;
  if (!date) {
    setStatus("Por favor, selecione sua data de nascimento.", "error");
    return;
  }

  setStatus("Buscando sua imagem na NASA...", "success");
  setLoading(true);

  try {
    const url = new URL("/apod", API_BASE_URL);
    url.searchParams.set("date", date);

    const response = await fetch(url.toString());
    if (!response.ok) {
      const payload = await safeJson(response);
      handleErrorResponse(response.status, payload);
      return;
    }

    const data = await response.json();
    renderResult(data);
    setStatus("Imagem carregada com sucesso!", "success");
  } catch (error) {
    console.error(error);
    setStatus("Erro ao comunicar com o servidor. Verifique se o backend está rodando.", "error");
  } finally {
    setLoading(false);
  }
});

function setStatus(message, type = "") {
  statusEl.textContent = message || "";
  statusEl.classList.remove("error", "success");
  if (type) {
    statusEl.classList.add(type);
  }
}

function setLoading(isLoading) {
  const button = form.querySelector("button[type='submit']");
  if (!button) return;

  button.disabled = isLoading;
  button.textContent = isLoading ? "Carregando..." : "Ver imagem";
}

async function safeJson(response) {
  try {
    return await response.json();
  } catch (_) {
    return null;
  }
}

function handleErrorResponse(status, payload) {
  let message = "Erro ao buscar imagem na NASA.";

  if (payload && payload.detail) {
    if (typeof payload.detail === "string") {
      message = payload.detail;
    } else if (payload.detail.message) {
      message = payload.detail.message;
    }
  }

  setStatus(message, "error");
}

function renderResult(data) {
  if (!data) return;

  resultSection.classList.remove("hidden");

  const { title, date, explanation, media_type, url, hdurl, copyright } = data;

  titleEl.textContent = title || "Astronomy Picture of the Day";
  dateEl.textContent = date ? `Data: ${formatDate(date)}` : "";
  explanationEl.textContent = explanation || "";
  creditEl.textContent = copyright ? `Créditos: ${copyright}` : "";

  imageEl.classList.add("hidden");
  videoEl.classList.add("hidden");

  if (media_type === "video") {
    videoEl.src = url;
    videoEl.classList.remove("hidden");
  } else {
    imageEl.src = hdurl || url;
    imageEl.alt = title || "Imagem do dia da NASA";
    imageEl.classList.remove("hidden");
  }
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

