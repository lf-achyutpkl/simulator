import React, { useState, useId } from "react";

export const money = (n) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const date = (iso, year = false) =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(year ? { year: "numeric" } : {}),
  });

export default function Chart({
  history,
  path = [],
  day = 0,
  reference,
  original,
  event,
  baseline = [],
  markers = [],
}) {
  const id = useId(),
    [hover, setHover] = useState(null);
  const data = [...history, ...path],
    values = [...data, ...baseline].map((row) => row[1]);
  if (path.length) values.push(reference);
  const w = 760,
    h = 252,
    base = 221,
    left = 8,
    end = 692;
  const span = Math.max(...values) - Math.min(...values);
  const tick =
    [
      1, 2, 5, 10, 15, 20, 25, 40, 50, 75, 100, 125, 150, 200, 250, 300, 400,
      500,
    ].find((n) => n >= span / 4) || 600;
  const lo = Math.floor(Math.min(...values) / tick) * tick;
  const rows = Math.max(2, Math.ceil((Math.max(...values) - lo) / tick));
  const x = (i) => left + ((end - left) * i) / (data.length - 1),
    y = (p) => base - ((base - 16) * (p - lo)) / (tick * rows);
  const split = history.length - 1,
    ex = x(split);
  const line = (arr, start) =>
    arr
      .map(([, p], i) => (i ? "L" : "M") + x(i + start) + " " + y(p))
      .join(" ");
  const hist = line(history, 0);
  const idx = hover === null ? split + day : Math.min(hover, split + day);
  const adjustment = path.length && !day && hover === null;
  const [d, p] = data[idx],
    cx = x(idx),
    cy = y(adjustment ? reference : p);
  const color = adjustment || idx > split ? "#d47519" : "#008779";
  const labels = Array.from({ length: 6 }, (_, i) =>
    Math.round(((data.length - 1) * i) / 5),
  );
  return (
    <div className="plot">
      <svg
        preserveAspectRatio="none"
        viewBox={"0 0 " + w + " " + h}
        role="img"
        aria-label={
          "Daily closes from " +
          date(history[0][0], true) +
          " to " +
          date(data[split + day][0], true) +
          ", ending at Rs " +
          money(data[split + day][1])
        }
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.round(
                ((((e.clientX - b.left) * w) / b.width - left) / (end - left)) *
                  (data.length - 1),
              ),
            ),
          );
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#0aa886" stopOpacity=".23" />
            <stop offset="1" stopColor="#0aa886" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {path.length > 0 && (
          <rect x={ex} width={end - ex} height={base} fill="#fff9ef" />
        )}
        {Array.from({ length: rows + 1 }, (_, i) => lo + i * tick).map((v) => (
          <g key={v}>
            <path
              d={"M8 " + y(v) + "H" + end}
              stroke="#dfe6e8"
              strokeDasharray="4 4"
            />
            <text x={w - 5} y={y(v) + 5} textAnchor="end">
              {v.toLocaleString()}
            </text>
          </g>
        ))}
        {labels.map((i, j) => (
          <text
            key={i}
            x={x(i)}
            y="247"
            textAnchor={j === 0 ? "start" : j === 5 ? "end" : "middle"}
          >
            {date(data[i][0])}
          </text>
        ))}
        <path
          d={hist + " L" + ex + " " + base + " L8 " + base + " Z"}
          fill={"url(#" + id + ")"}
        />
        <path
          d={hist}
          fill="none"
          stroke="#008779"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {baseline.length > 0 && day > 0 && (
          <path
            d={
              "M" +
              ex +
              " " +
              y(reference) +
              " " +
              line(baseline.slice(0, day), split + 1).replace("M", "L")
            }
            stroke="#617788"
            strokeDasharray="6 4"
            strokeWidth="2"
            fill="none"
          />
        )}
        {markers.map(({ day, type }) => (
          <g key={day}>
            <title>{type}</title>
            <path
              d={"M" + x(day) + " 14V" + base}
              stroke="#d47519"
              strokeDasharray="4 4"
            />
            <circle cx={x(day)} cy={y(data[day][1])} r="5" fill="#d47519" />
          </g>
        ))}
        {path.length > 0 && (
          <>
            <path
              d={"M" + ex + " 0V" + base}
              stroke="#e29237"
              strokeDasharray="5 4"
              strokeWidth="1.6"
            />
            <rect x={ex + 9} width="127" height="27" rx="6" fill="#feefd5" />
            <text className="event" x={ex + 72} y="18" textAnchor="middle">
              {event}
            </text>
            <path
              d={"M" + ex + " " + y(history.at(-1)[1]) + "V" + y(reference)}
              stroke="#d47519"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {day > 0 && (
              <path
                d={
                  "M" +
                  ex +
                  " " +
                  y(reference) +
                  " " +
                  line(path.slice(0, day), split + 1).replace("M", "L")
                }
                stroke="#db7c1c"
                fill="none"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            )}
            <circle
              cx={ex}
              cy={y(history.at(-1)[1])}
              r="5"
              fill="#008779"
              stroke="white"
              strokeWidth="2"
            />
            <circle cx={ex} cy={y(reference)} r="4" fill="#d47519" />
          </>
        )}
        {hover !== null && (
          <path
            d={"M" + cx + " 0V" + base}
            stroke="#637a81"
            strokeDasharray="3 4"
          />
        )}
        <circle cx={cx} cy={cy} r="10" opacity=".15" fill={color} />
        <circle
          cx={cx}
          cy={cy}
          r="5.5"
          stroke="white"
          strokeWidth="2"
          fill={color}
        />
      </svg>
      {hover !== null && (
        <div
          className="tip"
          style={{ left: Math.min(76, Math.max(0, (cx / w) * 100 - 10)) }}
        >
          {date(d, true)}
          <br />
          <b>Rs {money(p)}</b>
          {idx > split && !original && " • Model"}
          {baseline.length > 0 && idx > split && (
            <div>No news: {money(baseline[idx - split - 1][1])}</div>
          )}
          {markers.find((m) => m.day === idx)?.type && (
            <div>{markers.find((m) => m.day === idx).type}</div>
          )}
        </div>
      )}
    </div>
  );
}
