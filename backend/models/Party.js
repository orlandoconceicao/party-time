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

const insertParty = db.prepare(`
  INSERT INTO parties (title, author, description, budget, image)
  VALUES (@title, @author, @description, @budget, @image)
`);

const insertPartyService = db.prepare(`
  INSERT INTO party_services (party_id, service_id)
  VALUES (?, ?)
`);

const createParty = db.transaction((party) => {
  const services = party.services ?? [];

  if (!Array.isArray(services)) {
    throw new TypeError("services deve ser um array de IDs");
  }

  const image = party.image ?? null;
  const result = insertParty.run({
    title: party.title,
    author: party.author,
    description: party.description,
    budget: party.budget,
    image,
  });
  const partyId = Number(result.lastInsertRowid);

  for (const serviceId of services) {
    insertPartyService.run(partyId, serviceId);
  }

  return {
    id: partyId,
    title: party.title,
    author: party.author,
    description: party.description,
    budget: party.budget,
    image,
    services,
  };
});

module.exports = { create: createParty };
