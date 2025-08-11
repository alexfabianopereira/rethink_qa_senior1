const api = require('../utils/api');
const { generateUniqueEmail, generateValidCpf } = require('../utils/helpers');

let confirmToken;

beforeAll(async () => {
  const email = generateUniqueEmail();
  const response = await api.post('/cadastro', {
    cpf: generateValidCpf(),
    full_name: 'Confirm User',
    email,
    password: 'Senha@123',
    confirmPassword: 'Senha@123',
  });
  confirmToken = response.data.confirmToken;
});

test('Deve confirmar o email com token válido', async () => {
  const response = await api.get(`/confirm-email?token=${confirmToken}`);
  expect(response.status).toBe(200);
  expect(response.data).toBe('E-mail confirmado com sucesso.');
});

test('Não deve confirmar com token inválido', async () => {
  await expect(api.get('/confirm-email?token=token_invalido')).rejects.toHaveProperty(
    'response.status',
    400
  );
});