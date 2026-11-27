
const formulario = document.getElementById("form-cadastro");

// Página para voltar depois do cadastro (ex.: cadastro.html?voltar=carrinho.html)
const parametroVoltar = new URLSearchParams(location.search).get("voltar");
const paginaDestino = /^[a-z]+\.html$/.test(parametroVoltar || "")
    ? "./" + parametroVoltar
    : "./index.html";

if (parametroVoltar) {
    document.getElementById("link-trocar").href += "?voltar=" + parametroVoltar;
}

formulario.addEventListener("submit", async function(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const telefone = document.getElementById("telefone").value;
    const senha = document.getElementById("senha").value;
    const confirmarSenha = document.getElementById("confirmar-senha").value;

    if (senha !== confirmarSenha) {
        mostrarAviso("As senhas não coincidem!", "erro");
        return;
    }

    const dados = {
        nome,
        email,
        telefone,
        senha
    };

    try {
        await requisicaoAPI("/clientes", {
            method: "POST",
            body: JSON.stringify(dados)
        });

        const resultadoLogin = await requisicaoAPI("/login", {
            method: "POST",
            body: JSON.stringify({ email, senha })
        });

        sessionStorage.setItem("token", resultadoLogin.token);

        sessionStorage.setItem(
            "cliente",
            JSON.stringify(resultadoLogin.cliente)
        );

        window.location.href = paginaDestino;

    } catch (erro) {
        mostrarAviso(erro.message, "erro");
    }
});
