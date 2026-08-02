const { expect } = require('chai'); // `expect` verifica se a resposta da API atende ao comportamento definido no teste.
const { app, request } = require('../../helpers/auth.helper'); // Aplicação Express e cliente HTTP que executa chamadas sem servidor externo.
const { validUser, invalidLogin } = require('../../fixtures/auth.fixture'); // Massas de dados para representar credenciais aceitas e rejeitadas.
const { resetData } = require('../../../../src/models/userModel'); // Função que remove usuários em memória antes de cada cenário.

// Cada teste começa cadastrando um usuário e então valida uma variação do login.
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    resetData();
    await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);

  });

  // Garante que um login com credenciais corretas retorna 200, um token JWT válido
  // e os dados do usuário sem expor o campo de senha.
  it('CT-003 realiza login e retorna JWT e usuário sem senha', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password })
      .expect(200);

    expect(response.body.token).to.be.a('string').and.not.empty;
    expect(response.body.user).to.deep.include({ id: 1, name: validUser.name, email: validUser.email });
    expect(response.body.user).not.to.have.property('password');
  });

  // Garante que um login com e-mail que não está cadastrado retorna 401
  // com a mensagem de erro genérica de credenciais inválidas.
  it('CT-004 rejeita e-mail inexistente', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send(invalidLogin)
      .expect(401);
    expect(response.body.error).to.equal('Credenciais inválidas.');
  });

  // Garante que um login com e-mail válido mas senha incorreta retorna 401
  // com a mensagem de erro genérica de credenciais inválidas.
  it('CT-005 rejeita senha incorreta', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'senhaerrada' })
      .expect(401);
    expect(response.body.error).to.equal('Credenciais inválidas.');
  });

  // Repete o cenário de senha incorreta (mesma verificação de CT-005, com senha diferente).
  it('CT-047 rejeita credenciais inválidas na sincronização', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'senhaincorreta' })
      .expect(401);
    expect(response.body.error).to.equal('Credenciais inválidas.');
  });
  
});