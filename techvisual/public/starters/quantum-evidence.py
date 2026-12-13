"""TechVisual | Analyse counts from the local circuit lab. No hardware calls."""


def compare(counts, error):
    if len(counts) != 4 or any(type(n) is not int or n < 0 for n in counts):
        raise ValueError("Enter four non-negative integer counts in order 00, 01, 10, 11.")
    if sum(counts) != 1000 or not 0 <= error <= 1:
        raise ValueError("Use 1,000 shots and a probability between 0 and 1.")
    # An ideal pair matches. Exactly one of two independent readout flips
    # changes it into a mismatch. Two flips preserve agreement.
    expected = 2 * error * (1 - error)
    observed = (counts[1] + counts[2]) / sum(counts)
    print(f"Predicted mismatch rate {expected:.1%}, recorded {observed:.1%}")


if __name__ == "__main__":
    print("Illustrative counts only. Replace both rows with your lab results.")
    compare([491, 0, 0, 509], 0)
    compare([408, 88, 95, 409], 0.10)
