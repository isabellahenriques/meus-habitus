const { expect } = require('chai'); // `expect` compara o retorno real da API com o resultado esperado pelo cenário.
const { app, request, registerAndLogin, bearer } = require('../../helpers/auth.helper'); // Reúne a aplicação, o cliente HTTP e atalhos para criar e autenticar usuários.
const { resetData } = require('../../../../src/models/userModel'); // Reseta o estado em memória antes de cada teste para evitar dependências entre eles.
const { errors } = require('../../fixtures/journey.fixture'); // Centraliza mensagens esperadas e evita textos duplicados nos cenários de erro.
const names = ['Água', 'Ar puro', 'Alimentação saudável', 'Exercício físico', 'Repouso', 'Temperança', 'Luz solar', 'Confiança em Deus']; // Ordem e nomes oficiais que o catálogo deve devolver; o índice é convertido em id no teste.

// Cada `it` segue o fluxo: preparar usuário, chamar a rota e validar status/corpo.
describe('GET /api/journey/catalog', () => {
  // Inicia cada cenário sem dados remanescentes de outro teste.
  beforeEach(resetData);

  // Garante que o catálogo retorna exatamente os oito remédios naturais,
  // cada um com o id correspondente à sua posição (1 a 8) e o nome oficial.
  it('CT-029 retorna os oito remédios', async () => {
    const { token } = await registerAndLogin();
    const response = await request(app).get('/api/journey/catalog').set(bearer(token)).expect(200);
    expect(response.body).to.have.length(8);
    expect(response.body.map(({ id, name }) => ({ id, name }))).to.deep.equal(names.map((name, index) => ({ id: index + 1, name })));
  });

  // Garante que uma requisição sem o cabeçalho Authorization é rejeitada
  // com 401 e a mensagem de erro de token ausente.
  it('CT-030 rejeita ausência de token', async () => {
    const response = await request(app).get('/api/journey/catalog').expect(401);
    expect(response.body.error).to.equal(errors.missingToken);
  });

  // Garante que um token malformado/inexistente é rejeitado com 403
  // e a mensagem de erro de token inválido.
  it('CT-031 rejeita token inválido', async () => {
    const response = await request(app).get('/api/journey/catalog').set(bearer('token-invalido')).expect(403);
    expect(response.body.error).to.equal(errors.invalidToken);
  });

  // Garante que o catálogo é estático: os ids seguem sempre a mesma ordem (1 a 8)
  // e duas consultas consecutivas com o mesmo token retornam corpos idênticos.
  it('CT-032 mantém ids e ordem em consultas sucessivas', async () => {
    const { token } = await registerAndLogin();
    const first = await request(app).get('/api/journey/catalog').set(bearer(token)).expect(200);
    const second = await request(app).get('/api/journey/catalog').set(bearer(token)).expect(200);
    expect(first.body.map((item) => item.id)).to.deep.equal([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(second.body).to.deep.equal(first.body);
  });
});