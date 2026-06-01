// const mongoose = require("mongoose");

// const serviceDropdownSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true },

//     email: {
//       type: String,
//       required: true,
//       lowercase: true,
//       trim: true,
//       match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
//     },

//     message: { type: String, required: true },

//     category: {
//       type: String,
//       required: true,
//       enum: ["Consulting", "Academia", "Prod-Kit"],
//     },

//     subCategory: {
//       type: String,
//       required: true,
//     },

//     amount: {
//       type: Number,
//       required: true,
//     },

//     razorpay: {
//       orderId: String,
//       paymentId: String,
//       signature: String,

//       status: {
//         type: String,
//         default: "created",
//         enum: ["created", "paid", "failed"],
//       },
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("ServiceDropdown", serviceDropdownSchema);

const mongoose = require("mongoose");

const serviceDropdownSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    message: { type: String, required: true },

    category: {
      type: String,
      required: true,
      enum: ["Consulting", "Academia", "Prod-Kit"],
    },

    subCategory: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    // 🔐 Razorpay fields (MANDATORY)
   // flat schema
razorpayOrderId: String,
razorpayPaymentId: String,
paymentStatus: { type: String, enum: ["created","paid","failed"], default: "created" },

  // ✅ EMAIL IDEMPOTENCY FLAG (THIS IS IMPORTANT)
    emailSent: {
      type: Boolean,
      default: false,
    }

  },
  
  { timestamps: true }
);

module.exports = mongoose.model("ServiceDropdown", serviceDropdownSchema);
