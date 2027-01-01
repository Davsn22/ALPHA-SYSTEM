/* ============================================================
   ALPHA COMUNICAÇÃO VISUAL
   PRODUTO + CARRINHO + PIX
============================================================ */


/* ============================================================
   CONFIGURAÇÃO
============================================================ */

const CONFIG = {

    arquivoExcel: "produtos.xlsx",

    // CHAVE PIX
    pixKey: "11901129000197",

    // WHATSAPP PARA RECEBER OS PEDIDOS
    whatsapp: "5598985793545",

    // Percentual de entrada
    pixPercentage: 0.50

};

function abrirWhatsApp(url) {
    window.postMessage({ source: "ALPHA-SYSTEM", type: "OPEN_WHATSAPP", url }, "*");
}
window.addEventListener("message", event => {
    if (event.source !== window || event.data?.source !== "ALPHA-WHATSAPP-EXTENSION") return;
    if (event.data?.type !== "WHATSAPP_RESULT" || event.data?.ok) return;
    alert(event.data.reason === "NO_WHATSAPP_TAB"
        ? "Abra o WhatsApp Web em uma aba antes de usar este botão."
        : "Extensão ALPHA WhatsApp não encontrada.");
});


/* ============================================================
   VARIÁVEIS
============================================================ */

let produtos = [];

let produtoAtual = null;

let carrinho =
    JSON.parse(
        localStorage.getItem("alpha_carrinho")
    ) || [];


/* ============================================================
   INICIALIZAÇÃO
============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        atualizarCarrinho();

        await carregarProdutos();

    }
);


/* ============================================================
   CARREGAR EXCEL
============================================================ */

async function carregarProdutos() {

    try {

        const resposta =
            await fetch(
                CONFIG.arquivoExcel +
                "?v=" +
                Date.now()
            );


        if (!resposta.ok) {

            throw new Error(
                "Não foi possível carregar produtos.xlsx"
            );

        }


        const dados =
            await resposta.arrayBuffer();


        const workbook =
            XLSX.read(
                dados,
                {
                    type: "array"
                }
            );


        const primeiraAba =
            workbook.SheetNames[0];


        const planilha =
            workbook.Sheets[primeiraAba];


        produtos =
            XLSX.utils.sheet_to_json(
                planilha,
                {
                    defval: ""
                }
            );


        produtos =
            produtos.map(
                normalizarProduto
            );


        abrirProduto();


    } catch (erro) {

        console.error(erro);

        document.getElementById(
            "loading"
        ).innerHTML = `
            <div style="text-align:center;padding:30px">
                <h2>Erro ao carregar produtos</h2>
                <p style="margin-top:10px">
                    Verifique o arquivo
                    <strong>produtos.xlsx</strong>.
                </p>
            </div>
        `;

    }

}


/* ============================================================
   NORMALIZAR
============================================================ */

function normalizarProduto(produto) {

    return {

        id: produto.id,

        nome: produto.nome,

        descricao: produto.descricao,

        preco:
            converterNumero(
                produto["preço"]
            ),

        minimo:
            converterNumero(
                produto.minimo
            ),

        unidade:
            produto.unidade,

        imagem:
            produto.imagem,

        categoria:
            produto.categoria,

        slug:
            produto.slug,

        sku:
            produto.sku,

        material:
            produto.material,

        largura:
            produto.largura,

        altura:
            produto.altura,

        profundidade:
            produto.profundidade,

        acabamento:
            produto.acabamento,

        impressao:
            produto.impressao,

        cor:
            produto.cor,

        prazo:
            produto.prazo,

        personalizavel:
            produto.personalizavel,

        estoque:
            converterNumero(
                produto.estoque
            ),

        ativo:
            produto.ativo,

        destaque:
            produto.destaque

    };

}


/* ============================================================
   ABRIR PRODUTO
============================================================ */

function abrirProduto() {

    const parametros =
        new URLSearchParams(
            window.location.search
        );


    const id =
        parametros.get("id");


    const slug =
        parametros.get("slug");


    let produto;


    if (id) {

        produto =
            produtos.find(
                p =>
                    String(p.id)
                    === String(id)
            );

    }


    if (!produto && slug) {

        produto =
            produtos.find(
                p =>
                    p.slug === slug
            );

    }


    if (!produto) {

        produto =
            produtos.find(
                p =>
                    String(p.ativo)
                        .toLowerCase()
                    === "sim"
            );

    }


    if (!produto) {

        esconderLoading();

        return;

    }


    produtoAtual =
        produto;


    preencherProduto(
        produto
    );


    carregarRelacionados(
        produto
    );


    esconderLoading();

}
/* ============================================================
   REMOVER ITEM DO CARRINHO
============================================================ */

function removerCarrinho(index) {

    if (
        index < 0 ||
        index >= carrinho.length
    ) {
        return;
    }


    carrinho.splice(index, 1);


    localStorage.setItem(
        "alpha_carrinho",
        JSON.stringify(carrinho)
    );


    atualizarCarrinho();

    renderizarCarrinho();


    /* Se ficou vazio */

    if (!carrinho.length) {

        fecharCarrinho();

    }

}


/* ============================================================
   CALCULAR TOTAL DO CARRINHO
============================================================ */

function calcularTotalCarrinho() {

    return carrinho.reduce(
        (total, item) => {

            const preco =
                Number(item.preco) || 0;

            const quantidade =
                Number(item.quantidade) || 1;


            return total +
                (
                    preco *
                    quantidade
                );

        },
        0
    );

}


/* ============================================================
   PREENCHER PRODUTO
============================================================ */

