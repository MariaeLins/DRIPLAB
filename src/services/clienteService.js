const sequelize = require('../config/database');
const Cliente = require('../models/Cliente');
const Carrinho = require('../models/Carrinho');
const ItemCarrinho = require('../models/ItemCarrinho');
const Pedido = require('../models/Pedido');
const ItemPedido = require('../models/ItemPedido');
const Pagamento = require('../models/Pagamento');
const Entrega = require('../models/Entrega');

async function cadastrarCliente(dados) {
    return await Cliente.create(dados);
}

async function buscarClientePorEmail(email) {
    return await Cliente.findOne({
        where: { email }
    });
}

async function buscarClientePorId(id) {
    return await Cliente.findByPk(id);
}

async function atualizarCliente(id, dados) {
    const cliente = await buscarClientePorId(id);

    if (!cliente) {
        return null;
    }

    await cliente.update(dados);

    return cliente;
}

// Exclui o cliente e tudo que depende dele (carrinho, pedidos,
// pagamentos e entregas). Sem isso o MySQL bloqueia a exclusão
// por causa das chaves estrangeiras.
async function excluirCliente(id) {
    const cliente = await buscarClientePorId(id);

    if (!cliente) {
        return null;
    }

    await sequelize.transaction(async (transacao) => {
        const carrinho = await Carrinho.findOne({
            where: { id_cliente: id },
            transaction: transacao
        });

        if (carrinho) {
            await ItemCarrinho.destroy({
                where: { id_carrinho: carrinho.id_carrinho },
                transaction: transacao
            });

            await carrinho.destroy({ transaction: transacao });
        }

        const pedidos = await Pedido.findAll({
            where: { id_cliente: id },
            transaction: transacao
        });

        const idsPedidos = pedidos.map(pedido => pedido.id_pedido);

        if (idsPedidos.length > 0) {
            await Pagamento.destroy({ where: { id_pedido: idsPedidos }, transaction: transacao });
            await Entrega.destroy({ where: { id_pedido: idsPedidos }, transaction: transacao });
            await ItemPedido.destroy({ where: { id_pedido: idsPedidos }, transaction: transacao });
            await Pedido.destroy({ where: { id_pedido: idsPedidos }, transaction: transacao });
        }

        await cliente.destroy({ transaction: transacao });
    });

    return cliente;
}

module.exports = { cadastrarCliente, buscarClientePorEmail, buscarClientePorId, atualizarCliente, excluirCliente };
