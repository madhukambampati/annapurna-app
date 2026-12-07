import { useId, useState } from 'react';
import { ActionButton, Toggle } from '../../lesson-kit/controls';
import { Pill } from '../../lesson-kit/EventLog';
import type { PanelProps } from '../../lesson-kit/StandardLesson';
import { createStore, handle, METHODS, VALID_TOKEN, statusTone, type Method, type MockResponse } from './mockApi';

const SAMPLE_BODY = '{\n  "name": "Ravi",\n  "email": "ravi@example.com"\n}';

/**
 * Build and send real requests to the in-browser mock API: choose the method,
 * path, headers and JSON body, then read the status, headers and body.
 */
export function RequestBuilder({ text, onInteract }: PanelProps) {
  const id = useId();
  const [store, setStore] = useState(createStore);
  const [method, setMethod] = useState<Method>('GET');
  const [path, setPath] = useState('/users/42');
  const [withAuth, setWithAuth] = useState(true);
  const [withJson, setWithJson] = useState(true);
  const [body, setBody] = useState(SAMPLE_BODY);
  const [response, setResponse] = useState<MockResponse | null>(null);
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
        <input id={`${id}-p`} value={path} onChange={(e) => setPath(e.target.value)} data-testid="rb-path" spellCheck={false} />
        <ActionButton label={text('exp.rb.send')} onClick={send} testId="rb-send" />
      </div>
      <Toggle label={text('exp.rb.auth', { token: VALID_TOKEN })} checked={withAuth} onChange={setWithAuth} testId="rb-auth" />
      {hasBody && (
        <>
          <Toggle label={text('exp.rb.json')} checked={withJson} onChange={setWithJson} testId="rb-json" />
          <label htmlFor={`${id}-b`}>{text('exp.rb.body')}</label>
          <textarea id={`${id}-b`} value={body} onChange={(e) => setBody(e.target.value)} rows={5} spellCheck={false} data-testid="rb-body" className="request-builder__body" />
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
