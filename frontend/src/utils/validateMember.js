// Validates the Staff "Add member" form. All values arrive as strings.
// Returns { errors, value }. value is null when there are errors.
export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateMember({ firstName, lastName, email, password }) {
  const errors = {};
  const first = String(firstName ?? "").trim();
  const last = String(lastName ?? "").trim();
  const mail = String(email ?? "").trim();
  const pass = String(password ?? "");

  if (!first) errors.firstName = "Enter a first name.";
  else if (first.length > 100) errors.firstName = "First name is too long.";

  if (!last) errors.lastName = "Enter a last name.";
  else if (last.length > 100) errors.lastName = "Last name is too long.";

  if (!mail) errors.email = "Enter an email address.";
  else if (mail.length > 255 || !EMAIL_PATTERN.test(mail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!pass) errors.password = "Enter a temporary password.";
  else if (pass.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }
  return {
    errors,
    value: { firstName: first, lastName: last, email: mail, password: pass },
  };
}
