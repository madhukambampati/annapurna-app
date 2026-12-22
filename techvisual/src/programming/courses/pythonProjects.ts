import type { PracticeProject } from './model';

export const pythonProjects: PracticeProject[] = [
  {
    id: 'calculator',
    title: 'Build a calculator for a packing desk',
    brief: 'A packing desk needs four operations for small whole counts. Write calculate(left, op, right). Keep the original order for subtraction and use normal division so the desk can see a fraction. Return None for an unsupported operator, division by zero or a count that is not an integer.',
    preparation: [
      'Start with calculate(8, "-", 3) on paper. The first number is the starting stock. The operator is a short piece of text that tells you which arithmetic rule to use. The result should be 5.',
      'In calculator.py, replace the line that raises NotImplementedError. Keep the new lines indented inside calculate. The print lines at the end let you run examples without typing anything.',
      'Check type(left) is int and type(right) is int. This excludes text, decimal values and True or False. Return None for an invalid count. None means no result. A valid calculation can still give zero.',
      'Compare op with each quoted symbol using ==. Start with "+" and return left + right. Add separate cases for "-", "*" and "/". Use / for a fraction and check the right number before dividing.',
      'Return None for any other symbol. Treat the operator only as a choice among these four rules. Use explicit comparisons so a typed expression cannot turn into a command.',
    ],
    filename: 'calculator.py',
    starter: [
      'def calculate(left, op, right):',
      '    # Accept two integers and one of the four supported symbols.',
      '    # Return the answer, or None when this operation is invalid.',
      '    raise NotImplementedError("Choose the arithmetic rule")',
      '',
      '',
      'if __name__ == "__main__":',
      '    print(calculate(12, "+", 3))',
      '    print(calculate(12, "-", 3))',
      '    print(calculate(12, "*", 3))',
      '    print(calculate(7, "/", 2))',
      '    print(calculate(7, "/", 0))',
    ].join('\n'),
    checks: [
      'Run calculator.py. Expect 15, 9, 36, 3.5 and None on separate lines.',
      'Change the subtraction to 3 minus 12. Expect -9. Reversing the numbers changes the result.',
      'Check 0 divided by 4 and 4 divided by 0. The first gives 0.0 and the second gives None.',
      'Try the operator "**" and the text "12" in place of the first number. Both calls should return None.',
    ],
    stretch: 'Add % to find how many items remain after filling equal boxes. Check both a full set of boxes and a box size of zero.',
    tests: `import unittest
from calculator import calculate


class CalculatorTests(unittest.TestCase):
    def test_add_and_multiply(self):
        self.assertEqual(calculate(12, "+", 3), 15)
        self.assertEqual(calculate(12, "*", 3), 36)

    def test_subtract_in_order(self):
        self.assertEqual(calculate(3, "-", 12), -9)
        self.assertEqual(calculate(4, "-", 4), 0)

    def test_division(self):
        self.assertEqual(calculate(7, "/", 2), 3.5)
        self.assertEqual(calculate(0, "/", 4), 0)
        self.assertIsNone(calculate(4, "/", 0))

    def test_unknown_symbol(self):
        self.assertIsNone(calculate(2, "**", 3))

    def test_wrong_input_type(self):
        for bad in ("12", True, 2.5, None):
            self.assertIsNone(calculate(bad, "+", 2))
            self.assertIsNone(calculate(2, "-", bad))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`,
  },
  {
    id: 'guessing-game',
    title: 'Build a number guessing game for a team break',
    brief: 'A player has three valid guesses to find a hidden whole number from 1 to 10. Invalid entries cost no turns. Give a hint after each miss and stop on a win or the last turn. A fixed practice round makes a mistake easy to repeat.',
    preparation: [
      'The starter supplies the game loop. A loop repeats the same instructions. The function judge handles just one guess. It receives a secret integer from 1 to 10 and the text the player typed.',
      'Replace the line that raises NotImplementedError. Use int(text) inside try to read a whole number. Catch ValueError and return "Invalid" for text like "tea". Return the same label if the number falls outside 1 to 10.',
      'Imagine the secret is 6. For a guess of 4, return "Higher" so the player knows which way to move. For 8, return "Lower". For 6, return "Correct". The spelling matters because the loop reads these labels.',
      'In play, the counter starts at zero. continue skips the rest of the current turn after an invalid guess. Each valid guess adds one. return ends the game immediately.',
      'In the sample, iter makes a source of guesses and next takes the next one. The short function lambda: next(guesses) lets play request one guess at a time. In the live round, input supplies each guess instead.',
      'Run the fixed examples first. Then run python3 guessing_game.py --play or py -3 guessing_game.py --play on Windows. The --play option asks for a live round. randint(1, 10) chooses the secret once before play starts.',
    ],
    filename: 'guessing_game.py',
    starter: [
      'import sys',
      'from random import randint',
      '',
      '',
      'def judge(secret, text):',
      '    # Return one of "Invalid", "Higher", "Lower" or "Correct".',
      '    raise NotImplementedError("Read and compare the guess")',
      '',
      '',
      'def play(secret, read_guess):',
      '    used = 0',
      '    while used < 3:',
      '        hint = judge(secret, read_guess())',
      '        print(hint)',
      '        if hint == "Invalid":',
      '            continue',
      '        used += 1',
      '        if hint == "Correct":',
      '            return "Won"',
      '    return "Out of turns"',
      '',
      '',
      'if __name__ == "__main__":',
      '    if "--play" in sys.argv:',
      '        print(play(randint(1, 10), lambda: input("Guess 1 to 10: ")))',
      '    else:',
      '        guesses = iter(["tea", "4", "8", "6"])',
      '        print(play(6, lambda: next(guesses)))',
    ].join('\n'),
    checks: [
      'Run the fixed practice round. Expect Invalid, Higher, Lower, Correct and Won on separate lines.',
      'Set the practice guesses to ["1", "2", "3", "6"] with secret 6. Expect three Higher hints and Out of turns. The fourth guess is never read.',
      'Set the guesses to ["0", "11", "6"]. Expect two Invalid messages followed by Correct and Won.',
      'Call judge(1, "1") and judge(10, "10"). Both endpoints must return Correct.',
    ],
    stretch: 'Allow a player to choose the maximum number of turns. Add a test where the winning guess comes on exactly the last valid turn.',
    tests: `import unittest
from contextlib import redirect_stdout
from io import StringIO
from guessing_game import judge, play


def round_result(secret, entries):
    entries = iter(entries)
    printed = StringIO()
    with redirect_stdout(printed):
        result = play(secret, lambda: next(entries))
    return result, printed.getvalue().splitlines()


class GuessTests(unittest.TestCase):
    def test_boundaries(self):
        self.assertEqual(judge(1, "1"), "Correct")
        self.assertEqual(judge(10, "10"), "Correct")

    def test_bad_entries(self):
        for text in ("tea", "", "1.5", "0", "11"):
            self.assertEqual(judge(6, text), "Invalid")

    def test_win_on_final_valid_turn(self):
        result = round_result(6, ["tea", "4", "8", "6"])
        self.assertEqual(result, ("Won", ["Invalid", "Higher", "Lower", "Correct"]))

    def test_stop_after_win(self):
        self.assertEqual(round_result(2, ["2"]), ("Won", ["Correct"]))

    def test_no_fourth_turn(self):
        result = round_result(6, ["1", "2", "3", "6"])
        self.assertEqual(result, ("Out of turns", ["Higher"] * 3))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`,
  },
  {
    id: 'expense-tracker',
    title: 'Build an expense tracker for a delivery route',
    brief: 'A driver has a daily allowance. Every receipt uses a category and a cost in whole cents. Track the balance after each purchase and show the first receipt that takes the balance below zero. Include every purchase, even after the allowance runs out.',
    preparation: [
      'Start with 500 cents. After a 300-cent purchase you have 200. Spending another 200 leaves exactly zero. A further 25-cent purchase takes you over budget for the first time, on receipt 3.',
      'Read the supplied list as pairs of category and cost. A dictionary keeps one total per category. The starter gives you a nonnegative integer budget and valid pairs with positive integer cents.',
      'Replace the line that raises NotImplementedError. Use for number, (category, cost) in enumerate(receipts, start=1): to give each receipt a number, starting at one. Indent the instructions for each receipt.',
      'Subtract cost from remaining. For the category total, totals.get(category, 0) reads its previous amount, using zero if this is the first receipt for that category. Add the cost and store the result at totals[category].',
      'When remaining < 0 and first_over is None, record the current receipt number. None means no overspend so far. Keep processing the following receipts. Return the three values after the loop.',
    ],
    filename: 'expense_tracker.py',
    starter: [
      'def track(budget, receipts):',
      '    remaining = budget',
      '    totals = {}',
      '    first_over = None',
      '    # Keep every purchase and remember the first negative balance.',
      '    raise NotImplementedError("Process each receipt in order")',
      '    return totals, remaining, first_over',
      '',
      '',
      'if __name__ == "__main__":',
      '    day = [("Fuel", 300), ("Toll", 200), ("Fuel", 25), ("Toll", 10)]',
      '    print(track(500, day))',
    ].join('\n'),
    checks: [
      'Run the sample. Expect Fuel 325, Toll 210, a remaining balance of -35 and receipt 3 as the first overspend.',
      'Keep only the first two receipts. Expect a balance of 0 and None for the first overspend.',
      'Try track(500, []). Expect ({}, 500, None).',
      'Set the budget to 0 and use two identical 50-cent Fuel receipts. Expect Fuel 100, a balance of -100 and first overspend 1.',
    ],
    stretch: 'Add a running balance list for the driver. For the original sample verify [200, 0, -25, -35]. Explain why deleting a repeated amount could hide a genuine purchase.',
    tests: `import unittest
from expense_tracker import track


class ExpenseTests(unittest.TestCase):
    def test_categories_and_first_overspend(self):
        day = [("Fuel", 300), ("Toll", 200), ("Fuel", 25), ("Toll", 10)]
        self.assertEqual(track(500, day), ({"Fuel": 325, "Toll": 210}, -35, 3))

    def test_exact_budget(self):
        self.assertEqual(track(200, [("Toll", 200)]), ({"Toll": 200}, 0, None))

    def test_empty_day(self):
        self.assertEqual(track(500, []), ({}, 500, None))

    def test_repeated_amounts_count_separately(self):
        self.assertEqual(track(0, [("Fuel", 50)] * 2), ({"Fuel": 100}, -100, 1))

    def test_each_day_starts_fresh(self):
        track(10, [("Fuel", 20)])
        self.assertEqual(track(100, [("Toll", 1)]), ({"Toll": 1}, 99, None))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`,
  },
  {
    id: 'file-organiser',
    title: 'Plan a file organiser for a delivery inbox',
    brief: 'Build a dry run, a preview of where files would go. Group fictional filenames by their final extension. Keep the original names and their order inside each group. Work with the supplied text only. Never open, create or move real files.',
    preparation: [
      'An extension is the ending after the last dot. In delivery.final.PDF the final ending is PDF. This exercise sorts names by their spelling. It cannot tell you what a file contains.',
      'Replace the line that raises NotImplementedError. Start by creating an empty dictionary. Loop over the list of simple filenames. Each name is a label like stop.jpg, with no folder path.',
      'Use base, dot, suffix = name.rpartition("."). This splits at the last dot. When there is no dot, dot is empty. A leading dot alone gives an empty base. A final dot gives an empty suffix. Send all three situations to Review.',
      'Use suffix.casefold() to compare extensions without worrying about upper and lower case. Look up the folder using FOLDERS.get(key, "Review"). Leave name itself unchanged.',
      'For each new folder, create an empty list at that key. Use append(name) to add one entry. Include repeated entries so a reviewer can spot collisions. Return only groups with at least one item.',
    ],
    filename: 'file_organiser.py',
    starter: [
      'FOLDERS = {"pdf": "Documents", "jpg": "Photos", "png": "Photos"}',
      '',
      '',
      'def plan(names):',
      '    # Group the supplied text only. No disk access is needed.',
      '    raise NotImplementedError("Choose a folder for each name")',
      '',
      '',
      'if __name__ == "__main__":',
      '    inbox = ["stop.JPG", "delivery.final.PDF", "door.png", "readme"]',
      '    print(plan(inbox))',
    ].join('\n'),
    checks: [
      'Run the sample. Expect Photos with stop.JPG and door.png in that order, Documents with delivery.final.PDF, and Review with readme.',
      'Use [".pdf", "draft.", "plan.txt"]. Expect all three names in Review.',
      'Use ["sign.png", "sign.png"]. Expect two entries under Photos and no empty groups.',
      'Try an empty inbox. Expect {}. Verify the input list stays unchanged after each run.',
    ],
    stretch: 'Report names that would collide if the destination ignored letter case. Test ["A.jpg", "a.JPG"] and keep the exercise entirely in memory.',
    tests: `import unittest
from file_organiser import plan


class OrganiserTests(unittest.TestCase):
    def test_case_and_multiple_dots(self):
        names = ["stop.JPG", "delivery.final.PDF", "door.png", "readme"]
        self.assertEqual(plan(names), {
            "Photos": ["stop.JPG", "door.png"],
            "Documents": ["delivery.final.PDF"],
            "Review": ["readme"],
        })

    def test_unknown_or_incomplete(self):
        names = [".pdf", "draft.", "plan.txt", "no_extension"]
        self.assertEqual(plan(names), {"Review": names})

    def test_repeats_and_order(self):
        names = ["b.png", "a.jpg", "b.png"]
        self.assertEqual(plan(names), {"Photos": ["b.png", "a.jpg", "b.png"]})

    def test_empty(self):
        self.assertEqual(plan([]), {})

    def test_preserve_input(self):
        names = ["B.PDF", "a.jpg"]
        original = names.copy()
        plan(names)
        self.assertEqual(names, original)


if __name__ == "__main__":
    unittest.main(verbosity=2)
`,
  },
  {
    id: 'weather-api',
    title: 'Build a weather API app for a courier',
    brief: 'A courier wants a temperature in whole degrees Celsius before leaving. Build a real Python request object, then give it to a local function that imitates a weather service. The sample readings are fictional. The app needs no internet connection, account or API key.',
    preparation: [
      'An API is a way for programs to exchange information. This service expects one city name and replies with a status number and a text body. A status of 200 means a successful response. The body still needs checking.',
      'Read request_for first. urlencode turns a dictionary into a query such as city=North+Bay. It also protects an & inside a name from becoming a second field. Request describes a GET, a request to read information. Constructing it sends nothing.',
      'The supplied sample_service reads the query and returns fixed responses. urlsplit separates the query from the address and parse_qs reads each field as a list. The address ends in .invalid. Keep the exercise offline. Pass the request to the supplied service function only.',
      'In weather, replace the line that raises NotImplementedError. Call service(request_for(city)) once inside try and unpack the pair into status and body. Return None for a TimeoutError or any status other than 200.',
      'Read the text with json.loads(body). Return None for json.JSONDecodeError. Confirm isinstance(data, dict) before using data.get("celsius"). Only accept type(value) is int. Zero and negative values are valid. Return None for missing or invalid readings.',
      'The starter prints the result with the city. None means there is no dependable reading. The extra tests supply other local services through the same parameter to check unusual responses.',
    ],
    filename: 'weather_api.py',
    starter: [
      'import json',
      'from urllib.parse import parse_qs, urlencode, urlsplit',
      'from urllib.request import Request',
      '',
      '',
      'def request_for(city):',
      '    query = urlencode({"city": city})',
      '    return Request("https://weather.invalid/current?" + query, method="GET")',
      '',
      '',
      'def sample_service(request):',
      '    fields = parse_qs(urlsplit(request.full_url).query)',
      '    city = fields["city"][0]',
      '    if city == "Hill End":',
      '        raise TimeoutError("Simulated delay")',
      '    if city == "South Port":',
      '        return 200, "unreadable"',
      '    readings = {"North Bay": 0, "West Gate": -3}',
      '    if city not in readings:',
      '        return 404, "{}"',
      '    return 200, json.dumps({"celsius": readings[city]})',
      '',
      '',
      'def weather(city, service):',
      '    # Use the supplied local service. Never send a network request.',
      '    raise NotImplementedError("Check the response and extract the reading")',
      '',
      '',
      'if __name__ == "__main__":',
      '    for name in ["North Bay", "West Gate", "Hill End", "South Port", "East"]:',
      '        print(name, weather(name, sample_service))',
    ].join('\n'),
    checks: [
      'Run the sample. Expect North Bay 0 and West Gate -3. A freezing temperature is a valid reading.',
      'Check Hill End, South Port and East. Expect None for each. Identify the timeout, unreadable response and unknown city in the supplied service.',
      'Try a status of 200 with a body of {} and then a body of {"celsius": true}. Expect None for both.',
      'Run the request test with Rock & Sea. The local service must receive exactly one GET with that whole city as a single value.',
    ],
    stretch: 'Keep the original weather function and add a separate status report that explains whether a missing reading came from a timeout, a rejected request or unreadable data. Test all three with local responses.',
    tests: `import unittest
from urllib.parse import parse_qs, urlsplit
from weather_api import sample_service, weather


class WeatherTests(unittest.TestCase):
    def test_zero_and_negative(self):
        self.assertEqual(weather("North Bay", sample_service), 0)
        self.assertEqual(weather("West Gate", sample_service), -3)

    def test_error_responses(self):
        for city in ("Hill End", "South Port", "East"):
            self.assertIsNone(weather(city, sample_service))

    def test_failed_status_overrides_body(self):
        self.assertIsNone(weather("A", lambda req: (503, '{"celsius": 25}')))

    def test_missing_or_invalid_reading(self):
        for body in ("{}", "[]", "null", '{"celsius": true}', '{"celsius": "4"}'):
            self.assertIsNone(weather("A", lambda req: (200, body)))

    def test_get_with_one_encoded_city(self):
        calls = []

        def local_service(request):
            address = urlsplit(request.full_url)
            self.assertEqual(request.get_method(), "GET")
            self.assertEqual(address.hostname, "weather.invalid")
            self.assertEqual(address.path, "/current")
            calls.append(parse_qs(address.query))
            return 200, '{"celsius": 18}'

        self.assertEqual(weather("Rock & Sea", local_service), 18)
        self.assertEqual(calls, [{"city": ["Rock & Sea"]}])


if __name__ == "__main__":
    unittest.main(verbosity=2)
`,
  },
];
