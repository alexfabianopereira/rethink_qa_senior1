const api = require('../utils/api');
const { generateUniqueEmail, generateValidCpf } = require('../utils/helpers');

describe('Cadastro de Usuário', () => {
  let email, cpf;

  beforeEach(() => {
    email = generateUniqueEmail();
    cpf = generateValidCpf();
  });

  test('Deve cadastrar um novo usuário com sucesso', async () => {
    const response = await api.post('/cadastro', {
      cpf,
      full_name: 'Fulano de Tal Souza', // pelo menos dois nomes
      email,
      password: 'Senha@123', // atende aos critérios da senha
      confirmPassword: 'Senha@123',
    });

    expect(response.status).toBe(201);
    expect(response.data.message).toBe('Cadastro realizado com sucesso.');
    expect(response.data.confirmToken).toBeDefined();
  });

  test('Não deve cadastrar com email duplicado', async () => {
    const emailDuplicado = generateUniqueEmail();
    const cpf1 = generateValidCpf();
    const cpf2 = generateValidCpf();

    // Primeiro cadastro
    const res1 = await api.post('/cadastro', {
      cpf: cpf1,
      full_name: 'João da Silva',
      email: emailDuplicado,
      password: 'Senha@123',
      confirmPassword: 'Senha@123',
    });

    expect(res1.status).toBe(201);

    // Segundo cadastro com o mesmo e-mail
    await expect(
      api.post('/cadastro', {
        cpf: cpf2,
        full_name: 'João da Silva',
        email: emailDuplicado,
        password: 'Senha@123',
        confirmPassword: 'Senha@123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });

  test('Não deve cadastrar com CPF inválido (menos de 11 dígitos)', async () => {
    const emailValido = generateUniqueEmail();

    await expect(
      api.post('/cadastro', {
        cpf: '123', // inválido
        full_name: 'João da Silva',
        email: emailValido,
        password: 'Senha@123',
        confirmPassword: 'Senha@123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });

  test('Não deve cadastrar com full_name incompleto', async () => {
    const emailValido = generateUniqueEmail();
    const cpfValido = generateValidCpf();

    await expect(
      api.post('/cadastro', {
        cpf: cpfValido,
        full_name: 'João', // apenas um nome
        email: emailValido,
        password: 'Senha@123',
        confirmPassword: 'Senha@123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });

  test('Não deve cadastrar com senha fraca', async () => {
    const emailValido = generateUniqueEmail();
    const cpfValido = generateValidCpf();

    await expect(
      api.post('/cadastro', {
        cpf: cpfValido,
        full_name: 'João da Silva',
        email: emailValido,
        password: 'senha123', // sem símbolo especial e letra maiúscula
        confirmPassword: 'senha123',
      })
    ).rejects.toHaveProperty('response.status', 400);
  });
});
