// Pure validation for the contact form. Messages match the backend's wording
// ("Please provide ...") so errors look the same wherever they come from.
export const CONTACT_LIMITS = { nameMin: 2, nameMax: 100, messageMin: 10, messageMax: 2000 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an object like { email: "Invalid email address" }. Empty object = valid. */
export function validateContactForm({ name = "", email = "", subject = "", message = "" } = {}) {
  const errors = {};
  const n = name.trim();
  const e = email.trim();
  const m = message.trim();

  if (!n) errors.name = "Please provide name";
  else if (n.length < CONTACT_LIMITS.nameMin) errors.name = `Name must be at least ${CONTACT_LIMITS.nameMin} characters`;
  else if (n.length > CONTACT_LIMITS.nameMax) errors.name = `Name must not exceed ${CONTACT_LIMITS.nameMax} characters`;

  if (!e) errors.email = "Please provide email";
  else if (!EMAIL_RE.test(e)) errors.email = "Invalid email address";

  if (!subject) errors.subject = "Please choose a subject";

  if (!m) errors.message = "Please provide message";
  else if (m.length < CONTACT_LIMITS.messageMin) errors.message = `Message must be at least ${CONTACT_LIMITS.messageMin} characters`;
  else if (m.length > CONTACT_LIMITS.messageMax) errors.message = `Message must not exceed ${CONTACT_LIMITS.messageMax} characters`;

  return errors;
}