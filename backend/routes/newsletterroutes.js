const express = require("express");
const router = express.Router();
const { SubmitEmail, GetAllEmails } = require("../controllers/newslettercontroller");
const requireAdmin = require("../middleware/requireAdmin");

router.post("/submitEmail", SubmitEmail);
router.get("/emaildetails", requireAdmin, GetAllEmails);

module.exports = router;
