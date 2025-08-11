// utils/helpers.js
const { v4: uuidv4 } = require('uuid');

function generateUniqueEmail() {
  return `user_${uuidv4().slice(0, 8)}@test.com`;
}

function generateValidCpf() {
  // Sua função de geração de CPF válido
  // Exemplo simples (você pode melhorar):
  let cpf = '';
  for (let i = 0; i < 9; i++) {
    cpf += Math.floor(Math.random() * 10);
  }

  // Calcula dígitos verificadores (simplificado)
  const digits = cpf.split('').map(Number);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += digits[i] * (10 - i);
  let remainder = sum % 11;
  digits.push(remainder < 2 ? 0 : 11 - remainder);

  sum = 0;
  for (let i = 0; i < 10; i++) sum += digits[i] * (11 - i);
  remainder = sum % 11;
  digits.push(remainder < 2 ? 0 : 11 - remainder);

  return digits.join('');
}

module.exports = { generateUniqueEmail, generateValidCpf };