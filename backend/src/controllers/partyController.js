const Party = require("../../models/Party");

function invalidRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function getPartyId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw invalidRequest("O ID da festa deve ser um inteiro positivo");
  }

  const partyId = Number(value);
  if (!Number.isSafeInteger(partyId)) {
    throw invalidRequest("O ID da festa deve ser um inteiro positivo");
  }

  return partyId;
}

function getPartyData(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw invalidRequest("O corpo da requisição deve ser um objeto");
  }

  for (const field of ["title", "author", "description"]) {
    if (typeof body[field] !== "string" || body[field].trim() === "") {
      throw invalidRequest(`${field} é obrigatório`);
    }
  }

  if (
    typeof body.budget !== "number" ||
    !Number.isFinite(body.budget) ||
    body.budget < 0
  ) {
    throw invalidRequest("budget deve ser um número não negativo");
  }

  if (
    body.image !== undefined &&
    body.image !== null &&
    typeof body.image !== "string"
  ) {
    throw invalidRequest("image deve ser uma string ou nulo");
  }

  const services = body.services ?? [];
  if (!Array.isArray(services)) {
    throw invalidRequest("services deve ser um array de IDs");
  }

  return {
    title: body.title.trim(),
    author: body.author.trim(),
    description: body.description.trim(),
    budget: body.budget,
    image: body.image ?? null,
    services,
  };
}

function getAllParties(request, response) {
  response.json(Party.findAll());
}

function createParty(request, response) {
  const party = Party.create(getPartyData(request.body));
  return response.status(201).json(party);
}

function getParty(request, response) {
  const party = Party.findById(getPartyId(request.params.id));
  if (!party) {
    return response.status(404).json({ error: "Festa não encontrada" });
  }

  return response.json(party);
}

function updateParty(request, response) {
  const party = Party.update(
    getPartyId(request.params.id),
    getPartyData(request.body),
  );

  if (!party) {
    return response.status(404).json({ error: "Festa não encontrada" });
  }

  return response.json(party);
}

function deleteParty(request, response) {
  const deleted = Party.delete(getPartyId(request.params.id));
  if (!deleted) {
    return response.status(404).json({ error: "Festa não encontrada" });
  }

  return response.status(204).end();
}

module.exports = {
  getAllParties,
  createParty,
  getParty,
  updateParty,
  deleteParty,
};
