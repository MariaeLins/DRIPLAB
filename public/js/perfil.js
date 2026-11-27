
const token = sessionStorage.getItem("token");

const campoCep = document.getElementById("perfil-cep");
const campoEndereco = document.getElementById("perfil-endereco");
const botaoSalvar = document.getElementById("salvar-endereco");
const botaoSair = document.getElementById("botao-sair");

if (!token) {
    window.location.href = "./login.html?voltar=perfil.html";
} else {
    carregarPerfil();
    carregarPedidos();
}

// CARREGAR DADOS DO CLIENTE

async function carregarPerfil() {
    try {
        const cliente = await requisicaoAPI("/clientes/me");

        document.getElementById("perfil-nome").textContent =
            cliente.nome || "Não informado";

        document.getElementById("perfil-email").textContent =
            cliente.email || "Não informado";

        document.getElementById("perfil-telefone").textContent =
            cliente.telefone || "Não informado";

        document.getElementById("perfil-nome-destaque").textContent =
            `Olá, ${(cliente.nome || "").split(" ")[0]}!`;

        campoCep.value = cliente.cep || "";
        campoEndereco.value = cliente.endereco || "";

        campoCep.readOnly = true;
        campoEndereco.readOnly = true;

        botaoSalvar.style.display = "none";

    } catch (erro) {
        // Token vencido: volta para o login
        if (!sessionStorage.getItem("token")) {
            window.location.href = "./login.html?voltar=perfil.html";
            return;
        }

        mostrarAviso(erro.message, "erro");
    }
}

// MEUS PEDIDOS (acompanhamento)

async function carregarPedidos() {
    const lista = document.getElementById("lista-pedidos");

    try {
        const pedidos = await requisicaoAPI("/pedidos");

        if (pedidos.length === 0) {
            lista.innerHTML = `<p class="vazio">Você ainda não fez nenhum pedido.</p>`;
            return;
        }

        lista.innerHTML = "";

        pedidos.forEach(pedido => {
            const data = new Date(pedido.data_pedido).toLocaleDateString("pt-BR");

            const total = Number(pedido.valor_total).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });

            const itens = (pedido.ItemPedidos || []).map(item => {
                const nomeProduto = item.VariacaoProduto && item.VariacaoProduto.Produto
                    ? item.VariacaoProduto.Produto.nome
                    : "Produto";
                const tamanho = item.VariacaoProduto ? item.VariacaoProduto.tamanho : "";
                return `${item.quantidade}x ${nomeProduto} (${tamanho})`;
            }).join(", ");

            const elemento = document.createElement("article");
            elemento.className = "pedido";

            elemento.innerHTML = `
                <div class="pedido-topo">
                    <strong>Pedido nº ${pedido.id_pedido}</strong>
                    <span class="status">${pedido.status}</span>
                </div>
                <p>${data} · ${total}</p>
                <p>${itens}</p>
            `;

            lista.appendChild(elemento);
        });

    } catch (erro) {
        lista.innerHTML = `<p class="vazio">Não foi possível carregar seus pedidos.</p>`;
    }
}

const inputFotoPerfil = document.getElementById("input-foto-perfil");
const imagemPerfil = document.getElementById("imagem-perfil");

const FOTO_PERFIL_KEY = "fotoPerfil";

const fotoSalva = localStorage.getItem(FOTO_PERFIL_KEY);

if (fotoSalva) {
    imagemPerfil.src = fotoSalva;
}

inputFotoPerfil.addEventListener("change", () => {
    const arquivo = inputFotoPerfil.files[0];

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
        mostrarAviso("Selecione um arquivo de imagem.", "erro");
        inputFotoPerfil.value = "";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
        imagemPerfil.src = leitor.result;
        localStorage.setItem(FOTO_PERFIL_KEY, leitor.result);
    };

    leitor.readAsDataURL(arquivo);
});

// PERMITIR EDITAR AO CLICAR

function habilitarEdicao(campo) {
    campo.readOnly = false;
    campo.focus();

    botaoSalvar.style.display = "inline-flex";
}

campoCep.addEventListener("click", function () {
    habilitarEdicao(campoCep);
});

campoEndereco.addEventListener("click", function () {
    habilitarEdicao(campoEndereco);
});

// MOSTRAR BOTÃO QUANDO HOUVER ALTERAÇÃO

campoCep.addEventListener("input", function () {
    botaoSalvar.style.display = "inline-flex";
});

campoEndereco.addEventListener("input", function () {
    botaoSalvar.style.display = "inline-flex";
});

// SALVAR ENDEREÇO NO BANCO DE DADOS

botaoSalvar.addEventListener("click", async function () {
    const cep = campoCep.value.trim();
    const endereco = campoEndereco.value.trim();

    try {
        botaoSalvar.disabled = true;

        const resultado = await requisicaoAPI("/clientes/me", {
            method: "PUT",
            body: JSON.stringify({
                cep,
                endereco
            })
        });

        mostrarAviso(resultado.mensagem || "Endereço atualizado com sucesso!");

        await carregarPerfil();

    } catch (erro) {
        mostrarAviso(erro.message, "erro");
    } finally {
        botaoSalvar.disabled = false;
    }
});

// SAIR DA CONTA

if (botaoSair) {
    botaoSair.addEventListener("click", function () {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("cliente");

        window.location.href = "./index.html";
    });
}

const botaoDeletarConta = document.getElementById("botao-deletar-conta");

botaoDeletarConta.addEventListener("click", async () => {
    const confirmar = confirm(
        "Tem certeza de que deseja deletar sua conta? Esta ação não poderá ser desfeita."
    );

    if (!confirmar) return;

    try {
        await requisicaoAPI("/clientes/me", {
            method: "DELETE"
        });

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("cliente");

        mostrarAviso("Sua conta foi excluída.");

        setTimeout(() => {
            window.location.href = "./index.html";
        }, 1500);
    } catch (erro) {
        mostrarAviso(erro.message || "Não foi possível excluir sua conta.", "erro");
    }
});
