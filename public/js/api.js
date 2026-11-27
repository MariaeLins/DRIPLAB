
// Live Server (porta 5500) chama a API na porta 3000.
// Nos outros casos (npm start ou Render) usa o mesmo endereço do site.
const API_URL = location.port === "5500" ? "http://localhost:3000" : "";

async function requisicaoAPI(endpoint, opcoes = {}) {
    const token = sessionStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...opcoes.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let resposta;

    try {
        resposta = await fetch(`${API_URL}${endpoint}`, {
            ...opcoes,
            headers
        });
    } catch {
        throw new Error(
            'Não foi possível conectar ao servidor. Verifique se a API está rodando (npm start).'
        );
    }

    // Token vencido ou inválido: desloga o usuário
    if (resposta.status === 401 && token) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('cliente');
    }

    const textoResposta = await resposta.text();

    let resultado;
    try {
        resultado = JSON.parse(textoResposta);
    } catch {
        throw new Error(
            `A API retornou uma resposta que não é JSON. Status: ${resposta.status}. Confira a rota no backend.`
        );
    }

    if (!resposta.ok) {
        throw new Error(
            resultado.erro
                ? `${resultado.mensagem}: ${resultado.erro}`
                : resultado.mensagem || 'Erro ao comunicar com o servidor'
        );
    }

    return resultado;
}
