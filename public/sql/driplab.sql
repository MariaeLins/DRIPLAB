
CREATE DATABASE IF NOT EXISTS db_driplab;

USE db_driplab;

CREATE TABLE IF NOT EXISTS Clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    cep VARCHAR(9) NOT NULL,
    endereco VARCHAR(255) NOT NULL
);
CREATE TABLE IF NOT EXISTS Categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Produtos (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT NOT NULL,
    imagem VARCHAR(255) NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    id_categoria INT NOT NULL,

    CONSTRAINT fk_produto_categoria
    FOREIGN KEY (id_categoria)
    REFERENCES Categorias(id_categoria)
);

CREATE TABLE IF NOT EXISTS Variacoes_produto (
    id_variacao INT AUTO_INCREMENT PRIMARY KEY,
    tamanho VARCHAR(30) NOT NULL,
    cor VARCHAR(50) NOT NULL,
    quant_estoque INT NOT NULL DEFAULT 0,
    id_produto INT NOT NULL,

    CONSTRAINT fk_variacao_produto
    FOREIGN KEY (id_produto)
    REFERENCES Produtos(id_produto),

    CONSTRAINT uk_produto_tamanho_cor
    UNIQUE (id_produto, tamanho, cor)
);

CREATE TABLE IF NOT EXISTS Carrinhos (
    id_carrinho INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL UNIQUE,

    FOREIGN KEY (id_cliente)
    REFERENCES Clientes(id_cliente)
);

CREATE TABLE IF NOT EXISTS Itens_carrinho (
    id_item_carrinho INT AUTO_INCREMENT PRIMARY KEY,
    quantidade INT NOT NULL,
    id_carrinho INT NOT NULL,
    id_variacao INT NOT NULL,

    FOREIGN KEY (id_carrinho)
        REFERENCES Carrinhos(id_carrinho),

    FOREIGN KEY (id_variacao)
        REFERENCES Variacoes_produto(id_variacao)
);

CREATE TABLE IF NOT EXISTS Pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    data_pedido DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valor_total DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Pendente',
    id_cliente INT NOT NULL,

    FOREIGN KEY (id_cliente)
        REFERENCES Clientes(id_cliente)
);

CREATE TABLE IF NOT EXISTS Itens_pedido (
    id_item_pedido INT AUTO_INCREMENT PRIMARY KEY,
    quantidade INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    id_pedido INT NOT NULL,
    id_variacao INT NOT NULL,

    FOREIGN KEY (id_pedido)
        REFERENCES Pedidos(id_pedido),

    FOREIGN KEY (id_variacao)
        REFERENCES Variacoes_produto(id_variacao)
);

CREATE TABLE IF NOT EXISTS Pagamentos (
    id_pagamento INT AUTO_INCREMENT PRIMARY KEY,
    forma_pagamento VARCHAR(50) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Pendente',
    data_pagamento DATETIME NULL,
    id_pedido INT NOT NULL UNIQUE,

    FOREIGN KEY (id_pedido)
        REFERENCES Pedidos(id_pedido)
);

CREATE TABLE IF NOT EXISTS Entregas (
    id_entrega INT AUTO_INCREMENT PRIMARY KEY,
    endereco_entrega VARCHAR(255) NOT NULL,
    cep VARCHAR(9) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Aguardando envio',
    codigo_rastreio VARCHAR(100) NULL,
    data_envio DATETIME NULL,
    data_entrega DATETIME NULL,
    id_pedido INT NOT NULL UNIQUE,
    FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido)
);


CREATE TABLE IF NOT EXISTS Solicitacoes_parceria (
    id_solicitacao INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    mensagem TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Pendente',
    data_solicitacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE Clientes
MODIFY cep VARCHAR(9) NULL;

ALTER TABLE Clientes
MODIFY endereco VARCHAR(255) NULL;


-- =========================================================
-- DADOS INICIAIS (produtos da loja)
-- Os NOMES, TAMANHOS e CORES precisam ser iguais aos do index.html,
-- porque o carrinho usa essas informações para achar a variação.
-- INSERT IGNORE: pode rodar o arquivo várias vezes sem duplicar.
-- =========================================================

INSERT IGNORE INTO Categorias (id_categoria, nome) VALUES
(1, 'Moletom'),
(2, 'Camisa');

INSERT IGNORE INTO Produtos (id_produto, nome, descricao, imagem, preco, id_categoria) VALUES
(1, 'Moletom Branco DripLab', 'Uma peça da nossa coleção de moletons streetwear.', '../img/produtos/moletombranco.jpg', 99.90, 1),
(2, 'Moletom Preto DripLab', 'Uma peça da nossa coleção de moletons streetwear.', '../img/produtos/moletompreto.jpg', 99.90, 1),
(3, 'Moletom Rosa DripLab', 'Uma peça da nossa coleção de moletons streetwear.', '../img/produtos/moletomrosa.jpg', 99.90, 1),
(4, 'Moletom Roxo DripLab', 'Uma peça da nossa coleção de moletons streetwear.', '../img/produtos/moletomroxo.jpg', 99.90, 1),
(5, 'Camiseta Azul DripLab', 'Uma peça da nossa coleção de camisas streetwear.', '../img/produtos/camisaazul.jpg', 99.90, 2),
(6, 'Camiseta Branca DripLab', 'Uma peça da nossa coleção de camisas streetwear.', '../img/produtos/camisabranca.jpg', 99.90, 2),
(7, 'Camiseta Cinza DripLab', 'Uma peça da nossa coleção de camisas streetwear.', '../img/produtos/camisacinza.jpg', 99.90, 2),
(8, 'Camiseta Preta DripLab', 'Uma peça da nossa coleção de camisas streetwear.', '../img/produtos/camisapreta.jpg', 99.90, 2);

INSERT IGNORE INTO Variacoes_produto (tamanho, cor, quant_estoque, id_produto) VALUES
('P', 'Branco', 20, 1),
('M', 'Branco', 20, 1),
('G', 'Branco', 20, 1),
('P', 'Preto', 20, 2),
('M', 'Preto', 20, 2),
('G', 'Preto', 20, 2),
('P', 'Rosa', 20, 3),
('M', 'Rosa', 20, 3),
('G', 'Rosa', 20, 3),
('P', 'Roxo', 20, 4),
('M', 'Roxo', 20, 4),
('G', 'Roxo', 20, 4),
('P', 'Azul', 20, 5),
('M', 'Azul', 20, 5),
('G', 'Azul', 20, 5),
('P', 'Branco', 20, 6),
('M', 'Branco', 20, 6),
('G', 'Branco', 20, 6),
('P', 'Cinza', 20, 7),
('M', 'Cinza', 20, 7),
('G', 'Cinza', 20, 7),
('P', 'Preto', 20, 8),
('M', 'Preto', 20, 8),
('G', 'Preto', 20, 8);

show TABLES;

SELECT * FROM Pedidos;

SELECT * FROM Itens_carrinho;

SELECT * FROM Solicitacoes_parceria;

SELECT * FROM Clientes;