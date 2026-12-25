import mongoose from "mongoose";
const model = (name, fields) =>
  mongoose.model(name, new mongoose.Schema(fields, { timestamps: true }));
export const Project = model("Project", {
  order: Number,
  title: String,
  summary: String,
  challenge: String,
  architecture: String,
  status: String,
  link: String,
  repo: String,
  tags: String,
  image: String,
});
export const Credential = model("Credential", {
  order: Number,
  title: String,
  issuer: String,
  date: String,
  category: String,
  link: String,
});
export const Contact = model("Contact", {
  name: String,
  email: String,
  type: String,
  budget: String,
  message: String,
});
