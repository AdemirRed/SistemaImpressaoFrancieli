# 📘 Guia Completo - Sistema Serviços Francieli

## 🎯 Funcionalidades Principais

### 1. 🛍️ Nova Venda

#### Seleção de Cliente
- **Dropdown de Clientes**: Lista todos os clientes em ordem alfabética
- **Busca por Telefone**: Digite o telefone para buscar cliente existente
- **Cadastro Manual**: Digite os dados diretamente para novo cliente

#### Validação de Dados Alterados ⚠️
Quando você seleciona um cliente e depois altera os dados (nome, telefone, CPF ou endereço):
- O sistema **detecta automaticamente** as mudanças
- Pergunta: **"Deseja atualizar o cadastro do cliente?"**
- Se **SIM**: Atualiza os dados no banco
- Se **NÃO**: Mantém os dados originais e não gera a nota

#### Campo CPF
- Campo opcional com máscara automática: `000.000.000-00`
- Aparece na nota quando preenchido

#### Seleção de Serviços
- Clique nos cards de serviços para adicionar
- Adicione itens manuais com o botão "Item Manual"
- Ajuste quantidades diretamente
- Remova itens indesejados

#### Finalização
1. Selecione forma de pagamento
2. Adicione observações (opcional)
3. Clique em "Gerar Nota"
4. Imprima ou salve a venda

---

### 2. 📦 Gerenciar Produtos

#### Listar Produtos
- Todos os produtos/serviços cadastrados
- Preço formatado
- Categoria identificada

#### Adicionar Produto
1. Clique em "➕ Novo Produto"
2. Preencha:
   - Nome
   - Preço
   - Categoria
   - Descrição (opcional)
3. Salve

#### Remover Produto
- Clique em "🗑️ Remover"
- Confirmação necessária
- **Soft delete**: produto fica inativo, não é excluído permanentemente

---

### 3. 👥 Gerenciar Clientes (NOVO!)

#### Listar Todos os Clientes
- Lista completa em ordem alfabética
- Mostra:
  - Nome
  - Telefone
  - CPF (se cadastrado)
  - Endereço (se cadastrado)
  - **Total gasto** pelo cliente

#### Buscar Cliente
- Campo de busca no topo
- Filtra por:
  - Nome
  - Telefone
  - CPF

#### Ver Vendas do Cliente 📊
1. Clique em "📊 Ver Vendas"
2. Veja todas as vendas do cliente:
   - Número do pedido
   - Data e hora
   - Valor
   - Forma de pagamento
   - Observações
3. **Total de vendas**: quantidade e valor total

#### Editar Cliente ✏️
1. Clique em "✏️ Editar"
2. Altere os dados:
   - Nome
   - Telefone
   - CPF
   - Endereço
3. Salve as alterações

#### Excluir Cliente 🗑️
- Clique em "🗑️ Excluir"
- **Proteção**: Não permite excluir clientes com vendas registradas
- Confirmação necessária
- **Exclusão permanente**: remove do banco de dados

---

## 🔄 Fluxo de Trabalho Recomendado

### Venda para Cliente Existente:
1. Vá em "Nova Venda"
2. Selecione o cliente no dropdown
3. Adicione os serviços
4. Se precisar alterar dados do cliente (ex: novo endereço):
   - Altere os campos
   - Sistema perguntará se quer atualizar
   - Confirme para salvar as mudanças
5. Finalize e imprima

### Venda para Cliente Novo:
1. Vá em "Nova Venda"
2. Deixe dropdown em "Ou cadastrar novo cliente"
3. Digite nome, telefone, CPF (opcional), endereço (opcional)
4. Adicione os serviços
5. Finalize - **cliente será cadastrado automaticamente**
6. Na próxima venda, ele já estará no dropdown!

### Gerenciar Base de Clientes:
1. Vá em "👥 Gerenciar Clientes"
2. Veja todos os clientes e quanto cada um já gastou
3. Use a busca para encontrar clientes específicos
4. Clique em "📊 Ver Vendas" para ver histórico completo
5. Edite dados desatualizados
6. Exclua apenas clientes sem vendas (duplicatas, erros)

---

## 🔒 Proteções e Validações

### Ao Gerar Nota:
- ✅ Nome e telefone são obrigatórios
- ✅ Pelo menos um serviço deve ser selecionado
- ✅ Detecta alterações nos dados do cliente
- ✅ Pede confirmação antes de atualizar

### Ao Excluir Cliente:
- ✅ Verifica se tem vendas registradas
- ✅ Bloqueia exclusão se houver vendas
- ✅ Pede confirmação antes de excluir
- ℹ️ Mensagem clara do motivo se não puder excluir

### Ao Excluir Produto:
- ✅ Soft delete - não perde histórico
- ✅ Produto fica inativo, não aparece mais
- ✅ Vendas antigas mantêm o nome do produto

---

## 📊 Dados Exibidos

### Na Aba de Clientes:
```
Nome do Cliente
📱 (51) 99999-9999
🆔 000.000.000-00 (se tiver)
📍 Endereço completo (se tiver)
💰 Total: R$ 450,00 (soma de todas as vendas)

[📊 Ver Vendas] [✏️ Editar] [🗑️ Excluir]
```

### No Modal de Vendas:
```
Vendas de João Silva

Total de Vendas: 5
Valor Total: R$ 450,00

─────────────────────────
Pedido: FR-1730505600000
Data: 01/11/2025 14:30:00
Pagamento: PIX
Obs: Cliente preferencial
                    R$ 150,00
─────────────────────────
```

---

## 🎨 Cores e Ícones

- 💅 **Rosa/Pink** (`#E91E63`): Destaque, primário
- 🟢 **Verde** (`#4CAF50`): Sucesso, totais
- 🔴 **Vermelho** (`#F44336`): Exclusão, avisos
- 🟠 **Laranja** (`#FF9800`): Edição, avisos
- 🔵 **Azul** (`#2196F3`): Informações, detalhes

---

## 🚀 Próximas Melhorias Sugeridas

- [ ] Gráficos de vendas por período
- [ ] Ranking de melhores clientes
- [ ] Aniversariantes do mês
- [ ] Histórico de serviços preferidos por cliente
- [ ] Exportar relatórios em PDF
- [ ] Envio de nota por WhatsApp
- [ ] Sistema de agendamento
- [ ] Programa de fidelidade

---

## 📱 Suporte e Contato

Sistema desenvolvido para: **Serviços Francieli** 💅  
WhatsApp/Telefone: **(51) 9748-5102**  
Instagram: **@franmaanicure**

---

**Versão**: 3.0  
**Data**: 02/11/2025  
**Status**: ✅ Totalmente Funcional