function preencherProduto(produto) {

    document.title =
        `${produto.nome} | ALPHA`;


    document.getElementById(
        "productName"
    ).textContent =
        produto.nome || "Produto";


    document.getElementById(
        "productCategory"
    ).textContent =
        produto.categoria || "Produto";


    document.getElementById(
        "breadcrumbCategory"
    ).textContent =
        produto.categoria || "Produtos";


    document.getElementById(
        "breadcrumbName"
    ).textContent =
        produto.nome || "Produto";


    document.getElementById(
        "productSku"
    ).textContent =
        produto.sku || "-";


    document.getElementById(
        "productDescription"
    ).textContent =
        produto.descricao || "";


    document.getElementById(
        "fullDescription"
    ).textContent =
        produto.descricao || "";


    document.getElementById(
        "productPrice"
    ).textContent =
        formatarPreco(
            produto.preco
        );


    document.getElementById(
        "productUnit"
    ).textContent =
        "por " +
        (
            produto.unidade ||
            "unidade"
        );


    document.getElementById(
        "productMinimum"
    ).textContent =
        produto.minimo || 1;


    document.getElementById(
        "minimumUnit"
    ).textContent =
        produto.unidade ||
        "unidade";


    document.getElementById(
        "quantity"
    ).min =
        produto.minimo || 1;


    document.getElementById(
        "quantity"
    ).value =
        produto.minimo || 1;
    const imagem = document.getElementById("productImage");
    const placeholder = document.getElementById("imagePlaceholder");

    const urlImagem = String(produto.imagem || "").trim();

    console.log("Produto:", produto.nome);
    console.log("Imagem recebida:", urlImagem);

    if (urlImagem !== "") {

        imagem.onload = function () {

            console.log("Imagem carregada:", urlImagem);

            imagem.style.display = "block";
            placeholder.style.display = "none";

        };

        imagem.onerror = function () {

            console.error("ERRO AO CARREGAR IMAGEM:", urlImagem);

            imagem.style.display = "none";
            placeholder.style.display = "flex";

        };

        imagem.src = urlImagem;
        imagem.alt = produto.nome || "Produto";

    } else {

        console.warn("Produto sem imagem:", produto.nome);

        imagem.removeAttribute("src");

        imagem.style.display = "none";
        placeholder.style.display = "flex";

    }

    document.getElementById(
        "productDeadline"
    ).textContent =
        produto.prazo || "-";


    document.getElementById(
        "productStock"
    ).textContent =
        produto.estoque > 0
            ? `${produto.estoque} disponível`
            : "Sob encomenda";


    document.getElementById(
        "productCustom"
    ).textContent =
        produto.personalizavel || "-";


    document.getElementById(
        "specMaterial"
    ).textContent =
        produto.material || "-";


    document.getElementById(
        "specWidth"
    ).textContent =
        produto.largura || "-";


    document.getElementById(
        "specHeight"
    ).textContent =
        produto.altura || "-";


    document.getElementById(
        "specDepth"
    ).textContent =
        produto.profundidade || "-";


    document.getElementById(
        "specFinish"
    ).textContent =
        produto.acabamento || "-";


    document.getElementById(
        "specPrint"
    ).textContent =
        produto.impressao || "-";


    document.getElementById(
        "specColor"
    ).textContent =
        produto.cor || "-";


    document.getElementById(
        "specUnit"
    ).textContent =
        produto.unidade || "-";


    const area =
        document.getElementById(
            "personalizationArea"
        );


    if (
        String(
            produto.personalizavel
        ).toLowerCase()
        === "não"
    ) {

        area.style.display =
            "none";

    } else {

        area.style.display =
            "block";

    }

}


/* ============================================================
   QUANTIDADE
============================================================ */

function alterarQuantidade(valor) {

    const input =
        document.getElementById(
            "quantity"
        );


    let quantidade =
        parseInt(
            input.value
        ) || 1;


    quantidade += valor;


    const minimo =
        produtoAtual?.minimo || 1;


    if (quantidade < minimo) {

        quantidade =
            minimo;

    }


    input.value =
        quantidade;

}


/* ============================================================
   ADICIONAR AO CARRINHO
============================================================ */

function comprarProduto() {

    if (!produtoAtual) {

        return;

    }


    const quantidade =
        parseInt(
            document.getElementById(
                "quantity"
            ).value
        )
        ||
        produtoAtual.minimo
        ||
        1;


    const personalizacao =
        document.getElementById(
            "personalization"
        ).value;


    const item = {

        id:
            produtoAtual.id,

        nome:
            produtoAtual.nome,

        preco:
            produtoAtual.preco,

        unidade:
            produtoAtual.unidade,

        quantidade:
            quantidade,

        personalizacao:
            personalizacao

    };


    carrinho.push(
        item
    );


    salvarCarrinho();

    atualizarCarrinho();


    alert(
        "Produto adicionado ao carrinho!"
    );

}


/* ============================================================
   CARRINHO
============================================================ */

function salvarCarrinho() {

    localStorage.setItem(
        "alpha_carrinho",
        JSON.stringify(
            carrinho
        )
    );

}


function atualizarCarrinho() {

    const quantidade =
        carrinho.reduce(
            (total, item) =>
                total +
                item.quantidade,
            0
        );


    const contador =
        document.getElementById(
            "cartCount"
        );


    if (contador) {

        contador.textContent =
            quantidade;

    }

}


/* ============================================================
   CHECKOUT — 4 ETAPAS
============================================================ */

let checkout = {

    etapa: 1,

    entrega: null,

    modalidadeEntrega: null,

    frete: 0,

    pagamento: null,

    parcelas: 1,

    comprovante: null

};


/* ============================================================
   ABRIR CARRINHO
============================================================ */

function criarModalCarrinho() {

    // Evita criar o carrinho duas vezes
    if (document.getElementById("cartModal")) {
        return;
    }

    const modal = document.createElement("div");

    modal.id = "cartModal";
    modal.className = "modal";

    modal.innerHTML = `

        <div class="modal-content cart-modal">

            <button
                class="close"
                onclick="fecharCarrinho()"
            >
                ×
            </button>


            <div id="cartStep">

                <div class="checkout-title">

                    <span>🛒</span>

                    <div>

                        <h2>
                            Seu carrinho
                        </h2>

                        <p>
                            Confira seu pedido antes de continuar.
                        </p>

                    </div>

                </div>


                <div id="cartItems">
                    Carrinho vazio.
                </div>


                <div class="cart-total">

                    <span>
                        Total do pedido
                    </span>

                    <strong id="cartTotal">
                        R$ 0,00
                    </strong>

                </div>

            </div>

        </div>

    `;

    document.body.appendChild(modal);

}

function renderizarCarrinho() {

    const container =
        document.getElementById("cartItems");

    if (!container) return;


    if (!carrinho.length) {

        container.innerHTML =
            "<p>Seu carrinho está vazio.</p>";

        const total =
            document.getElementById("cartTotal");

        if (total) {
            total.textContent = "R$ 0,00";
        }

        return;

    }


    let total = 0;


    container.innerHTML =
        carrinho
            .map(item => {

                const subtotal =
                    Number(item.preco) *
                    Number(item.quantidade);


                total += subtotal;


                return `

                    <div
                        style="
                            padding:15px 0;
                            border-bottom:1px solid #eee;
                        "
                    >

                        <strong>
                            ${escapeHTML(item.nome)}
                        </strong>

                        <div>
                            ${item.quantidade}
                            ×
                            ${formatarPreco(item.preco)}
                        </div>

                        <strong>
                            ${formatarPreco(subtotal)}
                        </strong>

                    </div>

                `;

            })
            .join("");


    const totalElemento =
        document.getElementById("cartTotal");

    if (totalElemento) {

        totalElemento.textContent =
            formatarPreco(total);

    }

}

