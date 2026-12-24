const BLOCKED_EMAIL_DOMAINS = ["mail.com"];
const NAME_PATTERN = new RegExp("^[\\p{L}\\p{M} .'-]{2,50}$", "u");

const rules: Record<string, (value: string) => string> = {
  fullName: (v) =>
    NAME_PATTERN.test(v)
      ? ""
      : "Enter a valid name (2–50 letters, no numbers).",

  email: (v) => {
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) || v.includes("..")) {
      return "Enter a valid email address.";
    }
    const domain = v.split("@")[1].toLowerCase();
    return BLOCKED_EMAIL_DOMAINS.includes(domain)
      ? "@mail.com email addresses are not accepted."
      : "";
  },

  phone: (v) =>
    /^(\+91|91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ""))
      ? ""
      : "Enter a valid 10-digit Indian mobile number.",

  address: (v) =>
    v.length >= 10 && /[^\d\s,./-]/.test(v)
      ? ""
      : "Enter your full address (at least 10 characters).",

  pinCode: (v) =>
    /^[1-9]\d{5}$/.test(v) ? "" : "Enter a valid 6-digit PIN code.",

  message: (v) =>
    v.length >= 10 && v.length <= 500
      ? ""
      : "Write between 10 and 500 characters.",
};

export function validateForm(form: HTMLFormElement) {
  Object.entries(rules).forEach(([name, rule]) => {
    const field = form.elements.namedItem(name);
    if (
      !(field instanceof HTMLInputElement) &&
      !(field instanceof HTMLTextAreaElement)
    ) {
      return;
    }
    const value = field.value.trim();
    // Empty fields are handled by the "required" attribute
    field.setCustomValidity(
      value ? rule(value) : field.required ? "Please fill out this field." : "",
    );
  });
  return form.checkValidity();
}

export function clearFieldError(event: { target: EventTarget }) {
  const field = event.target;
  if (
    field instanceof HTMLInputElement ||
    field instanceof HTMLTextAreaElement
  ) {
    field.setCustomValidity("");
  }
}
