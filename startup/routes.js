const homepage = require('../routes/homepage');
const api = require('../routes/api');
const blockpage = require('../routes/blockpage');
const error = require('../middleware/error');

module.exports = function (app) {
  app.use('/', homepage);
  app.use('/api', api);
  app.use('/b', blockpage);
  app.use(error);
};
