import validator from "validator";
export function validate(req, res, next) {
  const data = {};
  for (const [k, min, max] of [
    ["name", 2, 90],
    ["email", 5, 254],
    ["type", 2, 90],
    ["budget", 0, 60],
    ["message", 15, 3000],
  ]) {
    const raw = req.body?.[k] ?? "";
    const v = typeof raw === "string" ? raw.trim() : "";
    if (
      typeof raw !== "string" ||
      v.length < min ||
      v.length > max ||
      req.body?.website ||
      (k === "email" && !validator.isEmail(v))
    )
      return res
        .status(400)
        .json({ error: "Please check the " + k + " field." });
    data[k] = v;
  }
  req.contact = data;
  next();
}
