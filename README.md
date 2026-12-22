# snowfall
Plugin by Warren Woodhouse. Creates automated dynamic falling snow with bits of chunks and flakes, set between the months of December and January.

It features mostly small distant flakes, with a few big,
soft, out-of-focus ones drifting in front, all swaying gently as they fall.

## Install
Add the following line just before `</body>` on any page:

```
html
<script data-months="12,1" src="https://warrenwoodhouse.github.io/snowfall/snowfall.js"></script>
```

Snow starts automatically. The canvas is fixed, full-screen and
`pointer-events: none`, so clicks, taps and map dragging pass straight
through it — safe over Leaflet maps and sticky headers.

## Settings on the script tag

```
html
<script src="https://warrenwoodhouse.github.io/snowfall/plugin.js"
data-count="90"
data-speed="1"
data-wind="0.4"
data-max-size="14"
data-opacity="0.9"
data-months="12,1">
</script>
```

- `data-count` — number of flakes (default: scaled to screen size, 35–140)
- `data-speed` — fall-speed multiplier (default `1`)
- `data-wind` — sideways drift; negative blows the other way (default `0.4`)
- `data-max-size` — radius of the biggest, closest flakes (default `14`)
- `data-opacity` — overall strength, 0–1 (default `0.9`)
- `data-months` — only auto-start in these months, e.g. `12,1` for December
  and January, so the tag can stay in the page all year
- `data-auto="false"` — load without starting
- `data-z-index` — stacking order (default `9999`, above contents and header)

## JavaScript controls

```
html
<script>
  Snowfall.start({ count: 90, speed: 1.2, wind: 0.5, maxSize: 14, opacity: 0.9 });
  Snowfall.stop();
  Snowfall.toggle();
  Snowfall.isRunning();
</script>
```

`Snowfall.start({...})` also works after auto-start — the flakes rebuild with
the new settings straight away, no page reload needed. That makes it easy to
wire `Snowfall.toggle()` to a ❄ button if you ever want one.

## How it works

A full-screen `<canvas>` overlay. Each flake has a depth: far flakes are
small, slow and faint; near flakes are big, soft-edged and faster. One
pre-drawn soft sprite is reused for every flake, movement is timed in
seconds (so 120Hz phone screens don't get double-speed snow), resizing keeps
the existing flakes instead of restarting, and auto-start respects
`prefers-reduced-motion`.

&copy;2026 [Warren Woodhouse](https://warrenwoodhouse.github.io/)
