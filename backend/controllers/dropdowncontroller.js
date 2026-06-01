// const dropdownOptions = require("../models/dropdownoptions");
// const ServiceDropdown = require("../models/servicedropdown");
// const razorpayInstance = require("../config/razorpay");
// const sendMail = require("../utilies/sendmail");
// const crypto = require("crypto");

// // // ================================
// // // 1️⃣ Get dropdown options
// // // ================================
// exports.getDropdownOptions = (req, res) => {
//   try {
//     res.status(200).json(dropdownOptions);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// // // ================================
// // // 2️⃣ Get all payments (admin)
// // // ================================
// exports.getAllPayments = async (req, res) => {
//   try {
//     const payments = await ServiceDropdown.find().sort({ createdAt: -1 });
//     if (!payments.length)
//       return res
//         .status(404)
//         .json({ success: false, message: "No payment records found" });

//     res
//       .status(200)
//       .json({ success: true, count: payments.length, data: payments });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch payment records",
//       error: error.message,
//     });
//   }
// };
// exports.saveServiceSelection = async (req, res) => {
//   try {
//     const { name, email, message, category, subCategory, amount } = req.body;
//     if (!name || !email || !message || !category || !subCategory || !amount)
//       return res.status(400).json({ message: "All fields are required" });

//     // Create Razorpay order
//     const order = await razorpayInstance.orders.create({
//       amount: amount * 100,
//       currency: "INR",
//       receipt: `receipt_${Date.now()}`,
//     });

//     // Save in DB
//     const serviceData = new ServiceDropdown({
//       name,
//       email,
//       message,
//       category,
//       subCategory,
//       amount,
//       razorpayOrderId: order.id,
//       paymentStatus: "created",
//     });

//     await serviceData.save();

//     res.status(201).json({
//       success: true,
//       message: "Order created & saved in DB",
//       order,
//       key: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// // ================================
// // 3️⃣ Get Payment Status by Order ID
// exports.getPaymentStatus = async (req, res) => {
//   try {
//     const { orderId } = req.params;

//     // Find the order in DB using flat schema
//     const record = await ServiceDropdown.findOne({ razorpayOrderId: orderId });

//     if (!record) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Order not found" });
//     }

//     // Return payment status
//     res.status(200).json({
//       success: true,
//       orderId: orderId,
//       status: record.paymentStatus,
//       paymentId: record.razorpayPaymentId || null,
//     });
//   } catch (error) {
//     console.error("Get payment status error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// // ================================
// // 4️⃣ Verify Payment – Hostinger-ready
// // ================================

// exports.verifyPayment = async (req, res) => {
//   try {
//     const { orderId, paymentId, signature } = req.body;

//     if (!orderId || !paymentId || !signature)
//       return res.status(400).json({ message: "Missing payment details" });

//     // Verify Razorpay signature
//     const generatedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(`${orderId}|${paymentId}`)
//       .digest("hex");

//     if (generatedSignature !== signature)
//       return res.status(400).json({ message: "Invalid signature" });

//     // Fetch payment details from Razorpay
//     const payment = await razorpayInstance.payments.fetch(paymentId);
//     if (payment.status !== "captured")
//       return res.status(400).json({ message: `Payment ${payment.status}` });

//     // Update DB (idempotent)
//     const record = await ServiceDropdown.findOneAndUpdate(
//       { razorpayOrderId: orderId, paymentStatus: { $ne: "paid" } },
//       { $set: { razorpayPaymentId: paymentId, paymentStatus: "paid" } },
//       { new: true },
//     );

//     if (!record)
//       return res
//         .status(404)
//         .json({ message: "Order not found or already paid" });

//     // Send receipt email asynchronously
//     const invoiceNo = `PKP${Date.now()}`;
//     const formattedDate = new Date(record.createdAt).toLocaleDateString(
//       "en-IN",
//     );

//         sendMail({
//           to: record.email,
//           subject: "Payment Successful – Code IT Consulting",
//           html:`
//     <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #000;">

