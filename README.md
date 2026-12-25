# MarketLab Nepal

A local React + Vite POC. Node 24 was used for development. Run `npm ci` then `npm run dev`. Use `npm test` for the engine checks and `npm run build` for a static build. No API keys, account, database or external runtime data requests are needed.

Read [the specification](SPEC.md) for the model, acceptance checks and follow-up work.

## Five-minute demo

1. Start on DORDI. The initial view previews the result. Drag the timeline to its start. The issue requires Rs 10,000. Including pending shares, wealth remains Rs 79,900 at the theoretical reference.
2. Run the simulation through 20 sessions. The historical close reaches Rs 370.13. Total exposure plus remaining cash is Rs 84,026. Uncheck subscription, run again and compare the two completed runs in Run history.
3. Select NMB using the ticker menu. Compare the 5% bonus with a hypothetical 20% bonus. Explain why more free shares don't guarantee higher wealth. Try changing the action to a rights issue.
4. Open Paper Trade. Buy 10 shares, skip a session and sell. This is a separate historical practice account per stock. Restart to try a different choice.

## Historical inputs

The 81 rows per stock in src/data/closes.json are [ISO date, raw NPR close] pairs extracted from the published_date and close columns of [DORDI.csv](https://github.com/binayabaral/nepal-market-data/blob/main/data/nepse/DORDI.csv) and [NMB.csv](https://github.com/binayabaral/nepal-market-data/blob/main/data/nepse/NMB.csv). See [the upstream MIT notice](src/data/LICENSE). These are third-party snapshots. Confirm historical data rights before public or commercial deployment.

Event references from ShareSansar cover the [DORDI adjustment](https://www.sharesansar.com/eventdetail/price-adjusted-dordi-2025-02-27), [rights terms](https://www.sharesansar.com/newsdetail/dordi-khola-hydropower-company-closing-issue-of-1-1-right-shares-from-today-2025-04-21), [later listing](https://www.sharesansar.com/newsdetail/100-right-shares-of-dordi-khola-jal-bidyut-listed-in-nepse-2025-08-31) and [NMB adjustment](https://www.sharesansar.com/eventdetail/price-adjusted-nmb-bank-limited-nmb-2025-12-23).

The exercise compresses the corporate action calendar. In particular, the DORDI subscription and listing happened after the 20-session window. The model counts economic exposure and reserves cash early for teaching purposes. The historical label applies to prices and original terms, not to an executable strategy. Edited cases replay proportional market moves and are not predictions.

## News exercises

In **Paper Trade**, buy 10 shares and use **Drop news** for a 10% bonus. Skip one session to reach the eligibility close, then another to see a pending bonus. Try selling 11 shares. Two more sessions make the bonus available. **Surprise me** draws a random headline after two sessions. Events apply only to the current ticker. Restart clears that account.

In **Scenario Lab**, select **Market news** and try a quarterly loss, earnings beat, rate cut or political unrest. Change the initial gap or fade period. Scrub to session 1 and compare the price and wealth with the dashed no-news baseline. By session 20 a temporary effect can disappear entirely. These are fictional stress tests. See SPEC.md for the assumptions.
# simulator
# simulator
# simulator
