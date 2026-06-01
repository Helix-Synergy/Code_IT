const express = require("express");
const router = express.Router();
const {
  getDropdownOptions,
  saveServiceSelection,
  getAllPayments,
  verifyPayment,
  razorpayWebhook,
    getPaymentStatus,
    markPaymentFailed
 
} = require("../controllers/dropdowncontroller");

// // Dropdown options
router.get("/options", getDropdownOptions);

// Save selection + create Razorpay order
router.post("/save", saveServiceSelection);

// Check payment status
router.get("/payment-status/:orderId", getPaymentStatus);

// Admin: get all payments
router.get("/payments", getAllPayments);

// Frontend verification (optional)
router.post("/verify-payment", verifyPayment);

// Webhook endpoint for Razorpay (server-to-server)
// ✅ Razorpay webhook MUST use raw body
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  razorpayWebhook
);
router.post(
  "/serviceselection/payment-failed",
  markPaymentFailed
);
module.exports = router;
// const express = require("express");
// const router = express.Router();
// const {getDropdownOptions,getAllPayments,saveServiceSelection,razorpayWebhook}=require("../controllers/dropdowncontroller");
// router.get("/options",getDropdownOptions);
// router.get("/payments",getAllPayments);
// router.post("/save", saveServiceSelection);

// router.post(
//   "/webhook",
//   express.raw({ type: "application/json" }),
//   razorpayWebhook
// );
// module.exports = router;






























































