import { describe, expect, it } from 'vitest';
import { LANGUAGE_COURSES } from './catalogue';
import { tracks } from './courses/all';
import { projectTests } from './projectTests';

for (const { id, name } of LANGUAGE_COURSES) {
  const project = tracks[id].project;
  const download = projectTests(id, project);

  describe(name + ' portfolio tests', () => {
    it('keeps the starter and test download separate and runnable offline after setup', () => {
      expect(download.filename).toMatch(/^[a-zA-Z0-9_-]+\.[a-z]+$/);
      expect(download.filename).not.toEqual(project.filename);
      expect(download.instructions).toContain(download.filename);
      expect(download.instructions).toContain(project.filename);
      expect(download.command).toContain(id === 'rust' ? 'manifest' : download.filename);
      expect(download.code + download.command).not.toMatch(/https?:\/\/|fetch\(|npm install|pip install/);
      expect(projectTests(id, project)).toEqual(download);
    });

    it('uses the actual solution entry point and includes a failure case', () => {
      const [definition, invocation, edge] = ({
        python: ['def reconcile(lines)', 'from refunds import reconcile', 'refund("r2", "Ops", True)'],
        javascript: ['export function summarise(', 'import { summarise } from "./dispatch.mjs"', 'amount: "75"'],
        typescript: ['function summarise(', 'summarise(rows)', 'qty: 1001'],
        java: ['static void post(', 'Main.post(row, seen, totals)', 'z4,Shop,4,extra'],
        rust: ['fn main()', 'env!("CARGO_BIN_EXE_dispatch_check")', 'BOM,4294967295'],
      } as const)[id];
      expect(project.starter).toContain(definition);
      expect(download.code).toContain(invocation);
      expect(download.code).toContain(edge);
      expect(download.code).toMatch(/assert|AssertionError|throw new Error/);
    });
  });
}
