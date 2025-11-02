# 🎉 Atualizações Implementadas - Sistema Francieli

## ✨ Novas Funcionalidades

### 1. 🆔 Campo CPF para Clientes
- Adicionado campo **CPF opcional** no cadastro de clientes
- Máscara automática de formatação: `000.000.000-00`
- Campo salvo no banco de dados com índice para buscas rápidas
- Exibido na nota fiscal quando preenchido

### 2. 👥 Seletor de Clientes Existentes
- **Dropdown/Select** com todos os clientes cadastrados
- Listagem em **ordem alfabética** por nome
- Mostra nome e telefone de cada cliente
- Ao selecionar, preenche automaticamente todos os campos:
  - Nome
  - Telefone
  - CPF (se cadastrado)
  - Endereço (se cadastrado)
- Opção de cadastrar novo cliente mantida

### 3. 📱 Múltiplas Formas de Buscar Cliente
Agora você pode encontrar um cliente de 3 formas:
1. **Seletor dropdown** - escolher da lista completa
2. **Busca por telefone** - digitar o telefone no campo de busca
3. **Cadastro manual** - digitar os dados diretamente

### 4. 🔄 Cadastro Automático de Novos Clientes
- Ao finalizar uma venda com cliente novo, ele é **automaticamente cadastrado** no banco
- Na próxima venda, o cliente já estará disponível no seletor
- Sistema atualiza dados do cliente se já existir (nome, CPF, endereço)

### 5. 📲 QR Code PIX Real
- **Removido** o texto ASCII falso que parecia QR Code
- **Implementado** geração de QR Code real como imagem
- QR Code segue o padrão PIX brasileiro (formato EMV)
- Contém informações:
  - Chave PIX: (51) 9748-5102
  - Valor da venda
  - Nome do beneficiário
  - Cidade
- QR Code é escaneável por qualquer app de banco
- Só aparece quando forma de pagamento for PIX

## 🔧 Melhorias Técnicas

### Backend (servidor.js)
- ✅ Nova rota: `GET /api/clientes` - lista todos os clientes
- ✅ Nova rota: `GET /api/clientes/:id` - busca cliente por ID
- ✅ Atualizado: `POST /api/vendas` - inclui campo CPF
- ✅ Biblioteca QRCode instalada e integrada
- ✅ Função para gerar payload PIX no formato EMV
- ✅ Cálculo de CRC16 para validação do QR Code

### Frontend (index.html)
- ✅ Novo seletor dropdown de clientes
- ✅ Campo CPF com máscara automática
- ✅ Funções para carregar e preencher clientes
- ✅ Integração com API de clientes
- ✅ Interface mais intuitiva e amigável

### Banco de Dados
- ✅ Adicionada coluna `cpf VARCHAR(14)` na tabela `clientes`
- ✅ Criado índice para buscas rápidas por CPF
- ✅ Script de migração: `migrar_cpf.js`

## 📋 Como Usar

### Cadastrar Venda com Cliente Existente:
1. Abra a aba "Nova Venda"
2. **Selecione o cliente** no dropdown que aparece no topo
3. Todos os dados serão preenchidos automaticamente
4. Adicione os serviços
5. Finalize a venda

### Cadastrar Venda com Cliente Novo:
1. Deixe o dropdown em "-- Ou cadastrar novo cliente --"
2. Preencha manualmente: nome, telefone, CPF (opcional), endereço (opcional)
3. Adicione os serviços
4. Ao salvar, o cliente será cadastrado automaticamente
5. Na próxima venda, ele já estará no dropdown!

### QR Code PIX:
1. Ao gerar uma nota com pagamento PIX
2. O QR Code real será gerado automaticamente
3. Cliente pode escanear direto do papel impresso
4. Valor e dados já vêm preenchidos no app do banco

## 🎯 Benefícios

✅ **Mais rápido**: Selecionar cliente em vez de digitar tudo
✅ **Menos erros**: Dados já validados do banco
✅ **Histórico completo**: Todos os clientes ficam salvos
✅ **PIX facilitado**: QR Code real funcional
✅ **Profissional**: CPF nas notas quando necessário
✅ **Organizado**: Clientes em ordem alfabética

## 🚀 Próximos Passos (Sugestões)

- [ ] Buscar cliente por CPF
- [ ] Editar dados de clientes existentes
- [ ] Relatório de clientes VIP (maior gasto)
- [ ] Histórico de compras por cliente
- [ ] Aniversariantes do mês

---

**Versão**: 2.0  
**Data**: 01/11/2025  
**Desenvolvido para**: Serviços Francieli 💅
