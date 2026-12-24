
async function carregarSidebar() {
  try {
    // Carrega o HTML do menu
    const resposta = await fetch("/components/sidebar.html");

    if (!resposta.ok) {
      throw new Error("Erro HTTP: " + resposta.status);
    }

    const html = await resposta.text();

    // Evita inserir o menu duas vezes
    if (!document.getElementById("side")) {
      document.body.insertAdjacentHTML("afterbegin", html);
    }

    const side = document.getElementById("side");

    if (!side) {
      throw new Error("Elemento #side não encontrado no sidebar.html");
    }

    // Identifica a página atual
    const paginaAtual = location.pathname.toLowerCase();

    side.querySelectorAll(".nav a").forEach(link => {
      const destino = new URL(link.href).pathname.toLowerCase();

      if (destino === paginaAtual) {
        link.classList.add("on");
        const grupo = link.closest(".menu-group");
        const titulo = grupo?.querySelector(":scope > .grp");
        if (grupo && titulo) {
          grupo.classList.add("aberto");
          titulo.setAttribute("aria-expanded", "true");
        }
      }
    });

    side.querySelectorAll(".menu-group > .grp").forEach(titulo => {
      titulo.addEventListener("click", () => {
        const grupo = titulo.closest(".menu-group");
        if (!grupo) return;
        const aberto = grupo.classList.toggle("aberto");
        titulo.setAttribute("aria-expanded", String(aberto));
      });
    });

    // Botão de abrir e fechar o menu no celular
    const botao = document.getElementById("bg");

    if (botao) {
      botao.addEventListener("click", () => {
        side.classList.toggle("open");
      });
    }

    console.log("Menu ALPHA carregado com sucesso!");

  } catch (erro) {
    console.error("Falha ao carregar menu ALPHA:", erro);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", carregarSidebar);
} else {
  carregarSidebar();
}
