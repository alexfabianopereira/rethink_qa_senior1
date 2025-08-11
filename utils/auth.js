// utils/auth.js

// ✅ IMPORTAÇÃO OBRIGATÓRIA DO API — SEM ISSO, DÁ ERRO!
const api = require('./api');

const fs = require('fs');
const path = require('path');

const TOKENS_FILE = path.join(__dirname, 'tokens.json');

function saveToken(email, token) {
  const tokens = fs.existsSync(TOKENS_FILE)
    ? JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf-8'))
    : {};
  tokens[email] = token;
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}

function getToken(email) {
  const tokens = fs.existsSync(TOKENS_FILE)
    ? JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf-8'))
    : {};
  return tokens[email] || null;
}

// Função login correta: usa /login (ajuste se for diferente)
async function login(email, password) {
  try {
    // 🔁 Alterado de '/auth/login' para '/login' — ajuste se necessário
    const response = await api.post('/login', { email, password });

    if (!response.data || !response.data.token) {
      throw new Error('Resposta de login inválida: token não encontrado');
    }

    const token = response.data.token;
    saveToken(email, token);
    return token;
  } catch (error) {
    console.error(`Falha no login para ${email}:`, error.response?.data || error.message);
    throw error;
  }
}

module.exports = { login, saveToken, getToken };