const { expect } = require('chai'); // `expect` é usado para validar o contrato e os cálculos da API.
const { app, request, registerAndLogin, bearer } = require('../../helpers/auth.helper'); // Importa a aplicação, o cliente HTTP e os atalhos de autenticação.
const { resetData } = require('../../../../src/models/userModel'); // Isola os cenários removendo dados em memória antes de cada um.
const { startDates, attitudes, errors } = require('../../fixtures/journey.fixture'); // Massa padronizada de dados para montar os cenários de progresso.

describe('GET /api/journey/progress', () => {
  let token;

  // Configura uma data inicial válida antes dos testes que usam a jornada.
  const setStartDate = () => request(app)
    .post('/api/journey/start-date')
    .set(bearer(token))
    .send({ startDate: startDates.august })
    .expect(200);

  // Registra atitudes em um dia específico para alterar o cálculo do progresso.
  const save = (day, values) => request(app)
    .post(`/api/journey/days/${day}/attitudes`)
    .set(bearer(token))
    .send({ attitudes: values })
    .expect(200);

  // Consulta o endpoint que consolida atitudes concluídas e percentual da jornada.
  const getProgress = () => request(app)
    .get('/api/journey/progress')
    .set(bearer(token));

  beforeEach(async () => {
    // Recomeça o cenário com um usuário novo e um token válido.
    resetData();
    ({ token } = await registerAndLogin());
  });

  // Garante que a resposta traz as três chaves esperadas do contrato
  // (`totalPossible`, `totalCompleted`, `percentage`) e que o total possível
  // da trilha é fixo em 168 (21 dias x 8 atitudes).
  it('CT-018 retorna totais da trilha', async () => {
    await setStartDate();
    await save(1, [1]);

    const response = await getProgress().expect(200);

    expect(response.body).to.include.keys(
      'totalPossible',
      'totalCompleted',
      'percentage',
    );
    expect(response.body.totalPossible).to.equal(168);
  });

  // Garante que, após completar todas as oito atitudes de um único dia,
  // o total concluído é 8 e o percentual é arredondado para 5% (8/168).
  it('CT-034 calcula progresso após dia completo', async () => {
    await setStartDate();
    await save(1, attitudes.all);

    const response = await getProgress().expect(200);

    expect(response.body).to.deep.equal({
      totalPossible: 168,
      totalCompleted: 8,
      percentage: 5,
    });
  });

  // Garante que, sem nenhuma atitude registrada, o progresso retorna
  // zero atitudes concluídas e 0% de percentual.
  it('CT-035 retorna zero sem atitudes', async () => {
    await setStartDate();

    const response = await getProgress().expect(200);

    expect(response.body).to.deep.equal({
      totalPossible: 168,
      totalCompleted: 0,
      percentage: 0,
    });
  });

  // Garante que uma requisição sem o cabeçalho Authorization é rejeitada
  // com 401 e a mensagem de erro de token ausente.
  it('CT-036 rejeita ausência de token', async () => {
    const response = await request(app)
      .get('/api/journey/progress')
      .expect(401);

    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Garante que, ao completar 5 dias inteiros (40 atitudes) mais 2 atitudes
  // extras em um sexto dia (total de 42), o percentual calculado é 25% (42/168).
  it('CT-037 calcula 25% para 42 atitudes', async () => {
    await setStartDate();

    for (let day = 1; day <= 5; day += 1) {
      await save(day, attitudes.all);
    }
    await save(6, [1, 2]);

    const response = await getProgress().expect(200);

    expect(response.body).to.deep.equal({
      totalPossible: 168,
      totalCompleted: 42,
      percentage: 25,
    });
  });

  // Garante que o progresso é recalculado corretamente à medida que novos
  // dias são completados (dois dias inteiros = 16 atitudes = 10%).
  it('CT-038 atualiza o percentual após novas atitudes', async () => {
    await setStartDate();
    await save(1, attitudes.all);
    await save(2, attitudes.all);

    const response = await getProgress().expect(200);

    expect(response.body).to.deep.equal({
      totalPossible: 168,
      totalCompleted: 16,
      percentage: 10,
    });
  });

  // Garante que um token malformado/inexistente é rejeitado com 403
  // e a mensagem de erro de token inválido.
  it('CT-039 rejeita token inválido', async () => {
    const response = await request(app)
      .get('/api/journey/progress')
      .set(bearer('token-invalido'))
      .expect(403);

    expect(response.body.error).to.equal(errors.invalidToken);
  });
});