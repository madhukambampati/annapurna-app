"""TechVisual | Run a local dispatch drill. Only use fictional ticket IDs."""
import heapq


def dispatch(arrivals):
    waiting = []
    for arrival, (ticket, priority) in enumerate(arrivals):
        # A unique arrival number breaks ties before the ID is compared.
        heapq.heappush(waiting, (priority, arrival, ticket))
    order = []
    while waiting:
        priority, arrival, ticket = heapq.heappop(waiting)
        order.append(ticket)
    return order


if __name__ == "__main__":
    tickets = [("A", 3), ("Z", 1), ("B", 1)]
    print("Arrival order:", [ticket for ticket, _ in tickets])
    print("Priority order:", dispatch(tickets))
    assert dispatch(tickets) == ["Z", "B", "A"]
    assert dispatch([]) == []
    # Try adding a ticket. Predict the new order before running this again.
