/* ENVIO DO FORMULÁRIO DE PARCERIA */

const formParceria = document.getElementById("form-parceria");
const mensagemParceria = document.getElementById("mensagem-parceria");

formParceria.addEventListener("submit", async function (event) {
    event.preventDefault();

    const botaoEnviar = formParceria.querySelector("button[type='submit']");

    const dados = {
        nome: document.getElementById("nome").value.trim(),
        email: document.getElementById("email").value.trim(),
        telefone: document.getElementById("telefone").value.trim(),
        mensagem: document.getElementById("mensagem").value.trim()
    };

    try {
        botaoEnviar.disabled = true;
        botaoEnviar.textContent = "Enviando...";

        await requisicaoAPI("/solicitacoes-parceria", {
            method: "POST",
            body: JSON.stringify(dados)
        });

        formParceria.reset();
        mensagemParceria.textContent = "Solicitação enviada! Em breve entraremos em contato.";

    } catch (erro) {
        mostrarAviso(erro.message, "erro");
    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = "Enviar";
    }
});
