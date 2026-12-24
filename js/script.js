// 1. Elementos da página
const form = document.querySelector(".converter-form");
const fields = document.querySelector(".form-fields");
const fromSelect = document.querySelector("#from-currency");
const toSelect = document.querySelector("#to-currency");
const amountInput = document.querySelector("#amount");
const swapButton = document.querySelector(".swap-button");
const resultCard = document.querySelector(".result-card");

// 2. Moedas aceitas
const currencies = ["BRL", "USD", "EUR", "GBP"];

// 3. Funções de apoio
function formatMoney(value, currency) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: currency }).format(value);
}

function showMessage(text, className) {
  resultCard.innerHTML = `<p class="${className}">${text}</p>`;
}

// Data de 30 dias antes, no formato AAAA-MM-DD
function getPastDate(date) {
  const pastDate = new Date(`${date}T00:00:00Z`);
  pastDate.setUTCDate(pastDate.getUTCDate() - 30);
  return pastDate.toISOString().slice(0, 10);
}

// Consulta a cotação; sem data, a API devolve a mais recente
async function fetchRate(from, to, date) {
  let url = `https://api.frankfurter.dev/v2/rate/${from}/${to}`;

  if (date) {
    url += `?date=${date}`;
  }

  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });

  if (!response.ok) {
    throw new Error(`Erro da API: ${response.status}`);
  }

  const data = await response.json();

  if (typeof data.rate !== "number" || data.rate <= 0 || !data.date) {
    throw new Error("Resposta inválida");
  }

  return data;
}

// Pulso da moeda: compara a cotação atual com a de 30 dias antes
async function showPulse(from, to, data) {
  const pulseLine = resultCard.querySelector(".pulse-line");
  const pulseText = resultCard.querySelector(".pulse-text");

  try {
    const pastData = await fetchRate(from, to, getPastDate(data.date));
    const change = (data.rate / pastData.rate - 1) * 100;
    const percent = Math.abs(change).toLocaleString("pt-BR", { maximumFractionDigits: 2 });

    if (change >= 0.01) {
      pulseLine.classList.add("is-up");
      pulseLine.innerHTML = '<path pathLength="1" d="M0 30H70L82 18L100 38L114 8L125 10H200"/>';
      pulseText.innerHTML = `▲ ${from} subiu ${percent}% frente a ${to} em 30 dias`;
    } else if (change <= -0.01) {
      pulseLine.classList.add("is-down");
      pulseLine.innerHTML = '<path pathLength="1" d="M0 10H70L82 22L100 2L114 32L125 30H200"/>';
      pulseText.innerHTML = `▼ ${from} caiu ${percent}% frente a ${to} em 30 dias`;
    } else {
      pulseText.innerHTML = `${from} ficou estável frente a ${to} em 30 dias`;
    }
  } catch (error) {
    console.error(error);
    pulseText.innerHTML = "Variação de 30 dias indisponível";
  }
}

async function copyResult(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    button.innerHTML = "Copiado!";
  } catch (error) {
    console.error(error);
    button.innerHTML = "Não foi possível copiar";
  }
}

function showResult(amount, from, to, rate, date) {
  const formattedRate = rate.toLocaleString("pt-BR", { maximumFractionDigits: 5 });
  const formattedDate = date.split("-").reverse().join("/");

  resultCard.innerHTML = `
    <img class="currency-flag" src="assets/${from.toLowerCase()}.svg" alt="">
    <p>${formatMoney(amount, from)}</p>
    <svg class="pulse-line" viewBox="0 0 200 40" aria-hidden="true">
      <path pathLength="1" d="M0 20H70L82 6L100 34L114 12L122 20H200"/>
    </svg>
    <p class="pulse-text">Medindo o pulso…</p>
    <img class="currency-flag" src="assets/${to.toLowerCase()}.svg" alt="">
    <p class="result-value">${formatMoney(amount * rate, to)}</p>
    <p class="rate-info">1 ${from} = ${formattedRate} ${to}<br>Cotação de ${formattedDate}</p>
    <button type="button" class="copy-button">Copiar resultado</button>
  `;

  const copyButton = resultCard.querySelector(".copy-button");
  const summary = `${formatMoney(amount, from)} = ${formatMoney(amount * rate, to)} (cotação de ${formattedDate})`;

  copyButton.addEventListener("click", function () {
    copyResult(summary, copyButton);
  });
}

// 4. Conversão
async function convertCurrency(event) {
  event.preventDefault(); // impede o recarregamento da página

  const from = fromSelect.value;
  const to = toSelect.value;
  const amount = Number(amountInput.value);

  if (!currencies.includes(from) || !currencies.includes(to)) {
    showMessage("Escolha uma das moedas da lista.", "error-message");
  } else if (from === to) {
    showMessage("Escolha duas moedas diferentes.", "error-message");
  } else if (amountInput.value === "" || !Number.isFinite(amount) || amount <= 0) {
    showMessage("Digite um valor maior que zero.", "error-message");
  } else {
    showMessage("Buscando cotação…", "loading-message");
    fields.disabled = true;

    try {
      const data = await fetchRate(from, to);
      showResult(amount, from, to, data.rate, data.date);
      await showPulse(from, to, data);
    } catch (error) {
      console.error(error);
      showMessage("Não foi possível obter a cotação. Verifique sua conexão e tente novamente.", "error-message");
    }

    fields.disabled = false;
  }
}

// Evita mostrar um resultado antigo depois de mudar os campos
function clearResult() {
  showMessage("Clique em Converter para ver o resultado.", "");
}

function swapCurrencies() {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;
  clearResult();
}

// 5. Eventos
document.querySelectorAll(".quick-button").forEach(function (button) {
  button.addEventListener("click", function () {
    amountInput.value = button.dataset.value;
    clearResult();
  });
});

form.addEventListener("submit", convertCurrency);
form.addEventListener("input", clearResult);
swapButton.addEventListener("click", swapCurrencies);
