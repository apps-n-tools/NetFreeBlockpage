const express = require('express');
const translation = require('../middleware/translation');

const router = express.Router();
router.get('/', translation('pages', 'homepage'), (req, res) => {
  res.render('index', { strings: req.strings, lang: req.lang });
});

module.exports = router;
