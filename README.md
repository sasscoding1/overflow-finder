# Overflow finder

Your page scrolls sideways on phones and you can't see why? This script finds the elements that stick out, tells you the reason, and suggests the CSS.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/wBewqeE

| element | too wide by | reason | fix |
|---|---|---|---|
| `.promo-image` | 110px | is 430px wide, whatever the screen size | `max-width: 100%; height: auto` |
| `.row` | 24px | has negative side margins (-40px and -40px) | `margin-inline: 0` |

## Use it on your page

1. Open the page in Chrome or Edge and press `F12`.
2. Turn on the device toolbar (`Ctrl+Shift+M`) and choose a phone.
3. Copy [`overflow-finder.js`](overflow-finder.js), paste it into the **Console** and press Enter.
4. Run:

```js
overflowFinder.show()
```

Each element gets a numbered red frame on the page and a line in the console. Fix them, then run it again: a smaller problem can hide inside a bigger one.

```js
overflowFinder.find()   // only the list, nothing drawn
overflowFinder.clear()  // remove the frames
```

It changes nothing in your files and sends nothing anywhere. Reload the page and it's gone.

## What it recognises

- pictures, videos and iframes with a fixed width
- tables and `<pre>` blocks that need more room
- long words and links that cannot break
- negative margins, often from a row without its container
- `100vw`, which includes the scrollbar
- `width: 100%` with padding added on top
- flex and grid items that will not shrink
- absolute and transformed elements placed past the edge

Right to left pages work too.

## Why not just `overflow-x: hidden`?

On `<body>` it hides the scrollbar, but the content stays cut off, and on both `<html>` and `<body>` it stops `position: sticky` from working. Fix the element first.

## Limits

- The suggestion is a starting point. Look at the design before you keep it.
- It doesn't look inside iframes or shadow DOM, or at `::before` and `::after`.
- Checked in a Chromium browser only.

## Tests

[`test.html`](test.html) builds 15 small pages, compares the result with what the browser really does, and lists the outcome. Serve the folder with any local web server and open it.

See also: [sticky-doctor](https://github.com/sasscoding1/sticky-doctor), for when `position: sticky` does nothing.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
