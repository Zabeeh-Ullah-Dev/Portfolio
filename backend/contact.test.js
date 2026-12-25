import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "./middleware/validate.js";
const valid = {
  name: "Example",
  email: "qa@example.org",
  type: "Other",
  message: "A sufficiently long test message.",
};
for (const [label, override] of Object.entries({
  valid: {},
  spam: { website: "spam" },
  injection: { email: { $ne: null } },
  empty: { name: " " },
  short: { message: "123" },
  oversized: { budget: "a".repeat(61) },
  invalid: { email: "invalid" },
})) {
  test(label, () => {
    let accepted = false;
    validate(
      { body: { ...valid, ...override } },
      {
        status(code) {
          assert.equal(code, 400);
          return { json() {} };
        },
      },
      () => (accepted = true),
    );
    assert.equal(accepted, label === "valid");
  });
}
