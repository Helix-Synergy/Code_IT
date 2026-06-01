const express = require("express");
const router2 = express.Router();
const {
  consultationForm,

  GetConsultationDetails,
} = require("../controllers/consultationcontroller");

// Consultation Form Route
router2.post("/consultationForm", consultationForm);
// Consultation Get Form Details
router2.get("/getalldetails", GetConsultationDetails);

module.exports = router2;
