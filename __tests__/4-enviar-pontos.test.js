// __tests__/4-enviar-pontos.test.js

const api = require('../utils/api');
const { generateUniqueEmail, generateValidCpf } = require('../utils/helpers');
const { login } = require('../utils/auth'); // Usa a função login corrigida

let user1, user2;
let token1, token2;

beforeAll(async () => {
  // Gera usuários únicos
  user1 = { email: generateUniqueEmail(), cpf: generateValidCpf(), password: 'Senha@123' };
  user2 = { email: generateUniqueEmail(), cpf: generateValidCpf(), password: 'Senha@123' };

  // 🟢 Cadastrar usuário 1
  let res;
  try {
    res = await api.post('/cadastro', {
      cpf: user1.cpf,
      full_name: 'Fulana de Tal 1',
      email: user1.email,
      password: user1.password,
      confirmPassword: user1.password,
    });
    if (!res.data || !res.data.confirmToken) {
      throw new Error('Resposta de cadastro inválida: confirmToken ausente');
    }
    await api.get(`/confirm-email?token=${res.data.confirmToken}`);
  } catch (error) {
    console.error('Erro ao cadastrar user1:', error.response?.data || error.message);
    throw error;
  }

  // 🟢 Cadastrar usuário 2
  try {
    res = await api.post('/cadastro', {
      cpf: user2.cpf,
      full_name: 'Fulana de Tal 2',
      email: user2.email,
      password: user2.password,
      confirmPassword: user2.password,
    });
    if (!res.data || !res.data.confirmToken) {
      throw new Error('Resposta de cadastro inválida: confirmToken ausente');
    }
    await api.get(`/confirm-email?token=${res.data.confirmToken}`);
  } catch (error) {
    console.error('Erro ao cadastrar user2:', error.response?.data || error.message);
    throw error;
  }

  // 🟢 Fazer login e obter tokens
  try {
    token1 = await login(user1.email, user1.password);
  } catch (error) {
    console.error('Falha ao logar user1:', error.message);
    throw error;
  }

  try {
    token2 = await login(user2.email, user2.password);
  } catch (error) {
    console.error('Falha ao logar user2:', error.message);
    throw error;
  }

  if (!token1) throw new Error('Token 1 não gerado');
  if (!token2) throw new Error('Token 2 não gerado');

}, 20000); // Timeout aumentado para 20s

describe('Transferência de Pontos', () => {
  test('Deve enviar pontos com sucesso', async () => {
    const response = await api.post(
      '/points/send',
      { recipientCpf: user2.cpf, amount: 20 },
      { headers: { Authorization: `Bearer ${token1}` } }
    );

    expect(response.status).toBe(200);
    expect(response.data).toHaveProperty('message', 'Pontos enviados com sucesso.');
  });

  test('Não deve enviar pontos para CPF inexistente', async () => {
    await expect(
      api.post(
        '/points/send',
        { recipientCpf: '99999999999', amount: 10 },
        { headers: { Authorization: `Bearer ${token1}` } }
      )
    ).rejects.toHaveProperty('response.status', 404);
  });

  test('Não deve enviar pontos acima do saldo', async () => {
    await expect(
      api.post(
        '/points/send',
        { recipientCpf: user2.cpf, amount: 200 },
        { headers: { Authorization: `Bearer ${token1}` } }
      )
    ).rejects.toHaveProperty('response.status', 400);
  });
});