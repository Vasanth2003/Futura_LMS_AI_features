require("dotenv").config();
const express      = require("express");
const helmet       = require("helmet");
const cors         = require("cors");
const morgan       = require("morgan");
const rateLimit    = require("express-rate-limit");

const app = express();


app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || "*",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "x-api-key"],
}));
app.use(express.json({ limit: "10mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "Too many requests — please wait and try again." },
  })
);

app.use("/api", require("./routes/routes.js"));
app.use("/hello",(req,res)=>{
  res.json({message:"Hello from AI LMS API"});
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.path}` });
});

app.use((err, req, res, _next) => {
  console.error("[ERROR]", err.message);
  res.status(500).json({ success: false, error: "Internal server error", message: err.message });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`AI LMS API running on ${PORT}`);
  console.log(`API Key auth: ${process.env.API_KEY ? "Correct Key" : "Wrong Key"}`);
  console.log(`Ollama model: ${process.env.OLLAMA_MODEL}`);
});
