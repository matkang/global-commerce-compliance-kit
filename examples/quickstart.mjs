// Quick start (Node.js 18+, no dependencies) for the free 10-country sample.
// Run from the repo root:  node examples/quickstart.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "json");
const load = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name + ".json"), "utf8"));

const vat = load("vat_gst_rates");
const us = load("us_sales_tax");
const ca = load("ca_provincial_tax");
const ibanRules = load("iban_rules");
const holidays = load("holidays_2025_2030");
const calendars = load("holiday_calendars");

/** VAT/GST lookup in the sample (category: standard, digital, saas, books, food, reduced). */
export function lookupVatRate(country, category = "standard") {
  const row = vat.find((r) => r.country_code === country.toUpperCase());
  if (!row) return null;
  return { country: row.country_code, name: row.country_name, regime: row.tax_regime, standard_rate: row.standard_rate, category, applied_rate: row["rate_" + category] };
}

/** IBAN validation (ISO 13616 MOD-97-10) using the sample IBAN rules. */
export function validateIban(input) {
  const iban = String(input).replace(/[\s-]+/g, "").toUpperCase();
  const rule = ibanRules.find((r) => r.country_code === iban.slice(0, 2));
  if (!rule) return { valid: false, reason: "COUNTRY_NOT_IN_SAMPLE" };
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let rem = 0;
  for (const ch of rearranged) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  const bban = iban.slice(4);
  const lengthOk = iban.length === rule.iban_length;
  const formatOk = lengthOk && new RegExp(rule.bban_pattern).test(bban);
  return { valid: lengthOk && formatOk && rem === 1, country: rule.country_name, sepa_member: rule.sepa_member === 1, length_ok: lengthOk, checksum_ok: rem === 1 };
}

const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

/** Add N business days on a sample country's national calendar (public + bank holidays are non-working). */
export function addBusinessDays(country, start, days) {
  const cc = country.toUpperCase();
  const cal = calendars.find((c) => c.calendar_code === cc);
  if (!cal) return null;
  const weekend = new Set(cal.weekend_days.split("|"));
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const off = new Set(holidays.filter((h) => h.country_code === cc && h.region_code === "" && (h.holiday_type === "public" || h.holiday_type === "bank")).map((h) => h.date));
  let t = Date.parse(start + "T00:00:00Z");
  let left = days;
  while (left > 0) {
    t += DAY;
    const d = iso(t);
    if (d > "2030-12-31") throw new Error("outside sample range 2025-2030");
    if (!weekend.has(names[new Date(t).getUTCDay()]) && !off.has(d)) left--;
  }
  return iso(t);
}

export function isPublicHoliday(country, date) {
  return holidays.filter((h) => h.country_code === country.toUpperCase() && h.region_code === "" && h.date === date && h.holiday_type === "public");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("Sample VAT rows:", vat.length, "| US states:", us.length, "| CA provinces:", ca.length, "| holiday rows:", holidays.length);
  console.log("DE books VAT:", lookupVatRate("DE", "books"));
  console.log("KR standard VAT:", lookupVatRate("KR"));
  console.log("US-CA combined sales tax:", us.find((s) => s.state_code === "CA").combined_rate);
  console.log("CA-QC combined:", ca.find((p) => p.province_code === "QC").combined_rate);
  console.log("IBAN DE89 3704 0044 0532 0130 00:", validateIban("DE89 3704 0044 0532 0130 00"));
  console.log("IBAN with bad checksum:", validateIban("DE89370400440532013001"));
  console.log("KR public holidays on 2026-02-17:", isPublicHoliday("KR", "2026-02-17").map((h) => h.local_name));
  console.log("KR 2026-02-13 + 3 business days:", addBusinessDays("KR", "2026-02-13", 3));

}
