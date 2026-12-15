const express = require('express');
const { query, validationResult } = require('express-validator');

const router = express.Router();

exports.linkInputValidator = function (req, res, next) {
  const urlValidator =
    /^(http(s):\/\/.)[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/;

  // const emailValidator = /^[A-Za-z0-9_!#$%&'*+\/=?`{|}~^.-]+@[A-Za-z0-9.-]+$/;

  // .isLength({ min: 4, max: 40 } )
  // .isLength({ min: 10, max: 200 } )
  // .trim()
  console.log(req.query.title);
  query('title').notEmpty().isString().isLength({ min: 4, max: 40 }).escape();
  query('subTitle').isString().isLength({ min: 10, max: 200 }).escape();
  query('css').escape();
  query('logo').matches(urlValidator).escape();
  query('email').isEmail().escape();
  query('lang').isString().escape();
  console.log(req.query.t);
  const result = validationResult(req);
  console.log(result.errors);
  if (!result.isEmpty())
    return res
      .status(400)
      .send(JSON.stringify({ status: 'error', errors: result.array() }));

  next();
};
