"""Quick start (Python 3.9+, standard library only) for the free 10-country sample.
Run from the repo root:  python3 examples/quickstart.py
"""
import csv
import datetime as dt
import json
import os
import re
import sqlite3

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "json")


def load(name):
    with open(os.path.join(DATA, name + ".json"), encoding="utf-8") as fh:
        return json.load(fh)


VAT = load("vat_gst_rates")
IBAN_RULES = load("iban_rules")
HOLIDAYS = load("holidays_2025_2030")
CALENDARS = load("holiday_calendars")


def lookup_vat_rate(country, category="standard"):
    row = next((r for r in VAT if r["country_code"] == country.upper()), None)
    if not row:
        return None
    return {"country": row["country_code"], "name": row["country_name"], "regime": row["tax_regime"],
            "standard_rate": row["standard_rate"], "category": category, "applied_rate": row["rate_" + category]}


def validate_iban(value):
    iban = re.sub(r"[\s-]+", "", str(value)).upper()
    rule = next((r for r in IBAN_RULES if r["country_code"] == iban[:2]), None)
    if not rule:
        return {"valid": False, "reason": "COUNTRY_NOT_IN_SAMPLE"}
    rearranged = iban[4:] + iban[:4]
    digits = "".join(ch if ch.isdigit() else str(ord(ch) - 55) for ch in rearranged)
    rem = int(digits) % 97 if digits.isdigit() else -1
    length_ok = len(iban) == rule["iban_length"]
    format_ok = length_ok and re.fullmatch(rule["bban_pattern"], iban[4:]) is not None
    return {"valid": length_ok and format_ok and rem == 1, "country": rule["country_name"],
            "sepa_member": rule["sepa_member"] == 1, "length_ok": length_ok, "checksum_ok": rem == 1}


def add_business_days(country, start, days):
    cc = country.upper()
    cal = next(c for c in CALENDARS if c["calendar_code"] == cc)
    weekend = set(cal["weekend_days"].split("|"))
    off = {h["date"] for h in HOLIDAYS if h["country_code"] == cc and h["region_code"] == "" and h["holiday_type"] in ("public", "bank")}
    d = dt.date.fromisoformat(start)
    left = days
    while left > 0:
        d += dt.timedelta(days=1)
        if d.strftime("%A") not in weekend and d.isoformat() not in off:
            left -= 1
    return d.isoformat()


def build_sqlite():
    """Load the sample CSV files into an in-memory SQLite database."""
    con = sqlite3.connect(":memory:")
    csv_dir = os.path.join(ROOT, "data", "csv")
    for fn in sorted(os.listdir(csv_dir)):
        table = fn[:-4]
        with open(os.path.join(csv_dir, fn), encoding="utf-8-sig", newline="") as fh:
            rows = list(csv.reader(fh))
        cols = rows[0]
        con.execute(f"CREATE TABLE {table} ({', '.join(c + ' TEXT' for c in cols)})")
        con.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(cols))})", rows[1:])
    return con


if __name__ == "__main__":
    print("DE books VAT:", lookup_vat_rate("DE", "books"))
    print("JP standard:", lookup_vat_rate("JP"))
    print("IBAN GB82 WEST 1234 5698 7654 32:", validate_iban("GB82 WEST 1234 5698 7654 32"))
    print("NL 2026-02-13 + 3 business days:", add_business_days("NL", "2026-02-13", 3))
    con = build_sqlite()
    for row in con.execute("SELECT country_code, standard_rate, rate_books FROM vat_gst_rates ORDER BY country_code"):
        print(row)
    n = con.execute("SELECT COUNT(*) FROM holidays_2025_2030 WHERE country_code='KR' AND region_code='' AND year='2026' AND holiday_type='public'").fetchone()[0]
    print("KR 2026 national public holidays:", n)
