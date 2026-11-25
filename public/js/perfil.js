
const token = sessionStorage.getItem("token");

const campoCep = document.getElementById("perfil-cep");
const campoEndereco = document.getElementById("perfil-endereco");
const botaoSalvar = document.getElementById("salvar-endereco");
const botaoSair = document.getElementById("botao-sair");

if (!token) {
    window.location.href = "./login.html";
} else {
    carregarPerfil();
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

        campoCep.value = cliente.cep || "";
        campoEndereco.value = cliente.endereco || "";

        campoCep.readOnly = true;
        campoEndereco.readOnly = true;

        botaoSalvar.style.display = "none";

    } catch (erro) {
        alert(erro.message);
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
        alert("Selecione um arquivo de imagem.");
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

    botaoSalvar.style.display = "block";
}

campoCep.addEventListener("click", function () {
    habilitarEdicao(campoCep);
});

campoEndereco.addEventListener("click", function () {
    habilitarEdicao(campoEndereco);
});

// MOSTRAR BOTÃO QUANDO HOUVER ALTERAÇÃO

campoCep.addEventListener("input", function () {
    botaoSalvar.style.display = "block";
});

campoEndereco.addEventListener("input", function () {
    botaoSalvar.style.display = "block";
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

        alert(resultado.mensagem || "Endereço atualizado com sucesso!");

        await carregarPerfil();

    } catch (erro) {
        alert(erro.message);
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

        alert("Sua conta foi excluída.");
        window.location.href = "../html/index.html";
    } catch (erro) {
        alert(erro.message || "Não foi possível excluir sua conta.");
    }
});