const db = require("../config/database");

// Cria a tabela de serviços caso ela ainda não exista.
db.exec(`
    CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT
    );
`);

module.exports = db;
