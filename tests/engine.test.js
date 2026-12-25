import test from "node:test";
import assert from "node:assert/strict";
import {
  model,
  news,
  paperPrice,
  announce,
  schedule,
  bonus,
  defaults,
  fresh,
  step,
  series,
  cutoff,
  cash,
} from "../src/engine.js";
const d = defaults("DORDI"),
  n = defaults("NMB");
test("historical prices match the two dated actions", () => {
  for (const [config, previous, reference, first, end] of [
    [d, 599, 349.5, 384.4, 370.13],
    [n, 254.9, 242.76, 235.1, 240.1],
  ]) {
    const m = model(config);
    assert.equal(m.close, previous);
    assert.equal(m.reference, reference);
    assert.equal(m.at(1).value, first);
    assert.equal(m.at(20).value, end);
    assert.equal(m.path.length, 20);
    assert.equal(m.history.length, 61);
    assert.ok(m.original);
    assert.deepEqual(
      series(config.s).map((a) => a[0]),
      series(config.s)
        .map((a) => a[0])
        .sort(),
    );
  }
});
test("full rights cost cash, while a bonus adds units for free", () => {
  assert.equal(model(d).at(0).delta, 0);
  assert.equal(model(d).cost, 10000);
  assert.equal(model(d).at(20).delta, 4126);
  assert.equal(model(n).cost, 0);
  assert.equal(model(n).added, 5);
  assert.ok(Math.abs(model(n).at(0).delta) < 0.5);
  assert.ok(model({ ...d, shares: 500 }).cost > cash);
});
test("skipping rights leaves the market path unchanged", () => {
  const skipped = model({ ...d, subscribe: false });
  assert.deepEqual(skipped.path, model(d).path);
  assert.equal(skipped.cost, 0);
  assert.equal(skipped.at(0).delta, -24950);
});
test("changed terms preserve relative historical moves", () => {
  const m = model({ ...d, event: n.event, ratio: 20 });
  assert.equal(m.original, false);
  assert.equal(m.reference, 499.17);
  assert.ok(Math.abs(m.at(1).value - (384.4 * 499.17) / 349.5) < 0.005);
});
test("practice orders fill only on the next close", () => {
  let a = fresh();
  for (const [side, qty] of [
    [-1, 1],
    [1, 10000],
    [1, 1.3],
    [1, 0],
  ])
    assert.throws(() => step("NMB", a, side, qty));
  a = step("NMB", a, 1, 10);
  assert.equal(a.trades[0].price, series("NMB")[21][1]);
  assert.equal(a.units, 10);
  a = step("NMB", a, -1, 10);
  assert.equal(a.units, 0);
  while (a.day < cutoff) a = step("NMB", a, 0);
  assert.throws(() => step("NMB", a, 0));
});
test("news uses a common baseline without adding shares or adjusting the close", () => {
  for (const event of Object.keys(news)) {
    const scenario = model({ ...d, event, ...news[event] });
    assert.equal(scenario.at(0).value, 599);
    assert.equal(scenario.added, 0);
    assert.equal(scenario.cost, 0);
    assert.equal(Math.sign(scenario.at(1).impact), Math.sign(news[event].move));
    const neutral = model({ ...d, event, ...news[event], move: 0 });
    assert.deepEqual(scenario.baseline, neutral.path);
    assert.equal(neutral.at(1).impact, 0);
  }
});
test("news effects fade and actual fills follow the altered close", () => {
  const a = announce(fresh(), "Rate cut");
  assert.equal(paperPrice("DORDI", a.events, a.day), series("DORDI")[a.day][1]);
  const b = step("DORDI", a, 1, 10);
  assert.equal(b.trades[0].price, paperPrice("DORDI", a.events, b.day));
  assert.ok(b.trades[0].price > series("DORDI")[b.day][1]);
  assert.equal(
    paperPrice("DORDI", a.events, a.day + 6),
    series("DORDI")[a.day + 6][1],
  );
});
test("bonus eligibility uses the last pre-adjustment position, including fractional compensation", () => {
  const a = announce(fresh(), bonus);
  const b = step("NMB", a, 1, 15);
  const c = step("NMB", b, -1, 15);
  const price = c.trades[0].price;
  assert.ok(Math.abs(series("NMB")[c.day][1] / 1.1 - price) < 0.006);
  assert.equal(c.pending, 1);
  assert.equal(c.units, 0);
  assert.ok(Math.abs(c.balance - b.balance - 15.5 * price) < 0.006);
  assert.throws(() => step("NMB", c, -1, 1));
  const e = step("NMB", step("NMB", c, 0), 0);
  assert.equal(e.pending, 0);
  assert.equal(e.units, 1);
  assert.equal(step("NMB", e, 0).units, 1);
});
test("surprise arrives only after two sessions and stays local to its account", () => {
  const a = fresh();
  const b = step("NMB", schedule(a, bonus), 0);
  assert.equal(b.events.length, 0);
  const c = step("NMB", b, 0);
  assert.equal(c.events[0].type, bonus);
  assert.equal(c.events[0].day, c.day);
  assert.equal(a.events.length, 0);
  assert.throws(() => announce({ ...a, day: cutoff - 3 }, bonus));
  assert.throws(() => schedule({ ...a, day: cutoff - 5 }, "Rate cut"));
});
