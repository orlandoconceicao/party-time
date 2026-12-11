const db = require("../config/database");

db.exec(`
    CREATE TABLE IF NOT EXISTS parties (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        description TEXT NOT NULL,
        budget REAL NOT NULL,
        image TEXT
    );

    CREATE TABLE IF NOT EXISTS party_services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        party_id INTEGER NOT NULL,
        service_id INTEGER NOT NULL,

        FOREIGN KEY (party_id) REFERENCES parties(id),
        FOREIGN KEY (service_id) REFERENCES services(id)
    );
`);

module.exports = db;