require("dotenv").config();

const { Client } = require("pg");

// SQL de criação das tabelas (o mesmo que definimos antes)
const SQL = `
CREATE TABLE IF NOT EXISTS marcas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tipos_board (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL UNIQUE,
  descricao TEXT
);

CREATE TABLE IF NOT EXISTS tags (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS pranchas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  preco DECIMAL(10, 2),
  volume DECIMAL(4, 2),
  altura DECIMAL(5, 2),
  largura DECIMAL(5, 2),
  espessura DECIMAL(5, 2),
  quantidade INTEGER NOT NULL DEFAULT 0,
  imagem_url TEXT,
  marca_id INTEGER REFERENCES marcas(id),
  tipo_id INTEGER REFERENCES tipos_board(id)
);



CREATE TABLE IF NOT EXISTS prancha_tags (
  prancha_id INTEGER REFERENCES pranchas(id) ON DELETE CASCADE,
  tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (prancha_id, tag_id)
);

-- Inserindo dados iniciais apenas se não existirem

-- 1. Marcas (6 marcas icônicas)
INSERT INTO marcas (nome) VALUES 
('Pyzel'), ('Al Merrick'), ('Lost'), ('JS Industries'), ('Firewire'), ('Haydenshapes') 
ON CONFLICT DO NOTHING;

-- 2. Tipos de Board (6 categorias principais)
INSERT INTO tipos_board (nome, descricao) VALUES 
('Shortboard', 'Pranchas de alta performance para manobras críticas.'),
('Longboard', 'Pranchas clássicas acima de 9 pés, foco em estilo e fluidez.'),
('Fish', 'Pranchas mais largas e curtas, ideais para ondas cheias.'),
('Funboard', 'Intermediárias, fáceis de remar e estáveis.'),
('Gun', 'Pranchas específicas para ondas gigantes.'),
('Mid-length', 'Versatilidade entre o short e o longboard.')
ON CONFLICT DO NOTHING;

-- 3. Tags Adicionais (6 tags para filtros extras)
INSERT INTO tags (nome) VALUES 
('Performance'), ('Epóxi'), ('Ondas Pequenas'), ('Pro Model'), ('Retrô'), ('Carbono') 
ON CONFLICT DO NOTHING;

--- 4. Pranchas (Exemplos reais com medidas)
INSERT INTO pranchas 
(nome, preco, volume, altura, largura, espessura, quantidade, imagem_url, marca_id, tipo_id) 
VALUES 
(
  'The Ghost', 
  780.00, 
  32.5, 
  72.00, 
  19.38, 
  2.50,
  18,
  '/images/the-ghost.jpg',
  (SELECT id FROM marcas WHERE nome = 'Pyzel'),
  (SELECT id FROM tipos_board WHERE nome = 'Shortboard')
),

(
  'Hypto Krypto', 
  850.00, 
  34.2, 
  68.00, 
  20.00, 
  2.50,
  32,
  '/images/hypto-crypto.jpg',
  (SELECT id FROM marcas WHERE nome = 'Haydenshapes'),
  (SELECT id FROM tipos_board WHERE nome = 'Shortboard')
),

(
  'Puddle Jumper', 
  720.00, 
  38.0, 
  66.00, 
  21.00, 
  2.63,
  25,
  '/images/puddle-jumper.jpg',
  (SELECT id FROM marcas WHERE nome = 'Lost'),
  (SELECT id FROM tipos_board WHERE nome = 'Fish')
),

(
  'Special T', 
  950.00, 
  72.0, 
  110.00, 
  22.75, 
  3.00,
  12,
  '/images/special-t.png',
  (SELECT id FROM marcas WHERE nome = 'Firewire'),
  (SELECT id FROM tipos_board WHERE nome = 'Longboard')
);




-- 5. Relacionando Pranchas com Tags (Tabela de Junção)
-- Ligando 'The Ghost' (ID 1) às tags 'Performance' (ID 1) e 'Pro Model' (ID 4)
INSERT INTO prancha_tags (prancha_id, tag_id) VALUES 
(1, 1), (1, 4), -- Ghost é Performance e Pro Model
(2, 1), (2, 2), -- Hypto Krypto é Performance e Epóxi
(3, 3), (3, 5), -- Puddle Jumper é Ondas Pequenas e Retrô
(4, 5);         -- Special T é Retrô
`;

async function main() {
  console.log("Semeando banco de dados...");
  const client = new Client({
    connectionString: `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`,
  });

  try {
    await client.connect();
    await client.query(SQL);
    console.log("Banco de dados pronto e populado!");
  } catch (err) {
    console.error("Erro ao popular banco:", err);
  } finally {
    await client.end();
  }
}

main();
