import { Project, Credential, Contact } from "../models/index.js";
import mongoose from "mongoose";
import fs from "node:fs";
let prs = JSON.parse(
  fs.readFileSync(new URL("../merged.json", import.meta.url)),
);
let expiry = 0;
export async function content(req, res) {
  if (expiry < Date.now()) {
    expiry = Date.now() + 900000;
    try {
      const headers = process.env.GITHUB_TOKEN
        ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
        : {};
      const r = await fetch(
        "https://api.github.com/search/issues?q=author:Zabeeh-Ullah-Dev+is:pr+is:merged&sort=updated&per_page=10",
        { headers, signal: AbortSignal.timeout(2500) },
      );
      const items = (await r.json()).items
        .filter(
          (i) =>
            i.pull_request?.merged_at &&
            !i.html_url.includes("/Zabeeh-Ullah-Dev/"),
        )
        .map((i) => ({
          link: i.html_url,
          title: i.title,
          date: i.pull_request.merged_at,
        }))
        .sort((a, b) => b.date.localeCompare(a.date));
      if (items.length) prs = items.slice(0, 4);
    } catch {}
  }
  let data = {};
  if (mongoose.connection.readyState === 1) {
    const [projects, credentials] = await Promise.all([
      Project.find().sort("order"),
      Credential.find().sort("order"),
    ]);
    data = { projects, credentials };
  }
  res.json({ ...data, prs });
}
export async function contact(req, res) {
  if (mongoose.connection.readyState !== 1)
    return res
      .status(503)
      .json({
        error: "Storage is offline. Please contact me on LinkedIn or Fiverr.",
      });
  await Contact.create(req.contact);
  res.status(201).json({ saved: true });
}
