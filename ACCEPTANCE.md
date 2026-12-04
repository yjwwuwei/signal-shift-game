# Signal Shift — MVP acceptance

These are acceptance criteria. See DEVELOPMENT.md for the checks actually run and their limits.

## One fair session

1. Start gives a 3-second, low-motion countdown. No countdown press scores.
2. The active interval is 30 seconds measured by a monotonic clock, not by counting animation frames. At the exact end boundary, the round is over before input is evaluated.
3. Each target has a non-color cue (shape or symbol) and an accessible label. Do not choose the same cell twice in a row. Measure response from the current target's activation to its first accepted hit; physical device latency is not a promised measurement.
4. Touch, pointer and keyboard use the same evaluation path. A held key, the synthetic click following a touch, or two inputs for the same consumed target must not score twice. A wrong input resets combo. Show median reaction time of valid hits only; show “—” when there are none.
5. Hiding the tab pauses the round. On return, require a deliberate Resume. The inactive interval must not count against the player or inflate reaction time; preserve remaining active time. Restart clears the timer, combo and transient state.
6. End screens show score, best combo and median reaction time plus an obvious replay control. A kiosk never needs a login, name, permission or network request.

## Small-screen and keyboard walkthrough

- At 390 × 844 and 1280 × 720, the board is fully usable without horizontal scrolling. Maintain 44 px target size minimum, high contrast and visible focus.
- Complete one whole round with keyboard only and another with touch emulation. Verify the color-independent target and a visible reduced-motion mode.
- Test a hidden tab mid-round, an input exactly at timeout, a rapid duplicate and replay. Select the pause behavior deliberately when the tab returns.

## Evidence to keep once implementation exists

- Junie version and actual task record, with account identifiers and credentials excluded.
- Engine test results and a browser run that clearly separates confirmed from pending checks.
- Source and screenshots only of the game; no third-party logos, game footage, sounds or user data.
