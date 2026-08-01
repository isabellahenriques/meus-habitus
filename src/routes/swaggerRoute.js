const express = require('express');
const router = express.Router();

router.get('/swagger.json', (req, res) => {
  res.sendFile(require('path').join(__dirname, '..', '..', 'docs', 'swagger.json'));
});

module.exports = router;