function abrirCarrinho() {

    renderizarCarrinho();

    checkout.etapa = 1;

    irParaEtapa(1);

    const modal =
        document.getElementById("cartModal");

    if (modal) {

        modal.classList.add("active");

    }

}


/* ============================================================
   FECHAR
============================================================ */

function fecharCarrinho() {

    const modal =
        document.getElementById("cartModal");

    if (modal) {

        modal.classList.remove("active");

    }

}


/* ============================================================
   TROCAR ETAPA
============================================================ */

function irParaEtapa(etapa) {

    checkout.etapa = etapa;


    /* ESCONDE TODAS */

    document
        .querySelectorAll(".checkout-page")
        .forEach(pagina => {

            pagina.style.display = "none";

        });


    /* MOSTRA A ATUAL */

    const pagina =
        document.getElementById(
            `checkoutStep${etapa}`
        );


    if (pagina) {

        pagina.style.display = "block";

    }


    /* ATUALIZA INDICADOR */

    document
        .querySelectorAll(".checkout-step")
        .forEach(step => {

            const numero =
                Number(
                    step.dataset.step
                );


            step.classList.toggle(
                "active",
                numero <= etapa
            );

        });


    /* AÇÕES DA ETAPA */

    if (etapa === 1) {

        renderizarCarrinho();

        renderizarArquivos();

    }


    if (etapa === 3) {

        atualizarResumoPagamento();

    }


    if (etapa === 4) {

        montarResumoFinal();

    }

}


/* ============================================================
   ETAPA 1 — ARQUIVOS
============================================================ */

function renderizarArquivos() {

    const container =
        document.getElementById(
            "attachedFilesPreview"
        );


    if (!container) {

        return;

    }


    /*
     * Procura arquivos existentes no produto.
     *
     * Caso você tenha um input:
     *
     * <input type="file" id="productFiles" multiple>
     */

    const input =
        document.getElementById(
            "productFiles"
        );


    if (!input || !input.files.length) {

        container.innerHTML = `
            <div class="no-files">
                📎 Nenhum arquivo anexado.
            </div>
        `;

        return;

    }


    container.innerHTML = "";


    Array.from(input.files)
        .forEach(arquivo => {

            const card =
                document.createElement("div");

            card.className =
                "attached-file";


            /* IMAGEM */

            if (
                arquivo.type.startsWith("image/")
            ) {

                const imagem =
                    document.createElement("img");

                imagem.src =
                    URL.createObjectURL(
                        arquivo
                    );

                imagem.alt =
                    arquivo.name;

                card.appendChild(
                    imagem
                );

            }

            /* PDF */

            else if (
                arquivo.type ===
                "application/pdf"
            ) {

                card.innerHTML = `
                    <div class="file-icon">
                        📄
                    </div>
                `;

            }

            /* OUTROS */

            else {

                card.innerHTML = `
                    <div class="file-icon">
                        📎
                    </div>
                `;

            }


            const nome =
                document.createElement("small");

            nome.textContent =
                arquivo.name;

            card.appendChild(
                nome
            );


            container.appendChild(
                card
            );

        });

}


/* ============================================================
   RENDERIZAR CARRINHO
============================================================ */

function renderizarCarrinho() {

    const container =
        document.getElementById(
            "cartItems"
        );


    if (!container) {

        return;

    }


    if (!carrinho.length) {

        container.innerHTML = `
            <p>
                Seu carrinho está vazio.
            </p>
        `;


        const total =
            document.getElementById(
                "cartTotal"
            );

        if (total) {

            total.textContent =
                "R$ 0,00";

        }

        return;

    }


    let total = 0;


    container.innerHTML =
        carrinho.map(
            (item, index) => {

                const subtotal =
                    item.preco *
                    item.quantidade;


                total += subtotal;


                return `

                    <div class="cart-item">

                        <div>

                            <strong>
                                ${escapeHTML(
                    item.nome
                )}
                            </strong>

                            <div>
                                ${item.quantidade}
                                ×
                                ${formatarPreco(
                    item.preco
                )}
                            </div>

                            ${item.personalizacao
                        ?
                        `
                                <small>
                                    ${escapeHTML(
                            item.personalizacao
                        )}
                                </small>
                                `
                        :
                        ""
                    }

                        </div>

                        <strong>
                            ${formatarPreco(
                        subtotal
                    )}
                        </strong>

                        <button
                            onclick="removerCarrinho(${index})"
                        >
                            Remover
                        </button>

                    </div>

                `;

            }
        )
            .join("");


    const totalElemento =
        document.getElementById(
            "cartTotal"
        );


    if (totalElemento) {

        totalElemento.textContent =
            formatarPreco(total);

    }

}


/* ============================================================
   ETAPA 2 — ENTREGA
============================================================ */

function alterarModalidadeEntrega() {

    const modalidade =
        document.querySelector(
            'input[name="deliveryMethod"]:checked'
        );


    const area =
        document.getElementById(
            "deliveryArea"
        );


    if (!modalidade) {

        return;

    }


    checkout.entrega =
        modalidade.value;


    if (
        modalidade.value ===
        "entrega"
    ) {

        if (area) {

            area.style.display =
                "block";

        }

    } else {

        if (area) {

            area.style.display =
                "none";

        }

        checkout.modalidadeEntrega =
            null;

        checkout.frete = 0;

    }


    atualizarFreteTela();

}

/* ============================================================
   FORMATAR CEP
============================================================ */

function formatarCEP(input) {

    let valor =
        input.value.replace(
            /\D/g,
            ""
        );


    if (valor.length > 8) {

        valor =
            valor.substring(
                0,
                8
            );

    }


    if (valor.length > 5) {

        valor =
            valor.substring(0, 5)
            +
            "-"
            +
            valor.substring(5);

    }


    input.value = valor;


    /*
     * Quando completar o CEP,
     * consulta automaticamente.
     */

    const cep =
        valor.replace(
            /\D/g,
            ""
        );


    if (cep.length === 8) {

        buscarCEP(cep);

    }

}


/* ============================================================
   BUSCAR CEP — VIACEP
============================================================ */

