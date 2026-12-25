import prices from "./data/closes.json" with { type: "json" };
export const stocks = {
  DORDI: {
    name: "Dordi Khola Jal Bidyut Company",
    event: "Rights issue",
    ratio: 100,
    reference: 349.5,
  },
  NMB: { name: "NMB Bank", event: "Bonus shares", ratio: 5, reference: 242.76 },
};
export const cash = 20000,
  cutoff = 60,
  last = 20;
export const series = (s) => prices[s];
export const news = {
  "Quarterly loss": {
    move: -7,
    duration: 20,
    headline: "Company reports an unexpected quarterly loss.",
  },
  "Earnings beat": {
    move: 6,
    duration: 10,
    headline: "Profit exceeds expectations after a strong quarter.",
  },
  "Rate cut": {
    move: 3,
    duration: 5,
    headline: "The central bank cuts its policy rate.",
  },
  "Political unrest": {
    move: -5,
    duration: 5,
    headline: "Political unrest raises concerns about business disruption.",
  },
};
export const bonus = "Bonus shares";
export const headlines = [bonus, ...Object.keys(news)];
// A temporary level difference from the identical no-news path.
export function reaction(move, duration, age) {
  return age < 1 ? 1 : 1 + (move / 100) * Math.max(0, 1 - (age - 1) / duration);
}
export const defaults = (s) => ({
  s,
  event: stocks[s].event,
  ratio: stocks[s].ratio,
  price: 100,
  shares: 100,
  subscribe: true,
  move: 0,
  duration: 10,
});
const round = (x) => Math.round((x + 1e-9) * 100) / 100;
export function model({
  s,
  event,
  ratio,
  price,
  shares,
  subscribe,
  move,
  duration,
}) {
  const stock = stocks[s],
    rights = event === "Rights issue",
    issue = rights ? price : 0;
  const original =
    event === stock.event &&
    ratio === stock.ratio &&
    (!rights || price === 100);
  const history = prices[s].slice(0, cutoff + 1);
  const close = history.at(-1)[1];
  if (news[event]) {
    move ??= news[event].move;
    duration ??= news[event].duration;
    // Replay the previous 20 returns on the new timeline, excluding the actual corporate action.
    const base = history[cutoff - last][1];
    const baseline = prices[s]
      .slice(cutoff + 1)
      .map(([date], i) => [
        date,
        round((close * history[cutoff - last + 1 + i][1]) / base),
      ]);
    const path = baseline.map(([date, p], i) => [
      date,
      round(p * reaction(move, duration, i + 1)),
    ]);
    const start = round(cash + shares * close);
    return {
      history,
      baseline,
      path,
      close,
      reference: close,
      original: false,
      rights: false,
      added: 0,
      cost: 0,
      start,
      at(day) {
        const value = day ? path[day - 1][1] : close;
        const wealth = round(cash + shares * value);
        return {
          value,
          wealth,
          delta: round(wealth - start),
          impact: day ? round(shares * (value - baseline[day - 1][1])) : 0,
        };
      },
    };
  }
  const reference = original
    ? stock.reference
    : round((100 * close + ratio * issue) / (100 + ratio));
  const path = prices[s]
    .slice(cutoff + 1)
    .map(([d, p]) => [
      d,
      original ? p : round((p * reference) / stock.reference),
    ]);
  const added = rights && !subscribe ? 0 : (shares * ratio) / 100;
  const cost = added * issue,
    start = cash + shares * close;
  function at(day) {
    const value = day === 0 ? reference : path[day - 1][1];
    const wealth = round((shares + added) * value + cash - cost);
    return { value, wealth, delta: round(wealth - start) };
  }
  return {
    history,
    path,
    close,
    reference,
    original,
    rights,
    added,
    cost,
    start,
    at,
  };
}
export function fresh() {
  return {
    day: 20,
    balance: 100000,
    units: 0,
    trades: [],
    events: [],
    pending: 0,
    surprise: null,
  };
}
export function announce(account, type) {
  const { day, events } = account;
  if (!headlines.includes(type) || account.surprise || events[0]?.day === day)
    throw Error("Advance a session before adding news.");
  if (day + (type === bonus ? 4 : 1) > cutoff)
    throw Error("Too few sessions left for this event.");
  const item = { type, day };
  return { ...account, events: [item, ...events] };
}
export function schedule(account, type) {
  if (account.day + 6 > cutoff || account.surprise || !headlines.includes(type))
    throw Error("Cannot schedule news here.");
  return { ...account, surprise: { type, day: account.day + 2 } };
}
export function paperPrice(s, events, day) {
  let p = prices[s][day][1];
  for (const item of events) {
    const age = day - item.day;
    if (item.type === bonus) {
      if (age >= 2) p /= 1.1;
    } else {
      const { move, duration } = news[item.type];
      p *= reaction(move, duration, age);
    }
  }
  return round(p);
}
export function step(s, account, side, qty) {
  const { day, balance, units, trades } = account;
  if (day >= cutoff) throw Error("End of practice window.");
  if (side !== 0 && (!Number.isSafeInteger(qty) || qty < 1))
    throw Error("Enter a positive whole number of shares.");
  const date = prices[s][day + 1][0],
    price = paperPrice(s, account.events, day + 1),
    change = side === 0 ? 0 : qty * side;
  let available = units,
    pending = account.pending,
    funds = balance;
  // Credit previously earned shares before calculating a new entitlement.
  for (const item of account.events) {
    if (item.type === bonus && day + 1 - item.day === 4) {
      available += item.award;
      pending -= item.award;
    }
  }
  const events = account.events.map((item) => {
    if (item.type !== bonus || day + 1 - item.day !== 2) return item;
    // The preceding close determines eligibility, before today's order.
    const award = Math.floor(units / 10);
    const cashInLieu = round(((units % 10) * price) / 10);
    funds += cashInLieu;
    pending += award;
    return { ...item, eligible: units, award, cashInLieu };
  });
  const next = round(funds - change * price);
  if (next < 0 || available + change < 0)
    throw Error("Order cannot be filled. Check cash and sellable shares.");
  const result = {
    ...account,
    day: day + 1,
    balance: next,
    units: available + change,
    pending,
    events,
    trades: side ? [{ date, change, price }, ...trades] : trades,
  };
  if (account.surprise?.day === day + 1)
    return announce({ ...result, surprise: null }, account.surprise.type);
  return result;
}
