-- Adicionar campo CPF na tabela clientes (se ainda não existir)
ALTER TABLE clientes 
ADD COLUMN IF NOT EXISTS cpf VARCHAR(14);

-- Adicionar índice para busca rápida por CPF
CREATE INDEX IF NOT EXISTS idx_clientes_cpf ON clientes(cpf);

-- Verificar estrutura da tabela
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'clientes';
