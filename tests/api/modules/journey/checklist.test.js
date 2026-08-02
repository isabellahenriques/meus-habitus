const { expect } = require('chai'); // `expect` compara o retorno do endpoint com o comportamento esperado.
const { app, request, registerAndLogin, bearer } = require('../../helpers/auth.helper'); // Importa aplicação, cliente HTTP e funções que preparam autenticação para os testes.
const { resetData } = require('../../../../src/models/userModel'); // Limpa os dados em memória, mantendo cada teste independente.
const { startDates, attitudes, errors } = require('../../fixtures/journey.fixture'); // Fornece valores fixos de data, atitudes e mensagens esperadas.

describe('GET /api/journey/days/:day/checklist', () => {
  let token;

  // Define a pré-condição de jornada iniciada exigida pelos cenários que registram atitudes.
  const setStartDate = () => request(app)
    .post('/api/journey/start-date')
    .set(bearer(token))
    .send({ startDate: startDates.august })
    .expect(200);

  // Salva atitudes para que a consulta do checklist tenha dados a recuperar.
  const save = (day, values) => request(app)
    .post(`/api/journey/days/${day}/attitudes`)
    .set(bearer(token))
    .send({ attitudes: values })
    .expect(200);

  beforeEach(async () => {
    // Reinicia os dados e cria um usuário autenticado para o teste atual.
    resetData();
    ({ token } = await registerAndLogin());
  });

  // Garante que, ao consultar o checklist de um dia com atitudes já salvas,
  // a resposta retorna o número do dia e exatamente as atitudes registradas.
  it('CT-011 consulta o checklist de dia com atitudes', async () => {
    await setStartDate();
    await save(2, [1, 2]);

    const response = await request(app)
      .get('/api/journey/days/2/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body).to.deep.include({ day: 2, attitudes: [1, 2] });
  });

  // Garante que, mesmo sem atitudes salvas para o dia consultado, a resposta
  // traz o número do dia correto e o campo `attitudes` como um array (vazio).
  it('CT-012 retorna array para o próximo dia', async () => {
    await setStartDate();

    const response = await request(app)
      .get('/api/journey/days/4/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.day).to.equal(4);
    expect(response.body.attitudes).to.be.an('array');
  });

  // Garante que consultar um dia menor que o mínimo permitido (0) retorna
  // 400 com a mensagem de erro de dia inválido.
  it('CT-013 rejeita dia abaixo do limite', async () => {
    const response = await request(app)
      .get('/api/journey/days/0/checklist')
      .set(bearer(token))
      .expect(400);

    expect(response.body.error).to.equal(errors.invalidDay);
  });

  // Garante que consultar um dia maior que o máximo permitido (22) retorna
  // 400 com a mensagem de erro de dia inválido.
  it('CT-014 rejeita dia acima do limite', async () => {
    const response = await request(app)
      .get('/api/journey/days/22/checklist')
      .set(bearer(token))
      .expect(400);

    expect(response.body.error).to.equal(errors.invalidDay);
  });

  // Garante que um dia negativo (-1) também é rejeitado com 400
  // e a mensagem de erro de dia inválido, cobrindo o caso de valor fora do domínio esperado.
  it('CT-028 rejeita dia inválido no contador', async () => {
    const response = await request(app)
      .get('/api/journey/days/-1/checklist')
      .set(bearer(token))
      .expect(400);

    expect(response.body.error).to.equal(errors.invalidDay);
  });

  // Garante que, ao consultar o último dia válido da jornada (21), a resposta
  // retorna o dia correto junto com a data de início configurada.
  it('CT-015 consulta o dia 21 e a data configurada', async () => {
    await request(app)
      .post('/api/journey/start-date')
      .set(bearer(token))
      .send({ startDate: startDates.currentDay })
      .expect(200);

    const response = await request(app)
      .get('/api/journey/days/21/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body).to.deep.include({
      day: 21,
      startDate: startDates.currentDay,
    });
  });

  // Garante que uma requisição sem o cabeçalho Authorization é rejeitada
  // com 401 e a mensagem de erro de token ausente.
  it('CT-016 rejeita ausência de token', async () => {
    const response = await request(app)
      .get('/api/journey/days/5/checklist')
      .expect(401);

    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Garante que um dia com todas as oito atitudes registradas retorna
  // a lista completa (`attitudes.all`) ao ser consultado.
  it('CT-017 retorna oito atitudes de um dia completo', async () => {
    await setStartDate();
    await save(7, attitudes.all);

    const response = await request(app)
      .get('/api/journey/days/7/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body).to.deep.include({ day: 7, attitudes: attitudes.all });
  });

  // Garante que um token malformado/inexistente é rejeitado com 403
  // e a mensagem de erro de token inválido.
  it('CT-019 rejeita token inválido', async () => {
    const response = await request(app)
      .get('/api/journey/days/10/checklist')
      .set(bearer('token-invalido'))
      .expect(403);

    expect(response.body.error).to.equal(errors.invalidToken);
  });

  // Garante que o checklist retorna exatamente a quantidade de atitudes
  // salvas para o dia (quatro), sem adicionar ou remover itens.
  it('CT-026 retorna quatro atitudes para a contagem diária', async () => {
    await setStartDate();
    await save(5, attitudes.four);

    const response = await request(app)
      .get('/api/journey/days/5/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.have.length(4);
  });

  // Garante que consultar um dia sem nenhuma atitude salva retorna
  // o campo `attitudes` como um array vazio, e não `null`/`undefined`.
  it('CT-027 retorna array vazio em dia sem atitudes', async () => {
    await setStartDate();

    const response = await request(app)
      .get('/api/journey/days/8/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.deep.equal([]);
  });

  // Garante que um dia marcado como concluído (todas as oito atitudes)
  // retorna a lista completa de atitudes ao ser consultado.
  it('CT-040 retorna oito atitudes para dia concluído', async () => {
    await setStartDate();
    await save(10, attitudes.all);

    const response = await request(app)
      .get('/api/journey/days/10/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.have.length(8);
  });

  // Garante que um dia com apenas parte das atitudes registradas
  // (`attitudes.partial`) retorna a mesma quantidade parcial ao ser consultado.
  it('CT-041 retorna três atitudes para dia parcial', async () => {
    await setStartDate();
    await save(11, attitudes.partial);

    const response = await request(app)
      .get('/api/journey/days/11/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.have.length(3);
  });

  // Garante que um dia sem atitudes registradas retorna array vazio,
  // reforçando o caso "neutro" (nenhum progresso) já coberto por CT-027.
  it('CT-042 retorna array vazio para indicador neutro', async () => {
    await setStartDate();

    const response = await request(app)
      .get('/api/journey/days/12/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.deep.equal([]);
  });

  // Garante que as atitudes salvas para um dia continuam disponíveis
  // e inalteradas (mesma ordem e valores) numa consulta subsequente.
  it('CT-043 persiste atitudes após o registro', async () => {
    await setStartDate();
    await save(4, [2, 4, 6]);

    const response = await request(app)
      .get('/api/journey/days/4/checklist')
      .set(bearer(token))
      .expect(200);

    expect(response.body.attitudes).to.deep.equal([2, 4, 6]);
  });

  // Garante que o progresso salvo por um usuário permanece disponível
  // mesmo após ele fazer login novamente (novo token, mesmos dados persistidos).
  it('CT-046 mantém o progresso após novo login', async () => {
    await setStartDate();
    await save(1, attitudes.all);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'isabella@email.com', password: '12345678' })
      .expect(200);

    const response = await request(app)
      .get('/api/journey/days/1/checklist')
      .set(bearer(login.body.token))
      .expect(200);

    expect(response.body.attitudes).to.deep.equal(attitudes.all);
  });
  
});