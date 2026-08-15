# Token Budget Estimation & Tracking

## Estimation Model

Token usage depends on complexity:

| Complexity | Analysis | Architecture | UI Design | Implementation | Total |
|-----------|----------|--------------|-----------|-----------------|-------|
| Small     | 2,000    | 3,000        | 6,000     | 8,000           | 19,000 |
| Medium    | 6,000    | 8,000        | 18,000    | 20,000          | 52,000 |
| Large     | 12,000   | 15,000       | 30,000    | 40,000          | 97,000 |

## Complexity Factors
- Number of impacted systems (1-3 small, 4-6 medium, 7+ large)
- UI changes (none = skip, simple = 6K, complex = 30K)
- Database changes (simple = 2K, complex = 10K)
- Integration work (none = 0, some = 5K, extensive = 15K)

## Tracking
After each significant operation:
1. Update `session.json` with actual tokens used
2. Compare to estimate
3. Warn user if trending higher
4. Recalculate remaining budget

## Alerts
- 🟡 Yellow: Using more than 10% over estimate for current phase
- 🔴 Red: Total spending exceeds 85% of user's chosen budget limit
