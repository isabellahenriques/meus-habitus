const { expect } = require('chai'); // `expect` realiza as comparações entre a resposta e o resultado esperado.
const { app, request } = require('../../helpers/auth.helper'); // A aplicação é chamada pelo cliente HTTP de teste, sem abrir uma porta de rede.
const { validUser } = require('../../fixtures/auth.fixture'); // Massa de dados que representa um cadastro válido.
const { resetData } = require('../../../../src/models/userModel'); // Limpa a base em memória entre os casos de teste.

// Estes cenários cobrem o cadastro válido e a regra de e-mail único.
describe('POST /api/auth/register', () => {
  // Evita que um usuário cadastrado em um caso influencie outro caso.
  beforeEach(resetData);

  // Garante que um cadastro com dados válidos retorna 201, os dados do usuário
  // criado (com id gerado) e que a senha não é exposta na resposta.
  it('CT-001 registra um usuário sem expor senha', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);
    expect(response.body).to.deep.include({ id: 1, name: validUser.name, email: validUser.email });
    expect(response.body).to.not.have.property('password');
  });

  // Garante que, ao tentar cadastrar um segundo usuário com o mesmo e-mail
  // (mesmo com nome e senha diferentes), a API rejeita com 409 e retorna
  // a mensagem de erro específica de e-mail duplicado.
  it('CT-002 rejeita e-mail já cadastrado', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, name: 'Outro Nome', password: '87654321' })
      .expect(409);
    expect(response.body).to.deep.equal({ error: 'E-mail já cadastrado.' });
  });
  
});