//       <!-- HEADER -->
//       <table width="100%">
//         <tr>
//           <td style="font-size: 24px; font-weight: bold; color: #0a0d1f;">
//             CODE IT CONSULTING
//             <div style="font-size: 12px; letter-spacing: 2px; color: #666;"></div>
//           </td>
//           <td align="right" style="font-size: 13px;">
//             📞 +91 7075-782-798<br/>
//             ✉️ hello.codeitconsulting@gmail.com<br/>
//             🌐 https://codeitconsulting.co.in/<br/>
//             📍 Raheja Mindspace IT Park, HITEC City,<br/>
//             Madhapur, Hyderabad, Telangana – 500081
//           </td>
//         </tr>
//       </table>

//       <hr style="margin: 20px 0; border: 1px solid #000;" />

//       <!-- TITLE -->
//       <h2 style="text-align: center; text-decoration: underline; margin-bottom: 30px;">
//         PAYMENT RECEIPT
//       </h2>

//       <!-- BILL DETAILS -->
//       <table width="100%" style="margin-bottom: 20px;">
//         <tr>
//           <td width="50%">
//             <b>BILLED TO</b><br/><br/>
//             ${record.name}<br/>
//             ${record.email}
//           </td>
//           <td width="50%">
//             <b>RECEIPT DETAILS</b><br/><br/>
//             <b>Invoice No:</b> ${invoiceNo}<br/>
//             <b>Date:</b> ${formattedDate}<br/>
//             <b>Payment ID:</b> ${payment.id}
//           </td>
//         </tr>
//       </table>

//       <!-- PAYMENT DETAILS -->
//       <div style="background: #f2f2f2; padding: 8px; font-weight: bold;">
//         PAYMENT DETAILS
//       </div>

//       <table width="100%" border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
//         <tr style="background: #ffeb3b; font-weight: bold; text-align: center;">
//           <td>#</td>
//           <td>Description</td>
//           <td>Qty</td>
//           <td>Amount (INR)</td>
//         </tr>
//         <tr style="text-align: center;">
//           <td>1</td>
//           <td>${record.category} – ${record.subCategory}</td>
//           <td>1</td>
//           <td>₹${record.amount}/-</td>
//         </tr>
//       </table>

//       <!-- TOTAL -->
//       <table width="100%" style="margin-top: 15px;">
//         <tr>
//           <td align="right" style="font-size: 16px; font-weight: bold;">
//             TOTAL AMOUNT PAID: ₹${record.amount}/-
//           </td>
//         </tr>
//       </table>

//       <p style="margin-top: 30px; font-size: 13px;">
//         Thank you for your payment.<br/>
//         <b>Code IT Consulting Team</b>
//       </p>

//     </div>
//     `,
//         }).catch((err) =>
//           console.error("Email failed but payment verified:", err.message),
//         );

//     res.status(200).json({
//       success: true,
//       message: "Payment verified successfully. Email sent.",
//       paymentDetails: payment,
//     });
//   } catch (error) {
//     console.error("Verify payment error:", error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // ================================
// // 5️⃣ Razorpay Webhook – Hostinger-ready
// // ================================
// exports.razorpayWebhook = async (req, res) => {
//   try {
//     const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
//     const signature = req.headers["x-razorpay-signature"];
//     const body = req.rawBody
//       ? req.rawBody.toString()
//       : JSON.stringify(req.body);

//     // Verify webhook signature
//     const expectedSignature = crypto
//       .createHmac("sha256", secret)
//       .update(body)
//       .digest("hex");

//     if (signature !== expectedSignature)
//       return res.status(400).json({ message: "Invalid webhook signature" });

//     // Parse webhook payload
//     const { event, payload } = JSON.parse(body);

//     let orderId, paymentId;

//     if (event === "payment.captured") {
//       const payment = payload.payment.entity;
//       orderId = payment.order_id;
//       paymentId = payment.id;
//     } else if (event === "payment_link.paid") {
//       const paymentLink = payload.payment_link.entity;
//       orderId = paymentLink.id;
//       paymentId = paymentLink.payment?.id || null;
//     }

