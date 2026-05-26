const pool = require("./pool");

async function getallProducts(searchTerm = null) {
  let query = `
SELECT
  p.id,
  p.nome,
  p.preco,
  p.altura,
  p.largura,
  p.espessura,
  p.volume,
  m.nome AS marca,
  t.nome AS tipo,
  p.imagem_url AS photo
FROM pranchas p
JOIN marcas m ON p.marca_id = m.id
JOIN tipos_board t ON p.tipo_id = t.id`;

  const params = [];

  if (searchTerm) {
    query += `
WHERE (
  p.nome ILIKE $1 OR
  m.nome ILIKE $1 OR
  t.nome ILIKE $1
)`;
    params.push(`%${searchTerm}%`);
  }

  query += `;`;

  const { rows } = await pool.query(query, params);
  return rows;
}

async function getProductById(id) {
  const { rows } = await pool.query(
    `
SELECT
  p.id,
  p.nome,
  p.preco,
  p.volume,
  p.altura,
  p.largura,
  p.espessura,
  p.quantidade,
  p.imagem_url,
  m.nome AS marca,
  t.nome AS tipo,
  t.descricao AS tipo_descricao,
  COALESCE(
    ARRAY_AGG(tags.nome) FILTER (WHERE tags.nome IS NOT NULL),
    '{}'
  ) AS tags
FROM pranchas p
JOIN marcas m ON m.id = p.marca_id
JOIN tipos_board t ON t.id = p.tipo_id
LEFT JOIN prancha_tags pt ON pt.prancha_id = p.id
LEFT JOIN tags ON tags.id = pt.tag_id
WHERE p.id = $1
GROUP BY
  p.id,
  m.nome,
  t.nome,
  t.descricao
    `,
    [id],
  );
  return rows[0];
}

async function updateProductById(id, data) {
  const {
    nome,
    preco,
    volume,
    altura,
    largura,
    espessura,
    quantidade,
    imagem_url,
  } = data;

  await pool.query(
    `
UPDATE pranchas
SET
  nome = $1,
  preco = $2,
  volume = $3,
  altura = $4,
  largura = $5,
  espessura = $6,
  quantidade = $7,
  imagem_url = $8
WHERE id = $9;
    `,
    [
      nome,
      preco,
      volume,
      altura,
      largura,
      espessura,
      quantidade,
      imagem_url,
      id,
    ],
  );
}

async function deleteProductById(id) {
  await pool.query("DELETE FROM pranchas WHERE id = $1", [id]);
}

async function setProductTags(productId, tagNames = []) {
  // Normalize: trim and dedupe
  const cleaned = Array.from(
    new Set((tagNames || []).map((t) => t && t.trim()).filter(Boolean)),
  );

  // Always clear existing mappings first
  await pool.query("DELETE FROM prancha_tags WHERE prancha_id = $1", [
    productId,
  ]);

  if (cleaned.length === 0) {
    return;
  }

  // Insert missing tags, then map all tags to the product
  await pool.query(
    `
WITH new_tags AS (
  INSERT INTO tags (nome)
  SELECT UNNEST($2::text[])
  ON CONFLICT (nome) DO NOTHING
  RETURNING id, nome
),
all_tags AS (
  SELECT id, nome FROM tags WHERE nome = ANY($2::text[])
  UNION ALL
  SELECT id, nome FROM new_tags
)
INSERT INTO prancha_tags (prancha_id, tag_id)
SELECT $1, id FROM all_tags;
    `,
    [productId, cleaned],
  );

  // Remove orphan tags (no products linked)
  await pool.query(
    `
    DELETE FROM tags t
    WHERE NOT EXISTS (
      SELECT 1 FROM prancha_tags pt WHERE pt.tag_id = t.id
    );
    `,
  );
}

async function createProduct(data) {
  const {
    nome,
    preco,
    volume,
    altura,
    largura,
    espessura,
    quantidade,
    imagem_url,
    marca_id,
    tipo_id,
    tags,
  } = data;

  const { rows } = await pool.query(
    `
INSERT INTO pranchas (
  nome,
  preco,
  volume,
  altura,
  largura,
  espessura,
  quantidade,
  imagem_url,
  marca_id,
  tipo_id
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING id;
    `,
    [
      nome,
      preco,
      volume,
      altura,
      largura,
      espessura,
      quantidade,
      imagem_url,
      marca_id,
      tipo_id,
    ],
  );
  return rows[0];
}

async function getAllMarcas() {
  const { rows } = await pool.query(
    "SELECT id, nome FROM marcas ORDER BY nome",
  );
  return rows;
}

async function getAllTipos() {
  const { rows } = await pool.query(
    "SELECT id, nome FROM tipos_board ORDER BY nome",
  );
  return rows;
}

async function getAllTags() {
  const { rows } = await pool.query("SELECT id, nome FROM tags ORDER BY nome");
  return rows;
}

module.exports = {
  getallProducts,
  getProductById,
  updateProductById,
  deleteProductById,
  createProduct,
  getAllMarcas,
  getAllTipos,
  setProductTags,
  getAllTags,
};
