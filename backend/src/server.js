const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const cors = require('cors');
const express = require('express');
const database = require('./config/database');
const initDatabase = require('./config/initDatabase');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();
const port = process.env.PORT || 3000;

initDatabase(database);

app.use(cors());
app.use(express.json());
app.use(routes);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Party Time API em execução na porta ${port}`);
});
