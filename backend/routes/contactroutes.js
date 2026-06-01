const express = require("express");
const {Contact,GetContact}=require("../controllers/contactcontroller");
const router1 = express.Router();
router1.post("/contactform",Contact)
router1.get("/getcontact",GetContact)
module.exports = router1;