# Nepal Market Lab • Product specification

## Decision to test

Can a learner explain why a share price adjustment is different from a trading loss and identify the cash required before subscribing? Pilot with five learners. Have each predict the adjustment, run the original case, change one input and explain the difference without help. Record completion time, misconceptions and whether the actual vs hypothetical labels were clear. Target four correct explanations before expanding.

## C • Scenario Lab (primary POC)

- Select DORDI or NMB. Load its original event, 60 preceding trading intervals and 20 subsequent sessions. Prices are unadjusted daily closes in NPR. No credentials, personal data, server or live feed.
- DORDI closed at 599 on 25 Feb 2025. A 1:1 rights issue at 100 adjusted its reference to 349.50. NMB closed at 254.90 on 23 Dec 2025. A 5% bonus adjusted its reference to 242.76. The next observed session is distinct from the theoretical reference.
- Let the learner apply either event to either stock, edit the percentage, change the rights price, choose full subscription or lapse, and set starting shares. Supply a fixed virtual cash balance. Reject insufficient funds. Use increments yielding whole shares.
- Show a live preview, replay session by session, pause, scrub and inspect exact values. Explain the difference between recorded closes, the reference and hypothetical prices. Save completed runs on this device for comparison and allow reset and deletion.
- For prior close P, issue fraction r and issue price S (zero for a bonus), reference = (P + r × S)/(1 + r). For original terms use published reference and observed closes. Otherwise scale every subsequent observed close by hypothetical reference / published reference. This preserves one historical percentage path, including unrelated news. It cannot estimate a causal effect, probability or new market response.
- Simplify the exercise by reserving payment immediately and marking the future shares at the displayed price. Show economic exposure, never present pending shares as immediately sellable. Assume lapsed rights have no recovery. No fractions, taxes, fees, financing or actual issue calendar. Compare cash plus exposure with starting cash plus original shares at P.
- Acceptance checks include original case matches, zero theoretical gain before rounding on full take-up, sufficient cash, no double adjustment, and identical results for identical inputs. Browser checks cover mobile, replay controls, persistence and restoring a run.

## B • Paper Trade

**POC** • Separate sandbox for each ticker. Start with Rs 100,000 and no shares. Use a pre-event historical window so actions do not contaminate fills. Show closes only through the current session. Buy or sell a whole positive quantity at the next recorded close. Advance one session per order or skip. Reject unaffordable orders and short sales. Show cash, holdings, net value and trade history. Allow restart. State is temporary and entirely separate from scenario exposure. No simulated brokerage connection.

**After validation** • Add an append-only order, fill and cash ledger. Reserve open-order funds and holdings. Support cancellations, price limits, partial fills, liquidity limits, market holidays and settlement. Use verified dated rules for charges, taxes, price bands and lot sizes. Track cost basis, realised and unrealised gains, pending delivery, eligibility, allotment and credit. Audit each change. Repeat submissions must be idempotent. Reconcile cash plus marked assets after every fill. Never infer intraday ordering from daily bars.

**Integration** • Fork a paper account at a historical decision point, assign an event to eligible holdings and compare branches against the same market path. Later test earnings and macro shocks on larger point-in-time datasets with out-of-sample validation. Leave forecasts, real orders, authentication, instructor rooms and commercial data redistribution outside this pilot.

## News update • Paper Trade and Scenario Lab

Paper accounts can receive a fictional headline after any eligible close. Draw uniformly from four market headlines and a 10% bonus when scheduling a surprise, reveal it after the next two completed sessions and leave the learner time to react. Failed orders never advance the clock. The news feed and markers belong to one ticker. Use the simulated close for the chart, trades and position valuation. Rights subscriptions remain in Scenario Lab.

For the practice bonus, use sellable units held after the next session's trades for eligibility. From session +2 onward divide the price path by 1.10. Pay cash for fractions at that session's close. Include pending whole shares in wealth. Credit them before fills on session +4. These are fictional timing and settlement conventions. Repeated bonuses compound. Pending units are excluded from later eligibility until credited.

Both modes use the same illustrative price gap. The defaults for quarterly loss, earnings beat, rate cut and political unrest are −7%, +6%, +3% and −5%, fading over 20, 10, 5 and 5 sessions respectively. At session t ≥ 1, multiply the baseline by 1 + gap × max(0, 1 − (t − 1) / duration), with gap expressed as a fraction. Gaps compound for overlapping paper headlines. These numbers are teaching assumptions without statistical calibration or exchange price limits.

Scenario Lab allows editing the gap and duration. Project the preceding 20 historical returns onto the next 20 dates for the no-news comparison, excluding the original corporate action. Paper Trade instead overlays news on the pre-event recorded price path. Neither model asserts that a historical headline occurred.
