const express = require('express');
const app = express();

require('./startup/express-basics')(app);
require('./startup/routes')(app);
require('./startup/prod')(app);

const port = process.env.PORT || 3000;
const server = app.listen(port, () =>
  console.log(`Listening on port ${port}...`)
);

module.exports = server;
