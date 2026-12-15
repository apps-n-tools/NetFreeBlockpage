const express = require('express');
const { linkInputValidator } = require('../middleware/link-validation');

const router = express.Router();

router.get('/generate-link', linkInputValidator, (req, res) => {
  // add validation and clean from html (sanitize) etc.
  //  then return link or if has email
  // then encrypt address and send to email and not back in res
  // const title = req.query.title;
  // const subTitle = req.query.subtitle;
  // const css = req.query.css;
  // const logoUrl = req.query.logo;
  // const language = req.query.language ? JSON.parse(req.query.lang) : undefined;
  // const email = req.query.email;

  // const errors = validateLinks(title, subTitle, logoUrl, email);

  // if (errors.length) {
  //   res.status(400).send(JSON.stringify({ status: 'error', errors }));
  //   return;
  // }

  // const link =
  //   `https://${req.get('host')}/b?title=${title}` +
  //   (subTitle ? `&subtitle=${subTitle}` : '') +
  //   (logoUrl ? `&llogo=${logoUrl}` : '') +
  //   (css ? `&css=${css}` : '') +
  //   (language && language.direction ? `&dir=${language.direction}` : '') +
  //   (email ? `&email=${email}` : '');
  const link = 'temp=';
  const response = {
    status: 'success',
    link: 'external-url?url=' + encodeURIComponent(link)
  };

  res.send(JSON.stringify(response));
});

module.exports = router;
