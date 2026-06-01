const express = require("express");
const app = express();
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

dotenv.config();
const dropdownRoutes = require("./routes/dropdownroutes");
const contact = require("./routes/contactroutes");
const consultationRoutes = require("./routes/consultation");
// News Letter Routes
const newsletterRoutes = require("./routes/newsletterroutes");
const visitorRoutes = require("./routes/visitorroutes");
const bodyParser = require("body-parser");
// Database Connection
const ConnectioDB = require("./config/db");
ConnectioDB();

//calling cors
// CORS middleware
// const corsOptions = {
//   origin: ["http://localhost:5173","https://code-it-wvyf.vercel.app/"],
//   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: "*"
// };

// app.use(cors(corsOptions));
// Second CORS Approach
// CORS middleware
// const corsOptions = {
//   origin: ["http://localhost:5173","https://code-it-wvyf.vercel.app/","http://localhost:5174"],
//   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: "*"
// };

// app.use(cors(corsOptions));

// Resend mail
require("dotenv").config();

// Allowed origins
// const allowedOrigins = [
//   "http://localhost:5173", // local frontend
//   "http://localhost:5174", // another local frontend port
//   "https://code-it-wvyf.vercel.app", // deployed frontend
//   "https://checkout.razorpay.com",
//   "https://demo.codeitconsulting.co.in",
//   "https://codeitconsulting.co.in",
// ];

// const corsOptions = {
//   origin: function (origin, callback) {
//     if (!origin) return callback(null, true); // allow server-to-server or Postman requests
//     if (allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error("Not allowed by CORS"));
//     }
//   },
//   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization", "X-Razorpay-Signature"], // important for Razorpay
//   credentials: true,
//   optionsSuccessStatus: 200, // for preflight requests
// };
// app.use(cors(corsOptions));
// MiddleWares
app.use(cors());
app.use(express.json());
app.use("/public", express.static(path.join(process.cwd(), "public")));
app.use(express.urlencoded({ extended: true }));
app.use("/serviceselection", dropdownRoutes);
app.use("/contact", contact);
app.use("/consultation", consultationRoutes);
app.use("/newsletter", newsletterRoutes);
app.use("/visitor", visitorRoutes);
// Error handling middleware
// CORS error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof Error && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: err.message });
  }
  next(err); // pass other errors to the default error handler
});

// Test Route
app.get("/", (req, res) => {
  res.send("API is working");
});

// Server
app.listen(process.env.PORT, () =>
  console.log(`Server is running on ${process.env.PORT}`),
);
