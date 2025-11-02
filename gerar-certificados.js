// Gerar certificados SSL auto-assinados usando selfsigned
const selfsigned = require('selfsigned');
const fs = require('fs');
const path = require('path');

console.log('🔐 Gerando certificados SSL auto-assinados...\n');

const attrs = [
  { name: 'commonName', value: 'localhost' },
  { name: 'countryName', value: 'BR' },
  { shortName: 'ST', value: 'Rio Grande do Sul' },
  { name: 'localityName', value: 'Porto Alegre' },
  { name: 'organizationName', value: 'Servicos Francieli' },
  { shortName: 'OU', value: 'Sistema de Impressao' }
];

const pems = selfsigned.generate(attrs, {
  algorithm: 'sha256',
  days: 365,
  keySize: 2048,
  extensions: [
    {
      name: 'basicConstraints',
      cA: true
    },
    {
      name: 'keyUsage',
      keyCertSign: true,
      digitalSignature: true,
      nonRepudiation: true,
      keyEncipherment: true,
      dataEncipherment: true
    },
    {
      name: 'extKeyUsage',
      serverAuth: true,
      clientAuth: true,
      codeSigning: true,
      timeStamping: true
    },
    {
      name: 'subjectAltName',
      altNames: [
        {
          type: 2, // DNS
          value: 'localhost'
        },
        {
          type: 2,
          value: '*.localhost'
        },
        {
          type: 7, // IP
          ip: '127.0.0.1'
        },
        {
          type: 7,
          ip: '0.0.0.0'
        }
      ]
    }
  ]
});

// Salvar certificados
const certPath = path.join(__dirname, 'cert.pem');
const keyPath = path.join(__dirname, 'key.pem');

fs.writeFileSync(certPath, pems.cert);
fs.writeFileSync(keyPath, pems.private);

console.log('✅ Certificados SSL gerados com sucesso!\n');
console.log('📄 Certificado: cert.pem');
console.log('🔑 Chave privada: key.pem');
console.log('\n📅 Válido por: 365 dias');
console.log('🌐 Domínio: localhost');
console.log('\n⚠️  Certificado auto-assinado para desenvolvimento');
console.log('💡 Navegadores mostrarão aviso de segurança');
console.log('🔒 Para produção com DDNS, use Let\'s Encrypt\n');

