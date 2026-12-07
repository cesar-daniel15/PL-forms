// Validação do formulário do lado do cliente (Parte 3)
(function () {
  "use strict";

  const formulario = document.getElementById("myform");
  if (!formulario) return;

  // Regras de validação por campo (chave = atributo "name").
  // Cada regra devolve true quando o campo é válido ou a mensagem de erro.
  const regras = {
    "primeiro-nome": (campo) =>
      campo.value.trim() !== "" || "Preencha o primeiro nome.",

    "apelido": (campo) =>
      campo.value.trim() !== "" || "Preencha o apelido.",

    "email": (campo) => {
      const valor = campo.value.trim();
      if (valor === "") return "Preencha o email.";
      return (
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ||
        "Introduza um email válido (ex.: utilizador@dominio.pt)."
      );
    },

    "rua": (campo) =>
      campo.value.trim() !== "" || "Preencha a rua.",

    "cidade": (campo) =>
      campo.value.trim() !== "" || "Preencha a cidade.",

    "codigo-postal": (campo) => {
      const valor = campo.value.trim();
      if (valor === "") return "Preencha o código postal.";
      return (
        /^\d{4}-\d{3}$/.test(valor) ||
        "Formato inválido. Use DDDD-DDD (ex.: 1000-001)."
      );
    },

    "pais": (campo) =>
      campo.value !== "" || "Selecione o país.",

    "tipo-cartao": () => {
      const escolhido = formulario.querySelector(
        'input[name="tipo-cartao"]:checked'
      );
      return Boolean(escolhido) || "Escolha o tipo de cartão.";
    },

    "numero-cartao": (campo) => {
      const valor = campo.value.trim();
      if (valor === "") return "Preencha o número do cartão.";
      return (
        /^\d{13,19}$/.test(valor) ||
        "O número do cartão deve ter entre 13 e 19 dígitos."
      );
    },

    "validade": (campo) => {
      const valor = campo.value;
      if (valor === "") return "Indique a data de validade.";
      const partes = valor.split("-");
      const ano = Number(partes[0]);
      const mes = Number(partes[1]);
      const hoje = new Date();
      // Último dia do mês indicado na validade
      const fimValidade = new Date(ano, mes, 0);
      const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      return (
        fimValidade >= inicioMesAtual ||
        "A data de validade já expirou."
      );
    },

    "termos": (campo) =>
      campo.checked || "Tem de aceitar os termos e condições."
  };

  // Lista dos campos que têm regra de validação
  function obterCampos() {
    const campos = [];
    Object.keys(regras).forEach(function (nome) {
      const campo = formulario.querySelector('[name="' + nome + '"]');
      if (campo) campos.push(campo);
    });
    return campos;
  }

  // Elemento junto ao qual a mensagem de erro deve ser apresentada
  function elementoDeReferencia(campo) {
    if (campo.type === "radio") {
      const radios = formulario.querySelectorAll(
        'input[name="' + campo.name + '"]'
      );
      const ultimo = radios[radios.length - 1];
      return ultimo.closest("label") || ultimo;
    }
    if (campo.type === "checkbox") {
      return campo.closest("label") || campo;
    }
    return campo;
  }

  // Obtém ou cria o elemento <small> da mensagem de erro
  function obterMensagemErro(referencia) {
    let mensagem = referencia.nextElementSibling;
    if (mensagem && mensagem.classList.contains("mensagem-erro")) {
      return mensagem;
    }
    mensagem = document.createElement("small");
    mensagem.classList.add("mensagem-erro");
    mensagem.setAttribute("role", "alert");
    mensagem.hidden = true;
    referencia.insertAdjacentElement("afterend", mensagem);
    return mensagem;
  }

  // Aplica o resultado da validação ao campo e à mensagem de erro
  function aplicarResultado(campo, erro) {
    const referencia = elementoDeReferencia(campo);
    const mensagem = obterMensagemErro(referencia);
    const alvos =
      campo.type === "radio"
        ? Array.from(
            formulario.querySelectorAll('input[name="' + campo.name + '"]')
          )
        : [campo];

    if (erro) {
      alvos.forEach(function (alvo) {
        alvo.classList.remove("campo-valido");
        alvo.classList.add("campo-invalido");
      });
      mensagem.textContent = erro;
      mensagem.hidden = false;
    } else {
      alvos.forEach(function (alvo) {
        alvo.classList.remove("campo-invalido");
        alvo.classList.add("campo-valido");
      });
      mensagem.textContent = "";
      mensagem.hidden = true;
    }
    return !erro;
  }

  // Valida um campo e devolve true se for válido
  function validarCampo(campo) {
    const regra = regras[campo.name];
    if (!regra) return true;
    const resultado = regra(campo);
    const erro = resultado === true ? "" : String(resultado);
    return aplicarResultado(campo, erro);
  }

  // Valida todos os campos; devolve o primeiro campo inválido (ou null)
  function validarTudo() {
    let primeiroInvalido = null;
    obterCampos().forEach(function (campo) {
      const valido = validarCampo(campo);
      if (!valido && !primeiroInvalido) {
        primeiroInvalido = campo;
      }
    });
    return primeiroInvalido;
  }

  // Remove a mensagem de sucesso, caso exista
  function removerMensagemSucesso() {
    const existente = formulario.querySelector(".mensagem-sucesso");
    if (existente) existente.remove();
  }

  // Apresenta a mensagem de sucesso após uma submissão válida
  function mostrarMensagemSucesso() {
    removerMensagemSucesso();
    const mensagem = document.createElement("p");
    mensagem.classList.add("mensagem-sucesso");
    mensagem.setAttribute("role", "status");
    mensagem.textContent =
      "Formulário validado com sucesso! Os seus dados estão prontos a enviar.";
    // Insere a mensagem imediatamente antes do botão de submissão
    formulario
      .querySelector('input[type="submit"]')
      .insertAdjacentElement("beforebegin", mensagem);
  }

  // ---------------------------------------------------------------
  // Eventos de validação em tempo real
  // ---------------------------------------------------------------

  // Campos de texto e email: validam ao sair do campo e, depois,
  // em cada alteração enquanto continuarem inválidos
  formulario
    .querySelectorAll('input[type="text"], input[type="email"]')
    .forEach(function (campo) {
      campo.addEventListener("blur", function () {
        validarCampo(campo);
      });
      campo.addEventListener("input", function () {
        if (campo.classList.contains("campo-invalido")) {
          validarCampo(campo);
        }
      });
    });

  // Data de validade (mês): mesma lógica dos campos de texto
  const campoValidade = formulario.querySelector('[name="validade"]');
  if (campoValidade) {
    campoValidade.addEventListener("blur", function () {
      validarCampo(campoValidade);
    });
    campoValidade.addEventListener("input", function () {
      if (campoValidade.classList.contains("campo-invalido")) {
        validarCampo(campoValidade);
      }
    });
  }

  // Selects, botões de rádio e caixas de verificação: validam ao mudar
  formulario
    .querySelectorAll(
      "select, input[type='radio'], input[type='checkbox']"
    )
    .forEach(function (campo) {
      campo.addEventListener("change", function () {
        validarCampo(campo);
      });
    });

  // ---------------------------------------------------------------
  // Submissão do formulário
  // ---------------------------------------------------------------
  formulario.addEventListener("submit", function (evento) {
    // Impede a submissão real (não existe servidor) e assume o controlo
    evento.preventDefault();

    const primeiroInvalido = validarTudo();

    if (primeiroInvalido) {
      removerMensagemSucesso();
      primeiroInvalido.focus();
      return;
    }

    mostrarMensagemSucesso();
  });
})();
