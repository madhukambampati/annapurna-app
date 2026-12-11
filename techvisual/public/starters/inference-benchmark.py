#!/usr/bin/env python3
"""Measure streaming latency on a learner's existing localhost Ollama instance."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from math import ceil
from time import monotonic
from urllib.error import URLError
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

URL = "http://127.0.0.1:11434/api/generate"
PROMPTS = (
    "Classify this synthetic support ticket as billing, access or outage. Reply with one label. Ticket: The invoice was charged twice.",
    "Classify this synthetic support ticket as billing, access or outage. Reply with one label. Ticket: Our dashboard cannot sign in after a password reset.",
    "Classify this synthetic support ticket as billing, access or outage. Reply with one label. Ticket: Every request returns an unavailable error.",
)


class NoRedirects(HTTPRedirectHandler):
    """A learning benchmark must stay on the configured loopback endpoint."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def one_request(model, prompt):
    opener = build_opener(ProxyHandler({}), NoRedirects())
    body = json.dumps({
        "model": model,
        "prompt": prompt,
        "stream": True,
        "think": False,
        "options": {"temperature": 0, "num_predict": 32},
    }).encode()
    request = Request(URL, data=body, headers={"Content-Type": "application/json"})
    start = monotonic()
    first = None
    with opener.open(request, timeout=30) as response:
        while monotonic() - start < 45:
            line = response.readline(65_537)
            if not line or len(line) > 65_536:
                break
            chunk = json.loads(line)
            if not isinstance(chunk, dict) or "error" in chunk:
                break
            if first is None and chunk.get("response"):
                first = monotonic()
            if chunk.get("done") is True:
                tokens = chunk.get("eval_count")
                if first is None or type(tokens) is not int or tokens < 1:
                    break
                return (first - start, monotonic() - start, tokens)
    raise ValueError("Ollama did not return a complete stream with output tokens")


def measured_request(model, prompt):
    try:
        return one_request(model, prompt)
    except (URLError, OSError, ValueError):
        return None


def p95_ms(values):
    ordered = sorted(values)
    return round(ordered[ceil(0.95 * len(ordered)) - 1] * 1_000, 1) if ordered else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", required=True, help="An installed model tag from ollama list")
    parser.add_argument("--concurrency", type=int, choices=(1, 2, 4), default=1)
    parser.add_argument("--repeats", type=int, choices=(1, 2, 3, 4), default=4,
                        help="Timed repeats of the three synthetic tickets")
    args = parser.parse_args()

    if measured_request(args.model, "Reply with the word ready.") is None:
        parser.exit(1, "Warmup failed. Check that Ollama is listening on localhost and the model tag is installed.\n")

    prompts = PROMPTS * args.repeats
    with ThreadPoolExecutor(max_workers=args.concurrency) as pool:
        start = monotonic()
        completed = [row for row in pool.map(lambda prompt: measured_request(args.model, prompt), prompts)
                     if row is not None]
        elapsed = monotonic() - start

    print(json.dumps({
        "source": "measured on localhost Ollama",
        "model": args.model,
        "concurrency": args.concurrency,
        "requested": len(prompts),
        "completed": len(completed),
        "failed": len(prompts) - len(completed),
        "p95_ttft_ms": p95_ms([row[0] for row in completed]),
        "p95_total_ms": p95_ms([row[1] for row in completed]),
        "successful_output_tokens_per_second": round(sum(row[2] for row in completed) / elapsed, 2),
        "notes": "One warmup excluded. TTFT is time to the first nonempty response chunk. "
                 "Record hardware, artifact precision and answer quality separately.",
    }, indent=2))
    return int(len(completed) != len(prompts))


if __name__ == "__main__":
    raise SystemExit(main())