async function buscarCEP(addressCep) {

    addressCep =
        addressCep.value.replace(
            /\D/g,
            ""
        );


    if (addressCep.length !== 8) {

        return;

    }


    const mensagem =
        document.getElementById(
            "cepMensagem"
        );


    if (mensagem) {

        mensagem.textContent =
            "Consultando CEP...";

    }


    try {

        const resposta =
            await fetch(
                `https://viacep.com.br/ws/${addressCep}/json/`
            );


        if (!resposta.ok) {

            throw new Error(
                "Erro ao consultar CEP"
            );

        }


        const dados =
            await resposta.json();


        if (dados.erro) {

            if (mensagem) {

                mensagem.textContent =
                    "CEP não encontrado.";

            }

            return;

        }


        /*
         * PREENCHER ENDEREÇO
         */

        const rua =
            document.getElementById(
                "addressStreet"
            );


        const bairro =
            document.getElementById(
                "addressNeighborhood"
            );


        const cidade =
            document.getElementById(
                "addressCity"
            );


        const estado =
            document.getElementById(
                "addressState"
            );


        if (rua) {

            rua.value =
                dados.logradouro || "";

        }


        if (bairro) {

            bairro.value =
                dados.bairro || "";

        }


        if (cidade) {

            cidade.value =
                dados.localidade || "";

        }


        if (estado) {

            estado.value =
                dados.uf || "";

        }


        if (mensagem) {

            mensagem.textContent =
                "✓ Endereço encontrado";

        }


        /*
         * Se já escolheu Correios,
         * calcula o frete automaticamente.
         */

        const metodo =
            document.querySelector(
                'input[name="shippingMethod"]:checked'
            );


        if (
            metodo &&
            metodo.value === "correios"
        ) {

            calcularFrete();

        }

    } catch (erro) {

        console.error(
            "Erro CEP:",
            erro
        );


        if (mensagem) {

            mensagem.textContent =
                "Não foi possível consultar o CEP.";

        }

    }

}

/* ============================================================
   CALCULAR ENTREGA
============================================================ */

function calcularEntrega() {

    const metodo =
        document.querySelector(
            'input[name="shippingMethod"]:checked'
        );


    if (!metodo) {

        return;

    }


    checkout.modalidadeEntrega =
        metodo.value;


    /*
     * POR ENQUANTO:
     *
     * Uber Moto = valor informado depois
     * Correios = será calculado pelo CEP
     *
     * Você pode ligar aqui sua API de frete.
     */


    if (
        metodo.value === "uber"
    ) {

        checkout.frete = 0;

    }


    if (
        metodo.value === "correios"
    ) {

        checkout.frete = 0;

    }


    atualizarFreteTela();

}


/* ============================================================
   ATUALIZAR FRETE
============================================================ */

function atualizarFreteTela() {

    const elemento =
        document.getElementById(
            "deliveryPrice"
        );


    if (elemento) {

        elemento.textContent =
            formatarPreco(
                checkout.frete
            );

    }

}


/* ============================================================
   VALIDAR ENTREGA
============================================================ */

function validarEntrega() {

    const modalidade =
        document.querySelector(
            'input[name="deliveryMethod"]:checked'
        );


    if (!modalidade) {

        alert(
            "Escolha Retirada ou Entrega."
        );

        return;

    }


    checkout.entrega =
        modalidade.value;


    if (
        modalidade.value ===
        "entrega"
    ) {

        const metodo =
            document.querySelector(
                'input[name="shippingMethod"]:checked'
            );


        if (!metodo) {

            alert(
                "Escolha a modalidade de entrega."
            );

            return;

        }


        const cep =
            document
                .getElementById(
                    "addressCep"
                )
                ?.value
                .replace(
                    /\D/g,
                    ""
                );


        const endereco =
            document
                .getElementById(
                    "addressStreet"
                )
                ?.value
                .trim();


        const numero =
            document
                .getElementById(
                    "addressNumber"
                )
                ?.value
                .trim();


        const bairro =
            document
                .getElementById(
                    "addressNeighborhood"
                )
                ?.value
                .trim();


        const cidade =
            document
                .getElementById(
                    "addressCity"
                )
                ?.value
                .trim();


        if (
            cep.length !== 8 ||
            !endereco ||
            !numero ||
            !bairro ||
            !cidade
        ) {

            alert(
                "Preencha corretamente o endereço de entrega."
            );

            return;

        }

    }


    irParaEtapa(3);

}


/* ============================================================
   ETAPA 3 — PAGAMENTO
============================================================ */

function alterarPagamento() {

    const pagamento =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );


    const parcelas =
        document.getElementById(
            "creditInstallments"
        );


    const pixRow =
        document.getElementById(
            "pixEntryRow"
        );


    if (!pagamento) {

        return;

    }


    checkout.pagamento =
        pagamento.value;


    if (
        pagamento.value ===
        "credit"
    ) {

        if (parcelas) {

            parcelas.style.display =
                "block";

        }

    } else {

        if (parcelas) {

            parcelas.style.display =
                "none";

        }

    }


    if (
        pagamento.value ===
        "pix"
    ) {

        if (pixRow) {

            pixRow.style.display =
                "flex";

        }


        /*
         * CALCULA O VALOR
         */

        const total =
            calcularTotalCarrinho()
            +
            Number(checkout.frete || 0);


        const valorPix =
            total *
            CONFIG.pixPercentage;


        /*
         * GERA QR CODE
         */

        gerarPixCheckout(
            valorPix
        );

    } else {

        if (pixRow) {

            pixRow.style.display =
                "none";

        }

    }


    atualizarResumoPagamento();

}


/* ============================================================
   RESUMO PAGAMENTO
============================================================ */

function atualizarResumoPagamento() {

    const total =
        calcularTotalCarrinho()
        +
        checkout.frete;


    const elemento =
        document.getElementById(
            "paymentTotal"
        );


    if (elemento) {

        elemento.textContent =
            formatarPreco(total);

    }


    const entrada =
        total *
        CONFIG.pixPercentage;


    const pix =
        document.getElementById(
            "paymentPixAmount"
        );


    if (pix) {

        pix.textContent =
            formatarPreco(
                entrada
            );

    }

}


/* ============================================================
   VALIDAR FORMA DE PAGAMENTO
============================================================ */

function validarPagamentoForma() {

    const pagamento =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );


    if (!pagamento) {

        alert(
            "Escolha uma forma de pagamento."
        );

        return;

    }


    checkout.pagamento =
        pagamento.value;


    if (
        pagamento.value ===
        "credit"
    ) {

        const parcelas =
            document.getElementById(
                "installments"
            );


        checkout.parcelas =
            Number(
                parcelas?.value || 1
            );

    }


    irParaEtapa(4);

}


