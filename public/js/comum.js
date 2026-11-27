/* =========================================================
   COMUM.JS — funções usadas em todas as páginas
   ========================================================= */

/* AVISO NA TELA (substitui o alert) */

function mostrarAviso(texto, tipo = "sucesso") {
    const aviso = document.createElement("div");
    aviso.className = "aviso" + (tipo === "erro" ? " erro" : "");
    aviso.textContent = texto;
    document.body.appendChild(aviso);

    // Pequena pausa para a animação de entrada funcionar
    setTimeout(() => aviso.classList.add("visivel"), 10);

    setTimeout(() => {
        aviso.classList.remove("visivel");
        setTimeout(() => aviso.remove(), 300);
    }, 3200);
}


/* ATUALIZA OS CAMINHOS DAS FOTOS ANTIGAS (.png -> .jpg)
   As fotos dos produtos foram otimizadas para .jpg.
   Isso corrige itens que já estavam salvos no navegador. */

["carrinho", "produtosRecentes", "produtoSelecionado"].forEach(chave => {
    const salvo = localStorage.getItem(chave);

    if (salvo && salvo.includes("/produtos/") && salvo.includes(".png")) {
        localStorage.setItem(
            chave,
            salvo.replace(/(\/produtos\/[a-z]+)\.png/g, "$1.jpg")
        );
    }
});


/* CONTADOR DE ITENS NO ÍCONE DO CARRINHO */

function atualizarContadorCarrinho() {
    const contador = document.getElementById("contador-carrinho");
    if (!contador) return;

    const itens = JSON.parse(localStorage.getItem("carrinho")) || [];
    const total = itens.reduce((soma, item) => soma + item.quantidade, 0);

    contador.textContent = total > 0 ? total : "";
}

window.addEventListener("carrinhoAtualizado", atualizarContadorCarrinho);
atualizarContadorCarrinho();


/* DESTACA NO MENU A PÁGINA ATUAL */

const paginaAtual = location.pathname.split("/").pop() || "index.html";

document.querySelectorAll("#menu a").forEach(link => {
    if (link.getAttribute("href") === "./" + paginaAtual) {
        link.classList.add("ativo");
    }
});


/* ÍCONE DE PERFIL: sem login, vai direto para a página de login */

const linkPerfil = document.getElementById("link-perfil");

if (linkPerfil && !sessionStorage.getItem("token")) {
    linkPerfil.href = "./login.html";
    linkPerfil.setAttribute("aria-label", "Entrar");
}
