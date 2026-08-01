const users = [];
const remedies = [
  { id: 1, name: 'Água' },
  { id: 2, name: 'Ar puro' },
  { id: 3, name: 'Alimentação saudável' },
  { id: 4, name: 'Exercício físico' },
  { id: 5, name: 'Repouso' },
  { id: 6, name: 'Temperança' },
  { id: 7, name: 'Luz solar' },
  { id: 8, name: 'Confiança em Deus' }
];

function resetData() {
  users.length = 0;
}

module.exports = {
  users,
  remedies,
  resetData
};
