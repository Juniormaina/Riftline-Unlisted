# Scoring

Gates decide eligibility ([`Definition.md`](Definition.md)). Scores rank eligible companies. Implementation: `scripts/scoring.js`.

Five components, 20 points each. None use review sites or popularity.

| Component | Input | Points |
|---|---|---|
| Longevity | Years since sourced founding year | 25+: 20, 15-24: 16, 10-14: 12, 5-9: 8, under 5: 0 |
| Customer depth | Named, sourced institutional customers or contracts | 4 each, max 20 |
| Footprint | Sites (3 each, max 12) plus staff band (<10: 0, 10-49: 2, 50-249: 5, 250+: 8) | max 20 |
| Growth | Expansions in last 5 years (4 each, max 12), exports (4), reach (regional 2, national or export 4) | max 20 |
| Low visibility | No startup media and no accelerator link, both checked | 20; one unchecked: 10; any found: 0 |

## Threshold
- 85+ : Tier 1
- 70-84: Tier 2
- under 70: Below threshold

Changing a weight or threshold requires updating this file, `scripts/scoring.js` and the tests in the same commit.
