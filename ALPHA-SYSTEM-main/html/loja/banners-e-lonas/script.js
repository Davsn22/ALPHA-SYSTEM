const url = "https://script.google.com/macros/s/AKfycbx5ezcyEbutYk-ugadnt7sI7SxnIx3YaFvhKqKHjOf9ypZeSxA_MbxnOsuNIvx_foYtew/exec?acao=produtos";

fetch(url)
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById("cards-container");

    data.slice(1).forEach(item => {
      const [id, nome, descricao, preco, minimo, imagem] = item;

      const card = document.createElement("div");
      card.classList.add("card-produto");

      card.innerHTML = `
        <img src="${imagem || 'img/sem-imagem.png'}">
        <h3>${nome}</h3>
        <p>${descricao}</p>
        <br>
        A partir de:
        <div class="preco">
          <p><strong>R$ ${preco && preco.toFixed(2) || '0,00'}</strong></p>
        </div>

          <small>${minimo || ''}</small>
        
      `;

      container.appendChild(card);
    });
  });