/* ============================================================
   RESUMO FINAL
============================================================ */

function montarResumoFinal() {

    const totalProdutos =
        calcularTotalCarrinho();


    const total =
        totalProdutos +
        checkout.frete;


    /* PRODUTOS */

    const produtosElemento =
        document.getElementById(
            "finalProducts"
        );


    if (produtosElemento) {

        produtosElemento.innerHTML =
            carrinho.map(
                item => {

                    const subtotal =
                        item.preco *
                        item.quantidade;


                    return `
                        <div class="summary-product">

                            <span>
                                ${escapeHTML(
                        item.nome
                    )}
                                × ${item.quantidade}
                            </span>

                            <strong>
                                ${formatarPreco(
                        subtotal
                    )}
                            </strong>

                        </div>
                    `;

                }
            )
                .join("");

    }


    /* ENTREGA */

    const entregaElemento =
        document.getElementById(
            "finalDelivery"
        );


    if (entregaElemento) {

        if (
            checkout.entrega ===
            "retirada"
        ) {

            entregaElemento.innerHTML =
                "🏪 Retirada na ALPHA";

        } else {

            const nome =
                checkout.modalidadeEntrega ===
                    "uber"
                    ? "🏍️ Uber Moto"
                    : "📦 Correios";


            entregaElemento.innerHTML =
                `
                    ${nome}<br>
                    Frete:
                    ${formatarPreco(
                    checkout.frete
                )}
                `;

        }

    }


    /* ENDEREÇO */

    const areaEndereco =
        document.getElementById(
            "finalAddressSection"
        );


    const enderecoElemento =
        document.getElementById(
            "finalAddress"
        );


    if (
        checkout.entrega ===
        "entrega"
    ) {

        if (areaEndereco) {

            areaEndereco.style.display =
                "block";

        }


        if (enderecoElemento) {

            enderecoElemento.innerHTML =
                montarEnderecoHTML();

        }

    } else {

        if (areaEndereco) {

            areaEndereco.style.display =
                "none";

        }

    }


    /* PAGAMENTO */

    const pagamentoElemento =
        document.getElementById(
            "finalPayment"
        );


    if (pagamentoElemento) {

        let texto = "";


        if (
            checkout.pagamento ===
            "pix"
        ) {

            texto =
                `
                    💠 PIX<br>
                    Entrada:
                    ${formatarPreco(
                    total *
                    CONFIG.pixPercentage
                )}
                `;

        }


        if (
            checkout.pagamento ===
            "debit"
        ) {

            texto =
                "💳 Cartão de débito";

        }


        if (
            checkout.pagamento ===
            "credit"
        ) {

            texto =
                `
                    💳 Cartão de crédito<br>
                    ${checkout.parcelas}x
                    de
                    ${formatarPreco(
                    total /
                    checkout.parcelas
                )}
                `;

        }


        pagamentoElemento.innerHTML =
            texto;

    }


    /* TOTAL */

    const totalElemento =
        document.getElementById(
            "finalTotal"
        );


    if (totalElemento) {

        totalElemento.textContent =
            formatarPreco(total);

    }


    /* PIX */

    const pixArea =
        document.getElementById(
            "finalPixArea"
        );


    if (pixArea) {

        pixArea.style.display =
            checkout.pagamento ===
                "pix"
                ? "block"
                : "none";

    }


    if (
        checkout.pagamento ===
        "pix"
    ) {

        gerarPixCheckout(
            total *
            CONFIG.pixPercentage
        );

    }


    validarPagamento();

}


/* ============================================================
   ENDEREÇO
============================================================ */

function montarEnderecoHTML() {

    const rua =
        document.getElementById(
            "addressStreet"
        )?.value || "";


    const numero =
        document.getElementById(
            "addressNumber"
        )?.value || "";


    const complemento =
        document.getElementById(
            "addressComplement"
        )?.value || "";


    const bairro =
        document.getElementById(
            "addressNeighborhood"
        )?.value || "";


    const cidade =
        document.getElementById(
            "addressCity"
        )?.value || "";


    const estado =
        document.getElementById(
            "addressState"
        )?.value || "";


    const cep =
        document.getElementById(
            "addressCep"
        )?.value || "";


    return `
        ${escapeHTML(rua)},
        ${escapeHTML(numero)}
        ${complemento
            ? "- " + escapeHTML(complemento)
            : ""
        }<br>

        ${escapeHTML(bairro)}<br>

        ${escapeHTML(cidade)}
        -
        ${escapeHTML(estado)}<br>

        CEP:
        ${escapeHTML(addressCep)}
    `;

}


/* ============================================================
   GERAR PIX
============================================================ */

function gerarPixCheckout(valor) {

    valor =
        Number(valor) || 0;


    if (valor <= 0) {

        return;

    }


    /*
     * GERA PAYLOAD
     */

    const payload =
        gerarPixPayload(
            CONFIG.pixKey,
            valor,
            "ALPHA"
        );


    /*
     * CÓDIGO PIX
     */

    const input =
        document.getElementById(
            "pixPayload"
        );


    if (input) {

        input.value =
            payload;

    }


    /*
     * QR CODE
     */

    const qr =
        document.getElementById(
            "pixQRCode"
        );


    if (!qr) {

        console.error(
            "Elemento #pixQRCode não encontrado."
        );

        return;

    }


    qr.innerHTML = "";


    if (
        typeof QRCode !==
        "undefined"
    ) {

        new QRCode(
            qr,
            {

                text:
                    payload,

                width:
                    230,

                height:
                    230,

                correctLevel:
                    QRCode.CorrectLevel.M

            }
        );

    } else {

        console.error(
            "Biblioteca QRCode não carregada."
        );

    }


    /*
     * MOSTRAR VALOR DO PIX
     */

    const valorElemento =
        document.getElementById(
            "pixValue"
        );


    if (valorElemento) {

        valorElemento.textContent =
            formatarPreco(valor);

    }


    /*
     * MOSTRAR CHAVE
     */

    const chaveElemento =
        document.getElementById(
            "pixKey"
        );


    if (chaveElemento) {

        chaveElemento.textContent =
            CONFIG.pixKey;

    }

}


/* ============================================================
   COMPROVANTE
============================================================ */

