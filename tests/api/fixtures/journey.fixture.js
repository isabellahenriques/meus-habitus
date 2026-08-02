const startDates = { august: '2026-08-01', july: '2026-07-01', adjusted: '2026-07-15', currentDay: '2026-07-11', persisted: '2026-06-01' };

const attitudes = { all: [1, 2, 3, 4, 5, 6, 7, 8], partial: [1, 2, 3], alternate: [1, 3, 5], four: [1, 2, 3, 4] };

const errors = {
  missingToken: 'Token de autentica\u00e7\u00e3o ausente.', invalidToken: 'Token inv\u00e1lido ou expirado.',
  invalidDay: 'O dia da jornada deve estar entre 1 e 21.', missingStartDate: 'Defina primeiro a data de in\u00edcio da jornada.',
  invalidAttitude: 'Algumas atitudes n\u00e3o pertencem ao cat\u00e1logo.'
};

module.exports = { startDates, attitudes, errors };
