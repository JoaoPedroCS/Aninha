(() => {
  const WHATSAPP_NUMBER = "5534998380625";

  // Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Fechar menu de navegação");
        mobileNav.hidden = false;
      }
    });

    document.addEventListener("click", (event) => {
      if (!mobileNav.hidden && !menuToggle.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Practice areas accordion
  const accordionItems = document.querySelectorAll("[data-accordion-item]");
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".practice-trigger");
    const panel = item.querySelector(".practice-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      accordionItems.forEach((otherItem) => {
        const otherTrigger = otherItem.querySelector(".practice-trigger");
        const otherPanel = otherItem.querySelector(".practice-panel");
        if (!otherTrigger || !otherPanel) return;
        otherTrigger.setAttribute("aria-expanded", "false");
        otherPanel.hidden = true;
      });

      if (!isOpen) {
        trigger.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        trigger.scrollIntoView({ block: "nearest" });
      }
    });
  });

  // Pre-select topic in consultation form when clicking from a practice area
  const assuntoSelect = document.getElementById("assunto");
  const nomeInput = document.getElementById("nome");

  document.querySelectorAll("[data-select-topic]").forEach((link) => {
    link.addEventListener("click", () => {
      const topic = link.getAttribute("data-select-topic");
      if (assuntoSelect && topic) {
        assuntoSelect.value = topic;
      }
      window.setTimeout(() => {
        if (nomeInput) nomeInput.focus({ preventScroll: true });
      }, 350);
    });
  });

  // Phone input formatting for Brazilian numbers
  const telefoneInput = document.getElementById("telefone");
  if (telefoneInput) {
    telefoneInput.addEventListener("input", () => {
      const digits = telefoneInput.value.replace(/\D/g, "").slice(0, 11);
      if (digits.length <= 2) {
        telefoneInput.value = digits.length ? `(${digits}` : "";
      } else if (digits.length <= 6) {
        telefoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      } else if (digits.length <= 10) {
        telefoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      } else {
        telefoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
      }
    });
  }

  // Consultation form validation and confirmation
  const form = document.getElementById("consulta-form");
  const confirmation = document.getElementById("form-confirmation");
  const confirmationSummary = document.getElementById("confirmation-summary");
  const confirmationWhatsapp = document.getElementById("confirmation-whatsapp");
  const resetBtn = document.getElementById("reset-form-btn");

  const setFieldError = (input, errorEl, message) => {
    if (!input || !errorEl) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", errorEl.id);
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
  };

  if (form && confirmation && confirmationSummary && confirmationWhatsapp) {
    const emailInput = document.getElementById("email");
    const mensagemInput = document.getElementById("mensagem");
    const erroNome = document.getElementById("erro-nome");
    const erroTelefone = document.getElementById("erro-telefone");
    const erroEmail = document.getElementById("erro-email");

    const validateForm = () => {
      let firstInvalid = null;

      const nomeVal = nomeInput ? nomeInput.value.trim() : "";
      if (nomeVal.length < 2) {
        setFieldError(nomeInput, erroNome, "Informe seu nome para continuarmos.");
        firstInvalid = firstInvalid || nomeInput;
      } else {
        setFieldError(nomeInput, erroNome, "");
      }

      const telefoneDigits = telefoneInput ? telefoneInput.value.replace(/\D/g, "") : "";
      if (telefoneDigits.length < 10) {
        setFieldError(
          telefoneInput,
          erroTelefone,
          "Informe um número de WhatsApp ou telefone com DDD."
        );
        firstInvalid = firstInvalid || telefoneInput;
      } else {
        setFieldError(telefoneInput, erroTelefone, "");
      }

      const emailVal = emailInput ? emailInput.value.trim() : "";
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError(emailInput, erroEmail, "Verifique o formato do e-mail informado.");
        firstInvalid = firstInvalid || emailInput;
      } else {
        setFieldError(emailInput, erroEmail, "");
      }

      return firstInvalid;
    };

    [nomeInput, telefoneInput, emailInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          validateForm();
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const firstInvalid = validateForm();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const nome = nomeInput.value.trim();
      const telefone = telefoneInput.value.trim();
      const assunto = assuntoSelect ? assuntoSelect.value : "Assunto jurídico";
      const modalidadeEl = form.querySelector('input[name="modalidade"]:checked');
      const modalidade = modalidadeEl ? modalidadeEl.value : "Online (videoconferência)";
      const mensagem = mensagemInput ? mensagemInput.value.trim() : "";

      confirmationSummary.textContent = `${nome}, você escolheu uma consulta sobre ${assunto.toLowerCase()} na modalidade ${modalidade.toLowerCase()}. Seu telefone para retorno é ${telefone}.`;

      const whatsappLines = [
        `Olá, meu nome é ${nome}.`,
        `Assunto: ${assunto}.`,
        `Modalidade preferida: ${modalidade}.`,
      ];
      if (mensagem) {
        whatsappLines.push(`Resumo: ${mensagem}`);
      }
      const encodedText = encodeURIComponent(whatsappLines.join("\n"));
      confirmationWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;

      form.hidden = true;
      confirmation.hidden = false;
      confirmation.focus();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        setFieldError(nomeInput, erroNome, "");
        setFieldError(telefoneInput, erroTelefone, "");
        setFieldError(emailInput, erroEmail, "");
        confirmation.hidden = true;
        form.hidden = false;
        if (nomeInput) nomeInput.focus();
      });
    }
  }
})();
