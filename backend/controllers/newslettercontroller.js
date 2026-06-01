const EmailSubmissionSchema = require("../models/newsletteremail");
// News Letter News Letter Email Controller post
async function SubmitEmail(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    } else {
      const newEmail = new EmailSubmissionSchema({ email });
      await newEmail.save();
      res.status(201).json({
        success: true,
        message: "Email submitted successfully",
        data: newEmail,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error. Please try again later.",
    });
  }
}
// News Letter Get All Emails Controller Get
async function GetAllEmails(req, res) {
  try {
    const emails = await EmailSubmissionSchema.find().sort({ createdAt: -1 });
    // If no records found
    if (!emails || emails.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No email records found",
      });
    }
    res.status(200).json({
      success: true,
      count: emails.length,
      data: emails,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch email submissions",
    });
  }
}
module.exports = {

  SubmitEmail,

  GetAllEmails,
};