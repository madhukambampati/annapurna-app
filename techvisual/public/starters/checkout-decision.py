"""TechVisual Data Scientist project. Synthetic counts from the checkout lab.

Run with Python 3. This starter reads no files and contacts no services.
One visitor gets one version and has one outcome. A payment failure therefore
cannot also be a purchase. The only missing records here are exits from B.
"""

from math import isclose, sqrt


# Each row contains a label followed by:
# assigned per version, orders A, orders B, errors A, errors B, missing B.
# Try adding a row with the values you observe at 2,000 visitors per version.
RUNS = [
    ("Pilot", 200, 43, 40, 0, 1, 0),
    ("Dropped exits", 10000, 1994, 2314, 97, 97, 1872),
    ("Payment fault", 10000, 1994, 2248, 97, 424, 0),
    ("Clean final", 10000, 1994, 2314, 97, 97, 0),
]


def analyse(n, orders_a, orders_b, errors_a, errors_b, missing_b):
    counts = (n, orders_a, orders_b, errors_a, errors_b, missing_b)
    if any(type(count) is not int or count < 0 for count in counts):
        raise ValueError("Use non-negative whole numbers for all counts.")
    if n not in (200, 2000, 10000):
        raise ValueError("Use 200, 2000 or 10000 assigned visitors per group.")
    if orders_a + errors_a > n or orders_b + errors_b + missing_b > n:
        raise ValueError("The outcomes exceed the assigned visitor count.")

    if missing_b:
        # Data quality comes first. Do not compute an interval on incomplete rows.
        return "Repair tracking", None

    # The lab counts payment failures separately for all assigned visitors.
    error_gap = 100 * (errors_b - errors_a) / n
    if min(orders_a, n - orders_a, orders_b, n - orders_b) < 10:
        raise ValueError("Too few buyers or non-buyers for this approximation.")

    a = orders_a / n
    b = orders_b / n
    gap = 100 * (b - a)
    # Approximate 95% interval for two independent groups of equal size.
    # Both the gap and the margin are in percentage points.
    margin = 100 * 1.96 * sqrt((a * (1 - a) + b * (1 - b)) / n)
    low, high = gap - margin, gap + margin
    if error_gap > 1:
        decision = "Fix payments"
    elif n < 10000 or low <= 0:
        decision = "Wait for evidence"
    else:
        decision = "Release B"
    return decision, (gap, low, high, error_gap)


def self_check():
    # Verify known cases independently of any edits to RUNS.
    assert analyse(200, 43, 40, 0, 1, 0)[0] == "Wait for evidence"
    assert analyse(10000, 1994, 2314, 97, 97, 1872) == ("Repair tracking", None)
    assert analyse(10000, 1994, 2248, 97, 424, 0)[0] == "Fix payments"
    decision, metrics = analyse(10000, 1994, 2314, 97, 97, 0)
    assert decision == "Release B"
    assert isclose(metrics[0], 3.20)
    assert round(metrics[1], 2) == 2.06 and round(metrics[2], 2) == 4.34
    # Test the decision boundaries with additional fictional counts.
    assert analyse(10000, 2000, 2400, 100, 200, 0)[0] == "Release B"
    assert analyse(10000, 2000, 2400, 100, 201, 0)[0] == "Fix payments"
    assert analyse(10000, 2000, 2000, 100, 100, 0)[0] == "Wait for evidence"
    assert analyse(2000, 400, 750, 10, 10, 0)[0] == "Wait for evidence"


if __name__ == "__main__":
    print("TechVisual simulation | pp = percentage points")
    if __debug__:
        self_check()
        print("Self-checks passed")
    for name, size, bought_a, bought_b, failed_a, failed_b, missing in RUNS:
        action, result = analyse(size, bought_a, bought_b, failed_a, failed_b, missing)
        print(f"\n{name} | {size:,} assigned per version | {action}")
        if result is None:
            print(f"B recorded {size - missing:,} visits. Investigate {missing:,} missing rows.")
            continue
        difference, lower, upper, error_change = result
        print(f"Purchase gap B minus A {difference:+.2f} pp")
        print(f"Approximate 95% interval [{lower:+.2f}, {upper:+.2f}] pp")
        print(f"Payment error gap {error_change:+.2f} pp")
