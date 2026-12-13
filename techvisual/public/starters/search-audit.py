"""TechVisual | Count inspected records. Sorting and validation are separate."""


def search(values, key, binary):
    """Binary mode requires ascending order. A broken example follows below."""
    low, high = 0, len(values) - 1
    seen = []
    while low <= high:
        index = (low + high) // 2 if binary else low
        value = values[index]
        seen.append(value)
        if value == key:
            return index, seen
        if binary and value > key:
            high = index - 1
        else:
            low = index + 1
    return None, seen


if __name__ == "__main__":
    imported = [4, 42, 7, 11, 18, 23, 31]
    print("Deliberately invalid binary input:", search(imported, 42, True))
    assert search(imported, 42, True)[0] is None
    assert search(imported, 42, False)[0] == 1
    ordered = sorted(imported)
    for key in (42, 4, 99):
        for binary in (False, True):
            slot, trace = search(ordered, key, binary)
            print(key, "binary" if binary else "linear", "slot", slot,
                  "checks", len(trace), "visited", trace)
            assert (slot is not None) == (key in ordered)
            if slot is not None:
                assert ordered[slot] == key
