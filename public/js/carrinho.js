
const CHAVE_CARRINHO = "carrinho";

const listaCarrinho = document.getElementById("lista-carrinho");
const mensagemCarrinho = document.getElementById("mensagem-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const botaoComprar = document.getElementById("botao-comprar");
const avisoLogin = document.getElementById("aviso-login");

const campoCheckoutCep = document.getElementById("checkout-cep");
const campoCheckoutEndereco = document.getElementById("checkout-endereco");
const campoPagamento = document.getElementById("checkout-pagamento");

function obterCarrinho() {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    window.dispatchEvent(new Event("carrinhoAtualizado"));
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mostrarCarrinho() {
    const carrinho = obterCarrinho();

    listaCarrinho.innerHTML = "";

    if (carrinho.length === 0) {
        mensagemCarrinho.style.display = "block";
        totalCarrinho.textContent = formatarPreco(0);
        botaoComprar.disabled = true;
        return;
    }

    mensagemCarrinho.style.display = "none";
    botaoComprar.disabled = false;

    let total = 0;

    carrinho.forEach((produto, indice) => {
        total += produto.preco * produto.quantidade;

        const item = document.createElement("article");
        item.classList.add("item-carrinho");

        const detalhes = [
            produto.tamanho ? `Tamanho: ${produto.tamanho}` : "",
            produto.cor ? `Cor: ${produto.cor}` : ""
        ].filter(Boolean).join(" · ");

        item.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}">

            <div class="dados-item">
                <h3>${produto.nome}</h3>
                <p>${detalhes}</p>
                <p class="preco-item">${formatarPreco(produto.preco)}</p>

                <div class="acoes-item">
                    <div class="controles-quantidade">
                        <button data-acao="diminuir" data-indice="${indice}" aria-label="Diminuir">−</button>
                        <span>${produto.quantidade}</span>
                        <button data-acao="aumentar" data-indice="${indice}" aria-label="Aumentar">+</button>
                    </div>

                    <button class="remover-item" data-acao="remover" data-indice="${indice}">
                        Remover
                    </button>
                </div>
            </div>
        `;

        listaCarrinho.appendChild(item);
    });

    totalCarrinho.textContent = formatarPreco(total);
}

listaCarrinho.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button[data-acao]");

    if (!botao) return;

    const carrinho = obterCarrinho();
    const indice = Number(botao.dataset.indice);
    const acao = botao.dataset.acao;

    if (!carrinho[indice]) return;

    if (acao === "aumentar") {
        carrinho[indice].quantidade++;
    }

    if (acao === "diminuir") {
        carrinho[indice].quantidade--;

        if (carrinho[indice].quantidade <= 0) {
            carrinho.splice(indice, 1);
        }
    }

    if (acao === "remover") {
        carrinho.splice(indice, 1);
    }

    salvarCarrinho(carrinho);
    mostrarCarrinho();
});


/* =========================================================
   PREENCHE O ENDEREÇO COM OS DADOS DO PERFIL
   ========================================================= */

async function carregarEnderecoDoPerfil() {
    if (!sessionStorage.getItem("token")) {
        avisoLogin.innerHTML =
            'Para finalizar, <a href="./login.html?voltar=carrinho.html"><strong>entre na sua conta</strong></a>.';
        return;
    }

    try {
        const cliente = await requisicaoAPI("/clientes/me");
        campoCheckoutCep.value = cliente.cep || "";
        campoCheckoutEndereco.value = cliente.endereco || "";
    } catch (erro) {
        // Se o token venceu, pede para entrar de novo
        if (!sessionStorage.getItem("token")) {
            carregarEnderecoDoPerfil();
        }
    }
}


/* =========================================================
   FINALIZAR COMPRA
   Passo a passo:
   1. Confere login e endereço
   2. Descobre o id de cada variação (produto + tamanho + cor) no banco
   3. Esvazia o carrinho do banco e envia os itens do navegador
   4. Finaliza o pedido
   5. Registra pagamento e entrega
   ========================================================= */

async function finalizarCompra() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) return;

    // 1. Login
    if (!sessionStorage.getItem("token")) {
        window.location.href = "./login.html?voltar=carrinho.html";
        return;
    }

    const cep = campoCheckoutCep.value.trim();
    const endereco = campoCheckoutEndereco.value.trim();

    if (!cep || !endereco) {
        mostrarAviso("Preencha o CEP e o endereço de entrega.", "erro");
        return;
    }

    botaoComprar.disabled = true;
    botaoComprar.textContent = "Finalizando...";

    try {
        // Salva o endereço no perfil para as próximas compras
        await requisicaoAPI("/clientes/me", {
            method: "PUT",
            body: JSON.stringify({ cep, endereco })
        });

        // 2. Variações cadastradas no banco
        const variacoes = await requisicaoAPI("/variacoes");

        const itensParaEnviar = carrinho.map(item => {
            const variacao = variacoes.find(v =>
                v.Produto &&
                v.Produto.nome === item.nome &&
                v.tamanho === item.tamanho &&
                v.cor === item.cor
            );

            if (!variacao) {
                throw new Error(
                    `O produto "${item.nome}" (${item.tamanho}, ${item.cor}) não está cadastrado no banco.`
                );
            }

            return {
                id_variacao: variacao.id_variacao,
                quantidade: item.quantidade
            };
        });

        // 3. Limpa o carrinho do banco (caso tenha sobrado algo) e envia os itens
        const carrinhoBanco = await requisicaoAPI("/carrinho");

        for (const itemAntigo of carrinhoBanco.ItemCarrinhos || []) {
            await requisicaoAPI(`/carrinho/itens/${itemAntigo.id_item_carrinho}`, {
                method: "DELETE"
            });
        }

        for (const item of itensParaEnviar) {
            await requisicaoAPI("/carrinho/itens", {
                method: "POST",
                body: JSON.stringify(item)
            });
        }

        // 4. Cria o pedido
        const resultado = await requisicaoAPI("/pedidos/finalizar", {
            method: "POST"
        });

        const pedido = resultado.pedido;

        // O pedido já existe no banco: esvazia o carrinho do navegador
        salvarCarrinho([]);

        // 5. Pagamento e entrega do pedido
        await requisicaoAPI("/pagamentos", {
            method: "POST",
            body: JSON.stringify({
                id_pedido: pedido.id_pedido,
                forma_pagamento: campoPagamento.value
            })
        });

        await requisicaoAPI("/entregas", {
            method: "POST",
            body: JSON.stringify({
                id_pedido: pedido.id_pedido,
                endereco_entrega: endereco,
                cep
            })
        });

        // Tudo certo: mostra a confirmação
        document.getElementById("area-carrinho").hidden = true;
        document.getElementById("titulo-carrinho").hidden = true;
        document.getElementById("pedido-confirmado").hidden = false;
        document.getElementById("texto-pedido-confirmado").textContent =
            `Pedido nº ${pedido.id_pedido} · Total ${formatarPreco(pedido.valor_total)} · Pagamento via ${campoPagamento.value}.`;

    } catch (erro) {
        mostrarAviso(erro.message, "erro");
    } finally {
        botaoComprar.textContent = "Finalizar compra";
        mostrarCarrinho();
    }
}

botaoComprar.addEventListener("click", finalizarCompra);

mostrarCarrinho();
carregarEnderecoDoPerfil();
