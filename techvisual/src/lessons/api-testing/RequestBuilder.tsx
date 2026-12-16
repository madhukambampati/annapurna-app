import { arrayOf, bool, choice, integer, maybe, nullable, shape, str, useSimState, where } from '../../lesson-kit/simDraft';
import { useId } from 'react';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { Pill } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { createStore, handle, METHODS, VALID_TOKEN, statusTone, type Method, type MockResponse, type Store } from './mockApi';

const SAMPLE_BODY = '{\n  "name": "Ravi",\n  "email": "ravi@example.com"\n}';

const MAX_PATH = 2048;
const MAX_BODY = 4096;
const validStore = where(shape<Store>({
  users: arrayOf(shape({ id: integer(42), name: str(MAX_BODY), email: str(MAX_BODY) }), 512),
  nextId: integer(43),
}), (s) => s.users.every((u) => u.id < s.nextId) && new Set(s.users.map((u) => u.id)).size === s.users.length);

// Request headers (including the synthetic authorization token) are never saved.
const validResponse = shape<MockResponse>({
  status: choice(200, 201, 204, 400, 401, 404, 405, 409, 415, 422),
  statusText: str(48),
  headers: shape<{ location?: string; allow?: string; 'content-type'?: string }>({
    location: maybe(str(64, /^\/users\/\d+$/)), allow: maybe(str(64)), 'content-type': maybe(choice('application/json')),
  }),
  body: str(24 * 1024),
});

/**
 * Build and send real requests to the in-browser mock API: choose the method,
 * path, headers and JSON body, then read the status, headers and body.
 */
export function RequestBuilder({ text, onInteract }: PanelProps) {
  const id = useId();
  const [store, setStore] = useSimState('store', createStore, validStore);
  const [method, setMethod] = useSimState<Method>('method', 'GET', choice(...METHODS));
  const [path, setPath] = useSimState('path', '/users/42', str(MAX_PATH));
  const [withAuth, setWithAuth] = useSimState('withAuth', true, bool);
  const [withJson, setWithJson] = useSimState('withJson', true, bool);
  const [body, setBody] = useSimState('body', SAMPLE_BODY, str(MAX_BODY));
  const [response, setResponse] = useSimState<MockResponse | null>('response', null, nullable(validResponse));
  const hasBody = method === 'POST' || method === 'PUT';

  const headers: Record<string, string> = {
    ...(withAuth ? { Authorization: `Bearer ${VALID_TOKEN}` } : {}),
    ...(hasBody && withJson ? { 'Content-Type': 'application/json' } : {}),
  };

  const send = () => {
    const r = handle(store, { method, path, headers, body: hasBody ? body : '' });
    setStore(r.store);
    setResponse(r.response);
    onInteract();
  };

  return (
    <div className="request-builder" data-testid="request-builder">
      <h3>{text('exp.rb.heading')}</h3>
      <p className="synthetic-note">{text('exp.rb.synthetic')}</p>
      <div className="request-builder__line">
        <label htmlFor={`${id}-m`} className="visually-hidden">{text('exp.rb.method')}</label>
        <select id={`${id}-m`} value={method} onChange={(e) => setMethod(e.target.value as Method)} data-testid="rb-method">
          {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <label htmlFor={`${id}-p`} className="visually-hidden">{text('exp.rb.path')}</label>
        <input id={`${id}-p`} maxLength={MAX_PATH} value={path} onChange={(e) => setPath(e.target.value)} data-testid="rb-path" spellCheck={false} />
        <ActionButton label={text('exp.rb.send')} onClick={send} testId="rb-send" />
      </div>
      <Toggle label={text('exp.rb.auth', { token: VALID_TOKEN })} checked={withAuth} onChange={setWithAuth} testId="rb-auth" />
      {hasBody && (
        <>
          <Toggle label={text('exp.rb.json')} checked={withJson} onChange={setWithJson} testId="rb-json" />
          <label htmlFor={`${id}-b`}>{text('exp.rb.body')}</label>
          <textarea id={`${id}-b`} maxLength={MAX_BODY} value={body} onChange={(e) => setBody(e.target.value)} rows={5} spellCheck={false} data-testid="rb-body" className="request-builder__body" />
        </>
      )}
      <p className="experiment__note">{text('exp.rb.try')}</p>
      <div aria-live="polite">
        {response && (
          <div className="request-builder__response" data-testid="rb-response" data-status={response.status}>
            <p>
              <Pill tone={statusTone(response.status)}>{`${response.status} ${response.statusText}`}</Pill>{' '}
              {text(`exp.rb.class.${statusTone(response.status)}`)}
            </p>
            {Object.keys(response.headers).length > 0 && (
              <pre className="request-builder__headers">{Object.entries(response.headers).map(([k, v]) => `${k}: ${v}`).join('\n')}</pre>
            )}
            <pre className="request-builder__json" data-testid="rb-body-out">{response.body || text('exp.rb.empty')}</pre>
          </div>
        )}
      </div>
      <ActionButton
        label={text('exp.rb.reset')}
        onClick={() => {
          setStore(createStore());
          setResponse(null);
        }}
        testId="rb-reset"
      />
    </div>
  );
}
