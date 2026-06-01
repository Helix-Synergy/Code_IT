const express = require("express");
const router3 = express.Router();
const {SubmitEmail,GetAllEmails} = require("../controllers/newslettercontroller");
// News Letter Email Route
router3.post("/submitEmail", SubmitEmail);
router3.get("/emaildetails", GetAllEmails);
module.exports = router3;
