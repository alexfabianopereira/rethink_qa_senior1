// __tests__/5-caixinha.test.js
const api = require('../utils/api');
const { generateUniqueEmail, generateValidCpf } = require('../utils/helpers');
const { saveToken } = require('../utils/auth');

let email, password, cpf, token;

beforeAll(async () => {
  email = generateUniqueEmail();
  password = 'Senha@123';
  cpf = generateValidCpf();

  // 1. Cadastrar usuário
  let cadastroResponse;
  try {
    cadastroResponse = await api.post('/cadastro', {
      cpf,
      full_name: 'Fulana de Tal Silva',
      email,
      password,
      confirmPassword: password,
    });
    console.log('✅ Cadastro bem-sucedido:', cadastroResponse.status);
  } catch (error) {
    console.error('❌ Erro no cadastro:', error.response?.data || error.message);
    throw error;
  }

  // 2. Extrair confirmToken
  const confirmToken = cadastroResponse.data.confirmToken;
  if (!confirmToken) {
    throw new Error('Token de confirmação não recebido no cadastro.');
  }

  // 3. Confirmar e-mail
  try {
    const confirmResponse = await api.get(`/confirm-email?token=${confirmToken}`);
    console.log('✅ Confirmação bem-sucedida:', confirmResponse.status);
  } catch (error) {
    console.error('❌ Erro na confirmação:', error.response?.data || error.message);
    throw error;
  }

  // 4. Fazer login
  let loginResponse;
  try {
    loginResponse = await api.post('/login', { email, password });
    console.log('✅ Login bem-sucedido:', loginResponse.status);
  } catch (error) {
    console.error('❌ Erro no login:', error.response?.data || error.message);
    throw error;
  }

  // 5. Salvar token
  token = loginResponse.data.token;
  if (!token) {
    throw new Error('Token não retornado no login');
  }
  saveToken(email, token);
}, 20000); // Aumentado para 20s

test('Deve depositar, resgatar e consultar extrato da caixinha', async () => {
  // 🔹 1. Depósito
  let response;
  try {
    response = await api.post(
      '/caixinha/deposit',
      { amount: 30 }, // Garanta que o campo é 'amount'
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('✅ Depósito realizado:', response.data);
  } catch (error) {
    console.error('❌ Falha no depósito:', error.response?.data || error.message);
    throw error;
  }

  expect(response.status).toBe(200);
  expect(response.data).toHaveProperty('message');
  expect(response.data.message).toContain('Depósito');

  // 🔹 2. Resgate (saque)
  try {
    response = await api.post(
      '/caixinha/withdraw',
      { amount: 10 },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('✅ Saque realizado:', response.data);
  } catch (error) {
    console.error('❌ Falha no saque:', {
      status: error.response?.status,
      data: error.response?.data,
      url: '/caixinha/withdraw',
    });
    throw error; // Interrompe se falhar
  }

  expect(response.status).toBe(200);
  expect(response.data).toHaveProperty('message');
  expect(response.data.message).toContain('Saque');

  // 🔹 3. Consultar extrato
  let extrato;
  try {
    extrato = await api.get('/caixinha/history', {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('✅ Extrato recebido:', extrato.data);
  } catch (error) {
    console.error('❌ Falha ao buscar extrato:', error.response?.data || error.message);
    throw error;
  }

  expect(extrato.status).toBe(200);
  expect(extrato.data).toHaveProperty('history');
  expect(Array.isArray(extrato.data.history)).toBe(true);
  expect(extrato.data.history.length).toBeGreaterThan(0);

  // 🔎 Validar transações
  const deposit = extrato.data.history.find(t => t.type === 'deposit');
  const withdraw = extrato.data.history.find(t => t.type === 'withdraw');

  expect(deposit).toBeDefined();
  expect(deposit.amount).toBe(30);

  expect(withdraw).toBeDefined();
  expect(withdraw.amount).toBe(10);

  // ✅ Calcular saldo final
  const saldoFinal = extrato.data.history.reduce((acc, t) =>
    t.type === 'deposit' ? acc + t.amount : acc - t.amount, 0
  );
  expect(saldoFinal).toBe(20); // 30 - 10 = 20

  // ✅ Se o backend retornar o saldo total, valide
  if (extrato.data.hasOwnProperty('balance')) {
    expect(extrato.data.balance).toBe(20);
  }
}, 20000); // Timeout aumentado