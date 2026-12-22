// The password rules, in one place. The server checks the same rules
// (server/src/controllers/customerController.js), so keep both in step.
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "letter", label: "A letter", test: (p) => /\p{L}/u.test(p) },
  { id: "number", label: "A number", test: (p) => /\d/.test(p) },
  {
    id: "symbol",
    label: "A symbol, like ! @ # $ %",
    test: (p) => /[^\p{L}\d\s]/u.test(p),
  },
];

export const passwordChecks = (password) =>
  PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(password) }));

export const passwordIsStrong = (password) =>
  PASSWORD_RULES.every((rule) => rule.test(password));
