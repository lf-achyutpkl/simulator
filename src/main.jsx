import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  FlaskConical,
  ChartCandlestick,
  BookOpen,
  History,
  RotateCcw,
  Play,
  Pause,
  ChevronDown,
  SlidersHorizontal,
  Landmark,
  Waves,
  Gift,
  Files,
  ArrowRight,
  Info,
  X,
  Trash2,
  SkipForward,
  ArrowUpRight,
  ArrowDownRight,
  ChevronsRight,
  Newspaper,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import {
  stocks,
  news,
  bonus,
  headlines,
  announce,
  schedule,
  paperPrice,
  series,
  defaults,
  model,
  cash,
  last,
  fresh,
  cutoff,
  step,
} from "./engine.js";
import Chart, { money, date } from "./Chart.jsx";

function Stock({ s, select }) {
  return (
    <div className="stock">
      <span className={"symbol " + s}>
        {s === "DORDI" ? <Waves /> : <Landmark />}
      </span>
      <div>
        <b>
          {s} <ChevronDown size={16} />
        </b>
        <small>{stocks[s].name}</small>
      </div>
      <select
        aria-label="Choose stock"
        value={s}
        onChange={(e) => select(e.target.value)}
      >
        {Object.keys(stocks).map((key) => (
          <option key={key} value={key}>
            {key} — {stocks[key].name}
          </option>
        ))}
      </select>
    </div>
  );
}
function AboutPopover() {
  const [open, show] = useState(false),
    wrap = useRef();
  useEffect(() => {
    if (!open) return;
    function dismiss(e) {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !wrap.current.contains(e.target))
      )
        show(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);
  return (
    <div className="aboutWrap" ref={wrap}>
      <button
        className="about"
        aria-label="About Scenario Lab"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        <Info />
      </button>
      {open && (
        <div className="popover" role="region" aria-label="About Scenario Lab">
          <div className="row">
            <b>What this section does</b>
            <button
              className="close"
              aria-label="Close"
              onClick={() => show(false)}
            >
              <X />
            </button>
          </div>
          <p>
            Replays two real NEPSE corporate actions — DORDI’s 1:1 rights issue
            and NMB’s 5% bonus — across 60 prior and 20 subsequent sessions.
            Change one input at a time, scrub through each session, compare with
            the dashed no-news line, and save runs to contrast outcomes.
          </p>
          <p>
            <b>What it teaches</b>
            <br />
            An adjusted reference price is a rule calculation, not a trading
            loss. Rights need cash upfront while bonus shares are free, and
            pending shares count toward wealth before they are sellable. A
            fictional news gap starts next session and fades — it is a stress
            test, not a forecast.
          </p>
          <small>Fixed teaching assumptions · No AI or live market data.</small>
        </div>
      )}
    </div>
  );
}
function Modal({ title, close, children }) {
  const dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Guide() {
  return (
    <>
      <p>
        Choose a stock from the ticker menu. Before pressing Run, predict your
        total wealth after the event. Scrub back to the adjustment, then move
        forward to see the market reaction.
      </p>
      <h3>Rights issue</h3>
      <p>
        Each 100 shares entitles you to buy the chosen number at the issue
        price. With full subscription, the reference is (old price + ratio ×
        issue price) ÷ (1 + ratio). Skipping lets rights lapse with no proceeds
        here.
      </p>
      <h3>Bonus shares</h3>
      <p>
        Additional shares cost nothing. Divide the old price by (1 + ratio) for
        the reference. A 5% bonus means a ratio of 0.05. Rounding may cause
        small differences.
      </p>
      <h3>What the chart means</h3>
      <p>
        Original cases use recorded closes from{" "}
        <a
          href="https://github.com/binayabaral/nepal-market-data"
          target="_blank"
          rel="noreferrer"
        >
          Nepal Market Data
        </a>
        . The dashed drop connects the close to a theoretical reference. Edited
        terms scale subsequent closes by the new reference divided by the
        original. This reuses one historical reaction, without forecasting a new
        one.
      </p>
      <p>
        We reserve subscription cash and count future shares immediately for
        valuation. Real credit and listing can take months. Fees and taxes are
        omitted. Paper Trade uses a separate balance and fills orders at the
        next session’s close, including any active simulated news.
      </p>
      <h3>Market news</h3>
      <p>
        These headlines are fictional. The dashed line repeats the preceding 20
        daily returns from the current close. The assumed price gap starts next
        session and fades linearly to zero over the selected period. A positive
        surprise can still coincide with a falling price.
      </p>
      <h3>Paper Trade news</h3>
      <p>
        Drop news after the current close or schedule a random headline two
        sessions ahead. Price effects multiply when headlines overlap. The 10%
        bonus uses holdings at the next close, adjusts two sessions after
        announcement and credits whole shares after four. Fractions pay cash at
        the adjusted session’s close. This is a compressed teaching exercise.
      </p>
    </>
  );
}
const key = "marketlab-runs-v1";
function readRuns() {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}
function Delta({ n }) {
  return (
    <strong className={n < 0 ? "loss" : "gain"}>
      {n < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
      {n < 0 ? "−" : "+"}Rs {money(Math.abs(n))}
    </strong>
  );
}
function Lab() {
  const [config, setConfig] = useState(defaults("DORDI"));
  const { s, event, ratio, shares, price, subscribe, move, duration } = config;
  const shock = news[event];
  const m = model(config),
    valid = m.cost <= cash;
  const [day, setDay] = useState(last),
    [playing, play] = useState(false);
  const [runs, setRuns] = useState(readRuns),
    [show, open] = useState(false),
    [volatile, warn] = useState(false);
  const [mode, setMode] = useState("preview");
  const { wealth, value, delta, impact } = m.at(day);
  function save(list) {
    setRuns(list);
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      warn(true);
    }
  }
  function update(change) {
    setConfig({ ...config, ...change });
    play(false);
    setDay(last);
    setMode("preview");
  }
  function start() {
    if (window.matchMedia("(max-width:800px)").matches)
      document.querySelector(".chart").scrollIntoView({ block: "start" });
    setDay(0);
    play(true);
    setMode("run");
  }
  useEffect(() => {
    if (!playing) return;
    if (day === last) {
      play(false);
      if (mode === "run") {
        save([config, ...runs].slice(0, 12));
        setMode("saved");
      }
      return;
    }
    const timer = setTimeout(() => setDay(day + 1), day ? 240 : 850);
    return () => clearTimeout(timer);
  }, [day, playing]);
  function inspect(n) {
    play(false);
    setDay(n);
    setMode("inspect");
  }
  return (
    <>
      <div className="title row">
        <div>
          <div className="titleHead">
            <h1>Scenario Lab</h1>
            <AboutPopover />
          </div>
          <p>
            Explore how company announcements and market news affect your
            portfolio.
          </p>
        </div>
        <button
          className="outline"
          onClick={() => {
            play(false);
            open(true);
          }}
        >
          <History />
          Run history
          {runs.length > 0 && <span className="count">{runs.length}</span>}
        </button>
      </div>
      <div className="grid">
        <section className="card chart">
          <div className="row">
            <Stock s={s} select={(v) => update(defaults(v))} />
            <div className="num">
              <small>Pre-event close</small>
              <b>Rs {money(m.close)}</b>
            </div>
          </div>
          <div className="legend">
            <span>Historical price</span>
            <span>{m.original ? "Actual replay" : "Simulated price"}</span>
            {shock && <span className="baseline">No news</span>}
            <small>NPR</small>
          </div>
          <Chart {...m} event={event} day={day} />
          <div className="timeline">
            <button
              className="round"
              aria-label={playing ? "Pause" : "Play replay"}
              onClick={() => {
                if (day === last) {
                  setDay(0);
                  setMode("inspect");
                }
                play(!playing);
              }}
            >
              {playing ? (
                <Pause fill="currentColor" />
              ) : (
                <Play fill="currentColor" />
              )}
            </button>
            <div className="timelineText">
              <b>
                {day
                  ? date(m.path[day - 1][0], true)
                  : shock
                    ? "Headline"
                    : "Adjustment"}
              </b>
              <small>{day ? "Day " + day + " of 20" : "Before trading"}</small>
            </div>
            <input
              type="range"
              aria-label="Replay session"
              value={day}
              min="0"
              max={last}
              onChange={(e) => inspect(+e.target.value)}
              style={{ "--pct": day * 5 + "%" }}
            />
            <button
              aria-label="Next session"
              disabled={day === last}
              onClick={() => inspect(day + 1)}
            >
              <SkipForward />
            </button>
          </div>
        </section>
        <section className="card panel">
          <div className="row">
            <h2>
              <SlidersHorizontal />
              Scenario setup
            </h2>
            <button className="reset" onClick={() => update(defaults(s))}>
              <RotateCcw />
              Reset
            </button>
          </div>
          <h3>Corporate action</h3>
          <div className="choices">
            {["Rights issue", "Bonus shares"].map((type, i) => (
              <button
                key={type}
                aria-pressed={type === event}
                onClick={() =>
                  update({
                    event: type,
                    ratio: i ? 5 : 100,
                    subscribe: true,
                    price: 100,
                  })
                }
              >
                {i ? <Gift /> : <Files />}
                {type}
              </button>
            ))}
          </div>
          <label className="marketSelect">
            Market news
            <select
              value={shock ? event : ""}
              onChange={(e) => {
                const type = e.target.value;
                update({
                  event: type,
                  move: news[type].move,
                  duration: news[type].duration,
                });
              }}
            >
              <option value="" disabled>
                Choose a headline
              </option>
              {Object.keys(news).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          {shock ? (
            <>
              <div className="row ratio">
                <label htmlFor="reaction">Initial price gap</label>
                <output>
                  {move > 0 ? "+" : ""}
                  {move}%
                </output>
              </div>
              <input
                type="range"
                id="reaction"
                min="-10"
                max="10"
                value={move}
                onChange={(e) => update({ move: +e.target.value })}
                style={{ "--pct": (move + 10) * 5 + "%" }}
              />
              <div className="row scale">
                <small>−10%</small>
                <small>+10%</small>
              </div>
            </>
          ) : (
            <>
              <div className="row ratio">
                <label htmlFor="ratio">
                  {m.rights ? "Rights ratio" : "Bonus rate"}
                </label>
                <output>{ratio}%</output>
              </div>
              <input
                id="ratio"
                type="range"
                min="5"
                max="100"
                step="5"
                value={ratio}
                onChange={(e) => update({ ratio: +e.target.value })}
                style={{ "--pct": (ratio - 5) / 0.95 + "%" }}
              />
              <div className="row scale">
                <small>5%</small>
                <small>100%</small>
              </div>
            </>
          )}
          <div className="fields">
            {shock && (
              <label>
                Fade period
                <select
                  value={duration}
                  onChange={(e) => update({ duration: +e.target.value })}
                >
                  {[5, 10, 20, 40].map((n) => (
                    <option value={n} key={n}>
                      {n} sessions
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Shares held
              <select
                value={shares}
                onChange={(e) => update({ shares: +e.target.value })}
              >
                {[20, 40, 60, 80, 100, 200, 500].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            {m.rights && (
              <label>
                Issue price (Rs)
                <select
                  value={price}
                  onChange={(e) => update({ price: +e.target.value })}
                >
                  {[50, 75, 100, 125, 150, 200].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {m.rights && (
            <label className="check">
              <input
                type="checkbox"
                checked={subscribe}
                onChange={() => update({ subscribe: !subscribe })}
              />
              Subscribe to all rights
            </label>
          )}
          <div className="explain">
            <Info />
            <div>
              {shock ? (
                <>
                  <b>Fictional headline</b>
                  <p>
                    {shock.headline} The assumed price gap fades over {duration}{" "}
                    sessions.
                  </p>
                </>
              ) : (
                <>
                  <b>{m.original ? "Historical case" : "Hypothetical case"}</b>
                  <p>
                    {m.rights
                      ? subscribe
                        ? "Reserve Rs " +
                          m.cost.toLocaleString("en-US") +
                          " for " +
                          m.added +
                          " new shares."
                        : "Your rights lapse without payment."
                      : "Receive " +
                        m.added +
                        " additional shares at no cost."}{" "}
                    {valid
                      ? "Adjusted reference: Rs " + money(m.reference) + "."
                      : "Only Rs 20,000 available. Reduce quantity or skip."}
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            className="primary"
            disabled={!valid}
            onClick={
              playing
                ? () => play(false)
                : mode === "run"
                  ? () => play(true)
                  : start
            }
          >
            {playing ? <Pause /> : <Play fill="currentColor" />}
            {playing
              ? "Pause simulation"
              : mode === "run"
                ? "Resume simulation"
                : mode === "saved"
                  ? "Run again"
                  : "Run simulation"}
          </button>
        </section>
        <section className="card impact">
          <div className="row">
            <h2>Portfolio impact</h2>
            <small aria-live="polite">
              {!valid
                ? "Insufficient cash"
                : playing
                  ? "Running…"
                  : mode === "saved"
                    ? "Run saved"
                    : mode === "preview"
                      ? "Preview · 20 sessions"
                      : day
                        ? "Session " + day
                        : shock
                          ? "Headline"
                          : "Adjustment"}
            </small>
          </div>
          {valid ? (
            <>
              <div className="totals">
                <div>
                  <small>Total value</small>
                  <b>Rs {money(wealth)}</b>
                </div>
                <div>
                  <small>Net change</small>
                  <Delta n={delta} />
                </div>
              </div>
              {shock && (
                <div className="newsDelta">
                  Impact vs. no news <Delta n={impact} />
                </div>
              )}
              <table>
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Before</th>
                    <th>
                      {day ? "Session " + day : shock ? "Headline" : "Adjusted"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Shares incl. pending", shares, shares + m.added],
                    ["Price (Rs)", money(m.close), money(value)],
                    ["Cash (Rs)", money(cash), money(cash - m.cost)],
                    ["Total (Rs)", money(m.start), money(wealth)],
                  ].map((row) => (
                    <tr key={row[0]}>
                      {row.map((v, i) => (
                        <td key={i}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="note">
                {shock ? (
                  <>
                    The no-news line repeats the prior 20 returns. The first
                    session’s gap changes your position by Rs{" "}
                    {money(m.at(1).impact)}. A fading gap can leave little or no
                    difference by session 20. These are assumptions, not
                    estimated reactions.
                  </>
                ) : (
                  <>
                    {m.rights && !subscribe
                      ? "Lapsed rights reduce your stake. "
                      : "The adjustment alone preserves wealth apart from rounding. "}
                    Pending shares count toward value before they can be sold.{" "}
                    {m.original
                      ? "Replay uses recorded closes."
                      : "This model reuses the original percentage moves."}
                  </>
                )}
              </p>
            </>
          ) : (
            <p>Reduce the subscription cost to preview your portfolio.</p>
          )}
        </section>
      </div>
      {show && (
        <Modal title="Run history" close={() => open(false)}>
          <p>
            Compare final values after 20 sessions.{" "}
            {volatile
              ? "Storage unavailable. Runs last for this visit."
              : "The last 12 completed runs are stored on this device."}
          </p>
          {!runs.length ? (
            <p>Complete a simulation to save your first result.</p>
          ) : (
            runs.map((r, i) => {
              const result = model(r).at(last);
              return (
                <button
                  key={i}
                  className="saved"
                  onClick={() => {
                    update(r);
                    open(false);
                  }}
                >
                  <div>
                    <b>
                      {r.s} · {news[r.event] ? r.move : r.ratio}% {r.event}
                    </b>
                    <small>
                      {r.shares} shares
                      {news[r.event] && " · " + r.duration + " sessions"}
                      {r.event === "Rights issue"
                        ? " · Rs " +
                          r.price +
                          " · " +
                          (r.subscribe ? "Subscribed" : "Skipped")
                        : ""}
                    </small>
                    <small>Rs {money(result.wealth)}</small>
                  </div>
                  <Delta n={result.delta} />
                  <ArrowRight />
                </button>
              );
            })
          )}
          {runs.length > 0 && (
            <button className="reset" onClick={() => save([])}>
              <Trash2 />
              Clear history
            </button>
          )}
        </Modal>
      )}
    </>
  );
}
function NewsDesk({ a, s, apply }) {
  const [type, choose] = useState(bonus);
  const left = cutoff - a.day;
  const blocked = a.events[0]?.day === a.day || a.surprise;
  const selected = left < 4 && type === bonus ? headlines[1] : type;
  function surprise() {
    apply(schedule(a, headlines[Math.floor(Math.random() * headlines.length)]));
  }
  return (
    <section className="card newsroom">
      <div className="row">
        <h2>
          <Newspaper />
          News desk
        </h2>
        <small>Fictional events</small>
      </div>
      <div className="desk">
        <select
          aria-label="News headline"
          value={selected}
          onChange={(e) => choose(e.target.value)}
        >
          {headlines.map((n) => (
            <option key={n} value={n} disabled={n === bonus && left < 4}>
              {n === bonus ? "10% bonus shares" : n}
            </option>
          ))}
        </select>
        <button
          className="primary"
          disabled={!!blocked || !left}
          onClick={() => apply(announce(a, selected))}
        >
          Drop news
        </button>
        <button
          className="outline"
          disabled={!!a.surprise || left < 6}
          onClick={surprise}
        >
          Surprise me
        </button>
      </div>
      <div aria-live="polite">
        <p className="note">
          {!left
            ? "Practice complete. Restart for a new session."
            : a.surprise
              ? "A mystery headline arrives in " +
                (a.surprise.day - a.day) +
                " session(s)."
              : blocked
                ? "Trade or skip a session to see the next close."
                : "Drop a headline now or schedule a surprise two sessions ahead."}
        </p>
        {a.events.map((item) => {
          const age = a.day - item.day;
          const when = (n) => date(series(s)[item.day + n][0]);
          const shock = news[item.type];
          return (
            <div className="headline" key={item.day}>
              <div className="row">
                <b>{item.type === bonus ? "10% bonus announced" : item.type}</b>
                <small>{when(0)}</small>
              </div>
              <p>
                {shock
                  ? shock.headline +
                    " " +
                    (age === 0
                      ? "Price reaction starts next session."
                      : "Assumed gap " +
                        (shock.move > 0 ? "+" : "") +
                        shock.move +
                        "% in the first session, fading over " +
                        shock.duration +
                        " sessions.")
                  : age < 2
                    ? "Hold through the " +
                      when(1) +
                      " close to qualify. Price adjusts on " +
                      when(2) +
                      ". Whole shares become sellable on " +
                      when(4) +
                      "."
                    : item.eligible +
                      " eligible shares. " +
                      item.award +
                      (age < 4 ? " pending until " : " credited on ") +
                      when(4) +
                      ". Rs " +
                      money(item.cashInLieu) +
                      " paid for fractions."}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
function Paper() {
  const [s, select] = useState("DORDI"),
    [accounts, set] = useState({ DORDI: fresh(), NMB: fresh() });
  const [qty, quantity] = useState("10"),
    [error, message] = useState("");
  const a = accounts[s],
    hist = series(s)
      .slice(0, a.day + 1)
      .map(([date], i) => [date, paperPrice(s, a.events, i)]),
    [d, p] = hist.at(-1);
  function apply(account) {
    set({ ...accounts, [s]: account });
    message("");
  }
  function advance(side) {
    try {
      apply(step(s, a, side, +qty));
    } catch (e) {
      message(e.message);
    }
  }
  return (
    <>
      <div className="title">
        <h1>Paper Trade</h1>
        <p>
          Practise with Rs 100,000 per stock. Drop fictional news between trades
          or schedule a surprise.
        </p>
      </div>
      <div className="grid">
        <section className="card chart">
          <div className="row">
            <Stock
              s={s}
              select={(v) => {
                select(v);
                message("");
              }}
            />
            <div className="num">
              <small>{date(d, true)}</small>
              <b>Rs {money(p)}</b>
            </div>
          </div>
          <div className="legend">
            <span>
              {a.events.length ? "Simulated price" : "Historical price"}
            </span>
            {a.events.length > 0 && <span>News</span>}
            <small>NPR</small>
          </div>
          <Chart history={hist} markers={a.events} />
          {a.events.length > 0 && (
            <p className="marketStatus" role="status">
              Latest ·{" "}
              {a.events[0].type === bonus
                ? "10% bonus shares"
                : a.events[0].type}{" "}
              · {date(series(s)[a.events[0].day][0])}
              {a.events[0].type === bonus ? (
                a.day - a.events[0].day < 2 ? (
                  " · Adjustment on " + date(series(s)[a.events[0].day + 2][0])
                ) : (
                  " · Adjusted"
                )
              ) : (
                <span>
                  {" "}
                  ·{" "}
                  {a.events[0].day === a.day
                    ? "Reaction next session"
                    : "Rs " +
                      money(p - paperPrice(s, a.events.slice(1), a.day)) +
                      " per share vs. without this headline"}
                </span>
              )}
            </p>
          )}
          <div className="row timeline">
            <b>{cutoff - a.day} sessions left</b>
            <button
              className="outline"
              disabled={a.day === cutoff}
              onClick={() => advance(0)}
            >
              Skip session
              <ChevronsRight />
            </button>
          </div>
        </section>
        <section className="card panel">
          <div className="row">
            <h2>Practice order</h2>
            <button className="reset" onClick={() => apply(fresh())}>
              <RotateCcw />
              Restart
            </button>
          </div>
          <div className="details">
            {[
              ["Cash", money(a.balance)],
              ["Sellable shares", a.units],
              ["Pending bonus", a.pending],
              ["Total (Rs)", money(a.balance + p * (a.units + a.pending))],
            ].map(([k, v]) => (
              <p className="row" key={k}>
                {k}
                <b>{v}</b>
              </p>
            ))}
          </div>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => quantity(e.target.value)}
            />
          </label>
          <p>
            Orders fill at the next session’s close. No fees or taxes. Practice
            resets on refresh.
          </p>
          {error && (
            <p className="loss" role="alert">
              {error}
            </p>
          )}
          <div className="fields">
            {[1, -1].map((side) => (
              <button
                key={side}
                disabled={a.day === cutoff}
                className={side === 1 ? "primary" : "outline"}
                onClick={() => advance(side)}
              >
                {side === 1 ? "Buy" : "Sell"}
              </button>
            ))}
          </div>
        </section>
        <NewsDesk key={s} a={a} s={s} apply={apply} />
        <section className="card impact">
          <h2>Trade history</h2>
          {!a.trades.length ? (
            <p>No orders filled yet.</p>
          ) : (
            a.trades.map((t) => (
              <p className="row" key={t.date}>
                {date(t.date, true)}
                <b>
                  {t.change > 0 ? "Bought" : "Sold"} {Math.abs(t.change)} at Rs{" "}
                  {money(t.price)}
                </b>
              </p>
            ))
          )}
        </section>
      </div>
    </>
  );
}
function App() {
  const [paper, go] = useState(false),
    [guide, toggle] = useState(false);
  return (
    <>
      <header>
        <nav>
          <div className="brand">
            <svg width="37" height="32" viewBox="0 0 37 32" aria-hidden="true">
              <path d="M1 27 13 5 18 14 11 27Z" fill="#58e4bc" />
              <path d="M14 27 26 4 37 27H29L26 20 22 27Z" fill="#c1ffea" />
            </svg>
            MarketLab
          </div>
          <div className="tabs">
            <button aria-pressed={!paper} onClick={() => go(false)}>
              <FlaskConical />
              Scenario Lab
            </button>
            <button aria-pressed={paper} onClick={() => go(true)}>
              <ChartCandlestick />
              Paper Trade
            </button>
          </div>
          <button className="guide" onClick={() => toggle(true)}>
            <BookOpen />
            Guide
          </button>
        </nav>
      </header>
      <main>
        <div hidden={paper}>
          <Lab />
        </div>
        <div hidden={!paper}>
          <Paper />
        </div>
        <footer>
          NEPSE historical data · Educational simulation only · No live orders
        </footer>
      </main>
      {guide && (
        <Modal title="How it works" close={() => toggle(false)}>
          <Guide />
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
