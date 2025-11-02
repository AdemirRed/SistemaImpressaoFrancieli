require('dotenv').config();
const { Sequelize, QueryTypes } = require('sequelize');

const db = new Sequelize(
  process.env.DB_NAME || 'fran_vendas_bot',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log
  }
);

async function migrarBanco() {
  try {
    console.log('🔄 Conectando ao banco de dados...');
    await db.authenticate();
    console.log('✅ Conectado!');

    console.log('\n🔄 Adicionando campo CPF na tabela clientes...');
    await db.query(`
      ALTER TABLE clientes 
      ADD COLUMN IF NOT EXISTS cpf VARCHAR(14)
    `, { type: QueryTypes.RAW });
    console.log('✅ Campo CPF adicionado!');

    console.log('\n🔄 Criando índice para CPF...');
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_clientes_cpf ON clientes(cpf)
    `, { type: QueryTypes.RAW });
    console.log('✅ Índice criado!');

    console.log('\n🔍 Verificando estrutura da tabela clientes:');
    const colunas = await db.query(`
      SELECT column_name, data_type, character_maximum_length 
      FROM information_schema.columns 
      WHERE table_name = 'clientes'
      ORDER BY ordinal_position
    `, { type: QueryTypes.SELECT });
    
    console.table(colunas);

    console.log('\n✅ Migração concluída com sucesso!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Erro na migração:', error);
    process.exit(1);
  }
}

migrarBanco();
