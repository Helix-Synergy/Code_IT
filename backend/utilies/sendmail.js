// utils/sendMail.js
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

module.exports = async function sendMail({ to, subject, html }) {
  try {
    const { data, error } = await resend.emails.send({
      from: "hello@codeitconsulting.pro", // verified domain
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      throw new Error("Email failed");
    }

    return data;
  } catch (err) {
    console.error("SendMail error:", err.message);
    throw err;
  }
};