function comprovanteSelecionado() {

    const input =
        document.getElementById(
            "paymentProof"
        );


    const label =
        document.getElementById(
            "proofLabel"
        );


    const selected =
        document.getElementById(
            "proofSelected"
        );


    if (
        !input ||
        !input.files.length
    ) {

        return;

    }


    checkout.comprovante =
        input.files[0];


    if (label) {

        label.textContent =
            "✓ Comprovante selecionado";

    }


    if (selected) {

        selected.textContent =
            `Arquivo: ${checkout.comprovante.name
            }`;

    }


    validarPagamento();

}


/* ============================================================
   VALIDAR BOTÃO FINAL
============================================================ */

function validarPagamento() {

    const confirmado =
        document.getElementById(
            "paymentConfirmed"
        );


    const botao =
        document.getElementById(
            "sendOrderButton"
        );


    if (!confirmado || !botao) {

        return;

    }


    /*
     * PIX precisa de comprovante.
     *
     * Débito/crédito não precisam.
     */

    const precisaComprovante =
        checkout.pagamento ===
        "pix";


    const temComprovante =
        checkout.comprovante ||
        document.getElementById(
            "paymentProof"
        )?.files.length;


    botao.disabled =
        !confirmado.checked ||
        (
            precisaComprovante &&
            !temComprovante
        );

}


/* ============================================================
   CONFIRMAR PEDIDO
============================================================ */

async function confirmarPagamento() {

    const confirmado =
        document.getElementById(
            "paymentConfirmed"
        );


    if (
        !confirmado ||
        !confirmado.checked
    ) {

        alert(
            "Confirme os dados do pedido."
        );

        return;

    }


    if (
        checkout.pagamento ===
        "pix" &&
        !checkout.comprovante
    ) {

        const input =
            document.getElementById(
                "paymentProof"
            );


        if (
            !input ||
            !input.files.length
        ) {

            alert(
                "Envie o comprovante do PIX."
            );

            return;

        }


        checkout.comprovante =
            input.files[0];

    }


    const numeroPedido =
        "ALPHA-" +
        Date.now()
            .toString()
            .slice(-8);


    const total =
        calcularTotalCarrinho()
        +
        checkout.frete;


    let mensagem =
        `Olá! *NOVO PEDIDO - ${numeroPedido}*%0A%0A`;


    mensagem +=
        `*PRODUTOS:*%0A`;


    carrinho.forEach(
        (item, index) => {

            const subtotal =
                item.preco *
                item.quantidade;


            mensagem +=
                `%0A${index + 1}. ${item.nome}%0A`;


            mensagem +=
                `Quantidade: ${item.quantidade}%0A`;


            mensagem +=
                `Valor: ${formatarPreco(subtotal)}%0A`;

        }
    );


    mensagem +=
        `%0A*ENTREGA:*%0A`;


    if (
        checkout.entrega ===
        "retirada"
    ) {

        mensagem +=
            `Retirada na ALPHA%0A`;

    } else {

        mensagem +=
            `${checkout.modalidadeEntrega ===
                "uber"
                ? "Uber Moto"
                : "Correios"
            }%0A`;

        mensagem +=
            `Frete: ${formatarPreco(
                checkout.frete
            )}%0A`;

        mensagem +=
            `%0A*ENDEREÇO:*%0A`;


        mensagem +=
            encodeURIComponent(
                document.getElementById(
                    "addressStreet"
                )?.value || ""
            );


        mensagem +=
            `%0A`;

    }


    mensagem +=
        `%0A*PAGAMENTO:*%0A`;


    if (
        checkout.pagamento ===
        "pix"
    ) {

        const entrada =
            total *
            CONFIG.pixPercentage;


        mensagem +=
            `PIX - Entrada 50%%: ${formatarPreco(
                entrada
            )}%0A`;

    }


    if (
        checkout.pagamento ===
        "debit"
    ) {

        mensagem +=
            `Cartão de débito%0A`;

    }


    if (
        checkout.pagamento ===
        "credit"
    ) {

        mensagem +=
            `Cartão de crédito - ${checkout.parcelas}x%0A`;

    }


    mensagem +=
        `%0A*TOTAL: ${formatarPreco(
            total
        )}*%0A`;


    mensagem +=
        `%0A📎 Comprovante: ${checkout.comprovante
            ? checkout.comprovante.name
            : "Não se aplica"
        }%0A`;


    mensagem +=
        `%0A*Pedido aguardando processamento.*`;


    /*
     * COMPARTILHAR
     */

    if (
        checkout.comprovante &&
        navigator.share &&
        navigator.canShare
    ) {

        try {

            const arquivo =
                new File(
                    [
                        checkout.comprovante
                    ],

                    checkout.comprovante.name,

                    {
                        type:
                            checkout.comprovante.type
                    }
                );


            const dados = {

                files:
                    [arquivo],

                text:
                    decodeURIComponent(
                        mensagem
                    )

            };


            if (
                navigator.canShare(
                    dados
                )
            ) {

                await navigator.share(
                    dados
                );

                return;

            }

        } catch (erro) {

            console.log(
                erro
            );

        }

    }


    /*
     * WHATSAPP
     */

    abrirWhatsApp(`https://wa.me/${CONFIG.whatsapp}?text=${mensagem}`);

}


/* ============================================================
   VOLTAR
============================================================ */

function voltarCarrinho() {

    irParaEtapa(1);

}

/* ============================================================
   ORÇAMENTO
============================================================ */

function solicitarOrcamento() {

    if (!produtoAtual) {

        return;

    }


    const quantidade =
        document.getElementById(
            "quantity"
        ).value;


    const personalizacao =
        document.getElementById(
            "personalization"
        ).value;


    let mensagem =
        `Olá! Gostaria de solicitar um orçamento.%0A%0A`;


    mensagem +=
        `Produto: ${produtoAtual.nome}%0A`;

    mensagem +=
        `SKU: ${produtoAtual.sku || "-"}%0A`;

    mensagem +=
        `Quantidade: ${quantidade}%0A`;


    if (personalizacao) {

        mensagem +=
            `Personalização: ${personalizacao}%0A`;

    }


    abrirWhatsApp(`https://wa.me/${CONFIG.whatsapp}?text=${mensagem}`);

}


/* ============================================================
   PRODUTOS RELACIONADOS
============================================================ */

function carregarRelacionados(produto) {

    const container =
        document.getElementById(
            "relatedProducts"
        );


    let relacionados =
        produtos.filter(
            p =>
                p.id != produto.id &&
                p.categoria ===
                produto.categoria &&
                String(p.ativo)
                    .toLowerCase()
                === "sim"
        );


    relacionados =
        relacionados.slice(
            0,
            4
        );


    if (!relacionados.length) {

        relacionados =
            produtos
                .filter(
                    p =>
                        p.id != produto.id
                )
                .slice(
                    0,
                    4
                );

    }


    container.innerHTML =
        relacionados
            .map(
                criarCardProduto
            )
            .join("");

}


