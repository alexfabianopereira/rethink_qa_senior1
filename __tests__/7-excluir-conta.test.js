const api = require('../utils/api');
const { login, getToken } = require('../utils/auth');

test('Deve excluir a conta com sucesso', async () => {
  const emails = Object.keys(require('../utils/auth').tokens);
  const email = emails[emails.length - 1]; // Último usuário criado
  const token = getToken(email);
  const password = 'Senha@123';

  const response = await api.delete('/account', {
    headers: { Authorization: `Bearer ${token}` },
    data: { password },
  });

  expect(response.status).toBe(200);
  expect(response.data.message).toBe('Conta marcada como deletada.');
});