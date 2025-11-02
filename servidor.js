require('dotenv').config();
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { Sequelize, QueryTypes } = require('sequelize');
const { exec } = require('child_process');
const os = require('os');
const net = require('net');
const { SerialPort } = require('serialport');
const QRCode = require('qrcode');

// ==================== CONFIGURAÇÃO ====================
const app = express();
const PORTA_HTTP = 3500;
const PORTA_HTTPS = 3501;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==================== CERTIFICADO HTTPS AUTO-ASSINADO ====================
function gerarCertificadoAutoAssinado() {
  const certPath = path.join(__dirname, 'cert.pem');
  const keyPath = path.join(__dirname, 'key.pem');

  // Verificar se já existem
  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    console.log('✅ Certificados SSL já existem');
    return { cert: fs.readFileSync(certPath), key: fs.readFileSync(keyPath) };
  }

  console.log('🔐 Gerando certificados SSL auto-assinados...');

  // Gerar certificado usando OpenSSL
  const comando = `openssl req -x509 -newkey rsa:4096 -keyout "${keyPath}" -out "${certPath}" -days 365 -nodes -subj "/CN=localhost/O=Servicos Francieli/C=BR"`;

  try {
    require('child_process').execSync(comando, { stdio: 'inherit' });
    console.log('✅ Certificados SSL gerados com sucesso!');
    return { cert: fs.readFileSync(certPath), key: fs.readFileSync(keyPath) };
  } catch (error) {
    console.error('❌ Erro ao gerar certificados. OpenSSL não encontrado ou erro na geração.');
    console.log('💡 Dica: Instale o OpenSSL ou use certificados pré-gerados.');
    return null;
  }
}

// ==================== BANCO DE DADOS ====================
const db = new Sequelize(
  process.env.DB_NAME || 'fran_vendas_bot',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Testar conexão
db.authenticate()
  .then(() => console.log('✅ Conexão com banco estabelecida'))
  .catch(err => console.error('❌ Erro ao conectar banco:', err));

// ==================== ROTAS API ====================

// GET - Listar produtos
app.get('/api/produtos', async (req, res) => {
  try {
    const produtos = await db.query(`
      SELECT * FROM produtos 
      WHERE ativo = true 
      ORDER BY categoria, nome
    `, { type: QueryTypes.SELECT });

    // Converter preco para número
    const produtosFormatados = produtos.map(p => ({
      ...p,
      preco: parseFloat(p.preco) || 0
    }));

    console.log('Produtos encontrados:', produtosFormatados.length);
    res.json({ success: true, data: produtosFormatados });
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.json({ success: false, data: [], error: error.message });
  }
});

// POST - Adicionar produto
app.post('/api/produtos', async (req, res) => {
  try {
    const { nome, preco, categoria, descricao } = req.body;

    const resultado = await db.query(`
      INSERT INTO produtos (nome, preco, categoria, descricao, ativo, created_at, updated_at)
      VALUES ($1, $2, $3, $4, true, NOW(), NOW())
      RETURNING id
    `, {
      bind: [nome, preco, categoria || 'Serviços', descricao || ''],
      type: QueryTypes.INSERT
    });

    console.log('Produto adicionado:', resultado);
    res.json({
      success: true,
      message: 'Produto cadastrado com sucesso!',
      id: resultado[0].id
    });
  } catch (error) {
    console.error('Erro ao adicionar produto:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao adicionar produto: ' + error.message
    });
  }
});