//     if (orderId) {
//       // Update DB (idempotent)
//       const record = await ServiceDropdown.findOneAndUpdate(
//         { razorpayOrderId: orderId, paymentStatus: { $ne: "paid" },emailSent: false, },
//         {
//           $set: {
//             razorpayPaymentId: paymentId || orderId,
//             paymentStatus: "paid",
//           },
//         },
//         { new: true },
//       );

//       if (record) {

//         const invoiceNo = `PKP${Date.now()}`;
//         const formattedDate = new Date(record.createdAt).toLocaleDateString(
//           "en-IN",
//         );

// try{

//         sendMail({
//           to: record.email,
//           subject: "Payment Successful – Code IT Consulting",
//           html: `
// <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #000;">

//   <!-- HEADER -->
//   <table width="100%">
//     <tr>
//       <td style="font-size: 24px; font-weight: bold; color: #0a0d1f;">
//         CODE IT CONSULTING
//         <div style="font-size: 12px; letter-spacing: 2px; color: #666;"></div>
//       </td>
//       <td align="right" style="font-size: 13px;">
//         📞 +91 7075-782-798<br/>
//         ✉️ hello.codeitconsulting@gmail.com<br/>
//         🌐 https://codeitconsulting.co.in/<br/>
//         📍 Raheja Mindspace IT Park, HITEC City,<br/>
//         Madhapur, Hyderabad, Telangana – 500081
//       </td>
//     </tr>
//   </table>

//   <hr style="margin: 20px 0; border: 1px solid #000;" />

//   <!-- TITLE -->
//   <h2 style="text-align: center; text-decoration: underline; margin-bottom: 30px;">
//     PAYMENT RECEIPT
//   </h2>

//   <!-- BILL DETAILS -->
//   <table width="100%" style="margin-bottom: 20px;">
//     <tr>
//       <td width="50%">
//         <b>BILLED TO</b><br/><br/>
//         ${record.name}<br/>
//         ${record.email}
//       </td>
//       <td width="50%">
//         <b>RECEIPT DETAILS</b><br/><br/>
//         <b>Invoice No:</b> ${invoiceNo}<br/>
//         <b>Date:</b> ${formattedDate}<br/>
//         <b>Payment ID:</b> ${paymentId}
//       </td>
//     </tr>
//   </table>

//   <!-- PAYMENT DETAILS -->
//   <div style="background: #f2f2f2; padding: 8px; font-weight: bold;">
//     PAYMENT DETAILS
//   </div>

//   <table width="100%" border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
//     <tr style="background: #ffeb3b; font-weight: bold; text-align: center;">
//       <td>#</td>
//       <td>Description</td>
//       <td>Qty</td>
//       <td>Amount (INR)</td>
//     </tr>
//     <tr style="text-align: center;">
//       <td>1</td>
//       <td>${record.category} – ${record.subCategory}</td>
//       <td>1</td>
//       <td>₹${record.amount}/-</td>
//     </tr>
//   </table>

//   <!-- TOTAL -->
//   <table width="100%" style="margin-top: 15px;">
//     <tr>
//       <td align="right" style="font-size: 16px; font-weight: bold;">
//         TOTAL AMOUNT PAID: ₹${record.amount}/-
//       </td>
//     </tr>
//   </table>

//   <p style="margin-top: 30px; font-size: 13px;">
//     Thank you for your payment.<br/>
//     <b>Code IT Consulting Team</b>
//   </p>

// </div>
// `,

//         }
//       )
//                 // 🔐 MARK EMAIL AS SENT (PASTE HERE)
//   await ServiceDropdown.updateOne(
//     { _id: record._id },
//     { $set: { emailSent: true } }
//   )
//  } catch (err) {
//     console.error("Email failed but payment verified:", err.message);
//   }

//       }
//     }

//     // Always respond 200 to Razorpay
//     res.status(200).json({ status: "ok" });
//   } catch (error) {
//     console.error("Webhook error:", error);
//     res.status(200).json({ status: "error", message: error.message });
//   }
// };
// -------------------------the code is ended here-------------------------
const dropdownOptions = require("../models/dropdownoptions");
const ServiceDropdown = require("../models/servicedropdown");
const razorpayInstance = require("../config/razorpay");
const sendMail = require("../utilies/sendmail");
const crypto = require("crypto");

