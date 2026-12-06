from merge import merge, q

merge('api-testing', {
 'objectives': [
  'Describe the parts of an HTTP request and response that an API test checks.',
  'Write tests in arrange, act, assert form with assertions on status, schema and business rules.',
  'Distinguish weak, strong and brittle assertions and explain the effect of each.',
  'Design negative tests for authentication, validation and missing resources.',
 ],
 'problem': {'paragraphs': [
  'A checkout API returns 200 OK in every test run, and the team ships. In production, mobile users cannot pay: a release renamed the field total to totalAmount, and no test looked inside the response body.',
  'UI tests catch some of these problems, but they are slow and fragile. API tests check the contract directly, run in seconds and point straight to the broken endpoint, which is why most automation strategies put many of them under a smaller number of UI tests.',
 ]},
 'config': {'intro': 'Examples of API tests with two popular tools. Both send real HTTP requests and assert on the response.', 'examples': [
  {'title': 'Playwright (TypeScript) API test', 'language': 'typescript', 'code': "import { test, expect } from '@playwright/test';\n\ntest('creates an order with the right total', async ({ request }) => {\n  // Arrange\n  const order = { items: [{ sku: 'BOOK-1', qty: 2, price: 12.5 }] };\n\n  // Act\n  const res = await request.post('/api/orders', {\n    data: order,\n    headers: { Authorization: `Bearer ${process.env.TEST_TOKEN}` },\n  });\n\n  // Assert\n  expect(res.status()).toBe(201);\n  const body = await res.json();\n  expect(body).toMatchObject({ status: 'pending', total: 25 });\n  expect(typeof body.id).toBe('string');\n});\n\ntest('rejects a request without a token', async ({ request }) => {\n  const res = await request.post('/api/orders', { data: { items: [] } });\n  expect(res.status()).toBe(401);\n});", 'explanation': 'The first test checks the status, a business rule (the total) and a field type. The second is a negative test: without credentials the API must refuse with 401. The token comes from an environment variable, never from the test code.'},
  {'title': 'REST Assured (Java) with JSON schema validation', 'language': 'java', 'code': 'given()\n    .baseUri("https://api.test.example")\n    .header("Authorization", "Bearer " + System.getenv("TEST_TOKEN"))\n.when()\n    .get("/users/42")\n.then()\n    .statusCode(200)\n    .body("id", equalTo(42))\n    .body("email", containsString("@"))\n    .body(matchesJsonSchemaInClasspath("schemas/user.json"))\n    .time(lessThan(1500L));', 'explanation': 'given / when / then maps to arrange / act / assert. The JSON schema check catches missing or retyped fields in one assertion; the response-time limit is generous to avoid flaky failures.'},
 ]},
 'mistakes': [
  {'mistake': 'Only asserting the status code.', 'fix': 'Also check required fields, types (a schema helps) and at least one business rule per endpoint.'},
  {'mistake': 'Tests that depend on each other or on shared data created by another test.', 'fix': 'Each test creates the data it needs (or uses a known fixture) and cleans up, so tests can run alone and in any order.'},
  {'mistake': 'Comparing the whole response body, including timestamps and generated IDs.', 'fix': 'Assert the fields that matter and match dynamic values by type or pattern.'},
  {'mistake': 'Testing only the happy path.', 'fix': 'Add negative tests: missing or invalid token (401/403), invalid input (400/422), unknown resource (404) and boundary values.'},
 ],
 'troubleshooting': [
  {'symptom': 'A test passes locally but fails in CI with 401.', 'cause': 'The CI environment has no token, an expired token, or a different base URL.', 'check': 'Print (without the secret) whether the variable is set and which base URL the test uses.', 'fix': 'Configure the secret in the CI secret store and refresh tokens per run.'},
  {'symptom': 'A test fails randomly about one run in ten.', 'cause': 'Timing (asserting before an asynchronous job finishes), shared data or strict response-time limits.', 'check': 'Run the test alone and in a loop; read the failing assertion and timestamps.', 'fix': 'Poll for the expected state with a timeout, isolate test data, and relax time limits for functional tests.'},
  {'symptom': 'Status is 200 but the client breaks.', 'cause': 'The response shape changed (renamed or retyped field).', 'check': 'Compare the actual body with the documented contract or OpenAPI schema.', 'fix': 'Add schema validation or contract tests so shape changes fail the build.'},
 ],
 'workplace': {'paragraphs': [
  'QA automation engineers and SDETs write API suites with tools such as Playwright, REST Assured, Postman/Newman, Karate or pytest with requests, and run them on every pull request in CI.',
  'In sprint work, API tests are often written before the UI exists, from the OpenAPI specification, and failures are reported with the exact request, response and environment so developers can reproduce them.',
 ]},
 'quiz': [
  q('api-weak', 'A test only checks that the status code is 200. What can it miss?', ['Nothing important', 'Missing fields, wrong types and wrong values in the body', 'Whether the server is running', 'Whether the URL is correct'], 1, 'Status 200 says the server handled the request, not that the body is right. Body and business-rule assertions catch contract and logic bugs.'),
  q('api-401', 'Which status code should a protected endpoint return when no credentials are sent?', ['200', '401', '404', '500'], 1, '401 Unauthorized means authentication is missing or invalid. 403 means authenticated but not allowed.'),
  q('api-aaa', 'In arrange, act, assert, what is the act step?', ['Preparing test data', 'Sending the request', 'Checking the response', 'Deleting the test data'], 1, 'Arrange prepares data and credentials, act sends the request, assert checks the result.'),
  q('api-flaky', 'Which assertions tend to make tests flaky? (Select all that apply.)', ['Response time under 50 ms', 'Exact match on a generated timestamp', 'The id field is a string', 'Status code is 201 after creating a resource'], [0, 1], 'Very tight time limits and exact matches on values that change each run fail randomly. Type and status checks are stable.'),
  q('api-negative', 'Why add negative tests (invalid input, missing auth)?', ['To make the suite slower', 'Because real clients send bad requests, and the API must reject them safely and clearly', 'They are only needed for UI tests', 'To test the network'], 1, 'APIs face malformed and malicious input. Negative tests confirm validation and security rules and that errors are clear (400, 401, 404) instead of 500.'),
 ],
 'assignment': {'task': 'Write a small API test suite against a free public practice API or a local mock server.', 'steps': [
  'Pick three endpoints and write one happy-path test each with status, field and type assertions.',
  'Add at least three negative tests (invalid input, unknown resource, missing auth if supported).',
  'Make tests independent: each creates or selects its own data.',
  'Run the suite three times in a row and confirm the results are identical.',
 ], 'doneWhen': ['Every test checks more than the status code.', 'The suite passes three runs in a row with no random failures.']},
 'summary': [
  'API tests send real requests and check status, body, headers and business rules.',
  'Arrange, act, assert keeps tests readable and focused.',
  'Weak assertions miss bugs; brittle assertions cause flaky tests.',
  'Negative tests confirm the API rejects bad input and unauthorised requests correctly.',
 ],
 'simplifications': [
  {'simplified': 'The practice API is in-memory and always responds instantly.', 'reality': 'Real APIs have network latency, rate limits, asynchronous processing and shared test environments with other teams\' data.'},
 ],
 'references': [
  {'title': 'Playwright docs: API testing', 'url': 'https://playwright.dev/docs/api-testing'},
  {'title': 'MDN: HTTP response status codes', 'url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status'},
  {'title': 'REST Assured usage guide', 'url': 'https://github.com/rest-assured/rest-assured/wiki/Usage'},
  {'title': 'OpenAPI Specification', 'url': 'https://spec.openapis.org/oas/latest.html'},
 ],
})

