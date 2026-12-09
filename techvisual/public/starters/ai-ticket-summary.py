"""Count synthetic support tickets by priority using Python's standard library.

Try: python ai-ticket-summary.py
Try instead with an empty file containing []: python ai-ticket-summary.py tickets.json
Then add a record with no priority and one with an unknown priority.
"""

import argparse
import json
from pathlib import Path

PRIORITIES = ("low", "normal", "urgent")
SAMPLE = [
    {"id": "T-101", "priority": "urgent"},
    {"id": "T-102", "priority": "normal"},
    {"id": "T-103", "priority": "urgent"},
    {"id": "T-104"},
]


def summarize(records):
    """Treat missing or unrecognized priorities as unspecified."""
    if not isinstance(records, list):
        raise ValueError("Expected a JSON list of tickets.")

    counts = dict.fromkeys(PRIORITIES, 0)
    counts["unspecified"] = 0
    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Each ticket must be a JSON object.")
        priority = record.get("priority")
        if priority not in PRIORITIES:
            priority = "unspecified"
        counts[priority] += 1
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", nargs="?", type=Path, help="Optional JSON file with synthetic records")
    args = parser.parse_args()
    try:
        records = SAMPLE if args.input is None else json.loads(args.input.read_text(encoding="utf-8"))
        counts = summarize(records)
    except (OSError, ValueError) as error:
        parser.exit(1, f"Cannot read tickets: {error}\n")
    print(json.dumps(counts, indent=2))


if __name__ == "__main__":
    main()
