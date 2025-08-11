const api = require('../utils/api');
const { login, getToken } = require('../utils/auth');

test('Deve retornar saldo e extrato corretamente', async () => {
  const token = getToken(Object.keys(require('../utils/auth').tokens)[0]);

  const saldo = await api.get('/points/saldo', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(saldo.status).toBe(200);
  expect(saldo.data.normal_balance).toBeDefined();
  expect(saldo.data.piggy_bank_balance).toBeDefined();

  const extrato = await api.get('/points/extrato', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(extrato.status).toBe(200);
  expect(Array.isArray(extrato.data)).toBe(true);
});