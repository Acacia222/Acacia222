// Contact page: renders the "Workshop enquiry" form from Wix Forms.
// Fields, wording and the thank-you message are edited in the Wix dashboard (Forms).
import { createFormStore, FORM_ERROR } from "/js/wix/form-store.js";
import { phoneCountryLabel, phoneCountryOptions } from "/js/wix/phone-core.js";

const FORM_ID = "70219879-9643-44be-908a-3a36c8ec7c30";
const FALLBACK = 'Please email <a href="mailto:info@acaciagreenspacescic.co.uk">info@acaciagreenspacescic.co.uk</a> or call <a href="tel:+442033025228">020 3302 5228</a>.';
const root = document.getElementById("enquiry-root");
const store = createFormStore({ formId: FORM_ID });
const params = new URLSearchParams(location.search);
const requested = params.get("experience");
const planBrief = (params.get("plan") || "").slice(0, 800);
let builtKey = null;
let prefilled = false;

const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TYPES = { email: "email", url: "url", phone: "tel", password: "password", number: "number", date: "date", time: "time", datetime: "datetime-local" };
const AUTO = { CONTACTS_FIRST_NAME: "name", CONTACTS_EMAIL: "email", CONTACTS_COMPANY: "organization" };

function stepFields(s) {
  const step = s.form.steps[s.step];
  return s.form.fields.filter((f) => !step || !f.stepId || f.stepId === step.id);
}

