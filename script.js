/* ==========================================================
   script.js — Simulador de taxa condominial
   Fluxo: envio -> limpa mensagens -> lê e trata os campos ->
   valida (lança erro) -> calcula -> mostra resultado.
   Erros de validação são lançados com throw e tratados no catch.
   ========================================================== */

// Formulário, área de resultado e campos (guardados em um objeto)
const form = document.querySelector("#form-simulador");
const resultado = document.querySelector("#resultado");
const campos = {
  despesas: document.querySelector("#despesas"),
  unidades: document.querySelector("#unidades"),
  reserva: document.querySelector("#reserva"),
};

// Regras de validação definidas por mim
const LIMITES = { despesasMax: 10000000, unidadesMax: 1000, reservaMax: 30 };

// Erro próprio: guarda qual campo falhou para mostrar a mensagem no lugar certo
class ErroDeCampo extends Error {
  constructor(campo, mensagem) {
    super(mensagem);
    this.name = "ErroDeCampo";
    this.campo = campo;
  }
}

// Formata um número como moeda brasileira (ex.: R$ 330,00)
function formatarReal(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Trata o texto do campo: tira espaços, aceita vírgula decimal e converte em número.
// Lança ErroDeCampo se estiver vazio ou não for um número finito.
function lerNumero(campo, rotulo) {
  const texto = campo.value.trim().replace(",", ".");
  if (texto === "") {
    throw new ErroDeCampo(campo, `Preencha o campo "${rotulo}".`);
  }
  const numero = Number(texto);
  if (!Number.isFinite(numero)) {
    throw new ErroDeCampo(campo, `"${rotulo}" deve ser um número válido.`);
  }
  return numero;
}

// Lê e valida os três campos; devolve os números já tratados
function lerDados() {
  const despesas = lerNumero(campos.despesas, "Despesas mensais");
  if (despesas <= 0 || despesas > LIMITES.despesasMax) {
    throw new ErroDeCampo(campos.despesas, "As despesas devem ser maiores que zero e de até R$ 10.000.000,00.");
  }
  const unidades = lerNumero(campos.unidades, "Número de unidades");
  if (!Number.isInteger(unidades) || unidades < 1 || unidades > LIMITES.unidadesMax) {
    throw new ErroDeCampo(campos.unidades, "Informe um número inteiro de unidades, de 1 a 1000.");
  }
  const reserva = lerNumero(campos.reserva, "Fundo de reserva");
  if (reserva < 0 || reserva > LIMITES.reservaMax) {
    throw new ErroDeCampo(campos.reserva, "O fundo de reserva deve ficar entre 0% e 30%.");
  }
  return { despesas, unidades, reserva };
}

// Cálculo: total = despesas + reserva; taxa = total dividido pelas unidades
function calcular({ despesas, unidades, reserva }) {
  const total = despesas * (1 + reserva / 100);
  return { total, taxa: total / unidades };
}

// Mostra o resultado na página (textContent evita inserir HTML)
function exibirResultado(dados, calculo) {
  const destaque = document.createElement("p");
  destaque.className = "resultado-valor";
  destaque.textContent = `${formatarReal(calculo.taxa)} por unidade, por mês`;
  const detalhe = document.createElement("p");
  detalhe.textContent = `Total mensal com ${dados.reserva}% de fundo de reserva: ${formatarReal(calculo.total)}, dividido por ${dados.unidades} unidades.`;
  resultado.replaceChildren(destaque, detalhe);
}

// Mostra a mensagem de erro junto do campo e leva o foco até ele
function mostrarErro(erro) {
  const campo = erro.campo;
  document.querySelector(`#erro-${campo.id}`).textContent = erro.message;
  campo.setAttribute("aria-invalid", "true");
  campo.focus();
}

// Apaga erros e resultado anteriores (a página volta ao estado limpo)
function limparMensagens() {
  for (const campo of Object.values(campos)) {
    document.querySelector(`#erro-${campo.id}`).textContent = "";
    campo.removeAttribute("aria-invalid");
  }
  resultado.replaceChildren();
}

// Envio: o JavaScript assume o controle (preventDefault) e trata os erros
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  limparMensagens();
  try {
    const dados = lerDados();
    exibirResultado(dados, calcular(dados));
  } catch (erro) {
    if (erro instanceof ErroDeCampo) {
      mostrarErro(erro); // erro de validação esperado
    } else {
      console.error(erro); // erro inesperado: registra e avisa sem quebrar a página
      resultado.textContent = "Ocorreu um erro inesperado. Recarregue a página e tente de novo.";
    }
  }
});

// Botão "Limpar" também apaga mensagens e resultado
form.addEventListener("reset", limparMensagens);
