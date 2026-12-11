const database = require('../config/database');

function getApiStatus(request, response) {
  response.json({ message: 'Party Time API está funcionando!' });
}

function getHealth(request, response) {
  database.prepare('SELECT 1').get();
  response.json({ status: 'ok', database: 'connected' });
}

module.exports = { getApiStatus, getHealth };