// DELETE - Remover produto (soft delete)
app.delete('/api/produtos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(`
      UPDATE produtos 
      SET ativo = false, updated_at = NOW()
      WHERE id = $1
    `, {
      bind: [id],
      type: QueryTypes.UPDATE
    });

    console.log('Produto removido:', id);
    res.json({
      success: true,
      message: 'Produto removido com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao remover produto:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao remover produto: ' + error.message
    });
  }
});

// GET - Listar todos os clientes
app.get('/api/clientes', async (req, res) => {
  try {
    const clientes = await db.query(`
      SELECT id, nome, telefone, cpf, endereco 
      FROM clientes 
      ORDER BY nome ASC
    `, { type: QueryTypes.SELECT });

    res.json({ success: true, data: clientes });
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    res.json({ success: false, data: [], error: error.message });
  }
});

// GET - Buscar cliente por telefone
app.get('/api/clientes/telefone/:telefone', async (req, res) => {
  try {
    const { telefone } = req.params;
    
    const cliente = await db.query(`
      SELECT * FROM clientes WHERE telefone = $1
    `, {
      bind: [telefone],
      type: QueryTypes.SELECT
    });

    if (cliente.length > 0) {
      res.json({ success: true, data: cliente[0] });
    } else {
      res.json({ success: false, data: null });
    }
  } catch (error) {
    console.error('Erro ao buscar cliente:', error);
    res.json({ success: false, data: null });
  }
});

// GET - Buscar cliente por ID
app.get('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const cliente = await db.query(`
      SELECT * FROM clientes WHERE id = $1
    `, {
      bind: [id],
      type: QueryTypes.SELECT
    });

    if (cliente.length > 0) {
      res.json({ success: true, data: cliente[0] });
    } else {
      res.json({ success: false, data: null });
    }
  } catch (error) {
    console.error('Erro ao buscar cliente:', error);
    res.json({ success: false, data: null });
  }
});

// PUT - Atualizar cliente
app.put('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, telefone, cpf, endereco } = req.body;

    await db.query(`
      UPDATE clientes 
      SET nome = $1, 
          telefone = $2,
          cpf = $3,
          endereco = $4,
          updated_at = NOW()
      WHERE id = $5
    `, {
      bind: [nome, telefone, cpf || '', endereco || '', id],
      type: QueryTypes.UPDATE
    });

    res.json({
      success: true,
      message: 'Cliente atualizado com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao atualizar cliente: ' + error.message
    });
  }
});

// DELETE - Excluir cliente
app.delete('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se cliente tem vendas
    const vendas = await db.query(`
      SELECT COUNT(*) as total FROM vendas WHERE cliente_id = $1
    `, {
      bind: [id],
      type: QueryTypes.SELECT
    });

    const totalVendas = parseInt(vendas[0].total) || 0;
    
    if (totalVendas > 0) {
      return res.status(400).json({
        success: false,
        error: `Este cliente possui ${totalVendas} venda(s) registrada(s). Não é possível excluir.`
      });
    }

    // Excluir cliente
    await db.query(`
      DELETE FROM clientes WHERE id = $1
    `, {
      bind: [id]
    });

    console.log('Cliente excluído:', id);
    res.json({
      success: true,
      message: 'Cliente excluído com sucesso!'
    });
  } catch (error) {
    console.error('Erro ao excluir cliente:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao excluir cliente: ' + error.message
    });
  }
});

// GET - Buscar vendas de um cliente
app.get('/api/clientes/:id/vendas', async (req, res) => {
  try {
    const { id } = req.params;

    const vendas = await db.query(`
      SELECT * FROM vendas 
      WHERE cliente_id = $1 
      ORDER BY created_at DESC
    `, {
      bind: [id],
      type: QueryTypes.SELECT
    });

    res.json({ success: true, data: vendas });
  } catch (error) {
    console.error('Erro ao buscar vendas:', error);
    res.json({ success: false, data: [], error: error.message });
  }
});

// POST - Imprimir nota diretamente na impressora térmica
app.post('/api/imprimir', async (req, res) => {
  try {
    const { cliente, itens, total, formaPagamento, observacoes, numeroPedido, dataHora } = req.body;

    // Criar conteúdo da nota (LINHAS MAIS JUNTAS para economizar papel)
    let conteudo = '';
    
    // ==================== CABEÇALHO ====================
    conteudo += centralizarTexto('SERVICOS FRANCIELI', 32) + '\n';
    conteudo += centralizarTexto('Manicure e Pedicure', 32) + '\n';
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    
    // ==================== INFORMAÇÕES ====================
    conteudo += 'Data:     ' + dataHora + '\n';
    conteudo += 'Pedido:   ' + numeroPedido + '\n';
    conteudo += 'Cliente:  ' + cliente.nome + '\n';
    conteudo += 'Telefone: ' + cliente.telefone + '\n';
    
    if (cliente.endereco && cliente.endereco.trim()) {
      conteudo += 'Endereco: ' + cliente.endereco + '\n';
    }
    
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    conteudo += centralizarTexto('SERVICOS REALIZADOS', 32) + '\n';
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    
    // ==================== ITENS ====================
    itens.forEach((item, index) => {
      const subtotal = (item.preco * item.quantidade).toFixed(2);
      conteudo += `${index + 1}. ${item.nome}\n`;
      conteudo += `   ${item.quantidade}x R$ ${item.preco.toFixed(2)}`;
      conteudo += ' '.repeat(Math.max(0, 32 - (`   ${item.quantidade}x R$ ${item.preco.toFixed(2)}`.length + subtotal.length)));
      conteudo += `${subtotal}\n`;
    });
    
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    
    // ==================== TOTAL ====================
    const totalTexto = `TOTAL: R$ ${parseFloat(total).toFixed(2)}`;
    conteudo += ' '.repeat(Math.max(0, 32 - totalTexto.length)) + totalTexto + '\n';
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    
    // ==================== PAGAMENTO ====================
    const formasPagamento = {
      'dinheiro': 'Dinheiro',
      'pix': 'PIX',
      'cartao_credito': 'Cartao Credito',
      'cartao_debito': 'Cartao Debito'
    };
    const formaPagamentoTexto = formasPagamento[formaPagamento] || formaPagamento;
    conteudo += 'Pagamento: ' + formaPagamentoTexto + '\n';
    
    // Observações
    if (observacoes && observacoes.trim()) {
      conteudo += 'Obs: ' + observacoes + '\n';
    }
    
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    conteudo += centralizarTexto('ASSINATURA DO CLIENTE', 32) + '\n';
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    conteudo += '_______________________________\n';
    conteudo += cliente.nome + '\n';
    
    // ==================== QR CODE PIX (SOMENTE SE PAGAMENTO FOR PIX) ====================
    let qrCodePath = null;
    if (formaPagamento === 'pix') {
      conteudo += centralizarTexto('--------------------------------', 32) + '\n';
      conteudo += centralizarTexto('PIX PARA PAGAMENTO', 32) + '\n';
      conteudo += centralizarTexto('--------------------------------', 32) + '\n';
      conteudo += 'Chave PIX: (51) 9748-5102\n';
      conteudo += 'Valor: R$ ' + parseFloat(total).toFixed(2) + '\n';
      conteudo += centralizarTexto('Escaneie o QR Code abaixo:', 32) + '\n';
      
      // Gerar QR Code como imagem
      try {
        const chavePix = '5197485102'; // Chave telefone sem caracteres especiais
        const valorPix = parseFloat(total).toFixed(2);
        const nomeBeneficiario = 'Francieli';
        const cidade = 'Porto Alegre';
        
        // Criar payload PIX (formato EMV)
        const pixPayload = gerarPixPayload(chavePix, nomeBeneficiario, cidade, valorPix);
        
        // Salvar QR Code como imagem
        qrCodePath = path.join(__dirname, 'temp', `qrcode_${Date.now()}.png`);
        await QRCode.toFile(qrCodePath, pixPayload, {
          width: 200,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        
        conteudo += centralizarTexto('[QR CODE GERADO]', 32) + '\n';
        conteudo += centralizarTexto('Imagem do QR Code', 32) + '\n';
      } catch (err) {
        console.error('Erro ao gerar QR Code:', err);
        conteudo += centralizarTexto('[Erro ao gerar QR Code]', 32) + '\n';
      }
      
      conteudo += centralizarTexto('ou use a chave acima', 32) + '\n';
    }
    
    // ==================== RODAPÉ ====================
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    conteudo += centralizarTexto('Obrigada! Volte sempre!', 32) + '\n';
    conteudo += centralizarTexto('@franmaanicure', 32) + '\n';
    conteudo += centralizarTexto('(51) 9748-5102', 32) + '\n';
    conteudo += centralizarTexto('--------------------------------', 32) + '\n';
    conteudo += '\n\n';

    // Salvar em arquivo temporário
    const nomeArquivo = `nota_${Date.now()}.txt`;
    const caminhoArquivo = path.join(__dirname, 'temp', nomeArquivo);
    
    // Criar diretório temp se não existir
    if (!fs.existsSync(path.join(__dirname, 'temp'))) {
      fs.mkdirSync(path.join(__dirname, 'temp'), { recursive: true });
    }

    fs.writeFileSync(caminhoArquivo, conteudo, 'utf8');

    // Tentar imprimir
    const impressoraPadrao = obterImpressoraPadrao();
    
    if (impressoraPadrao) {
      imprimirArquivo(caminhoArquivo, impressoraPadrao, (erro) => {
        if (erro) {
          console.error('Erro ao imprimir:', erro);
          res.json({
            success: false,
            message: 'Erro ao enviar para impressora',
            arquivo: nomeArquivo,
            conteudo: conteudo
          });
        } else {
          console.log('✅ Nota impressa com sucesso!');
          res.json({
            success: true,
            message: 'Nota enviada para impressora!',
            impressora: impressoraPadrao,
            arquivo: nomeArquivo
          });
        }

        // Limpar arquivo após 5 segundos
        setTimeout(() => {
          try {
            if (fs.existsSync(caminhoArquivo)) {
              fs.unlinkSync(caminhoArquivo);
            }
          } catch (e) {
            console.error('Erro ao limpar arquivo:', e);
          }
        }, 5000);
      });
    } else {
      res.json({
        success: false,
        message: 'Nenhuma impressora encontrada',
        conteudo: conteudo
      });
    }

  } catch (error) {
    console.error('Erro ao processar impressão:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao processar impressão: ' + error.message
    });
  }
});

// Função auxiliar para centralizar texto
function centralizarTexto(texto, largura) {
  const espacos = Math.max(0, Math.floor((largura - texto.length) / 2));
  return ' '.repeat(espacos) + texto;
}

// Função para gerar payload PIX (formato EMV)
function gerarPixPayload(chavePix, nomeBeneficiario, cidade, valor) {
  // Simplificado - formato básico de payload PIX
  const payload = [
    '00020126',  // Payload Format Indicator
    '580014BR.GOV.BCB.PIX01' + chavePix.length.toString().padStart(2, '0') + chavePix,
    '52040000',  // Merchant Category Code
    '5303986',   // Transaction Currency (986 = BRL)
    '54' + valor.length.toString().padStart(2, '0') + valor,
    '5802BR',    // Country Code
    '59' + nomeBeneficiario.length.toString().padStart(2, '0') + nomeBeneficiario,
    '60' + cidade.length.toString().padStart(2, '0') + cidade,
    '6304'       // CRC
  ].join('');
  
  // Calcular CRC16
  const crc = calcularCRC16(payload);
  return payload + crc;
}

// Função para calcular CRC16 (simplificado)
function calcularCRC16(payload) {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
}

// Função para obter impressora padrão
function obterImpressoraPadrao() {
  if (os.platform() === 'win32') {
    try {
      const stdout = require('child_process').execSync('wmic printer get name', { encoding: 'utf8' });
      const impressoras = stdout.split('\n')
        .map(l => l.trim())
        .filter(l => l && l !== 'Name');
      
      const termica = impressoras.find(p => 
        p.toLowerCase().includes('pos') || 
        p.toLowerCase().includes('80mm') ||
        p.toLowerCase().includes('58mm') ||
        p.toLowerCase().includes('thermal')
      );
      
      if (termica && termica.includes('POS58')) {
        return 'COM3';
      }
      
      return termica || impressoras[0];
    } catch (e) {
      console.error('Erro ao listar impressoras:', e);
      return 'COM3';
    }
  } else {
    return null;
  }
}

// Função para imprimir arquivo
async function imprimirArquivo(caminho, impressora, callback) {
  if (impressora && impressora.toUpperCase().startsWith('COM')) {
    console.log(`🔌 Imprimindo na porta serial: ${impressora}`);
    
    fs.readFile(caminho, 'utf8', async (err, conteudo) => {
      if (err) {
        return callback(err);
      }

      try {
        const port = new SerialPort({
          path: impressora,
          baudRate: 9600,
          dataBits: 8,
          parity: 'none',
          stopBits: 1,
          autoOpen: false
        });

        port.open(async (erro) => {
          if (erro) {
            console.error('❌ Erro ao abrir porta serial:', erro.message);
            return callback(erro);
          }

          console.log('✅ Porta serial aberta');

          const ESC = '\x1B';
          const GS = '\x1D';
          
          let comandos = '';
          comandos += ESC + '@'; // Inicializar impressora
          comandos += ESC + 'a' + '\x01'; // Centralizar
          
          // Verificar se tem QR Code PIX no conteúdo
          const temQRCode = conteudo.includes('[QR CODE GERADO]');
          
          if (temQRCode) {
            // Dividir o conteúdo antes e depois do QR Code
            const partes = conteudo.split('[QR CODE GERADO]');
            const antesQR = partes[0];
            const depoisQR = partes[1] ? partes[1].replace('Imagem do QR Code', '').trim() : '';
            
            // Imprimir parte antes do QR Code
            comandos += antesQR;
            
            // Gerar QR Code usando comandos ESC/POS
            try {
              // Extrair dados do PIX do arquivo temporário
              const linhas = conteudo.split('\n');
              let valorPix = '0.00';
              for (const linha of linhas) {
                if (linha.includes('Valor: R$')) {
                  valorPix = linha.replace('Valor: R$', '').trim();
                  break;
                }
              }
              
              const chavePix = '5197485102';
              const nomeBeneficiario = 'Francieli';
              const cidade = 'Porto Alegre';
              const pixPayload = gerarPixPayload(chavePix, nomeBeneficiario, cidade, valorPix);
              
              // Comando ESC/POS para QR Code (modelo GS)
              // Alguns modelos suportam: GS ( k
              comandos += '\n';
              comandos += GS + '(k' + '\x04\x00\x31\x41\x32\x00'; // Configurar modelo QR Code
              comandos += GS + '(k' + '\x03\x00\x31\x43\x03'; // Tamanho do módulo (3)
              comandos += GS + '(k' + '\x03\x00\x31\x45\x30'; // Nível de correção de erro L
              
              // Armazenar dados do QR Code
              const dataLength = pixPayload.length + 3;
              const pL = dataLength % 256;
              const pH = Math.floor(dataLength / 256);
              comandos += GS + '(k' + String.fromCharCode(pL, pH) + '\x31\x50\x30' + pixPayload;
              
              // Imprimir QR Code
              comandos += GS + '(k' + '\x03\x00\x31\x51\x30';
              comandos += '\n\n';
              
            } catch (qrErr) {
              console.error('Erro ao gerar comando QR Code ESC/POS:', qrErr);
              comandos += '\n[QR Code - use a chave acima]\n\n';
            }
            
            // Imprimir parte depois do QR Code
            comandos += depoisQR;
          } else {
            // Sem QR Code, imprimir normalmente
            comandos += conteudo;
          }
          
          comandos += '\n\n\n';
          comandos += GS + 'V' + '\x41' + '\x03'; // Cortar papel
          
          port.write(comandos, 'binary', (erro) => {
            if (erro) {
              console.error('❌ Erro ao enviar dados:', erro.message);
              port.close();
              return callback(erro);
            }

            console.log('📄 Dados enviados para impressora');

            port.drain((erro) => {
              if (erro) {
                console.error('❌ Erro ao drenar buffer:', erro.message);
              }
              port.close((erro) => {
                if (erro) {
                  console.error('⚠️ Erro ao fechar porta:', erro.message);
                }
                console.log('🔌 Porta serial fechada');
                callback(null);
              });
            });
          });
        });

      } catch (erro) {
        console.error('❌ Erro ao configurar porta serial:', erro.message);
        callback(erro);
      }
    });
    
  } else if (impressora) {
    const ipMatch = impressora.match(/(\d+\.\d+\.\d+\.\d+)/);
    
    if (ipMatch) {
      const ip = ipMatch[1];
      const porta = 9100;
      
      console.log(`📡 Enviando para impressora de rede: ${ip}:${porta}`);
      
      fs.readFile(caminho, 'utf8', (err, conteudo) => {
        if (err) {
          return callback(err);
        }

        const socket = new net.Socket();
        let enviado = false;

        socket.setTimeout(5000);

        socket.on('connect', () => {
          console.log('✅ Conectado à impressora');
          
          const ESC = '\x1B';
          const GS = '\x1D';
          
          let comandos = '';
          comandos += ESC + '@';
          comandos += ESC + 'a' + '\x01';
          comandos += conteudo;
          comandos += '\n\n\n';
          comandos += GS + 'V' + '\x41' + '\x03';
          
          socket.write(comandos, 'binary', () => {
            console.log('📄 Dados enviados para impressora');
            enviado = true;
            socket.end();
          });
        });

        socket.on('close', () => {
          console.log('🔌 Conexão fechada');
          if (enviado) {
            callback(null);
          }
        });

        socket.on('error', (erro) => {
          console.error('❌ Erro na conexão com impressora:', erro.message);
          callback(erro);
        });

        socket.on('timeout', () => {
          console.error('⏱️ Timeout na conexão com impressora');
          socket.destroy();
          callback(new Error('Timeout ao conectar com impressora'));
        });

        socket.connect(porta, ip);
      });
      
    } else if (os.platform() === 'win32') {
      const comando = `print /D:"${impressora}" "${caminho}"`;
      
      exec(comando, (erro, stdout, stderr) => {
        if (erro) {
          console.error('Erro no comando de impressão:', erro);
          callback(erro);
        } else {
          callback(null);
        }
      });
    }
  } else if (os.platform() !== 'win32') {
    const comando = impressora
      ? `lp -d ${impressora} "${caminho}"`
      : `lp "${caminho}"`;
    
    exec(comando, (erro) => {
      callback(erro);
    });
  } else {
    callback(new Error('Impressora não especificada'));
  }
}

// POST - Criar venda completa
app.post('/api/vendas', async (req, res) => {
  let transaction;
  
  try {
    transaction = await db.transaction();
    const { cliente, itens, total, formaPagamento, observacoes, numeroPedido } = req.body;

    let clienteId;
    
    const clienteExistente = await db.query(`
      SELECT id FROM clientes WHERE telefone = $1
    `, {
      bind: [cliente.telefone],
      type: QueryTypes.SELECT,
      transaction
    });

    if (clienteExistente.length > 0) {
      clienteId = clienteExistente[0].id;
      
      await db.query(`
        UPDATE clientes 
        SET nome = $1, 
            cpf = $2,
            endereco = $3, 
            ultima_compra = NOW(), 
            total_compras = total_compras + $4 
        WHERE id = $5
      `, {
        bind: [cliente.nome, cliente.cpf || '', cliente.endereco || '', total, clienteId],
        type: QueryTypes.UPDATE,
        transaction
      });
    } else {
      const resultado = await db.query(`
        INSERT INTO clientes (nome, telefone, cpf, endereco, ultima_compra, total_compras, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), $5, NOW(), NOW())
        RETURNING id
      `, {
        bind: [cliente.nome, cliente.telefone, cliente.cpf || '', cliente.endereco || '', total],
        type: QueryTypes.INSERT,
        transaction
      });
      
      clienteId = resultado[0].id;
    }

    const vendaResult = await db.query(`
      INSERT INTO vendas (cliente_id, total, forma_pagamento, observacoes, numero_pedido, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING id
    `, {
      bind: [clienteId, total, formaPagamento, observacoes || '', numeroPedido],
      type: QueryTypes.INSERT,
      transaction
    });

    const vendaId = vendaResult[0].id;

    for (const item of itens) {
      await db.query(`
        INSERT INTO venda_itens (venda_id, produto_nome, quantidade, preco_unitario, subtotal, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      `, {
        bind: [vendaId, item.nome, item.quantidade, item.preco, item.preco * item.quantidade],
        type: QueryTypes.INSERT,
        transaction
      });
    }

    await transaction.commit();

    res.json({
      success: true,
      message: 'Venda registrada com sucesso!',
      vendaId: vendaId
    });

  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Erro ao criar venda:', error);
    res.status(500).json({
      success: false,
      error: 'Erro ao criar venda: ' + error.message
    });
  }
});

// ==================== INICIAR SERVIDORES ====================

// Servidor HTTP
app.listen(PORTA_HTTP, () => {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║  💅 SISTEMA DE IMPRESSÃO - SERVICOS FRANCIELI  ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  console.log(`🌐 Servidor HTTP:  http://localhost:${PORTA_HTTP}`);
  console.log(`🌐 Acesso local:   http://192.168.x.x:${PORTA_HTTP}`);
});

// Servidor HTTPS
const certificados = gerarCertificadoAutoAssinado();
if (certificados) {
  https.createServer(certificados, app).listen(PORTA_HTTPS, () => {
    console.log(`🔒 Servidor HTTPS: https://localhost:${PORTA_HTTPS}`);
    console.log(`🔒 Acesso DDNS:    https://seu-ddns.com:${PORTA_HTTPS}`);
    console.log('\n💡 Configure seu roteador para encaminhar a porta 3501');
    console.log('⚠️  Certificado auto-assinado - navegador mostrará aviso');
  });
}

console.log('\n📋 Funcionalidades:');
console.log('   ✅ Sistema 100% standalone');
console.log('   ✅ HTTPS com certificado auto-assinado');
console.log('   ✅ Acesso via DDNS');
console.log('   ✅ Auto-start no Windows');
console.log('   ✅ Impressão direta na COM3');
console.log('   ✅ QR Code PIX (só aparece em pagamento PIX)');
console.log('\n⚠️  Mantenha esta janela aberta\n');

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n👋 Encerrando servidor...');
  await db.close();
  console.log('✅ Conexões fechadas. Até logo!\n');
  process.exit(0);
});
