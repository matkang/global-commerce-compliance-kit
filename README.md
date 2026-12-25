# Global Commerce & Fintech Compliance Kit — free 10-country sample

A free sample of the **Global Commerce & Fintech Compliance Data Kit 2026**: normalized tax, payment and holiday reference data for developers building cross-border checkout, invoicing, payouts and delivery-SLA features.

- 🔎 **Try the free online tools:** https://commerce-data-kit.minjae-nova.workers.dev — VAT/GST lookup, US sales tax, IBAN & SEPA validation, public-holiday and business-day calculator, plus a free JSON API.
- 🛒 **Full offline kit (SQLite + JSON + CSV + TypeScript & Python SDK), $39 one-time:** https://vortex4844.gumroad.com

## Sample coverage

Countries: **KR, US, DE, GB, FR, JP, CA, AU, SG, NL**

| File (JSON + CSV) | Rows | Contents |
|---|---:|---|
| `vat_gst_rates` | 10 | VAT/GST/consumption tax rates and category rates (standard, digital, SaaS, books, food) |
| `us_sales_tax` | 51 | 50 US states + DC: state, average local and combined rates, nexus thresholds, SaaS taxability |
| `ca_provincial_tax` | 13 | Canadian GST/HST/PST/RST/QST by province and territory |
| `iban_rules` | 4 | IBAN rules for the sample countries that use IBAN (DE, FR, GB, NL), with SEPA flags |
| `iso_currencies` | 8 | ISO 4217 currencies of the sample countries |
| `kr_bank_codes` | 54 | Korean KFTC financial institution codes |
| `holiday_calendars` | 104 | Calendar metadata (time zone, weekend days) for the 10 countries and their subdivisions |
| `holidays_2025_2030` | 7,705 | Public, bank and observance holidays 2025–2030, national and subdivision calendars |

`data/json/` contains UTF-8 JSON arrays. `data/csv/` contains the same tables as Excel-ready CSV (UTF-8 with BOM, CRLF).

## Quick start — Node.js / TypeScript

```bash
node examples/quickstart.mjs
```

```js
import { lookupVatRate, validateIban, addBusinessDays } from "./examples/quickstart.mjs";

console.log(lookupVatRate("DE", "books").applied_rate);          // 7
console.log(validateIban("DE89 3704 0044 0532 0130 00").valid);  // true
console.log(addBusinessDays("KR", "2026-02-13", 3));          // "2026-02-23"
```

The example file runs its demo when executed directly and exports `lookupVatRate()`, `validateIban()`, `addBusinessDays()` and `isPublicHoliday()`. TypeScript users can add JSDoc types or consume the JSON directly.

## Quick start — Python

```bash
python3 examples/quickstart.py
```

The Python example loads the sample JSON, validates IBANs with MOD-97, adds business days on a country calendar, and loads the CSV files into an in-memory SQLite database.

## Full kit vs. sample

| | Free sample | Full kit ($39) |
|---|---|---|
| VAT/GST countries | 10 | 160 |
| IBAN countries | 4 | 89 |
| ISO 4217 currencies | 8 | 178 |
| Holiday calendars | 10 countries | 57 countries / 244 subdivisions (26,609 rows) |
| SWIFT/BIC, US ABA, card issuer BINs, makeup workdays | — | included |
| SQLite database | build from CSV (example included) | included, indexed |
| Offline SDK | short examples | TypeScript (ESM + `.d.ts`) and Python packages with `validateIban`, `validateLuhnCard`, `lookupVatRate`, `lookupUsSalesTax`, `calculateBusinessDays`, `isPublicHoliday` |
| JSON Schemas, data dictionary, commercial license | — | included |

## License

The sample data in this repository is provided free for evaluation and development. The full kit is sold under a commercial license. Reference data only — verify against the competent authority before filings or payments. Not tax, legal or financial advice.
