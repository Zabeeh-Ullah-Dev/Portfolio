import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validate } from "../middleware/validate.js";
import { content, contact } from "../controllers/api.js";
export default Router()
  .get("/portfolio", content)
  .post(
    "/contact",
    rateLimit({
      windowMs: 900000,
      limit: 5,
      message: { error: "Please try again in 15 minutes." },
    }),
    validate,
    contact,
  );
