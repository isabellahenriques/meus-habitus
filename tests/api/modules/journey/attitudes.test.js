const { expect } = require('chai'); // `expect` valida as respostas que o endpoint deve produzir.
const { app, request, registerAndLogin, bearer } = require('../../helpers/auth.helper'); // Cliente HTTP e atalhos para preparar requisições autenticadas.
const { resetData } = require('../../../../src/models/userModel'); // Limpa dados persistidos em memória antes de cada cenário.
const { startDates, attitudes, errors } = require('../../fixtures/journey.fixture'); // Massas reutilizáveis para data inicial, lista de atitudes e mensagens de erro.

describe('POST /api/journey/days/:day/attitudes', () => {
  let token;

  // Configura a pré-condição exigida pela rota: uma data de início para a jornada.
  const setStartDate = () => request(app)
    .post('/api/journey/start-date')
    .set(bearer(token))
    .send({ startDate: startDates.august })
    .expect(200);

  // Envia atitudes para um dia; `header` pode ser alterado para testar falta de token.
  const post = (day, values, header = bearer(token)) => request(app)
    .post(`/api/journey/days/${day}/attitudes`)
    .set(header)
    .send({ attitudes: values });

  beforeEach(async () => {
    // Reinicia a base e obtém um JWT válido para cada cenário.
    resetData();
    ({ token } = await registerAndLogin());
  });

  // Garante que, com a data de início configurada, é possível registrar as
  // atitudes de um dia e a resposta retorna o dia e a lista exatamente como enviada.
  it('CT-020 registra atitudes de um dia', async () => {
    await setStartDate();

    const response = await post(1, attitudes.alternate).expect(200);

    expect(response.body).to.deep.equal({
      day: 1,
      attitudes: attitudes.alternate,
    });
  });

  // Garante que enviar atitudes para um dia que já possui registro substitui
  // (não concatena) a lista anterior pela nova lista enviada.
  it('CT-021 substitui atitudes já registradas', async () => {
    await setStartDate();
    await post(1, [1, 2]).expect(200);

    const response = await post(1, attitudes.all).expect(200);

    expect(response.body.attitudes).to.deep.equal(attitudes.all);
  });

  // Garante que registrar atitudes sem antes definir a data de início da
  // jornada retorna 400 com a mensagem de erro específica dessa pré-condição.
  it('CT-022 exige data de início', async () => {
    const response = await post(1, [1]).expect(400);

    expect(response.body.error).to.equal(errors.missingStartDate);
  });

  // Garante que enviar um id de atitude que não existe no catálogo retorna
  // 400 com a mensagem de erro de atitude inválida.
  it('CT-023 rejeita id inexistente no catálogo', async () => {
    await setStartDate();

    const response = await post(2, [1, 99]).expect(400);

    expect(response.body.error).to.equal(errors.invalidAttitude);
  });

  // Garante que um id fora da faixa válida do catálogo (ex.: 0) também é
  // rejeitado com 400 e a mesma mensagem de atitude inválida.
  it('CT-033 rejeita id fora do catálogo fixo', async () => {
    await setStartDate();

    const response = await post(2, [0]).expect(400);

    expect(response.body.error).to.equal(errors.invalidAttitude);
  });

  // Garante que registrar atitudes para um dia fora do intervalo permitido
  // da jornada retorna 400 com a mensagem de erro de dia inválido.
  it('CT-024 rejeita dia fora do intervalo', async () => {
    await setStartDate();

    const response = await post(25, [1]).expect(400);

    expect(response.body.error).to.equal(errors.invalidDay);
  });

  // Garante que uma requisição sem o cabeçalho Authorization é rejeitada
  // com 401 e a mensagem de erro de token ausente.
  it('CT-025 rejeita ausência de token', async () => {
    const response = await post(1, [1], {}).expect(401);

    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Garante que, se o mesmo id de atitude for enviado mais de uma vez,
  // ele aparece apenas uma vez na lista salva/retornada (sem repetição).
  it('CT-045 remove atitudes duplicadas', async () => {
    await setStartDate();

    const response = await post(3, [1, 1, 2, 2, 3]).expect(200);

    expect(response.body.attitudes).to.deep.equal(attitudes.partial);
  });
});