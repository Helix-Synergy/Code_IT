const express = require("express");
const router = express.Router();
const { consultationForm, GetConsultationDetails } = require("../controllers/consultationcontroller");
const requireAdmin = require("../middleware/requireAdmin");

router.post("/consultationForm", consultationForm);
router.get("/getalldetails", requireAdmin, GetConsultationDetails);

module.exports = router;