merge('classes-and-objects', {
 'objectives': [
  'Explain the difference between a class and an object.',
  'Predict what happens when two variables refer to the same object.',
  'Describe encapsulation, abstraction, inheritance and polymorphism with an example.',
  'Write a small class that protects its own rules.',
 ],
 'problem': {'paragraphs': [
  'A banking program stores balances in a global list that any function can change. One bug sets a balance to minus 500, and nobody can tell which of forty functions did it.',
  'Classes group data with the code that is allowed to change it. If only withdraw() can lower a balance, and withdraw() refuses to go below zero, that whole category of bug disappears.',
 ]},
 'config': {'intro': 'The same account class in two languages. Notice the private field and the methods that enforce the rule.', 'examples': [
  {'title': 'Java', 'language': 'java', 'code': 'public class Account {\n    private final String owner;\n    private long balanceCents;\n\n    public Account(String owner) {\n        this.owner = owner;\n    }\n\n    public void deposit(long cents) {\n        if (cents <= 0) throw new IllegalArgumentException("amount must be positive");\n        balanceCents += cents;\n    }\n\n    public void withdraw(long cents) {\n        if (cents > balanceCents) throw new IllegalStateException("insufficient funds");\n        balanceCents -= cents;\n    }\n\n    public long getBalanceCents() { return balanceCents; }\n}\n\nAccount a = new Account("Asha");\nAccount b = a;          // same object, two references\nb.deposit(1000);\nSystem.out.println(a.getBalanceCents()); // 1000', 'explanation': 'balanceCents is private, so other code can only change it through deposit and withdraw, which check the rules. Money is stored as whole cents to avoid floating-point rounding. b = a copies the reference, so a sees the deposit made through b.'},
  {'title': 'Python', 'language': 'python', 'code': 'class Account:\n    def __init__(self, owner: str):\n        self.owner = owner\n        self._balance_cents = 0   # leading underscore: internal by convention\n\n    def deposit(self, cents: int) -> None:\n        if cents <= 0:\n            raise ValueError("amount must be positive")\n        self._balance_cents += cents\n\n    def withdraw(self, cents: int) -> None:\n        if cents > self._balance_cents:\n            raise ValueError("insufficient funds")\n        self._balance_cents -= cents\n\n    @property\n    def balance_cents(self) -> int:\n        return self._balance_cents\n\na = Account("Asha")\nb = Account("Ravi")   # a different object with its own balance', 'explanation': 'Python has no enforced private fields; a leading underscore tells other developers not to touch it. The property gives read-only access to the balance.'},
 ]},
 'mistakes': [
  {'mistake': 'Thinking b = a creates a copy of the object.', 'fix': 'It copies the reference. Create a new object or use an explicit copy (constructor, clone, copy.copy) when you need independence.'},
  {'mistake': 'Making every field public "to keep it simple".', 'fix': 'Keep fields private and expose methods that enforce rules; otherwise any code can put the object in an invalid state.'},
  {'mistake': 'Using inheritance only to reuse code.', 'fix': 'Use inheritance for a real "is a" relationship; prefer composition (an object that holds another) for "has a" relationships.'},
  {'mistake': 'Comparing objects with == when you mean equal contents.', 'fix': 'In Java, == compares references; use equals() (and implement it with hashCode()). In Python, == calls __eq__ and is checks identity.'},
 ],
 'troubleshooting': [
  {'symptom': 'Changing one object unexpectedly changes another.', 'cause': 'Both variables reference the same object, or two objects share a mutable field such as a list.', 'check': 'Print identities (System.identityHashCode in Java, id() in Python) or inspect in a debugger.', 'fix': 'Create separate objects, copy mutable fields defensively, or make the class immutable.'},
  {'symptom': 'NullPointerException or AttributeError: NoneType has no attribute.', 'cause': 'A variable that should reference an object holds null/None (never assigned, or a lookup found nothing).', 'check': 'Read the stack trace line and find where the variable was last assigned.', 'fix': 'Initialise fields in the constructor, check lookup results, and fail early with a clear message.'},
 ],
 'workplace': {'paragraphs': [
  'Almost all business software (banking, e-commerce, test frameworks) is organised into classes. Code reviews often comment on encapsulation: public fields, missing validation or classes doing too much.',
  'Test automation uses the same ideas: the Page Object pattern wraps each page of an application in a class whose methods (login, addToCart) hide locators from the tests.',
 ]},
 'quiz': [
  q('oop-class', 'What is the relationship between a class and an object?', ['They are the same thing', 'A class is a blueprint; an object is one instance created from it', 'An object is a blueprint for classes', 'A class is a running program'], 1, 'The class describes fields and methods; each object created from it has its own field values.'),
  q('oop-ref', 'a and b are Account objects. After b = a; b.deposit(100); what is true?', ['a is unchanged', 'a also shows the deposit, because both variables refer to the same object', 'b is a copy of a', 'The program will not compile'], 1, 'Assignment copies the reference, not the object, so a and b point to the same account.'),
  q('oop-encap', 'Which practice is encapsulation?', ['Making the balance field public', 'Keeping balance private and changing it only through deposit and withdraw', 'Creating many subclasses', 'Writing all code in one function'], 1, 'Encapsulation hides data behind methods that enforce the object\'s rules.'),
  q('oop-poly', 'Shape has an area() method. Circle and Square override it. A list of Shape objects calls area() on each. What is this called?', ['Encapsulation', 'Polymorphism', 'Recursion', 'Serialization'], 1, 'Polymorphism: the same call runs the right implementation for each object\'s actual class.'),
  q('oop-eq', 'In Java, what does a == b compare for two objects?', ['Their field values', 'Whether they are the same object (same reference)', 'Their class names', 'Their hash codes only'], 1, '== on objects compares references. Use equals() to compare contents.'),
 ],
 'assignment': {'task': 'Design and implement a small class with rules, in the language you are learning.', 'steps': [
  'Write a Library class with a private list of books and methods borrow(title) and giveBack(title).',
  'Enforce rules: a book cannot be borrowed twice, and only borrowed books can be returned.',
  'Create two Library objects and show that borrowing in one does not affect the other.',
  'Write three small tests, including one that expects an error.',
 ], 'doneWhen': ['No code outside the class can change the list directly.', 'Your tests cover both a valid action and a rule violation.']},
 'summary': [
  'A class defines fields and methods; objects are instances with their own field values.',
  'Variables hold references, so assignment shares an object rather than copying it.',
  'Encapsulation keeps data private behind methods that enforce rules.',
  'Inheritance and polymorphism let code work with general types while each class keeps its own behaviour.',
 ],
 'simplifications': [
  {'simplified': 'Memory is shown as boxes with arrows, one per object.', 'reality': 'Runtimes manage memory with a heap, garbage collection and optimisations such as escape analysis; primitive values may be stored differently from objects.'},
 ],
 'references': [
  {'title': 'The Java Tutorials: Classes and Objects', 'url': 'https://docs.oracle.com/javase/tutorial/java/javaOO/index.html'},
  {'title': 'Python documentation: Classes', 'url': 'https://docs.python.org/3/tutorial/classes.html'},
  {'title': 'MDN: Classes in JavaScript', 'url': 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects/Classes_in_JavaScript'},
 ],
})

merge('hashing', {
 'objectives': [
  'Explain how a hash table finds a key without comparing it to every stored key.',
  'Describe collisions, chaining and why the load factor triggers resizing.',
  'Know why keys must have consistent equals and hash functions and should not change while stored.',
  'Choose a hash map, set or list for a given lookup problem.',
 ],
 'problem': {'paragraphs': [
  'A program checks whether each of 100,000 orders has a customer in a list of 100,000 customers. Scanning the list for every order is ten billion comparisons and takes minutes.',
  'Putting the customers in a hash table turns each check into a short bucket lookup. The same job finishes in milliseconds, which is why hash maps and sets are among the most used data structures in every language.',
 ]},
 'config': {'intro': 'Hash maps and sets in everyday code, and the rule for custom keys.', 'examples': [
  {'title': 'Python: dict and set', 'language': 'python', 'code': 'customers = {c.id: c for c in load_customers()}   # dict: id -> customer\n\nmissing = [o for o in orders if o.customer_id not in customers]  # O(1) average per check\n\nseen = set()\nduplicates = set()\nfor email in emails:\n    if email in seen:\n        duplicates.add(email)\n    seen.add(email)', 'explanation': 'Membership tests on a dict or set take constant time on average, so each loop is O(n) instead of O(n squared).'},
  {'title': 'Java: equals and hashCode for a key class', 'language': 'java', 'code': 'public final class Sku {\n    private final String code;\n    public Sku(String code) { this.code = code; }\n\n    @Override public boolean equals(Object o) {\n        return o instanceof Sku other && code.equals(other.code);\n    }\n    @Override public int hashCode() { return code.hashCode(); }\n}\n\nMap<Sku, Integer> stock = new HashMap<>();\nstock.put(new Sku("BOOK-1"), 5);\nstock.get(new Sku("BOOK-1"));   // 5, because equals and hashCode agree', 'explanation': 'Equal keys must produce equal hash codes, or the map looks in the wrong bucket and returns null. Making the key class final and its field final keeps the hash from changing while stored.'},
 ]},
 'mistakes': [
  {'mistake': 'Overriding equals without hashCode (or the reverse).', 'fix': 'Always implement both together from the same fields, or use records/data classes that generate them.'},
  {'mistake': 'Changing a key object after putting it in a map.', 'fix': 'Use immutable keys. A key whose hash changes is stored in a bucket the map will no longer look in.'},
  {'mistake': 'Relying on hash map iteration order.', 'fix': 'Plain hash maps do not promise an order. Use LinkedHashMap, TreeMap or sort explicitly when order matters (Python dicts keep insertion order since 3.7).'},
  {'mistake': 'Using a list for repeated membership checks.', 'fix': 'Convert to a set once; list membership is O(n) per check.'},
 ],
 'troubleshooting': [
  {'symptom': 'map.get(key) returns null although an equal key was put in.', 'cause': 'equals and hashCode disagree, or the key was mutated after insertion.', 'check': 'Compare the hash codes of the two keys and whether equals returns true.', 'fix': 'Implement both methods from the same immutable fields.'},
  {'symptom': 'A hash-based lookup is unexpectedly slow.', 'cause': 'A poor hash function puts many keys in the same bucket (for example a constant hashCode).', 'check': 'Profile; inspect the key class\'s hash function.', 'fix': 'Use a hash that mixes all identifying fields, such as Objects.hash or the language default for records.'},
 ],
 'workplace': {'paragraphs': [
  'Developers use hash maps for caches, counting, de-duplication, grouping and joining data in memory. Interviews often expect a hash map to turn an O(n squared) solution into O(n).',
  'The same idea appears in infrastructure: caches such as Redis are distributed hash tables, databases use hash indexes and hash joins, and load balancers use consistent hashing to pick servers.',
 ]},
 'quiz': [
  q('hash-why', 'Why is looking up a key in a hash table usually fast?', ['It keeps keys sorted and uses binary search', 'The hash picks one bucket, so only that bucket is searched', 'It compares the key to every stored key in parallel', 'It stores only one key'], 1, 'The hash function and the remainder by bucket count choose a single bucket; only the few keys in it are compared.'),
  q('hash-collision', 'What is a collision?', ['Two different keys landing in the same bucket', 'Two equal keys in different buckets', 'A crash in the hash function', 'A full array'], 0, 'Collisions are normal because there are more possible keys than buckets. Chaining or open addressing handles them.'),
  q('hash-resize', 'Why does a hash table grow when its load factor gets high?', ['To use more memory on purpose', 'To keep buckets short so lookups stay fast', 'Because keys expire', 'To sort the keys'], 1, 'More entries per bucket means longer searches. Resizing and rehashing spreads entries over more buckets.'),
  q('hash-equals', 'In Java, equal keys must also have…', ['Different hash codes', 'Equal hash codes', 'The same memory address', 'String type'], 1, 'If equal keys had different hash codes, the map would look in the wrong bucket and miss them.'),
  q('hash-choose', 'You need to check quickly whether a user ID has been seen before. Which is best?', ['A list, scanned each time', 'A hash set', 'A stack', 'A sorted array rebuilt for each check'], 1, 'A hash set gives average O(1) membership checks and ignores duplicates.'),
 ],
 'assignment': {'task': 'Implement a tiny hash table with chaining to see how it works.', 'steps': [
  'Create an array of 8 buckets, each a list of (key, value) pairs.',
  'Write put, get and remove using a string hash and the remainder by bucket count.',
  'Double the buckets and rehash all entries when entries / buckets exceeds 0.75.',
  'Insert 50 words and print the longest bucket length before and after resizing.',
 ], 'doneWhen': ['get returns the right value for every inserted key.', 'You can explain why the longest bucket got shorter after resizing.']},
 'summary': [
  'A hash table hashes the key to pick a bucket and searches only that bucket.',
  'Collisions are normal; buckets hold several entries or probe for a free slot.',
  'Resizing at a load-factor threshold keeps average operations O(1).',
  'Keys need consistent equality and hashing and must not change while stored.',
 ],
 'simplifications': [
  {'simplified': 'The hash adds up letter values and the table has a handful of buckets.', 'reality': 'Real hashes mix bits thoroughly, some languages randomise string hashes per process to resist attacks, and Java turns long buckets into balanced trees.'},
 ],
 'references': [
  {'title': 'Java SE API: HashMap', 'url': 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html'},
  {'title': 'Python documentation: Mapping types (dict)', 'url': 'https://docs.python.org/3/library/stdtypes.html#mapping-types-dict'},
  {'title': 'Python glossary: hashable', 'url': 'https://docs.python.org/3/glossary.html#term-hashable'},
 ],
})

merge('stack-and-queue', {
 'objectives': [
  'Describe push, pop, enqueue and dequeue and the order each structure returns items.',
  'Explain how the call stack works and why deep recursion causes a stack overflow.',
  'Pick a stack or a queue for problems such as undo, bracket matching and job processing.',
  'Use the standard library types for stacks and queues in your language.',
 ],
 'problem': {'paragraphs': [
  'An editor must undo the most recent change first. A print server must print documents in the order they arrived. Using the wrong order in either case makes the software feel broken.',
  'Stacks (last in, first out) and queues (first in, first out) capture those two orders. They are small ideas, but they appear everywhere: function calls, browser history, message brokers and breadth-first search.',
 ]},
 'config': {'intro': 'Use the library types designed for each structure rather than inventing your own.', 'examples': [
  {'title': 'Python: list as a stack, deque as a queue', 'language': 'python', 'code': 'from collections import deque\n\nstack = []\nstack.append("edit 1")\nstack.append("edit 2")\nstack.pop()          # "edit 2" (last in, first out)\n\nqueue = deque()\nqueue.append("job A")\nqueue.append("job B")\nqueue.popleft()      # "job A" (first in, first out)\n\ndef balanced(s: str) -> bool:\n    pairs = {")": "(", "]": "[", "}": "{"}\n    st = []\n    for ch in s:\n        if ch in "([{":\n            st.append(ch)\n        elif ch in pairs:\n            if not st or st.pop() != pairs[ch]:\n                return False\n    return not st', 'explanation': 'list.pop(0) is O(n) because it shifts every element, so use deque.popleft() for queues. The bracket checker pushes openers and pops when it sees a closer.'},
  {'title': 'Java: ArrayDeque for both', 'language': 'java', 'code': 'Deque<String> stack = new ArrayDeque<>();\nstack.push("a");\nstack.push("b");\nstack.pop();          // "b"\n\nQueue<String> queue = new ArrayDeque<>();\nqueue.offer("job A");\nqueue.offer("job B");\nqueue.poll();         // "job A"', 'explanation': 'ArrayDeque is the recommended stack and queue in Java; the old Stack class is synchronised and slower.'},
 ]},
 'mistakes': [
  {'mistake': 'Popping from an empty stack or queue without checking.', 'fix': 'Check isEmpty first, or use methods that return null/None instead of throwing (poll, peek) and handle that case.'},
  {'mistake': 'Using list.pop(0) or ArrayList.remove(0) as a queue.', 'fix': 'Those shift every element (O(n)). Use deque in Python or ArrayDeque in Java.'},
  {'mistake': 'Recursion without a reachable base case.', 'fix': 'Make sure each call moves toward the base case; convert very deep recursion to a loop with an explicit stack.'},
 ],
 'troubleshooting': [
  {'symptom': 'StackOverflowError or RecursionError: maximum recursion depth exceeded.', 'cause': 'Infinite or very deep recursion filled the call stack.', 'check': 'Read the stack trace: the same function repeating many times shows the loop.', 'fix': 'Fix the base case, or rewrite iteratively with an explicit stack.'},
  {'symptom': 'Jobs are processed in the wrong order.', 'cause': 'A stack was used where a queue was needed (or the reverse).', 'check': 'Log enqueue and dequeue order with timestamps.', 'fix': 'Use the structure that matches the required order; use a priority queue when order depends on priority.'},
 ],
 'workplace': {'paragraphs': [
  'Developers read stack traces every day; each line is one frame on the call stack, newest at the top. Understanding that makes debugging much faster.',
  'Queues are the basis of background jobs and message systems such as RabbitMQ, Amazon SQS and Kafka consumers; DevOps engineers watch queue length and age to detect backlogs.',
 ]},
 'quiz': [
  q('sq-order', 'You push 1, 2, 3 onto a stack and pop once. What comes out?', ['1', '2', '3', 'Nothing'], 2, 'A stack is last in, first out: the most recently pushed item, 3, is popped first.'),
  q('sq-queue', 'You enqueue A, B, C and dequeue once. What comes out?', ['A', 'B', 'C', 'Nothing'], 0, 'A queue is first in, first out: A arrived first, so it leaves first.'),
  q('sq-call', 'What happens on the call stack when a function returns?', ['A new frame is pushed', 'Its frame is popped and the caller continues', 'The whole stack is cleared', 'Nothing'], 1, 'Calling pushes a frame with parameters, locals and the return address; returning pops it.'),
  q('sq-use', 'Which problems are naturally solved with a stack? (Select all that apply.)', ['Undo in an editor', 'Checking balanced brackets', 'Serving customers in arrival order', 'Browser back button'], [0, 1, 3], 'Undo, bracket matching and back navigation all need the most recent item first. Arrival order needs a queue.'),
  q('sq-py', 'In Python, why use collections.deque instead of list.pop(0) for a queue?', ['deque sorts items', 'deque.popleft() is O(1); list.pop(0) shifts every element', 'lists cannot hold strings', 'deque uses less memory for one item'], 1, 'Removing the first element of a list shifts the rest, which is O(n). deque removes from either end in O(1).'),
 ],
 'assignment': {'task': 'Build two small tools that use a stack and a queue.', 'steps': [
  'Write an undo/redo text buffer using two stacks.',
  'Write a ticket queue that serves customers in arrival order and reports how long each waited.',
  'Add tests for empty-structure cases (undo with nothing to undo, serving an empty queue).',
 ], 'doneWhen': ['Undo and redo restore the exact earlier text.', 'Empty cases are handled without crashing.']},
 'summary': [
  'A stack returns the most recent item first (LIFO); a queue returns the oldest first (FIFO).',
  'Push, pop, enqueue and dequeue are O(1) with the right implementation.',
  'Every function call uses the call stack; too-deep recursion overflows it.',
  'Use deque in Python and ArrayDeque in Java.',
 ],
 'simplifications': [
  {'simplified': 'Stack frames are shown as simple boxes with a few variables.', 'reality': 'Real frames include saved registers and return addresses, sizes vary, and compilers may inline or remove calls.'},
 ],
 'references': [
  {'title': 'Python documentation: collections.deque', 'url': 'https://docs.python.org/3/library/collections.html#collections.deque'},
  {'title': 'Java SE API: ArrayDeque', 'url': 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html'},
  {'title': 'MDN: Call stack', 'url': 'https://developer.mozilla.org/en-US/docs/Glossary/Call_stack'},
 ],
})

merge('linked-list', {
 'objectives': [
  'Describe nodes, next pointers and the head of a singly linked list.',
  'State the time cost of access, search, insert and delete for linked lists and arrays.',
  'Insert and delete nodes without losing the rest of the list.',
  'Choose between a linked list and an array-backed list for a given workload.',
 ],
 'problem': {'paragraphs': [
  'A music player inserts and removes songs at the front of a long playlist thousands of times. With an array, each insert shifts every song one place, and the app stutters.',
  'A linked list changes only a couple of pointers to insert at the front. But it is slow to reach the 5,000th song. Knowing these trade-offs is what lets you pick the right structure instead of guessing.',
 ]},
 'config': {'intro': 'A minimal singly linked list, and what you use in real projects.', 'examples': [
  {'title': 'Python: node and front insertion', 'language': 'python', 'code': 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def push_front(self, value):\n        self.head = Node(value, self.head)        # O(1)\n\n    def delete(self, value):\n        prev, cur = None, self.head\n        while cur and cur.value != value:          # O(n) search\n            prev, cur = cur, cur.next\n        if cur is None:\n            return False\n        if prev is None:\n            self.head = cur.next                   # deleting the head\n        else:\n            prev.next = cur.next                   # skip over the node\n        return True', 'explanation': 'The new node points to the old head before head is updated, so nothing is lost. Deleting means making the previous node skip the target; the head needs its own case.'},
  {'title': 'Java: LinkedList versus ArrayList', 'language': 'java', 'code': 'List<String> songs = new ArrayList<>();   // usual default: fast index access\nDeque<String> recent = new LinkedList<>(); // fine for add/remove at both ends\nrecent.addFirst("song A");\nrecent.removeLast();', 'explanation': 'In practice ArrayList (or ArrayDeque) is usually faster because its elements sit together in memory; LinkedList helps mainly when you insert and remove through an iterator in the middle.'},
 ]},
 'mistakes': [
  {'mistake': 'Updating head before linking the new node to the old head.', 'fix': 'Set newNode.next = head first, then head = newNode; otherwise the rest of the list is lost.'},
  {'mistake': 'Forgetting the empty-list and single-node cases.', 'fix': 'Test insert and delete on an empty list, a one-node list and at the head and tail.'},
  {'mistake': 'Assuming linked lists are always faster for inserts.', 'fix': 'Finding the position is O(n), and cache misses make traversal slow. Measure; array-backed lists often win.'},
 ],
 'troubleshooting': [
  {'symptom': 'Traversal never ends.', 'cause': 'A cycle: some node\'s next points back to an earlier node.', 'check': 'Use Floyd\'s fast and slow pointers to detect the cycle.', 'fix': 'Find where the cycle was created (usually a wrong pointer update) and fix the update order.'},
  {'symptom': 'Items disappear after an insert or delete.', 'cause': 'A pointer was overwritten before the rest of the list was saved.', 'check': 'Draw the nodes and pointers before and after each assignment, or step through in a debugger.', 'fix': 'Reorder assignments so every node stays reachable.'},
 ],
 'workplace': {'paragraphs': [
  'Application developers rarely write linked lists by hand; they choose library collections. The concepts appear in interviews (reverse a list, detect a cycle, merge two sorted lists) and in understanding performance.',
  'Linked structures are common in systems code: LRU caches combine a hash map with a doubly linked list, and operating systems and databases keep free lists and buffer chains.',
 ]},
 'quiz': [
  q('ll-access', 'What is the cost of reading the k-th item of a singly linked list?', ['O(1)', 'O(k), because you follow k pointers from the head', 'O(log n)', 'It is impossible'], 1, 'There is no index arithmetic; you must walk from the head one node at a time.'),
  q('ll-front', 'Inserting at the front of a singly linked list costs…', ['O(1)', 'O(n)', 'O(n log n)', 'O(n squared)'], 0, 'Create a node pointing to the old head and update head: two pointer changes, regardless of length.'),
  q('ll-array', 'Inserting at the front of an array-backed list costs…', ['O(1)', 'O(n), because every element shifts', 'O(log n)', 'Nothing'], 1, 'All later elements move one position to make room.'),
  q('ll-delete', 'To delete a node in the middle of a singly linked list, you change…', ['The head only', 'The previous node\'s next pointer to skip it', 'Every node', 'The node\'s value to null'], 1, 'Pointing the previous node past the target removes it from the chain.'),
  q('ll-choose', 'Which workload suits an array-backed list better than a linked list?', ['Frequent random access by index', 'Constant insertion at the front only', 'Splicing lists together', 'Removing through an iterator in the middle'], 0, 'Arrays give O(1) index access and good cache locality; linked lists need O(n) to reach an index.'),
 ],
 'assignment': {'task': 'Implement and test a singly linked list.', 'steps': [
  'Implement push_front, push_back (with a tail pointer), delete(value) and to_list().',
  'Write a reverse() method that reverses the list in place.',
  'Test empty, one-node and many-node lists, including deleting the head and the tail.',
 ], 'doneWhen': ['All tests pass, including the edge cases.', 'reverse() runs in O(n) time and O(1) extra memory.']},
 'summary': [
  'A singly linked list is a chain of nodes, each pointing to the next; the list keeps the head.',
  'Access and search are O(n); insert or delete at a known position is O(1).',
  'Arrays give O(1) index access but O(n) inserts near the front.',
  'Update pointers in the right order and test empty, head and tail cases.',
 ],
 'simplifications': [
  {'simplified': 'Nodes are drawn as boxes with arrows, and every step has the same cost.', 'reality': 'Real performance depends on memory allocation and CPU caches; scattered nodes make traversal much slower than an array scan of the same length.'},
 ],
 'references': [
  {'title': 'Java SE API: LinkedList', 'url': 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html'},
  {'title': 'Python documentation: TimeComplexity (wiki)', 'url': 'https://wiki.python.org/moin/TimeComplexity'},
 ],
})
