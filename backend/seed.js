import { connect } from "./config/db.js";
import { Project, Credential } from "./models/index.js";
import data from "./seed.json" with { type: "json" };
import mongoose from "mongoose";
await connect();
for (const [Model, rows] of [
  [Project, data.projects],
  [Credential, data.credentials],
])
  for (const [order, row] of rows.entries())
    await Model.updateOne(
      { title: row.title },
      { ...row, order },
      { upsert: true },
    );
await mongoose.disconnect();