function control(f, s) {
  const v = s.values[f.target];
  const id = "f-" + f.target;
  const base = ' id="' + id + '" name="' + esc(f.target) + '"' + (f.required ? " required" : "") + (f.readOnly ? " disabled" : "") + ' aria-describedby="' + id + '-err"';
  const ph = f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "";
  const val = f.validation || {};
  switch (f.control) {
    case "textarea":
      return "<textarea" + base + ph + ' rows="4"' + (val.maxLength ? ' maxlength="' + val.maxLength + '"' : "") + ">" + esc(v || "") + "</textarea>";
    case "select":
      return "<select" + base + '><option value="">Please choose…</option>' +
        (f.choices || []).map((c) => '<option value="' + esc(c.value) + '"' + (v === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>").join("") + "</select>";
    case "radio":
      return '<div class="choice-group">' + (f.choices || []).map((c, i) => '<label class="choice"><input type="radio" name="' + esc(f.target) + '" value="' + esc(c.value) + '"' + (v === c.value ? " checked" : "") + "> " + esc(c.label) + "</label>").join("") + "</div>";
    case "checkboxGroup":
    case "tags":
      return '<div class="choice-group">' + (f.choices || []).map((c) => '<label class="choice"><input type="checkbox" data-group name="' + esc(f.target) + '" value="' + esc(c.value) + '"' + ((v || []).includes(c.value) ? " checked" : "") + "> " + esc(c.label) + "</label>").join("") + "</div>";
    case "checkbox":
      return '<input type="checkbox"' + base + (v === true ? " checked" : "") + ">";
    case "phone":
      return '<div class="phone-box"><span class="phone-country"><span class="phone-flag" aria-hidden="true"></span><span aria-hidden="true">▾</span>' +
        '<select class="phone-select" aria-label="Country code" data-phone-country="' + esc(f.target) + '"></select></span>' +
        '<input type="tel" autocomplete="tel-national"' + base + ph + ' value="' + esc(v || "") + '"></div>';
    case "payment":
    case "appointment":
    case "unknown":
    case "address":
    case "file":
    case "signature":
      return '<p class="small-note">This question can’t be answered here. ' + FALLBACK + "</p>";
    default: {
      let extra = "";
      if (f.control === "number") {
        if (val.minimum != null) extra += ' min="' + val.minimum + '"';
        if (val.maximum != null) extra += ' max="' + val.maximum + '"';
        if (val.multipleOf != null) extra += ' step="' + val.multipleOf + '"';
      }
      if (f.control === "date") {
        if (val.minDate) extra += ' min="' + esc(String(val.minDate).slice(0, 10)) + '"';
        if (val.maxDate) extra += ' max="' + esc(String(val.maxDate).slice(0, 10)) + '"';
      }
      const ac = AUTO[f.identifier] ? ' autocomplete="' + AUTO[f.identifier] + '"' : "";
      return '<input type="' + (TYPES[f.control] || "text") + '"' + base + ph + ac + extra + ' value="' + esc(v == null ? "" : v) + '">';
    }
  }
}

function fieldHtml(f, s) {
  const mark = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
  const label = '<label for="f-' + esc(f.target) + '"' + (f.showLabel === false ? ' class="visually-hidden"' : "") + ">" + esc(f.label) + mark + "</label>";
  const help = f.description ? '<p class="field-help">' + esc(f.description) + "</p>" : "";
  return '<div class="field field-' + f.control + '" data-field="' + esc(f.target) + '">' + label + control(f, s) + help +
    '<p class="field-error" id="f-' + esc(f.target) + '-err"></p></div>';
}

function build(s) {
  const fields = stepFields(s);
  const last = s.step >= s.form.steps.length - 1;
  const multi = s.form.steps.length > 1;
  const submitText = (last ? s.form.submitText : s.form.nextText) || (last ? "Send enquiry" : "Continue");
  root.innerHTML =
    '<form class="enquiry-inner" novalidate><h2>Tell us your plans</h2>' +
    (multi ? '<p class="small-note">Step ' + (s.step + 1) + " of " + s.form.steps.length + "</p>" : "") +
    fields.map((f) => fieldHtml(f, s)).join("") +
    '<p class="form-error" role="alert"></p>' +
    '<p class="small-note">We use your details only to reply to your enquiry and plan your experience. See our <a href="privacy.html">privacy notice</a>.</p>' +
    '<div class="form-actions">' + (s.step > 0 ? '<button class="filter" type="button" data-prev>' + esc(s.form.previousText || "Back") + "</button>" : "") +
    '<button class="button" type="submit">' + esc(submitText) + ' <span aria-hidden="true">↗</span></button></div></form>';
  const formEl = root.querySelector("form");
  fields.filter((f) => f.control === "phone").forEach((f) => {
    const sel = formEl.querySelector('[data-phone-country="' + CSS.escape(f.target) + '"]');
    sel.innerHTML = phoneCountryOptions((f.validation || {}).allowedCountryCodes)
      .map((c) => '<option value="' + c.iso2 + '">' + esc(c.label) + "</option>").join("");
    sel.addEventListener("change", () => store.setPhoneCountry(f.target, sel.value));
  });
  formEl.addEventListener("input", onInput);
  formEl.addEventListener("change", onInput);
  formEl.addEventListener("focusout", (e) => { if (e.target.name) store.validate(e.target.name); });
  formEl.addEventListener("submit", (e) => {
    const st = store.getState();
    if (st.form && st.step < st.form.steps.length - 1) store.next(e); else store.submit(e);
  });
  const prev = formEl.querySelector("[data-prev]");
  if (prev) prev.addEventListener("click", () => store.previous());
}

function onInput(e) {
  const el = e.target;
  if (!el.name) return;
  if (el.type === "checkbox" && el.hasAttribute("data-group")) {
    const boxes = root.querySelectorAll('input[data-group][name="' + CSS.escape(el.name) + '"]');
    store.setValue(el.name, Array.from(boxes).filter((b) => b.checked).map((b) => b.value));
  } else if (el.type === "checkbox") {
    store.setValue(el.name, el.checked);
  } else if (el.type === "number") {
    store.setValue(el.name, el.value === "" ? "" : Number(el.value));
  } else if (el.type === "radio") {
    if (el.checked) store.setValue(el.name, el.value);
  } else {
    store.setValue(el.name, el.value);
  }
}

function update(s) {
  const formEl = root.querySelector("form");
  if (!formEl) return;
  stepFields(s).forEach((f) => {
    const wrap = formEl.querySelector('[data-field="' + CSS.escape(f.target) + '"]');
    if (!wrap) return;
    const err = s.errors[f.target] || "";
    wrap.querySelector(".field-error").textContent = err;
    wrap.classList.toggle("has-error", !!err);
    wrap.querySelectorAll("input,select,textarea").forEach((c) => {
      if (c.classList.contains("phone-select")) return;
      if (err) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
    });
    if (f.control === "phone") {
      const sel = wrap.querySelector(".phone-select");
      sel.value = s.phoneCountries[f.target] || "";
      wrap.querySelector(".phone-flag").textContent = phoneCountryLabel(s.phoneCountries[f.target]);
    }
  });
  formEl.querySelector(".form-error").textContent = s.errors[FORM_ERROR] || "";
  const btn = formEl.querySelector('button[type="submit"]');
  btn.disabled = !!s.loading;
  btn.setAttribute("aria-busy", String(!!s.loading));
}

function render(s) {
  if (s.outcome) {
    if (s.outcome.url) {
      if (s.outcome.newTab) window.open(s.outcome.url, "_blank", "noopener"); else location.href = s.outcome.url;
      return;
    }
    const lines = (s.outcome.message || "Thank you. We have received your enquiry and will be in touch soon.").split("\n").filter(Boolean);
    root.innerHTML = '<div class="form-thanks" tabindex="-1"><p class="eyebrow">Enquiry sent</p><h2>Thank you.</h2>' + lines.map((l) => "<p>" + esc(l) + "</p>").join("") + "</div>";
    root.querySelector(".form-thanks").focus();
    builtKey = "done";
    if (s.outcome.durationSeconds) setTimeout(() => { builtKey = null; store.reset(); }, s.outcome.durationSeconds * 1000);
    return;
  }
  if (!s.form) {
    if (s.errors[FORM_ERROR]) {
      root.innerHTML = "<h2>Tell us your plans</h2><p>Sorry, the enquiry form didn’t load. " + FALLBACK + "</p>";
      builtKey = null;
    }
    return;
  }
  if (s.closed) {
    root.innerHTML = "<h2>Tell us your plans</h2><p>" + esc(s.form.disabledMessage || "We’re not taking online enquiries just now.") + " " + FALLBACK + "</p>";
    builtKey = "closed";
    return;
  }
  const key = s.step + "|" + stepFields(s).map((f) => f.target).join(",");
  if (key !== builtKey) { build(s); builtKey = key; }
  if (!prefilled && (requested || planBrief)) {
    prefilled = true;
    const f = s.form.fields.find((x) => x.control === "select" && (x.choices || []).some((c) => c.value === requested));
    if (f) {
      store.setValue(f.target, requested);
      const sel = root.querySelector('select[name="' + CSS.escape(f.target) + '"]');
      if (sel) sel.value = requested;
    }
    if (planBrief) {
      const message = s.form.fields.find((x) => x.control === "textarea" && !x.readOnly);
      if (message) {
        const value = planBrief.slice(0, message.validation?.maxLength || 800);
        store.setValue(message.target, value);
        const el = root.querySelector('textarea[name="' + CSS.escape(message.target) + '"]');
        if (el) el.value = value;
      }
    }
  }
  update(s);
}

store.subscribe(render);
render(store.getState());
store.start();