// // ================================
// // 1️⃣ Get dropdown options
// // ================================
exports.getDropdownOptions = (req, res) => {
  try {
    res.status(200).json(dropdownOptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// // ================================
// // 2️⃣ Get all payments (admin)
// // ================================
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await ServiceDropdown.find().sort({ createdAt: -1 });
    if (!payments.length)
      return res
        .status(404)
        .json({ success: false, message: "No payment records found" });

    res
      .status(200)
      .json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payment records",
      error: error.message,
    });
  }
};
exports.saveServiceSelection = async (req, res) => {
  try {
    const { name, email, message, category, subCategory, amount } = req.body;
    if (!name || !email || !message || !category || !subCategory || !amount)
      return res.status(400).json({ message: "All fields are required" });

    // Create Razorpay order
    const order = await razorpayInstance.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Save in DB
    const serviceData = new ServiceDropdown({
      name,
      email,
      message,
      category,
      subCategory,
      amount,
      razorpayOrderId: order.id,
      paymentStatus: "created",
    });

    await serviceData.save();

    res.status(201).json({
      success: true,
      message: "Order created & saved in DB",
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// ================================
// 3️⃣ Get Payment Status by Order ID
exports.getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Find the order in DB using flat schema
    const record = await ServiceDropdown.findOne({ razorpayOrderId: orderId });

    if (!record) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    // Return payment status
    res.status(200).json({
      success: true,
      orderId: orderId,
      status: record.paymentStatus,
      paymentId: record.razorpayPaymentId || null,
    });
  } catch (error) {
    console.error("Get payment status error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================================
// 4️⃣ Verify Payment – Hostinger-ready
// ================================

exports.verifyPayment = async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;

    if (!orderId || !paymentId || !signature)
      return res.status(400).json({ message: "Missing payment details" });

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (generatedSignature !== signature)
      return res.status(400).json({ message: "Invalid signature" });

    // Fetch payment details from Razorpay
    const payment = await razorpayInstance.payments.fetch(paymentId);

   if (payment.status !== "captured") {
  // Update DB as failed
  await ServiceDropdown.findOneAndUpdate(
    { razorpayOrderId: orderId },
    {
      $set: {
        paymentStatus: "failed",
        razorpayPaymentId: paymentId,
        failureReason: payment.error_description || `Payment ${payment.status}`,
      },
    }
  );

  return res.status(400).json({ message: `Payment ${payment.status}` });
}


    // Update DB (idempotent)
    const record = await ServiceDropdown.findOneAndUpdate(
      { razorpayOrderId: orderId, paymentStatus: { $ne: "paid" } },
      { $set: { razorpayPaymentId: paymentId, paymentStatus: "paid" } },
      { new: true },
    );
if (!record) {
  // order already paid via webhook
  const existing = await ServiceDropdown.findOne({
    razorpayOrderId: orderId,
    paymentStatus: "paid",
  });

  if (existing) {
    return res.status(200).json({
      success: true,
      message: "Payment already verified",
    });
  }

  return res.status(404).json({
    success: false,
    message: "Order not found",
  });
}


    // Send receipt email asynchronously
    const invoiceNo = `PKP${Date.now()}`;
    const formattedDate = new Date(record.createdAt).toLocaleDateString(
      "en-IN",
    );

    sendMail({
      to: record.email,
      subject: "Payment Successful – Code IT Consulting",
      html: `
    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #000;">

      <!-- HEADER -->
      <table width="100%">
        <tr>
          <td style="font-size: 24px; font-weight: bold; color: #0a0d1f;">
           <img 
  src="https://codeitconsulting.co.in/logo.png"
    alt="Code IT Consulting Logo"
    style="max-width: 180px; display: block; margin-bottom: 8px;"
  />
            CODE IT CONSULTING
            <div style="font-size: 12px; letter-spacing: 2px; color: #666;"></div>
          </td>
          <td align="right" style="font-size: 13px;">
            📞 +91 7075-782-798<br/>
            ✉️ hello.codeitconsulting@gmail.com<br/>
            🌐 https://codeitconsulting.pro/<br/>
            📍 Raheja Mindspace IT Park, HITEC City,<br/>
            Madhapur, Hyderabad, Telangana – 500081
          </td>
        </tr>
      </table>

      <hr style="margin: 20px 0; border: 1px solid #000;" />

      <!-- TITLE -->
      <h2 style="text-align: center; text-decoration: underline; margin-bottom: 30px;">
        PAYMENT RECEIPT
      </h2>

      <!-- BILL DETAILS -->
      <table width="100%" style="margin-bottom: 20px;">
        <tr>
          <td width="50%">
            <b>BILLED TO</b><br/><br/>
            ${record.name}<br/>
            ${record.email}
          </td>
          <td width="50%">
            <b>RECEIPT DETAILS</b><br/><br/>
            <b>Invoice No:</b> ${invoiceNo}<br/>
            <b>Date:</b> ${formattedDate}<br/>
            <b>Payment ID:</b> ${payment.id}
          </td>
        </tr>
      </table>

      <!-- PAYMENT DETAILS -->
      <div style="background: #f2f2f2; padding: 8px; font-weight: bold;">
        PAYMENT DETAILS
      </div>

      <table width="100%" border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
        <tr style="background: #ffeb3b; font-weight: bold; text-align: center;">
          <td>#</td>
          <td>Description</td>
          <td>Qty</td>
          <td>Amount (INR)</td>
        </tr>
        <tr style="text-align: center;">
          <td>1</td>
          <td>${record.category} – ${record.subCategory}</td>
          <td>1</td>
          <td>₹${record.amount}/-</td>
        </tr>
      </table>

      <!-- TOTAL -->
      <table width="100%" style="margin-top: 15px;">
        <tr>
          <td align="right" style="font-size: 16px; font-weight: bold;">
            TOTAL AMOUNT PAID: ₹${record.amount}/-
          </td>
        </tr>
      </table>

      <p style="margin-top: 30px; font-size: 13px;">
        Thank you for your payment.<br/>
        <b>Code IT Consulting Team</b>
      </p>

    </div>
    `,
    }).catch((err) =>
      console.error("Email failed but payment verified:", err.message),
    );

    res.status(200).json({
      success: true,
      message: "Payment verified successfully. Email sent.",
      paymentDetails: payment,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ================================
// 5️⃣ Razorpay Webhook – Hostinger-ready
// ================================
exports.razorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];
    const body = req.rawBody
      ? req.rawBody.toString()
      : JSON.stringify(req.body);

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature)
      return res.status(400).json({ message: "Invalid webhook signature" });

    // Parse webhook payload
    const { event, payload } = JSON.parse(body);

    let orderId, paymentId;

    if (event === "payment.captured") {
      const payment = payload.payment.entity;
      orderId = payment.order_id;
      paymentId = payment.id;

    } else if (event === "payment.failed") {
      const payment = payload.payment.entity;
      orderId = payment.order_id;
      paymentId = payment.id;

      await ServiceDropdown.findOneAndUpdate(
        { razorpayOrderId: orderId },
        {
          $set: {
            paymentStatus: "failed",
            razorpayPaymentId: paymentId,
            failureReason:
              payment.error_description || "Payment failed or cancelled",
          },
        }
      );

      return res.status(200).json({ status: "failed recorded" });
    }

    if (orderId) {
      // Update DB (idempotent)
      const record = await ServiceDropdown.findOneAndUpdate(
        {
          razorpayOrderId: orderId,
          paymentStatus: { $ne: "paid" },
          emailSent: false,
        },
        {
          $set: {
            razorpayPaymentId: paymentId || orderId,
            paymentStatus: "paid",
          },
        },
        { new: true }
      );

      if (record) {
        const invoiceNo = `PKP${Date.now()}`;
        const formattedDate = new Date(record.createdAt).toLocaleDateString(
          "en-IN"
        );

        try {
          sendMail({
            to: record.email,
            subject: "Payment Successful – Code IT Consulting",
            html: `
<div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto; border: 1px solid #ddd; padding: 20px; color: #000;">

  <!-- HEADER -->
  <table width="100%">
    <tr>
      <td style="font-size: 24px; font-weight: bold; color: #0a0d1f;">
                 <img 
  src="https://code-it-backend-1.onrender.com/public/logo.png"
    alt="Code IT Consulting Logo"
    style="max-width: 180px; display: block; margin-bottom: 8px;"
  />
        CODE IT CONSULTING
        <div style="font-size: 12px; letter-spacing: 2px; color: #666;"></div>
      </td>
      <td align="right" style="font-size: 13px;">
        📞 +91 7075-782-798<br/>
        ✉️ hello.codeitconsulting@gmail.com<br/>
        🌐 https://codeitconsulting.co.in/<br/>
        📍 Raheja Mindspace IT Park, HITEC City,<br/>
        Madhapur, Hyderabad, Telangana – 500081
      </td>
    </tr>
  </table>

  <hr style="margin: 20px 0; border: 1px solid #000;" />

  <!-- TITLE -->
  <h2 style="text-align: center; text-decoration: underline; margin-bottom: 30px;">
    PAYMENT RECEIPT
  </h2>

  <!-- BILL DETAILS -->
  <table width="100%" style="margin-bottom: 20px;">
    <tr>
      <td width="50%">
        <b>BILLED TO</b><br/><br/>
        ${record.name}<br/>
        ${record.email}
      </td>
      <td width="50%">
        <b>RECEIPT DETAILS</b><br/><br/>
        <b>Invoice No:</b> ${invoiceNo}<br/>
        <b>Date:</b> ${formattedDate}<br/>
        <b>Payment ID:</b> ${paymentId}
      </td>
    </tr>
  </table>

  <!-- PAYMENT DETAILS -->
  <div style="background: #f2f2f2; padding: 8px; font-weight: bold;">
    PAYMENT DETAILS
  </div>

  <table width="100%" border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
    <tr style="background: #ffeb3b; font-weight: bold; text-align: center;">
      <td>#</td>
      <td>Description</td>
      <td>Qty</td>
      <td>Amount (INR)</td>
    </tr>
    <tr style="text-align: center;">
      <td>1</td>
      <td>${record.category} – ${record.subCategory}</td>
      <td>1</td>
      <td>₹${record.amount}/-</td>
    </tr>
  </table>

  <!-- TOTAL -->
  <table width="100%" style="margin-top: 15px;">
    <tr>
      <td align="right" style="font-size: 16px; font-weight: bold;">
        TOTAL AMOUNT PAID: ₹${record.amount}/-
      </td>
    </tr>
  </table>

  <p style="margin-top: 30px; font-size: 13px;">
    Thank you for your payment.<br/>
    <b>Code IT Consulting Team</b>
  </p>

</div>
`,
          });

          // 🔐 MARK EMAIL AS SENT
          await ServiceDropdown.updateOne(
            { _id: record._id },
            { $set: { emailSent: true } }
          );
        } catch (err) {
          console.error("Email failed but payment verified:", err.message);
        }
      }
    }

    // Always respond 200 to Razorpay
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(200).json({ status: "error", message: error.message });
  }
};
exports.markPaymentFailed = async (req, res) => {
  try {
    const { orderId, reason } = req.body;

    if (!orderId)
      return res.status(400).json({ message: "orderId is required" });

    const record = await ServiceDropdown.findOneAndUpdate(
      { razorpayOrderId: orderId, paymentStatus: "created" },
      {
        $set: {
          paymentStatus: "failed",
          failureReason: reason || "User cancelled payment",
        },
      },
      { new: true }
    );

    if (!record)
      return res.status(404).json({ message: "Order not found" });

    res.status(200).json({
      success: true,
      message: "Payment marked as failed",
    });
  } catch (err) {
    console.error("Mark failed error:", err);
    res.status(500).json({ message: err.message });
  }
};

