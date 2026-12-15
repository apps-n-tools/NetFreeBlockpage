const express = require('express');
// const validateLinks = require('../middleware/link-validation');
// const { linkInputValidator } = require('../middleware/link-validation');

const router = express.Router();

router.get('/', (req, res) => {
  const title = req.query.t;
  const subTitle = req.query.s;
  const css = req.query.c;
  const logoUrl = req.query.l;
  const language = 'en'; // req.query.lang ? JSON.parse(req.query.language) : {};
  const encEmail = req.query.e;

  const direction = language.dir === 'rtl' ? 'rtl' : 'ltr';

  // need to unenc email and export the email validator for actual sending
  // const errors = validateLinks(title, subTitle, logoUrl, encEmail);

  // if (errors.length) {
  //   res.status(400).send(JSON.stringify({ status: 'error', errors }));
  //   return;
  // }

  // Still need validation and sanitizing
  // Force title - its required
  console.log(req.get('Referer'));
  res.render('blockpage', { title, subTitle, css, logo: logoUrl, direction });
});

module.exports = router;
