const database = require("../config/database");

function getAllServices(request, response) {
  const services = database
    .prepare(
      `
    SELECT id, name, description, price, image
    FROM services
    ORDER BY name COLLATE NOCASE, id
  `,
    )
    .all();

  response.json(services);
}

module.exports = { getAllServices };
