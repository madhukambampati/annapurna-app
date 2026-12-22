import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CodeBlock } from '../../components/CodeBlock';
import { unitLink } from '../progression';
import { takeHomeFiles } from './takeHomeFiles';
import './takeHome.css';

// Every decision starts from the same saved sale. No payment or database access.
function LostReply() {
  const [ticket, setTicket] = useState('A');
  const [qty, setQty] = useState(2);
  const replay = ticket === 'A' && qty === 2;
  const accepted = ticket === 'B' && qty <= 3;
  const subtotal = qty * 250;
  const net = subtotal - (subtotal >= 500 ? 50 : 0);
  const total = net + Math.floor(net * 5 / 100);
  const reason = replay ? 'Return the saved receipt. The shop has already sold these two units.'
    : ticket === 'A' ? 'Reject the change. Ticket A already records a different quantity.'
    : accepted ? 'This is a separate purchase. If the cashier only wanted a reprint, this would sell the goods twice.'
    : 'Reject the sale. Only three units remain.';
  return <div className="take-home-counter">
    <strong>Simulation · What if the reply gets lost?</strong>
    <p>Ticket A sold two of five units at ₹250 each. The shop saved a ₹472 bill, but the printer never got it.
      Try different requests. Each starts just after that sale.</p>
    <div className="coding-controls">
      <label>Ticket
        <select value={ticket} onChange={e => setTicket(e.currentTarget.value)}>
          <option value="A">A · Same</option><option value="B">B · New</option>
        </select>
      </label>
      <label>Units requested
        <select value={qty} onChange={e => setQty(Number(e.currentTarget.value))}>
          {[1, 2, 3, 4].map(count => <option key={count}>{count}</option>)}
        </select>
      </label>
    </div>
    <div role="status" aria-atomic="true">
      <dl>
        <div><dt>Bill returned</dt><dd>{replay ? '₹472' : accepted ? '₹' + total : 'Refused'}</dd></div>
        <div><dt>Stock left</dt><dd>{accepted ? 3 - qty : 3}</dd></div>
        <div><dt>Receipts saved</dt><dd>{accepted ? 2 : 1}</dd></div>
      </dl>
      <p>{reason}</p>
    </div>
  </div>;
}

