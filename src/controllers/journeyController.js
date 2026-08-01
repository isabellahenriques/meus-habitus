const journeyService = require('../services/journeyService');

function setStartDate(req, res) {
  try {
    const result = journeyService.setStartDate(req.user.id, req.body.startDate);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

function getCatalog(req, res) {
  try {
    const result = journeyService.getCatalog();
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

function saveDailyAttitudes(req, res) {
  try {
    const result = journeyService.saveDailyAttitudes(req.user.id, Number(req.params.day), req.body.attitudes);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

function getChecklist(req, res) {
  try {
    const result = journeyService.getChecklist(req.user.id, Number(req.params.day));
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

function getProgress(req, res) {
  try {
    const result = journeyService.getProgress(req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ error: error.message });
  }
}

module.exports = {
  setStartDate,
  getCatalog,
  saveDailyAttitudes,
  getChecklist,
  getProgress
};
