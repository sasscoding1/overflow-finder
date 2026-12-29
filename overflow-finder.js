// Finds the elements that make a page scroll sideways, says why, and suggests the CSS.
// Paste into the browser console, then run: overflowFinder.show()

globalThis.overflowFinder = (() => {
  const MARK = "data-overflow-finder";
  const px = (n) => Math.round(n) + "px";
  const style = (el) => el.ownerDocument.defaultView.getComputedStyle(el);

  // A short selector a person can recognise
  function name(el) {
    if (el.id) return "#" + el.id;
    const cls = [...el.classList].slice(0, 2).map((c) => "." + c).join("");
    return cls || el.tagName.toLowerCase();
  }

  // True when a box between the element and the page already cuts it off or scrolls it
  function isClipped(el) {
    const doc = el.ownerDocument;
    let position = style(el).position;
    for (let up = el.parentElement; up && up !== doc.body && up !== doc.documentElement; up = up.parentElement) {
      const s = style(up);
      const holds = position !== "absolute" || s.position !== "static" || s.transform !== "none";
      if (!holds) continue;                      // an absolute element ignores static parents
      if (s.overflowX !== "visible") return true;
      position = s.position;
      if (position === "fixed") return true;
    }
    return position === "fixed";                 // fixed elements never make the page wider
  }

  // How far the element's own text reaches, because text can stick out of a box that fits
  function textRect(el) {
    const range = el.ownerDocument.createRange();
    let left = Infinity, right = -Infinity;
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.data.trim()) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) { left = Math.min(left, r.left); right = Math.max(right, r.right); }
    }
    return right > left ? { left, right } : null;
  }

  function explain(el, rect, page) {
    const s = style(el), tag = el.tagName.toLowerCase(), parent = el.parentElement;
    const p = style(parent), view = el.ownerDocument.defaultView;
    const inner = parent.clientWidth - parseFloat(p.paddingLeft) - parseFloat(p.paddingRight);

    if (s.position === "absolute") return ["is placed partly outside the page with position: absolute", "Change its left or right value, or put overflow: clip on the section around it"];
    if (s.transform !== "none" && el.offsetWidth <= inner + 1) return ["is moved or enlarged by transform", "overflow-x: clip on the section around it"];
    if (view.innerWidth > page && Math.abs(rect.width - view.innerWidth) < 1) return ["is 100vw wide, and 100vw includes the scrollbar", "width: 100%"];
    if (parseFloat(s.marginLeft) < 0 || parseFloat(s.marginRight) < 0) return [`has negative side margins (${s.marginLeft} and ${s.marginRight})`, "margin-inline: 0"];
    if (tag === "table") return ["is a table that needs more room than the page has", "display: block; max-width: 100%; overflow-x: auto"];
    if (tag === "pre") return ["is preformatted text that does not wrap", "max-width: 100%; overflow-x: auto"];
    if (/^(img|video|iframe|canvas|svg|embed|object)$/.test(tag)) return [`is ${px(rect.width)} wide, whatever the screen size`, tag === "iframe" ? "max-width: 100%" : "max-width: 100%; height: auto"];
    if (s.boxSizing === "content-box" && Math.abs(parseFloat(s.width) - inner) < 1) return ["is 100% wide with padding or a border added on top", "box-sizing: border-box"];
    if (/flex|grid/.test(p.display) && s.minWidth === "auto") return ["is a flex or grid item that will not shrink below its content", "min-width: 0; max-width: 100%"];
    return [`is ${px(rect.width)} wide in a space of ${px(inner)}`, "min-width: 0; max-width: 100%"];
  }

  function find(doc = document) {
    const root = doc.documentElement, page = root.clientWidth;
    const rtl = style(root).direction === "rtl", shift = doc.defaultView.scrollX;
    const over = (r) => (rtl ? -(r.left + shift) : r.right + shift - page);
    const found = [];

    for (const el of doc.body.querySelectorAll("*")) {
      if (el.closest(`[${MARK}]`) || found.some((f) => f.element.contains(el))) continue;
      const rect = el.getBoundingClientRect();
      if (!rect.width && !rect.height) continue;
      if (style(el).visibility === "hidden" && !el.children.length) continue;

      const text = textRect(el);
      const box = over(rect), words = text ? over(text) : 0;
      if (Math.max(box, words) <= 1 || isClipped(el)) continue;
      if (box <= 1 && style(el).overflowX !== "visible") continue;

      const [reason, fix] = box > 1 ? explain(el, rect, page) : ["has a long word or link that cannot break", "overflow-wrap: anywhere"];
      found.push({ element: el, name: name(el), over: Math.round(Math.max(box, words)), reason, fix });
    }
    return found.sort((a, b) => b.over - a.over);
  }

  function clear(doc = document) {
    doc.querySelectorAll(`[${MARK}]`).forEach((el) => el.remove());
  }

  // Draws a numbered frame on each element, without touching the element itself
  function show(doc = document) {
    clear(doc);
    const list = find(doc), root = doc.documentElement, view = doc.defaultView;
    const layer = doc.createElement("div");
    layer.setAttribute(MARK, "");
    layer.style.cssText = `position:absolute;left:0;top:0;width:${root.clientWidth}px;height:${root.scrollHeight}px;overflow:hidden;pointer-events:none;z-index:2147483647`;
    list.forEach((item, i) => {
      const r = item.element.getBoundingClientRect(), frame = doc.createElement("div"), left = Math.max(0, r.left + view.scrollX);
      frame.style.cssText = `position:absolute;box-sizing:border-box;left:${left}px;top:${r.top + view.scrollY}px;width:${r.right + view.scrollX - left}px;height:${r.height}px;border:3px solid #c2123f`;
      frame.innerHTML = `<b style="position:absolute;left:0;top:0;padding:2px 9px;background:#c2123f;color:#fff;font:700 15px/1.4 system-ui,sans-serif">${i + 1}</b>`;
      layer.append(frame);
    });
    if (getComputedStyle(doc.body).position !== "static") root.append(layer); else doc.body.append(layer);
    console.log(list.length ? `${list.length} element(s) stick out of the page. Fix them, then run it again.` : "Nothing sticks out of the page.");
    if (list.length) console.table(list.map(({ name, over, reason, fix }) => ({ element: name, "too wide by": px(over), reason, fix })));
    return list;
  }

  return { find, show, clear };
})();
