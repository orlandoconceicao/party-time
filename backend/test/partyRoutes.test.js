const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { after, before, beforeEach, test } = require("node:test");

const databasePath = path.join(os.tmpdir(), `party-time-${process.pid}.db`);
process.env.DATABASE_PATH = databasePath;

const app = require("../src/server");
const database = require("../db/conn");
const Party = require("../models/Party");

let server;
let apiUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  apiUrl = `http://127.0.0.1:${server.address().port}/api/parties`;
});

beforeEach(() => {
  database.exec(
    "DELETE FROM party_services; DELETE FROM parties; DELETE FROM services;",
  );
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  database.close();
  for (const suffix of ["", "-shm", "-wal"]) {
    fs.rmSync(`${databasePath}${suffix}`, { force: true });
  }
});

function createServices() {
  const insertService = database.prepare(`
    INSERT INTO services (name, description, price)
    VALUES (?, ?, ?)
  `);
  return [
    Number(
      insertService.run("Local", "Espaço para eventos", 100).lastInsertRowid,
    ),
    Number(insertService.run("Som", "Equipamento de som", 50).lastInsertRowid),
    Number(
      insertService.run("Buffet", "Serviço de buffet", 75).lastInsertRowid,
    ),
  ];
}

function createParty(services) {
  return Party.create({
    title: "Festa de teste",
    author: "Organizador",
    description: "Uma descrição de teste",
    budget: 500,
    services,
  });
}

test("GET lista festas, retorna relacionamentos e trata IDs inválidos ou ausentes", async () => {
  const serviceIds = createServices();
  const party = createParty(serviceIds.slice(0, 2));

  const listResponse = await fetch(apiUrl);
  assert.equal(listResponse.status, 200);
  assert.deepEqual(await listResponse.json(), [party]);

  const detailResponse = await fetch(`${apiUrl}/${party.id}`);
  assert.equal(detailResponse.status, 200);
  assert.deepEqual(await detailResponse.json(), party);

  const invalidIdResponse = await fetch(`${apiUrl}/abc`);
  assert.equal(invalidIdResponse.status, 400);

  const missingIdResponse = await fetch(`${apiUrl}/999`);
  assert.equal(missingIdResponse.status, 404);
});

test("GET serviços lista o catálogo existente e POST cria festa com serviços válidos", async () => {
  const serviceIds = createServices();

  const servicesResponse = await fetch(
    apiUrl.replace("/api/parties", "/api/services"),
  );
  assert.equal(servicesResponse.status, 200);
  assert.deepEqual(await servicesResponse.json(), [
    {
      id: serviceIds[2],
      name: "Buffet",
      description: "Serviço de buffet",
      price: 75,
      image: null,
    },
    {
      id: serviceIds[0],
      name: "Local",
      description: "Espaço para eventos",
      price: 100,
      image: null,
    },
    {
      id: serviceIds[1],
      name: "Som",
      description: "Equipamento de som",
      price: 50,
      image: null,
    },
  ]);

  const partyData = {
    title: "Celebração",
    author: "Pessoa organizadora",
    description: "Comemoração especial",
    budget: 1200,
    services: [serviceIds[0], serviceIds[2]],
  };
  const createResponse = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partyData),
  });

  assert.equal(createResponse.status, 201);
  const createdParty = await createResponse.json();
  assert.deepEqual(createdParty, {
    id: createdParty.id,
    ...partyData,
    image: null,
  });
  assert.deepEqual(Party.findById(createdParty.id), createdParty);

  const invalidCreateResponse = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...partyData, services: [999] }),
  });
  assert.equal(invalidCreateResponse.status, 400);
  assert.equal(
    database.prepare("SELECT COUNT(*) AS count FROM parties").get().count,
    1,
  );
});

test("PUT substitui a festa e serviços atomicamente e DELETE remove os relacionamentos", async () => {
  const serviceIds = createServices();
  const party = createParty(serviceIds.slice(0, 2));
  const updatedData = {
    title: "Festa atualizada",
    author: "Nova organizadora",
    description: "Descrição atualizada",
    budget: 750,
    services: [serviceIds[2]],
  };

  const updateResponse = await fetch(`${apiUrl}/${party.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData),
  });
  assert.equal(updateResponse.status, 200);
  assert.deepEqual(await updateResponse.json(), {
    id: party.id,
    ...updatedData,
    image: null,
  });

  const invalidUpdateResponse = await fetch(`${apiUrl}/${party.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...updatedData,
      title: "Atualização inválida",
      services: [999],
    }),
  });
  assert.equal(invalidUpdateResponse.status, 400);
  const unchangedParty = Party.findById(party.id);
  assert.equal(unchangedParty.title, updatedData.title);
  assert.equal(unchangedParty.budget, updatedData.budget);
  assert.deepEqual(unchangedParty.services, [serviceIds[2]]);

  const deleteResponse = await fetch(`${apiUrl}/${party.id}`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 204);
  assert.equal(
    database.prepare("SELECT COUNT(*) AS count FROM parties").get().count,
    0,
  );
  assert.equal(
    database.prepare("SELECT COUNT(*) AS count FROM party_services").get()
      .count,
    0,
  );

  const missingDeleteResponse = await fetch(`${apiUrl}/${party.id}`, {
    method: "DELETE",
  });
  assert.equal(missingDeleteResponse.status, 404);
});