export function TakeHome() {
  return <details className="course-detail take-home" data-testid="python-take-home">
    <summary>Optional portfolio project · Build a checkout that remembers each sale</summary>
    <p>A ticket number identifies one purchase. When the cashier asks again, your program must know whether
      to return an old bill or make a new sale. When repeating a request has the same effect as doing it once, that’s <strong>idempotency</strong>.</p>
    <p>In this fictional shop a ₹500 purchase earns ₹50 off. Add ₹22 in tax, rounded down from 5% of ₹450.
      The customer owes ₹472.</p>
    <LostReply />
    <p>Once you can write a Python function and an <code>if</code> statement, try this on your computer. The starter uses SQLite, a database stored in one file.
      Use the fictional data below. No payments, uploads or extra packages. You run and check your own project.</p>

    <details>
      <summary>1 · Download the three files and run your first test</summary>
      <p>Make an empty folder called <code>shop</code>. Save all three files there with their original names.</p>
      {takeHomeFiles.map(({ label, name, text }) => <div key={name} className="take-home-file">
        <a className="btn" download={name} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}>Download {name}</a>
        <details><summary>{label} · Read {name}</summary><CodeBlock code={text} language={name} /></details>
      </div>)}
      <p>Open the folder in your code editor. Open its terminal, the panel where you type commands.
        Press Enter after each line. If the first command fails or reports a version below 3.12,
        install <a href="https://www.python.org/downloads/" target="_blank" rel="noopener noreferrer">Python 3.12 or newer</a> and reopen the terminal.</p>
      <strong>Windows · PowerShell</strong>
      <pre>{'py -3 --version\npy -3 -m unittest -v test_checkout.Pricing'}</pre>
      <strong>macOS or Linux · Terminal</strong>
      <pre>{'python3 --version\npython3 -m unittest -v test_checkout.Pricing'}</pre>
      <p>Expect three errors. <code>NotImplementedError</code> points to the part you need to write.
        If Python cannot find the module, check the folder and make sure the files end in <code>.py</code>.</p>
      <p>Each test calls your code, then compares the result with what the shop expects.
        An <code>AssertionError</code> means the two differ. Read the last line first. The value on the left of <code>!=</code> in
        these tests is what your program returned.</p>
    </details>

    <details>
      <summary>2 · Build the checkout and test a failure</summary>
      <ol className="build-steps">
        <li>Edit <code>checkout.py</code>. Replace the first <code>raise NotImplementedError</code> with your
          calculation. Give ₹50 off once at ₹500 or more. Add 5% tax on the reduced price, rounding tax down.
          For ₹500, ₹450 plus ₹22 gives ₹472. These rates are fictional. Rerun the three price tests.</li>
        <li>Replace the second <code>raise</code> in <code>decide</code>. Use the helpers listed there.
          An exact repeat must return the original amount even after sellout. Raise <code>ValueError</code> if a ticket changes
          price or quantity, or a new order exceeds stock. Save a valid sale and return its total.</li>
        <li>Read <code>checkout</code>. A transaction groups the stock change and receipt into a single save.
          Run all tests below. One deliberately blocks a receipt. Check that stock stays at five.</li>
      </ol>
      <p>Windows</p><pre>{'py -3 -m unittest -v test_checkout\npy -3 checkout.py'}</pre>
      <p>macOS or Linux</p><pre>{'python3 -m unittest -v test_checkout\npython3 checkout.py'}</pre>
      <p>Expect ten passing tests. The demo starts a fresh temporary shop. Read each line as ticket, bill and stock left.</p>
      <pre>{'A 472 3\nA 472 3\nB 472 1'}</pre>
      <details>
        <summary>Stuck on a retry after sellout?</summary>
        <p>Look for a receipt first. A result of <code>None</code> means a new ticket.
          Otherwise you get three values. For example, <code>saved = (2, 250, 472)</code> means
          <code> saved[0]</code> is the quantity, <code>saved[1]</code> is the price and <code>saved[2]</code> is the original bill.
          Compare the saved quantity and price with this request before deciding what to return.
          Only new sales need stock.</p>
        <p>Review <Link to={unitLink('python', 'exceptions')}>Python errors</Link> and <Link to="/learn/databases/transactions-and-acid">database transactions</Link>.</p>
      </details>
    </details>

    <details>
      <summary>3 · Handle a policy change and explain your design</summary>
      <p>Tomorrow the discount becomes ₹60. Write a test before changing your code. A repeat of yesterday’s
        ₹500 purchase must still show ₹472. A fresh ₹500 purchase must show ₹462. Keep the original ten tests
        passing under the old policy. Decide how to tell the two policies apart.</p>
      <p>In your README, include the test output, a bug you fixed and your own diagram of a sale.
        Describe which code you wrote. Use only the fictional examples.</p>
      <p><strong>Interview</strong> · How could two cashiers sell the final item at the same time? Explain your answer before opening the guide.</p>
      <details>
        <summary>Compare your explanation</summary>
        <p>Cover three points. Both cashiers could read the same stock before either saves.
          The starter uses <code>BEGIN IMMEDIATE</code> to reserve the database write before reading.
          Another writer waits or gets a busy error. One writer at a time limits throughput.</p>
        <p>Follow-up · A local transaction cannot undo an external card charge. What evidence would you check before retrying one?</p>
      </details>
      <p className="small muted">Python 3.12 · Reviewed 22 Dec 2026 · <a target="_blank" rel="noopener noreferrer" href="https://docs.python.org/3.12/library/sqlite3.html">SQLite in Python</a>
        {' · '}<a target="_blank" rel="noopener noreferrer" href="https://sqlite.org/lang_transaction.html">SQLite transactions</a>
        {' · '}<a target="_blank" rel="noopener noreferrer" href="https://docs.python.org/3.12/library/unittest.html">Python tests</a></p>
    </details>
  </details>;
}
