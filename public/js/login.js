
const formulario = document.getElementById("form-login");

// Página para voltar depois do login (ex.: login.html?voltar=carrinho.html)
const parametroVoltar = new URLSearchParams(location.search).get("voltar");
const paginaDestino = /^[a-z]+\.html$/.test(parametroVoltar || "")
    ? "./" + parametroVoltar
    : "./index.html";

// Mantém o "voltar" se a pessoa for para o cadastro
if (parametroVoltar) {
    document.getElementById("link-trocar").href += "?voltar=" + parametroVoltar;
}

formulario.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
        const resultado = await requisicaoAPI("/login", {
            method: "POST",
            body: JSON.stringify({
                email,
                senha
            })
        });

        sessionStorage.setItem("token", resultado.token);

        sessionStorage.setItem(
            "cliente",
            JSON.stringify(resultado.cliente)
        );

        window.location.href = paginaDestino;

    } catch (erro) {
        mostrarAviso(erro.message, "erro");
    }
});