function criarCardProduto(produto) {

    return `
        <article
            class="product-card"
            onclick="irParaProduto(${produto.id})"
        >

            ${produto.imagem && produto.imagem.trim() !== ""
            ?
            `
                    <img
                        src="${produto.imagem}"
                        alt="${escapeHTML(produto.nome)}"
                        loading="lazy"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                    >

                    <div
                        style="
                            display:none;
                            height:220px;
                            align-items:center;
                            justify-content:center;
                            background:#f5f5f5;
                            font-weight:bold;
                        "
                    >
                        ALPHA
                    </div>
                `
            :
            `
                    <div
                        style="
                            height:220px;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            background:#f5f5f5;
                            font-weight:bold;
                        "
                    >
                        ALPHA
                    </div>
                `
        }

            <div class="product-card-info">

                <h3>
                    ${escapeHTML(produto.nome)}
                </h3>

                <strong>
                    ${formatarPreco(produto.preco)}
                </strong>

            </div>

        </article>
    `;
}



function irParaProduto(id) {

    window.location.href =
        `produto.html?id=${encodeURIComponent(id)}`;

}


/* ============================================================
   BUSCA
============================================================ */

function buscarProduto() {

    const texto =
        document.getElementById(
            "searchInput"
        ).value
            .trim()
            .toLowerCase();


    if (!texto) {

        return;

    }


    const produto =
        produtos.find(
            p =>

                String(p.nome)
                    .toLowerCase()
                    .includes(texto)

                ||

                String(p.sku)
                    .toLowerCase()
                    .includes(texto)

                ||

                String(p.categoria)
                    .toLowerCase()
                    .includes(texto)
        );


    if (produto) {

        irParaProduto(
            produto.id
        );

    } else {

        alert(
            "Produto não encontrado."
        );

    }

}


/* ============================================================
   ABAS
============================================================ */

function mostrarTab(
    id,
    botao
) {

    document
        .querySelectorAll(
            ".tab-content"
        )
        .forEach(
            elemento =>
                elemento.classList.remove(
                    "active"
                )
        );


    document
        .querySelectorAll(
            ".tab"
        )
        .forEach(
            elemento =>
                elemento.classList.remove(
                    "active"
                )
        );


    document
        .getElementById(
            id
        )
        .classList.add(
            "active"
        );


    botao.classList.add(
        "active"
    );

}


/* ============================================================
   PIX BR CODE
============================================================ */

function gerarPixPayload(
    chave,
    valor,
    nome
) {

    /*
       Formato EMV/BR Code do PIX.

       Campos:
       00 - Payload Format Indicator
       26 - Merchant Account Information
       52 - Merchant Category Code
       53 - Currency
       54 - Amount
       58 - Country
       59 - Merchant Name
       60 - Merchant City
       62 - Additional Data
       63 - CRC
    */


    nome =
        removerAcentos(
            nome
        )
            .substring(
                0,
                25
            )
            .toUpperCase();


    const cidade =
        "SAO LUIS"
            .substring(
                0,
                15
            );


    const chavePix =
        String(chave);


    const merchantAccount =
        montarCampo(
            "00",
            "BR.GOV.BCB.PIX"
        )
        +
        montarCampo(
            "01",
            chavePix
        );


    const campo26 =
        montarCampo(
            "26",
            merchantAccount
        );


    let payload =

        montarCampo(
            "00",
            "01"
        )

        +

        campo26

        +

        montarCampo(
            "52",
            "0000"
        )

        +

        montarCampo(
            "53",
            "986"
        )

        +

        montarCampo(
            "54",
            Number(valor)
                .toFixed(2)
        )

        +

        montarCampo(
            "58",
            "BR"
        )

        +

        montarCampo(
            "59",
            nome
        )

        +

        montarCampo(
            "60",
            cidade
        )

        +

        montarCampo(
            "62",
            montarCampo(
                "05",
                "ALPHA"
            )
        );


    /*
       CRC
    */

    payload +=
        "6304";


    payload +=
        crc16(
            payload
        );


    return payload;

}


/* ============================================================
   MONTAR CAMPO PIX
============================================================ */

function montarCampo(
    id,
    valor
) {

    const tamanho =
        String(valor)
            .length
            .toString()
            .padStart(
                2,
                "0"
            );


    return (
        id +
        tamanho +
        valor
    );

}


/* ============================================================
   CRC16
============================================================ */

function crc16(str) {

    let crc =
        0xFFFF;


    for (
        let i = 0;
        i < str.length;
        i++
    ) {

        crc ^=
            str.charCodeAt(i) << 8;


        for (
            let j = 0;
            j < 8;
            j++
        ) {

            if (
                crc &
                0x8000
            ) {

                crc =
                    (
                        crc << 1
                    )
                    ^
                    0x1021;

            } else {

                crc <<=
                    1;

            }

            crc &=
                0xFFFF;

        }

    }


    return crc
        .toString(16)
        .toUpperCase()
        .padStart(
            4,
            "0"
        );

}


/* ============================================================
   UTILITÁRIOS
============================================================ */

function converterNumero(
    valor
) {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {

        return 0;

    }


    if (
        typeof valor ===
        "number"
    ) {

        return valor;

    }


    let texto =
        String(valor)
            .replace(
                "R$",
                ""
            )
            .replace(
                /\s/g,
                ""
            );


    if (
        texto.includes(",") &&
        texto.includes(".")
    ) {

        texto =
            texto
                .replace(
                    /\./g,
                    ""
                )
                .replace(
                    ",",
                    "."
                );

    } else {

        texto =
            texto.replace(
                ",",
                "."
            );

    }


    const numero =
        parseFloat(
            texto
        );


    return isNaN(numero)
        ? 0
        : numero;

}


function formatarPreco(
    valor
) {

    return new Intl.NumberFormat(
        "pt-BR",
        {
            style:
                "currency",

            currency:
                "BRL"
        }
    ).format(
        Number(valor) || 0
    );

}


function removerAcentos(
    texto
) {

    return String(texto)
        .normalize(
            "NFD"
        )
        .replace(
            /[\u0300-\u036f]/g,
            ""
        );

}
function formatarCEP(input) {

    let addressCep = input.value.replace(/\D/g, "");

    if (addressCep.length > 5) {

        addressCep =
            addressCep.substring(0, 5) +
            "-" +
            addressCep.substring(5, 8);

    }

    input.value = addressCep;

}


