const formularioParceria = document.getElementById('form-parceria');

formularioParceria.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const mensagem = document.getElementById('mensagem').value.trim();

    const botaoEnviar = formularioParceria.querySelector('button[type="submit"]');

    botaoEnviar.disabled = true;
    botaoEnviar.textContent = 'Enviando...';

    try {
        const resposta = await fetch('http://localhost:3000/solicitacoes-parceria', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome,
                email,
                telefone,
                mensagem
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem || 'Não foi possível enviar a solicitação.');
        }

        alert('Solicitação enviada com sucesso!');
        formularioParceria.reset();

    } catch (erro) {
        console.error('Erro ao enviar parceria:', erro);
        alert('Não foi possível enviar a solicitação. Confira se o servidor está funcionando.');

    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = 'Enviar';
    }
});