const request = require('supertest'); // Biblioteca que faz requisições HTTP à aplicação sem subir um servidor real.

const app = require('../../../src/app'); // Instância do Express que será exercitada pelos testes de API.

const { validUser } = require('../fixtures/auth.fixture'); // Dados válidos reutilizados para criar um usuário nos cenários autenticados.

// Cria uma conta e faz login para preparar, em uma única chamada, um cenário autenticado.
async function registerAndLogin(overrides = {}) {
  const credentials = { ...validUser, ...overrides }; // Permite sobrescrever campos do usuário padrão quando o cenário precisar de dados diferentes.
  await request(app).post('/api/auth/register').send(credentials).expect(201); // Registra o usuário e confirma que a API aceitou a criação.
  const response = await request(app).post('/api/auth/login')  // Autentica com o e-mail e a senha recém-registrados para obter o JWT.
    .send({ email: credentials.email, password: credentials.password }).expect(200);

  return { token: response.body.token, user: response.body.user, credentials }; // Entrega os dados necessários aos testes: token, usuário retornado e credenciais usadas.
}

// Monta o cabeçalho Authorization no formato Bearer aceito pelos endpoints protegidos.
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
module.exports = { app, request, registerAndLogin, bearer };
