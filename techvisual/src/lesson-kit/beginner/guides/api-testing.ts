import { createStore, handle, VALID_TOKEN } from '../../../lessons/api-testing/mockApi';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Send a form and read the reply',
  layout: 'route',
  see: 'A form on a website asks a service to save a new customer. You can check the service reply directly to tell whether it saved the form.',
  predict: check('The form is missing a valid email. What should happen?', ['The name should be deleted from every account', 'The form should be accepted and corrected later', 'The service should reject it and leave the records unchanged'], 2, 'A service can reject an invalid request before writing any record.', ["Validation is about this form. Existing accounts are separate records.", "Who could safely guess which address the customer meant?", ""]),
  interact: 'Send the valid form. Follow the request into the service and inspect the status and customer list.',
  understand: 'An API is an agreed way for programs to ask each other to do work. The reply has a short code and usually a description of what happened.',
  practise: 'Try the bad email. Compare the reply with the original: did a new customer appear?',
  break: 'Send the form without its test access token. The service should stop it before validating the email.',
  fix: 'Restore the test token and send a valid form again. Confirm one new customer was created for this run.',
  validate: check('A reply says 201 Created. What independent check confirms the request worked?', ['Check that the record is present with the right values', 'Send the same form until the request is faster', 'Check whether the response text is blue'], 0, 'A status code tells you what the service reports. Confirming the saved record checks the actual result.', ["", "Sending another request can create another record. Inspect the first one.", "Response styling tells you nothing about the saved fields."]),
  terms: [['Request', 'The details a client sends to ask for an action.'], ['Status code', 'A number summarising the reply.'], ['Access token', 'A value the service checks before allowing a request.']],
  choices: ['Valid email', 'Missing @ in email'], run: 'Send and inspect', faultLabel: 'Remove test token', fixLabel: 'Restore test token', positions: 3,
  frame: ({ input, position, fault }) => {
    const email = input === 1 ? 'mina.example.com' : 'mina@example.com';
    const initial = createStore();
    const { store, response } = handle(initial, {
      method: 'POST', path: '/users', headers: { 'content-type': 'application/json', ...(fault ? {} : { authorization: `Bearer ${VALID_TOKEN}` }) },
      body: JSON.stringify({ name: 'Mina', email }),
    });
    const finished = position >= 2;
    const message = response.status === 201 ? 'A new customer record was saved.' : response.status === 401 ? 'The test token is missing. It stopped before saving.' : 'The email check rejected the form. Nothing was saved.';
    return {
      parts: [
        part('form', 'file', 'Customer form', email, undefined, ['Name: Mina', fault ? 'Token missing' : 'Token included']),
        part('api', 'gate', 'Service', position >= 1 ? 'Checks permission and form values' : 'Ready for a request'),
        part('records', 'table', 'Saved customers', `${finished ? store.users.length : initial.users.length} record(s)`, undefined, (finished ? store : initial).users.map((user) => user.name)),
      ],
      packet: { at: finished ? 0 : position, label: finished ? `${response.status} ${response.statusText}` : 'New customer form' },
      recovered: finished && response.status === 201 && store.users.length === initial.users.length + 1 && store.users.at(-1)?.email === email,
      caption: finished ? message : position ? 'The service receives the form and checks it.' : 'The browser has the form ready to send.',
      result: finished ? `${response.status} ${response.statusText}` : 'Waiting for a reply',
    };
  },
};

export default guide;
