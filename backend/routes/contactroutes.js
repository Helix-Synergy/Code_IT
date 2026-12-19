const express = require("express");
const { Contact, GetContact } = require("../controllers/contactcontroller");
const requireAdmin = require("../middleware/requireAdmin");
const router = express.Router();

router.post("/contactform", Contact);
router.get("/getcontact", requireAdmin, GetContact);

module.exports = router;
