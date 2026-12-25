import { connect } from "./config/db.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import router from "./routes/index.js";
const app = express();
app.use(
  helmet(),
  cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000" }),
  express.json({ limit: "16kb" }),
);
app.use("/api", router);
app.use((err, req, res, next) =>
  res
    .status(err.status || 503)
    .json({ error: "Request failed. Please try again later." }),
);
async function startDB() {
  try {
    await connect();
  } catch {
    setTimeout(startDB, 30000);
  }
}
startDB();
app.listen(process.env.PORT || 4100);
