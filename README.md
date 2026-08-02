# Meus Hábitos API

API REST para acompanhar a jornada de 21 dias de hábitos baseada nos 8 remédios naturais.

## Funcionalidades

- Registro de usuário
- Login com JWT
- Definição da data de início da jornada
- Catálogo dos 8 remédios naturais
- Registro das atitudes cumpridas por dia
- Consulta do checklist de um dia específico
- Consulta do progresso geral da jornada

## Tecnologias

- Node.js
- Express
- JWT
- bcryptjs
- Swagger UI
- Banco de dados em memória

## Estrutura do projeto

```text
src/
  controllers/
  middleware/
  models/
  routes/
  services/
  app.js
  server.js
docs/
  swagger.json
tests/
  api/
    fixtures/          # Dados reutilizáveis e isolados dos cenários
    helpers/           # Helper de cadastro, login e obtenção do JWT
    modules/
      auth/            # Cenários de registro e login
      journey/         # Cenários da jornada de hábitos
  performance/         # Reservado para testes de carga, estresse e endurance
```

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor:
   ```bash
   npm start
   ```
3. Acesse a documentação Swagger em:
   ```text
   http://localhost:3000/api-docs
   ```

## Testes automatizados de API

Os testes funcionais de API utilizam Mocha, Supertest e Chai. A suíte exercita
os endpoints diretamente pela instância do Express, portanto não é necessário
iniciar o servidor para executá-la.

Execute todos os testes na raiz do projeto:

```bash
npm test
```

No Windows, caso a política do PowerShell bloqueie o comando `npm`, utilize:

```powershell
npm.cmd test
```

Os cenários funcionais estão organizados em `tests/api`, por módulo, e usam
fixtures para isolar os dados. Antes de cada cenário, a base em memória é
reiniciada. O helper `tests/api/helpers/auth.helper.js` registra um usuário,
efetua login em `POST /api/auth/login` e retorna o token JWT para as rotas
autenticadas.

A pasta `tests/performance` fica reservada para testes de carga, estresse e
endurance. Esses testes devem ser executados separadamente dos testes
funcionais, para evitar que a carga altere a previsibilidade da suíte de API.

A suíte cobre os 47 casos documentados em `docsProdutoQA/casosDeTesteAPI.md`,
incluindo autenticação, validações de token, datas de início, catálogo,
checklists, atitudes, persistência e cálculo de progresso.

## Endpoints principais

### Autenticação
- POST /api/auth/register
- POST /api/auth/login

### Jornada
- POST /api/journey/start-date
- GET /api/journey/catalog
- POST /api/journey/days/:day/attitudes
- GET /api/journey/days/:day/checklist
- GET /api/journey/progress

## Exemplos de payload

### Registro de usuário
```json
{
  "name": "Ana",
  "email": "ana@email.com",
  "password": "123456"
}
```

### Login
```json
{
  "email": "ana@email.com",
  "password": "123456"
}
```

### Definir data de início
```json
{
  "startDate": "2026-08-01"
}
```

### Registrar atitudes do dia
```json
{
  "attitudes": [1, 3, 7]
}
```

## Observações

- A autenticação é obrigatória para acessar as rotas da jornada.
- Cada usuário só visualiza e altera seus próprios dados.
- O catálogo dos 8 remédios naturais é fixo e carregado no início da aplicação.
