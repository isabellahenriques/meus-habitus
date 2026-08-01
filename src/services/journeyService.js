const { users, remedies } = require('../models/userModel');

function setStartDate(userId, startDate) {
  const user = users.find((item) => item.id === userId);
  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  user.startDate = startDate;
  return {
    id: user.id,
    startDate: user.startDate
  };
}

function getCatalog() {
  return remedies;
}

function saveDailyAttitudes(userId, day, attitudes) {
  const user = users.find((item) => item.id === userId);
  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  if (!user.startDate) {
    const error = new Error('Defina primeiro a data de início da jornada.');
    error.statusCode = 400;
    throw error;
  }

  if (day < 1 || day > 21) {
    const error = new Error('O dia da jornada deve estar entre 1 e 21.');
    error.statusCode = 400;
    throw error;
  }

  const validRemedyIds = remedies.map((item) => item.id);
  const invalidAttitudes = attitudes.filter((item) => !validRemedyIds.includes(item));
  if (invalidAttitudes.length > 0) {
    const error = new Error('Algumas atitudes não pertencem ao catálogo.');
    error.statusCode = 400;
    throw error;
  }

  user.dailyAttitudes[day] = [...new Set(attitudes)];
  return {
    day,
    attitudes: user.dailyAttitudes[day]
  };
}

function getChecklist(userId, day) {
  const user = users.find((item) => item.id === userId);
  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  if (day < 1 || day > 21) {
    const error = new Error('O dia da jornada deve estar entre 1 e 21.');
    error.statusCode = 400;
    throw error;
  }

  return {
    day,
    startDate: user.startDate,
    attitudes: user.dailyAttitudes[day] || []
  };
}

function getProgress(userId) {
  const user = users.find((item) => item.id === userId);
  if (!user) {
    const error = new Error('Usuário não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  const totalPossible = 21 * remedies.length;
  const totalCompleted = Object.values(user.dailyAttitudes).reduce((acc, attitudes) => acc + attitudes.length, 0);
  const percentage = Math.round((totalCompleted / totalPossible) * 100);

  return {
    totalPossible,
    totalCompleted,
    percentage
  };
}

module.exports = {
  setStartDate,
  getCatalog,
  saveDailyAttitudes,
  getChecklist,
  getProgress
};
