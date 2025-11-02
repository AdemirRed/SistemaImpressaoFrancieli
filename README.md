# 💅 Sistema de Impressão - Servicos Francieli

Sistema standalone de geração e impressão de notas de serviço com suporte a HTTPS e acesso via DDNS.

## 🚀 Características

✅ **100% Standalone** - Funciona independente de outros sistemas
✅ **HTTPS Auto-assinado** - Certificado SSL gerado automaticamente
✅ **Acesso via DDNS** - Acesse de qualquer lugar pela internet
✅ **Auto-start Windows** - Inicia automaticamente com o sistema
✅ **Impressão Direta** - Envia para impressora térmica COM3
✅ **QR Code PIX** - Aparece automaticamente em pagamentos PIX
✅ **Layout Otimizado** - Linhas mais juntas para economizar papel
✅ **Banco de Dados** - PostgreSQL com histórico completo

## 📋 Pré-requisitos

- Node.js 16+ instalado
- PostgreSQL 12+ rodando
- Impressora térmica POS58 conectada na COM3
- OpenSSL (para gerar certificados HTTPS)

## 🔧 Instalação

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar banco de dados

Edite o arquivo `.env` com suas credenciais:

```env
DB_NAME=fran_vendas_bot
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_HOST=localhost
DB_PORT=5432
```

### 3. Gerar certificados HTTPS

O sistema gera automaticamente certificados auto-assinados na primeira execução.

Se necessário, instale o OpenSSL:
- Windows: https://slproweb.com/products/Win32OpenSSL.html
- Linux: `sudo apt-get install openssl`

## 🎯 Como Usar

### Iniciar manualmente (com janela visível)

Clique duas vezes em `INICIAR.bat` ou execute:

```bash
npm start
```

### Iniciar em modo silencioso (sem janela)

Clique duas vezes em `INICIAR_SILENCIOSO.vbs`

**Vantagens:**
- ✅ Não abre janela do CMD
- ✅ Roda em segundo plano
- ✅ Ideal para auto-start

### Parar o servidor

- **Modo silencioso:** Clique em `PARAR_SILENCIOSO.vbs`
- **Modo manual:** Feche a janela do CMD

O sistema estará disponível em:
- **HTTP**: http://localhost:3500
- **HTTPS**: https://localhost:3501

### Auto-start no Windows (modo silencioso)

1. Clique duas vezes em `INSTALAR_AUTO_START.bat`
2. Pronto! O sistema iniciará **silenciosamente** ao ligar o PC (sem mostrar janela)

Para desinstalar:
- Clique duas vezes em `DESINSTALAR_AUTO_START.bat`

## 🌐 Configurar Acesso via DDNS

### 1. Configurar DDNS

Use um serviço como:
- No-IP (https://www.noip.com)
- DuckDNS (https://www.duckdns.org)
- DynDNS

Crie um domínio, ex: `francieli.ddns.net`

### 2. Configurar Roteador

Encaminhe as portas no roteador:

- **Porta Externa**: 3501 (HTTPS)
- **Porta Interna**: 3501
- **IP Local**: (IP do seu computador)
- **Protocolo**: TCP

### 3. Liberar Firewall do Windows

```powershell
# Abra o PowerShell como Administrador
New-NetFirewallRule -DisplayName "Sistema Impressao Francieli" -Direction Inbound -LocalPort 3501 -Protocol TCP -Action Allow
```

### 4. Acessar externamente

Acesse de qualquer lugar:
```
https://seu-dominio.ddns.net:3501
```

**Nota**: O navegador mostrará um aviso de segurança (certificado auto-assinado). Clique em "Avançado" e "Prosseguir mesmo assim".

## 🖨️ Impressão

### Impressora Térmica

O sistema está configurado para imprimir na **COM3** (POS58).

Para alterar a porta, edite no arquivo `.env`:

```env
IMPRESSORA_PADRAO=COM3
```

### Layout da Nota

- ✅ Cabeçalho: "SERVICOS FRANCIELI"
- ✅ Informações do cliente (esquerda) e valores (direita)
- ✅ Lista de serviços realizados
- ✅ Total e forma de pagamento
- ✅ Campo de assinatura do cliente
- ✅ **QR Code PIX** (só aparece quando pagamento = PIX)
- ✅ Rodapé com Instagram e WhatsApp
- ✅ Linhas mais juntas para economizar papel

## 📱 QR Code PIX

O QR Code do PIX **só aparece quando o pagamento for PIX**, economizando papel.

Chave PIX configurada: **(51) 9748-5102**

## 🔒 Segurança HTTPS

### Certificado Auto-assinado

O sistema gera automaticamente um certificado SSL válido por 365 dias.

**Localização dos certificados:**
- `cert.pem` - Certificado público
- `key.pem` - Chave privada

### Renovar Certificados

Basta deletar os arquivos `cert.pem` e `key.pem` e reiniciar o servidor. Novos certificados serão gerados automaticamente.

### Usar Certificado Próprio

Se você tiver um certificado válido (ex: Let's Encrypt), substitua os arquivos `cert.pem` e `key.pem` pelos seus certificados.

## 🗂️ Estrutura de Pastas

```
sistema_impressao_standalone/
├── servidor.js                  # Servidor principal
├── package.json                 # Dependências
├── .env                         # Configurações
├── INICIAR.bat                  # Iniciar manualmente (com janela)
├── INICIAR_SILENCIOSO.vbs       # 🆕 Iniciar em segundo plano (sem janela)
├── PARAR_SILENCIOSO.vbs         # 🆕 Parar servidor silenciosamente
├── INSTALAR_AUTO_START.bat      # Instalar auto-start (modo silencioso)
├── DESINSTALAR_AUTO_START.bat   # Remover auto-start
├── README.md                    # Esta documentação
├── cert.pem                     # Certificado SSL (gerado automaticamente)
├── key.pem                      # Chave privada (gerado automaticamente)
├── qrcode_pix.png              # Imagem QR Code PIX
├── public/
│   └── index.html              # Interface web
└── temp/                        # Arquivos temporários de impressão
```

## 🔧 Solução de Problemas

### Erro ao conectar no banco

Verifique se o PostgreSQL está rodando:

```bash
# Windows (PowerShell)
Get-Service postgresql*

# Iniciar se estiver parado
Start-Service postgresql-x64-14
```

### Impressora não imprime

1. Verifique se está conectada na COM3
2. Teste se a porta está acessível:
   ```bash
   mode COM3
   ```
3. Verifique nas Propriedades da impressora (Portas)

### Certificado SSL não gerou

Instale o OpenSSL:
- Download: https://slproweb.com/products/Win32OpenSSL.html
- Adicione ao PATH do Windows

### Não consigo acessar via DDNS

1. Verifique se o DDNS está atualizado com seu IP público
2. Confirme que o roteador está encaminhando a porta 3501
3. Verifique o firewall do Windows
4. Teste localmente primeiro: `https://localhost:3501`

## 📞 Suporte

- Instagram: @franmaanicure
- WhatsApp: (51) 9748-5102

## 📄 Licença

ISC - Uso privado para Servicos Francieli

---

**Desenvolvido com ❤️ para Servicos Francieli**
