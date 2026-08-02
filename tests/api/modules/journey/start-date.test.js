const { expect } = require('chai'); // `expect` é usado para conferir status, dados e mensagens retornados pela API.
const { app, request, registerAndLogin, bearer } = require('../../helpers/auth.helper'); // Dependências comuns: aplicação, cliente HTTP e funções de autenticação.
const { resetData } = require('../../../../src/models/userModel'); // Função que limpa o armazenamento em memória entre cenários.
const { startDates, attitudes, errors } = require('../../fixtures/journey.fixture'); // Datas, atitudes e erros padronizados usados como massa de teste.

// Estes testes verificam sucesso, autenticação e preservação de dados ao definir a data.
describe('POST /api/journey/start-date', () => {
  // Cada caso começa com uma base limpa.
  beforeEach(resetData);

  // Garante que um usuário autenticado consegue definir a data de início
  // da jornada e que a resposta retorna o id do usuário junto com a data enviada.
  it('CT-006 define a data de início', async () => {
    const { token, user } = await registerAndLogin();
    const response = await request(app)
      .post('/api/journey/start-date')
      .set(bearer(token))
      .send({ startDate: startDates.august })
      .expect(200);
    expect(response.body).to.deep.equal({ id: user.id, startDate: startDates.august });
  });

  // Garante que uma requisição sem o cabeçalho Authorization é rejeitada
  // com 401 e a mensagem de erro de token ausente.
  it('CT-007 rejeita a definição sem token', async () => {
    const response = await request(app)
      .post('/api/journey/start-date')
      .send({ startDate: startDates.august })
      .expect(401);
    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Repete a verificação de ausência de token, agora usando uma data diferente
  // (`startDates.adjusted`), reforçando que o bloqueio ocorre independente do valor enviado.
  it('CT-010 rejeita o ajuste sem autenticação', async () => {
    const response = await request(app)
      .post('/api/journey/start-date')
      .send({ startDate: startDates.adjusted })
      .expect(401);
    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Garante que um token malformado/inexistente é rejeitado com 403
  // e a mensagem de erro de token inválido.
  it('CT-008 rejeita token inválido', async () => {
    const response = await request(app)
      .post('/api/journey/start-date')
      .set(bearer('token-invalido'))
      .send({ startDate: startDates.august })
      .expect(403);
    expect(response.body.error).to.equal(errors.invalidToken);
  });

  // Garante que redefinir a data de início não apaga as atitudes já
  // registradas em dias anteriores: a nova data é aplicada, mas o
  // checklist do dia 3 continua retornando as atitudes salvas antes da mudança.
  it('CT-009 atualiza a data e preserva atitudes existentes', async () => {
    const { token } = await registerAndLogin();
    await request(app)
      .post('/api/journey/start-date')
      .set(bearer(token))
      .send({ startDate: startDates.july })
      .expect(200);
    await request(app)
      .post('/api/journey/days/3/attitudes')
      .set(bearer(token))
      .send({ attitudes: attitudes.partial })
      .expect(200);
    const updated = await request(app)
      .post('/api/journey/start-date')
      .set(bearer(token))
      .send({ startDate: startDates.adjusted })
      .expect(200);
    const checklist = await request(app)
      .get('/api/journey/days/3/checklist')
      .set(bearer(token))
      .expect(200);
    expect(updated.body.startDate).to.equal(startDates.adjusted);
    expect(checklist.body.attitudes).to.deep.equal(attitudes.partial);
  });

  // Garante que a data de início definida é persistida e retornada
  // corretamente quando consultada posteriormente através do endpoint de checklist.
  it('CT-044 mantém a data definida ao consultar checklist', async () => {
    const { token } = await registerAndLogin();
    await request(app)
      .post('/api/journey/start-date')
      .set(bearer(token))
      .send({ startDate: startDates.persisted })
      .expect(200);
    const response = await request(app)
      .get('/api/journey/days/1/checklist')
      .set(bearer(token))
      .expect(200);
    expect(response.body.startDate).to.equal(startDates.persisted);
  });
});