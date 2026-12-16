const db = require("../config/database");

const insertParty = db.prepare(`
  INSERT INTO parties (title, author, description, budget, image)
  VALUES (@title, @author, @description, @budget, @image)
`);

const insertPartyService = db.prepare(`
  INSERT INTO party_services (party_id, service_id)
  VALUES (?, ?)
`);

const findServices = db.prepare("SELECT id FROM services WHERE id = ?");
const deletePartyServices = db.prepare(
  "DELETE FROM party_services WHERE party_id = ?",
);
const updatePartyRow = db.prepare(`
  UPDATE parties
  SET title = @title,
      author = @author,
      description = @description,
      budget = @budget,
      image = @image
  WHERE id = @id
`);
const deletePartyRow = db.prepare("DELETE FROM parties WHERE id = ?");

function createRequestError(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateServices(services) {
  if (!Array.isArray(services)) {
    throw createRequestError("services deve ser um array de IDs");
  }

  if (
    services.some(
      (serviceId) => !Number.isSafeInteger(serviceId) || serviceId <= 0,
    )
  ) {
    throw createRequestError("Cada serviço deve ter um ID inteiro positivo");
  }

  if (new Set(services).size !== services.length) {
    throw createRequestError(
      "A lista de serviços não pode conter IDs repetidos",
    );
  }

  for (const serviceId of services) {
    if (!findServices.get(serviceId)) {
      throw createRequestError("Um ou mais serviços não foram encontrados");
    }
  }
}

function mapPartyRows(rows) {
  const parties = new Map();

  for (const row of rows) {
    let party = parties.get(row.id);

    if (!party) {
      party = {
        id: row.id,
        title: row.title,
        author: row.author,
        description: row.description,
        budget: row.budget,
        image: row.image,
        services: [],
      };
      parties.set(row.id, party);
    }

    if (row.service_id !== null) {
      party.services.push(row.service_id);
    }
  }

  return [...parties.values()];
}

function findAllParties() {
  const rows = db
    .prepare(
      `
      SELECT p.id, p.title, p.author, p.description, p.budget, p.image,
             ps.service_id
      FROM parties p
      LEFT JOIN party_services ps ON ps.party_id = p.id
      ORDER BY p.id, ps.id
    `,
    )
    .all();

  return mapPartyRows(rows);
}

function findPartyById(partyId) {
  const rows = db
    .prepare(
      `
      SELECT p.id, p.title, p.author, p.description, p.budget, p.image,
             ps.service_id
      FROM parties p
      LEFT JOIN party_services ps ON ps.party_id = p.id
      WHERE p.id = ?
      ORDER BY ps.id
    `,
    )
    .all(partyId);

  return mapPartyRows(rows)[0] ?? null;
}

const createParty = db.transaction((party) => {
  const services = party.services ?? [];
  validateServices(services);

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

const updateParty = db.transaction((partyId, party) => {
  const services = party.services ?? [];

  const result = updatePartyRow.run({
    id: partyId,
    title: party.title,
    author: party.author,
    description: party.description,
    budget: party.budget,
    image: party.image ?? null,
  });

  if (result.changes === 0) {
    return null;
  }

  validateServices(services);
  deletePartyServices.run(partyId);

  for (const serviceId of services) {
    insertPartyService.run(partyId, serviceId);
  }

  return findPartyById(partyId);
});

const deleteParty = db.transaction((partyId) => {
  deletePartyServices.run(partyId);
  const result = deletePartyRow.run(partyId);
  return result.changes > 0;
});

module.exports = {
  create: createParty,
  findAll: findAllParties,
  findById: findPartyById,
  update: updateParty,
  delete: deleteParty,
};
