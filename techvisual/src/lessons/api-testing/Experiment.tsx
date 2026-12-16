import { arrayOf, choice, range, useSimState, where } from "../../lesson-kit/simDraft";
import { useMemo } from "react";
import { Pill } from "../../lesson-kit/EventLog";
import { Slider, Toggle } from "../../lesson-kit/controls";
import type { PanelProps } from "../../lesson-kit/StandardLesson";
import { RequestBuilder } from "./RequestBuilder";
import {
  ASSERTIONS,
  assertionMatrix,
  respond,
  TIME_LIMITS,
  type AssertionId,
} from "./sim";

export function Experiment({ text, onInteract }: PanelProps) {
  const [selected, setSelected] = useSimState<AssertionId[]>(
    "selected", ["status"],
    where(arrayOf(choice(...ASSERTIONS), ASSERTIONS.length), (xs) => new Set(xs).size === xs.length),
  );
  const [limit, setLimit] = useSimState("limit", TIME_LIMITS.initial, range(TIME_LIMITS));
  const m = useMemo(() => assertionMatrix(selected, limit), [selected, limit]);
  const toggle = (a: AssertionId) => (on: boolean) => {
    setSelected((s) =>
      on
        ? ASSERTIONS.filter((x) => x === a || s.includes(x))
        : s.filter((x) => x !== a),
    );
    onInteract();
  };
  const bugs = m.caught.length + m.missed.length;
  const tone = m.falseAlarm
    ? "overloaded"
    : m.missed.length === 0
      ? "ok"
      : "busy";
  const label = (a: AssertionId) =>
    a === "time"
      ? text("exp.assert.time", { ms: limit })
      : text(`exp.assert.${a}`);

  return (
    <>
      <RequestBuilder text={text} onInteract={onInteract} />
      <h3 className="experiment__part">{text("exp.part2")}</h3>
      <div className="experiment">
        <div className="experiment__controls">
          <h3>{text("exp.assertHeading")}</h3>
          {ASSERTIONS.map((a) => (
            <Toggle
              key={a}
              label={label(a)}
              checked={selected.includes(a)}
              onChange={toggle(a)}
              testId={`assert-${a}`}
            />
          ))}
          <Slider
            label={text("exp.limit")}
            value={limit}
            {...TIME_LIMITS}
            valueText={text("exp.ms", { ms: limit })}
            onChange={(v) => {
              setLimit(v);
              onInteract();
            }}
            testId="exp-limit"
          />
        </div>
        <div className="experiment__results">
          <h3>{text("exp.resultsHeading")}</h3>
          <table className="break-it__table" data-testid="exp-matrix">
            <thead>
              <tr>
                <th scope="col">{text("exp.colVersion")}</th>
                <th scope="col">{text("exp.colResponse")}</th>
                <th scope="col">{text("exp.colResult")}</th>
              </tr>
            </thead>
            <tbody>
              {m.rows.map((r) => {
                const res = respond(r.version);
                const bug = r.version !== "correct";
                const good = bug ? !r.passes : r.passes;
                return (
                  <tr
                    key={r.version}
                    data-version={r.version}
                    data-passes={r.passes}
                  >
                    <th scope="row">{text(`exp.version.${r.version}`)}</th>
                    <td data-label={text("exp.colResponse")}>
                      <code>
                        {text("exp.response", {
                          status: res.status,
                          ms: res.ms,
                        })}
                      </code>
                    </td>
                    <td data-label={text("exp.colResult")}>
                      <Pill tone={good ? "ok" : "bad"}>
                        {r.passes
                          ? bug
                            ? text("exp.result.missed")
                            : text("exp.result.passes")
                          : bug
                            ? text("exp.result.caught")
                            : text("exp.result.falseAlarm")}
                      </Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p
            className={`status-line status-line--${tone}`}
            role="status"
            data-testid="exp-summary"
            data-caught={m.caught.length}
          >
            {text("exp.summary", { caught: m.caught.length, total: bugs })}{" "}
            {m.falseAlarm
              ? text("exp.status.falseAlarm")
              : m.missed.length === 0
                ? text("exp.status.all")
                : text("exp.status.some")}
          </p>
        </div>
      </div>
    </>
  );
}
