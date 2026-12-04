# Signal Shift

A silent 30-second reaction game for an event booth. Hit the diamond as it moves around a 3 × 3 grid. Use touch, click, or keys 1–9. A miss resets your combo; the results show hits, best combo, and median reaction time. No account, backend, audio, or external assets.

**Event Mini Game.** Play an original, silent reaction round in a modern browser.

## Play

[Open the browser demo](https://yjwwuwei.github.io/signal-shift-game/). No signup or install needed.

Download [Signal-Shift.html](play/Signal-Shift.html) and open it in a browser. This single file works offline; extract it first if it came in a ZIP. To run the source version, serve the checkout as static files (for example, `python3 -m http.server 8000`) and open the local address through your browser.

## Rebuild and test

```sh
node --test test/*.test.mjs
node scripts/build-offline.mjs play/Signal-Shift.html
```

Run `node scripts/browser-smoke.mjs play/Signal-Shift.html` with Playwright and its Chromium installed. Set `CHROMIUM_BIN` to use a locally installed Chromium. The smoke tests use desktop keyboard and mobile touch emulation against the actual single-file build.

See the [acceptance checklist](ACCEPTANCE.md), and [development evidence](DEVELOPMENT.md). The reaction time reflects input observed by the browser, not physical device latency.
