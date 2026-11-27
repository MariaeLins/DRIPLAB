const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const clienteRoutes = require('./routes/clienteRoutes');
const authRoutes = require('./routes/authRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const produtoRoutes = require('./routes/produtoRoutes');
const variacaoProdutoRoutes = require('./routes/variacaoProdutoRoutes');
const carrinhoRoutes = require('./routes/carrinhoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const pagamentoRoutes = require('./routes/pagamentoRoutes');
const entregaRoutes = require('./routes/entregaRoutes');
const solicitacaoParceriaRoutes = require('./routes/solicitacaoParceriaRoutes');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cors());

// Serve o front-end (pasta public) pela própria API:
// abra http://localhost:3000 no navegador
app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/', (req, res) => res.redirect('/html/index.html'));

app.use(clienteRoutes);
app.use(authRoutes);
app.use(categoriaRoutes);
app.use(produtoRoutes);
app.use(variacaoProdutoRoutes);
app.use(carrinhoRoutes);
app.use(pedidoRoutes);
app.use(pagamentoRoutes);
app.use(entregaRoutes);
app.use(solicitacaoParceriaRoutes);

sequelize.authenticate()
    .then(() => console.log('Conectado ao banco de dados'))
    .catch(erro => console.error('Erro ao conectar:', erro));

// O Render escolhe a porta pela variável PORT (no computador usa 3000)
const PORT = process.env.PORT || 3000;

app.listen(PORT, (erro) => {
    // No Express 5, se a porta não puder ser usada, o erro chega aqui
    if (erro) {
        if (erro.code === 'EADDRINUSE') {
            console.error('A porta 3000 já está em uso. Feche o outro terminal que está rodando o servidor (Ctrl + C) e tente de novo.');
        } else {
            console.error('Erro ao iniciar o servidor:', erro);
        }
        return;
    }

    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Abra no navegador: http://localhost:${PORT}`);
});
