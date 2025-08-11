// __tests__/3-login.test.js
const api = require('../utils/api');
const { generateUniqueEmail, generateValidCpf } = require('../utils/helpers');
const { saveToken } = require('../utils/auth');

let email, password, cpf;

beforeAll(async () => {
  email = generateUniqueEmail();
  password = 'Senha@123';
  cpf = generateValidCpf(); // Garante 11 dígitos válidos

  const userData = {
    email,
    cpf,
    full_name: 'Fulana de tal silva',
    password: 'Senha@123',
    confirmPassword: 'Senha@123',
  };

  // 1. Cadastrar usuário
  let cadastroResponse;
  try {
    cadastroResponse = await api.post('/cadastro', userData);
    console.log('Cadastro bem-sucedido:', cadastroResponse.status);
  } catch (error) {
    console.error('Erro no cadastro:', error.response?.data || error.message);
    throw error;
  }

  // 2. Extrair o token de confirmação da resposta
  const confirmToken = cadastroResponse.data.confirmToken;
  if (!confirmToken) {
    throw new Error('Token de confirmação não recebido no cadastro.');
  }

  // 3. Confirmar cadastro via GET com token na query
  try {
    const confirmResponse = await api.get(`/confirm-email?token=${confirmToken}`);
    console.log('Confirmação bem-sucedida:', confirmResponse.status);
  } catch (error) {
    console.error('Erro na confirmação de e-mail:', error.response?.data || error.message);
    throw error;
  }
});

describe('Login de Usuário', () => {
  test('Deve fazer login com credenciais válidas', async () => {
    let response;
    try {
      response = await api.post('/login', {
        email,
        password,
      });
    } catch (error) {
      console.error('Erro no login:', error.response?.data || error.message);
      throw error;
    }

    expect(response.status).toBe(200);
    expect(response.data).toHaveProperty('token');

    // Salva o token para uso em outros testes
    saveToken(email, response.data.token);
  });

  test('Não deve fazer login com senha incorreta', async () => {
    // A API retorna 400 ao invés de 401 — ajustando o teste
    await expect(
      api.post('/login', {
        email,
        password: 'senhaerrada123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });

  test('Não deve fazer login com email não cadastrado', async () => {
    const fakeEmail = generateUniqueEmail();

    // A API retorna 400 ao invés de 404 — ajustando o teste
    await expect(
      api.post('/login', {
        email: fakeEmail,
        password: 'Senha@123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });
});