async function calcularFrete() {

    const input =
        document.getElementById("CEP");

    const cep =
        input.value.replace(/\D/g, "");


    if (cep.length !== 8) {

        alert("Digite um CEP válido.");

        return;

    }


    const resultado =
        document.getElementById(
            "resultadoFrete"
        );

    const mensagem =
        document.getElementById(
            "freteMensagem"
        );


    resultado.style.display = "block";

    mensagem.style.display = "block";

    mensagem.textContent =
        "Calculando frete...";


    try {

        /*
         * Aqui vamos chamar o SEU BACKEND.
         */

        const resposta =
            await fetch(
                "/api/frete",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        cepDestino: cep,

                        /*
                         * Depois vamos calcular
                         * esses valores através
                         * dos produtos do carrinho.
                         */

                        peso: 0.5,

                        altura: 10,

                        largura: 20,

                        profundidade: 30

                    })

                }
            );


        if (!resposta.ok) {

            throw new Error(
                "Erro ao calcular frete"
            );

        }


        const dados =
            await resposta.json();


        document.getElementById(
            "pacValor"
        ).textContent =
            formatarPreco(
                dados.pac.valor
            );


        document.getElementById(
            "pacPrazo"
        ).textContent =
            `${dados.pac.prazo} dias úteis`;


        document.getElementById(
            "sedexValor"
        ).textContent =
            formatarPreco(
                dados.sedex.valor
            );


        document.getElementById(
            "sedexPrazo"
        ).textContent =
            `${dados.sedex.prazo} dias úteis`;


        mensagem.textContent =
            "Frete calculado com sucesso.";


    } catch (erro) {

        console.error(
            erro
        );


        mensagem.textContent =
            "Não foi possível calcular o frete.";

    }

}

function escapeHTML(
    valor
) {

    return String(
        valor ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


function esconderLoading() {

    const loading =
        document.getElementById(
            "loading"
        );


    if (loading) {

        loading.style.display =
            "none";

    }

}

// =========================
// MODO CLARO / ESCURO
// =========================

function alternarTema() {
    const body = document.body;
    const botao = document.getElementById("themeToggle");

    body.classList.toggle("dark-mode");

    const modoEscuro = body.classList.contains("dark-mode");

    // Salva a preferência
    localStorage.setItem("tema", modoEscuro ? "escuro" : "claro");

    // Altera o ícone
    botao.innerHTML = modoEscuro ? "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"80\" height=\"80\"><path d=\"M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42\" stroke=\"#ff0000\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle stroke=\"#ff0000\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" cx=\"12\" cy=\"12\" r=\"5\"/></svg>" : "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"80\" height=\"80\"><path d=\"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z\" stroke=\"red\" fill=\"none\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
}


// ============================================================
// CARREGA O TEMA SALVO
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    const tema = localStorage.getItem("tema");
    const botao = document.getElementById("themeToggle");

    if (tema === "escuro") {

        document.body.classList.add("dark-mode");

        if (botao) {

            botao.innerHTML = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="28"
                    height="28"
                    aria-hidden="true"
                >
                    <path
                        d="M12 1v2
                           M12 21v2
                           M4.22 4.22l1.42 1.42
                           M18.36 18.36l1.42 1.42
                           M1 12h2
                           M21 12h2
                           M4.22 19.78l1.42-1.42
                           M18.36 5.64l1.42-1.42"
                        stroke="#ff0000"
                        fill="none"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />

                    <circle
                        cx="12"
                        cy="12"
                        r="5"
                        stroke="#ff0000"
                        fill="none"
                        stroke-width="1.5"
                    />
                </svg>
            `;

        }

    }

});
/* ============================================================
   PIX COPIA E COLA
============================================================ */

function copiarPix() {

    const campo = document.getElementById("pixPayload");
    const mensagem = document.getElementById("copyMessage");

    if (!campo) {
        console.error("Campo #pixPayload não encontrado.");
        return;
    }

    const codigo = campo.value.trim();

    if (!codigo) {

        if (mensagem) {
            mensagem.textContent = "⚠️ Código PIX não disponível.";
        }

        return;
    }


    // Seleciona o código visualmente
    campo.focus();
    campo.select();
    campo.setSelectionRange(0, campo.value.length);


    // MÉTODO MODERNO
    if (navigator.clipboard && window.isSecureContext) {

        navigator.clipboard.writeText(codigo)
            .then(() => {

                mostrarPixCopiado();

            })
            .catch(() => {

                copiarPixFallback(codigo);

            });

        return;
    }


    // MÉTODO COMPATÍVEL
    copiarPixFallback(codigo);

}


/* ============================================================
   FALLBACK — COPIAR PIX
============================================================ */

function copiarPixFallback(codigo) {

    const campo = document.getElementById("pixPayload");

    try {

        campo.focus();
        campo.select();
        campo.setSelectionRange(0, campo.value.length);

        const sucesso =
            document.execCommand("copy");

        if (sucesso) {

            mostrarPixCopiado();

        } else {

            mostrarErroPix();

        }

    } catch (erro) {

        console.error(
            "Erro ao copiar PIX:",
            erro
        );

        mostrarErroPix();

    }

}


/* ============================================================
   MENSAGEM COPIADO
============================================================ */

function mostrarPixCopiado() {

    const mensagem =
        document.getElementById("copyMessage");

    const botao =
        document.querySelector(
            '.copy-row button'
        );


    if (mensagem) {

        mensagem.textContent =
            "✓ Código PIX copiado!";

        mensagem.style.display =
            "block";

    }


    if (botao) {

        const textoOriginal =
            botao.textContent;

        botao.textContent =
            "✓ Copiado!";

        setTimeout(() => {

            botao.textContent =
                textoOriginal;

        }, 2000);

    }

}


/* ============================================================
   ERRO AO COPIAR
============================================================ */

function mostrarErroPix() {

    const mensagem =
        document.getElementById("copyMessage");

    if (mensagem) {

        mensagem.textContent =
            "Selecione o código acima e pressione Ctrl+C.";

        mensagem.style.display =
            "block";

    }

}

function arteSelecionada(input) {

    const arquivo = input.files[0];
    const label = document.getElementById("artFileLabel");
    const status = document.getElementById("artFileStatus");

    if (!arquivo) {
        label.textContent = "📎 Anexar arte";
        status.textContent = "";
        return;
    }

    label.textContent = "🔄 Alterar arquivo";

    status.textContent = "✅ " + arquivo.name;
    status.style.color = "#22c55e";
}