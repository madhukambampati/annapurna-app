"""Merge extended lesson sections into content/<id>/en.json (one-off authoring helper)."""
import json, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'content'
def merge(lesson_id, data):
    p = ROOT / lesson_id / 'en.json'
    d = json.loads(p.read_text())
    d.update(data)
    d['_meta']['lastReviewed'] = '2026-12-06'
    p.write_text(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
    print('merged', lesson_id)
def q(id, prompt, options, correct, explanation):
    return {'id': id, 'prompt': prompt, 'options': options, 'correct': correct if isinstance(correct, list) else [correct], 'explanation': explanation}
