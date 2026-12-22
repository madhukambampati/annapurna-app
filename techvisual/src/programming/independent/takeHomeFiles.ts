// The learner downloads these static files. No Python code runs on the site.
const starter = `"""One fictional grocery item. Whole rupees. Python 3.12+."""
from contextlib import closing
import sqlite3


def amount_due(qty, price):
    """Return the final bill as an integer. See README.md for the rules."""
    raise NotImplementedError("Write the price calculation first")


def decide(db, ticket, qty, price):
    """Return the original or new amount due. Raise ValueError for a refusal.

    Helpers below:
      receipt(db, ticket) -> (old_qty, old_price, old_due) or None
      stock(db) -> number of units left
      record(db, ticket, qty, price, due) -> saves both changes
    """
    raise NotImplementedError("Handle a retry and a new sale")


def prepare(path):
    """Open a new shop with five units. Never refill it on restart."""
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS inventory(
            row_id INTEGER PRIMARY KEY, units INTEGER NOT NULL CHECK(units >= 0))""")
        db.execute("INSERT OR IGNORE INTO inventory VALUES (1, 5)")
        db.execute("""CREATE TABLE IF NOT EXISTS receipts(
            ticket TEXT PRIMARY KEY, qty INTEGER, price INTEGER, due INTEGER)""")


def receipt(db, ticket):
    return db.execute(
        "SELECT qty, price, due FROM receipts WHERE ticket = ?", (ticket,)
    ).fetchone()


def stock(db):
    return db.execute("SELECT units FROM inventory WHERE row_id = 1").fetchone()[0]


def record(db, ticket, qty, price, due):
    db.execute("UPDATE inventory SET units = units - ? WHERE row_id = 1", (qty,))
    db.execute("INSERT INTO receipts VALUES (?, ?, ?, ?)", (ticket, qty, price, due))


def checkout(path, ticket, qty, price):
    if not isinstance(ticket, str) or not ticket.strip():
        raise ValueError("Give the sale a ticket number")
    if any(type(n) is not int or n < 1 or n > 10000 for n in (qty, price)):
        raise ValueError("Use a quantity and price from 1 to 10000")
    # Reserve the write before checking existing receipts or stock.
    # The connection context commits on success or rolls back on an exception.
    with closing(sqlite3.connect(path, autocommit=sqlite3.LEGACY_TRANSACTION_CONTROL)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        return decide(db, ticket, qty, price)


if __name__ == "__main__":
    from tempfile import TemporaryDirectory
    from pathlib import Path

    with TemporaryDirectory() as folder:
        shop = Path(folder) / "demo.db"
        prepare(shop)
        for ticket in ["A", "A", "B"]:
            due = checkout(shop, ticket, 2, 250)
            with closing(sqlite3.connect(shop)) as db:
                print(ticket, due, stock(db))
`;

const tests = `"""Run from the folder containing checkout.py with Python 3.12+."""
from contextlib import closing
from pathlib import Path
import sqlite3
import tempfile
import unittest
from checkout import amount_due, checkout, prepare, stock


class Pricing(unittest.TestCase):
    def test_below_threshold(self):
        self.assertEqual(amount_due(1, 499), 523)

    def test_discount_before_tax(self):
        self.assertEqual(amount_due(2, 250), 472)

    def test_discount_only_once(self):
        self.assertEqual(amount_due(4, 250), 997)


class Shop(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "shop.db"
        prepare(self.path)

    def state(self):
        with closing(sqlite3.connect(self.path)) as db:
            rows = db.execute("SELECT * FROM receipts ORDER BY ticket").fetchall()
            return stock(db), rows

    def test_sale_and_receipt(self):
        self.assertEqual(checkout(self.path, "A", 2, 250), 472)
        self.assertEqual(self.state(), (3, [("A", 2, 250, 472)]))

    def test_retry_after_restart_and_sellout(self):
        self.assertEqual(checkout(self.path, "A", 5, 100), 472)
        prepare(self.path)
        self.assertEqual(checkout(self.path, "A", 5, 100), 472)
        self.assertEqual(self.state(), (0, [("A", 5, 100, 472)]))

    def test_two_customers_can_buy_the_same_basket(self):
        for ticket in ["A", "B"]:
            self.assertEqual(checkout(self.path, ticket, 2, 250), 472)
        self.assertEqual(self.state(), (1, [("A", 2, 250, 472), ("B", 2, 250, 472)]))

    def test_changed_request(self):
        checkout(self.path, "A", 2, 250)
        for qty, price in [(1, 250), (2, 251)]:
            with self.assertRaises(ValueError):
                checkout(self.path, "A", qty, price)
            self.assertEqual(self.state(), (3, [("A", 2, 250, 472)]))

    def test_insufficient_stock(self):
        with self.assertRaises(ValueError):
            checkout(self.path, "A", 6, 100)
        self.assertEqual(self.state(), (5, []))

    def test_invalid_input(self):
        for qty in [0, -1, True, "2"]:
            with self.assertRaises(ValueError):
                checkout(self.path, "A", qty, 100)
        self.assertEqual(self.state(), (5, []))

    def test_failed_receipt_leaves_stock_intact(self):
        # This trigger makes SQLite refuse any new receipt in this test only.
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("""CREATE TRIGGER fail_receipt BEFORE INSERT ON receipts
                          BEGIN SELECT RAISE(ABORT, 'receipt unavailable'); END""")
        with self.assertRaises(sqlite3.IntegrityError):
            checkout(self.path, "A", 2, 250)
        self.assertEqual(self.state(), (5, []))


if __name__ == "__main__":
    unittest.main()
`;

const readme = `# A checkout that survives a lost reply

A cashier resends a grocery sale after the printer stops responding.
Can we return the same amount without selling the same goods twice?

## Run it
Use Python 3.12+ with sqlite3. No third-party packages.
Windows PowerShell: py -3 -m unittest -v test_checkout
macOS or Linux: python3 -m unittest -v test_checkout
Run checkout.py with the same Python launcher to see a demo in a temporary folder.

## Contract
One shop, one product, five units on opening. Prices are whole rupees.
These are fictional exercise rules. No real payments, customers or tax advice.
- amount_due(qty, price) returns an integer. Subtotal = quantity times unit price.
- Subtract 50 once when the subtotal reaches 500. Add 5% of the discounted
  amount, rounding the tax down to a whole rupee. Example: 500 - 50 + 22 = 472.
- A first sale uses a fresh ticket ID. Save its receipt and subtract stock
  together. Selling the final unit is allowed. Never sell more than remains.
- Return the saved amount on an exact retry, even after a restart or sellout.
- Raise ValueError for insufficient stock or a reused ID with a changed price
  or quantity. Refusal must leave the shop unchanged.
- Let database errors reach the caller so both writes roll back.

## Evidence to add before sharing
1. Replace this list with your solution notes and state which parts you wrote.
2. Draw the flow from cashier to checkout to inventory and receipts.
3. Paste your actual test output and one failing example before and after a fix.
4. Show a retry and a second real purchase with the same quantity and price.
5. Explain how the receipt and stock stay consistent if a write fails.
6. Add your own test for a changed business rule and document the result.
7. List remaining limits such as a busy database or an external card charge.
`;

export const takeHomeFiles = [
  { name: 'checkout.py', label: 'Starter', text: starter },
  { name: 'test_checkout.py', label: 'Tests', text: tests },
  { name: 'README.md', label: 'Portfolio brief', text: readme },
] as const;
