const express = require("express");
const router = express.Router();
const visitorController = require("../controllers/visitorcontroller");

router.post("/hit", visitorController.trackVisit);
router.get("/stats", visitorController.getStats);

module.exports = router;
