import { Wllama } from '@wllama/wllama';
import wasmUrl from '@wllama/wllama/esm/wasm/wllama.wasm?url';
import { LANGUAGES, MAX_QUESTION } from './studyNotes';
import { MAX_CONTEXT, MODEL_BYTES, MODEL_URL, type TutorRequest, type TutorResponse } from './protocol';

let engine: Wllama | undefined;
let download: AbortController | undefined;
let busy = false;
const send = (response: TutorResponse) => self.postMessage(response);
const plainInput = (s: string) => s.replace(/<\|[^<>]{1,80}\|>/g, '');

async function handle(request: TutorRequest) {
  if (request.type === 'cancel') {
    download?.abort();
    return;
  }
  if (busy) return;
  busy = true;
  try {
    engine ??= new Wllama({ default: new URL(wasmUrl, self.location.href).href }, { allowOffline: true, parallelDownloads: 1 });
    // Never load alternate runtimes or execute external scripts.
    engine.setCompat(null);
    if (request.type === 'load') {
      download = new AbortController();
      const signal = download.signal;
      await engine.loadModelFromUrl(MODEL_URL, {
        n_ctx: 2048,
        n_threads: 1,
        n_gpu_layers: 0,
        signal,
        progressCallback: ({ loaded }) => send({ type: 'progress', percent: Math.min(100, Math.floor(100 * loaded / MODEL_BYTES)) }),
      });
      signal.throwIfAborted();
      send({ type: 'ready' });
    } else if (request.type === 'remove') {
      await engine.exit();
      const cache = engine.cacheManager;
      engine = undefined;
      // Wllama's delete resolves even when there was no matching file.
      const name = await cache.getNameFromURL(MODEL_URL);
      const isSaved = async () => (await cache.list()).some(file => file.name === name);
      if (!await isSaved()) {
        send({ type: 'absent' });
        return;
      }
      await cache.delete(MODEL_URL);
      if (await isSaved()) throw new Error('Model file still present');
      send({ type: 'removed' });
    } else if (request.type === 'ask') {
      const answer = await engine.createChatCompletion({
        messages: [
          { role: 'system', content: `Restate the lesson notes for a beginner. Reply in ${LANGUAGES[request.language].instruction}. Use at most two short sentences. Keep each technical fact and its subject correct. Say when the notes do not answer. Do not add facts, analogies, or links. Use plain text.\n\nLesson notes:\n${plainInput(request.context.slice(0, MAX_CONTEXT))}` },
          { role: 'user', content: plainInput(request.question.slice(0, MAX_QUESTION)) },
        ],
        max_tokens: 88,
        temperature: 0.25,
        chat_template_kwargs: { enable_thinking: false },
      });
      const choice = answer.choices[0];
      const text = choice?.message.content?.trim();
      if (!choice || !text) throw new Error('Empty answer');
      send({ type: 'result', text, truncated: choice.finish_reason === 'length' });
    }
  } catch {
    if (request.type === 'load') {
      await engine?.exit().catch(() => undefined);
      engine = undefined;
    }
    if (download?.signal.aborted) send({ type: 'cancelled' });
    else send({ type: 'error', operation: request.type });
  } finally {
    download = undefined;
    busy = false;
  }
}

self.addEventListener('message', (event: MessageEvent<TutorRequest>) => { void handle(event.data); });
