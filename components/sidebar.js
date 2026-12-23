
async function carregarSidebar() {
  const resposta = await fetch("/components/sidebar.html");

  if (!resposta.ok) {
    console.error("Não foi possível carregar o menu ALPHA.");
    return;
  }

  const html = await resposta.text();

  document.body.insertAdjacentHTML("afterbegin", html);

  // CSS do menu
  if (!document.querySelector("#sidebar-css")) {
    const css = document.createElement("link");
    css.id = "sidebar-css";
    css.rel = "stylesheet";
    css.href = "/components/sidebar.css";
    document.head.appendChild(css);
  }

  // Identificar página atual
  const paginaAtual = location.pathname.toLowerCase();

  document.querySelectorAll("#side .nav a").forEach(link => {
    const destino = new URL(link.href).pathname.toLowerCase();

    if (destino === paginaAtual) {
      link.classList.add("on");
    }
  });

  // Menu mobile
  const botao = document.getElementById("bg");
  const side = document.getElementById("side");

  if (botao && side) {
    botao.addEventListener("click", () => {
      side.classList.toggle("open");
    });
  }
}

document.addEventListener("DOMContentLoaded", carregarSidebar);

async function carregarSidebar() {
  const resposta = await fetch("/components/sidebar.html");

  if (!resposta.ok) {
    console.error("Erro ao carregar sidebar.");
    return;
  }

  document.body.insertAdjacentHTML("afterbegin", await resposta.text());

  // Identifica página atual
  const pagina = location.pathname.toLowerCase();

  document.querySelectorAll("#side .nav a").forEach(link => {
    const destino = new URL(link.href).pathname.toLowerCase();

    if (destino === pagina) {
      link.classList.add("on");

      const grupo = link.closest(".menu-group");
      if (grupo) grupo.classList.add("aberto");
    }
  });

  // Abre e fecha categorias por toque
  document.querySelectorAll("#side .menu-group .grp").forEach(titulo => {
    titulo.addEventListener("click", () => {
      const grupo = titulo.closest(".menu-group");
      grupo.classList.toggle("aberto");
    });
  });

  // Menu mobile
  const botao = document.getElementById("bg");
  const side = document.getElementById("side");

  if (botao && side) {
    botao.onclick = () => side.classList.toggle("open");
  }
}

document.addEventListener("DOMContentLoaded", carregarSidebar);
