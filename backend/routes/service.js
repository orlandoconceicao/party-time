const router = require("express").Router();

const { getAllServices } = require("../controllers/serviceController");

router.get("/", getAllServices);

module.exports = router;
