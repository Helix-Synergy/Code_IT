const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const dropdownRoutes = require("./routes/dropdownroutes");
const contactRoutes = require("./routes/contactroutes");
const consultationRoutes = require("./routes/consultation");
const newsletterRoutes = require("./routes/newsletterroutes");
const visitorRoutes = require("./routes/visitorroutes");
const connectDB = require("./config/db");

const defaultOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://code-it-wvyf.vercel.app",
  "https://demo.codeitconsulting.co.in",
  "https://codeitconsulting.co.in",
  "https://www.codeitconsulting.co.in"
];
const allowedOrigins = (process.env.ALLOWED_ORIGINS || defaultOrigins.join(","))
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Admin-Api-Key", "X-Razorpay-Signature"]
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use("/public", express.static(path.join(__dirname, "public"), { dotfiles: "deny", index: false }));

app.use("/serviceselection", dropdownRoutes);
app.use("/contact", contactRoutes);
app.use("/consultation", consultationRoutes);
app.use("/newsletter", newsletterRoutes);
app.use("/visitor", visitorRoutes);

app.get("/", (req, res) => res.send("API is working"));

app.use((err, req, res, next) => {
  if (err instanceof Error && err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed." });
  }
  console.error("Request error:", err.message);
  return res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}
startServer();
