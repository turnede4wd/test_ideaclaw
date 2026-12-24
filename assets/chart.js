/* IdeaClaw · 原生 SVG 折線圖（無外部函式庫／CDN）
   提供 window.IdeaChart.drawLine(host, opts)，回傳 wrapper 或 null；並保留 IdeaCart 相容別名。
   opts = { points:[[ms,value],...], color:"#2dd4bf", unit:"°C", fmt:1, name:"溫度" }
   修正：1) 舊版誤匯出成 window.IdeaCart，導致 app.js 判定「圖表無法繪製（IdeaChart 未載入）」。
         2) 舊版中段繪圖程式碼位元組損壞，瀏覽器無法解析，已重寫。 */
(function (global) {
  "use strict";
  var seq = 0;
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function timeShort(ms) {
    var d = new Date(ms);
    return pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function timeFull(ms) {
    var d = new Date(ms);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " +
      pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }
  function niceStep(range, count) {
    if (!(range > 0)) return 1;
    var raw = range / count;
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag, step;
    if (norm <= 1) step = 1; else if (norm <= 2) step = 2; else if (norm <= 5) step = 5; else step = 10;
    return step * mag;
  }
  function fmtNum(v, decimals) {
    if (typeof v !== "number" || !isFinite(v)) return "—";
    return v.toFixed(decimals);
  }
  function drawLine(host, opts) {
    if (!host) return null;
    opts = opts || {};
    var raw = opts.points || [], pts = [], i;
    for (i = 0; i < raw.length; i++) {
      var p = raw[i];
      if (!p || p.length < 2) continue;
      var t = Number(p[0]), v = Number(p[1]);
      if (!isFinite(t) || !isFinite(v)) continue;
      pts.push([t, v]);
    }
    pts.sort(function (a, b) { return a[0] - b[0]; });
    if (!pts.length) return null;

    var color = opts.color || "#2dd4bf", unit = opts.unit || "";
    var decimals = (typeof opts.fmt === "number" && opts.fmt >= 0) ? opts.fmt : 1;
    var W = 720, H = 280, padL = 54, padR = 18, padT = 18, padB = 38;
    var iW = W - padL - padR, iH = H - padT - padB, n = pts.length;

    var lo = pts[0][1], hi = pts[0][1];
    for (i = 1; i < n; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    var step = niceStep(hi - lo > 0 ? hi - lo : (Math.abs(hi) > 0 ? Math.abs(hi) * 0.1 : 1), 4);
    var yMin = Math.floor(lo / step) * step, yMax = Math.ceil(hi / step) * step;
    if (yMax - yMin < step) yMax = yMin + step;

    function xOf(idx) { return n === 1 ? padL + iW / 2 : padL + (iW * idx) / (n - 1); }
    function yOf(val) {
      var r = (val - yMin) / (yMax - yMin);
      if (!isFinite(r)) r = 0;
      if (r < 0) r = 0; else if (r > 1) r = 1;
      return padT + iH - r * iH;
    }

    var tickDec = step >= 1 ? 0 : Math.min(decimals, 2);
    var gid = "ec-fill-" + (++seq);
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + " " + H +
      '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      esc((opts.name || "趨勢圖") + "折線圖") + '">');
    s.push("<defs><linearGradient id=\"" + gid + "\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">" +
      '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.30"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>');

    // 水平網格線與 Y 軸刻度
    var ticks = Math.round((yMax - yMin) / step);
    if (!isFinite(ticks) || ticks < 1) ticks = 1;
    if (ticks > 8) ticks = 8;
    for (var k = 0; k <= ticks; k++) {
      var tv = yMin + ((yMax - yMin) * k) / ticks, ty = yOf(tv);
      s.push('<line x1="' + padL + '" y1="' + ty.toFixed(2) + '" x2="' + (W - padR) +
        '" y2="' + ty.toFixed(2) + '" stroke="rgba(148,163,184,0.16)" stroke-width="1"/>');
      s.push('<text x="' + (padL - 10) + '" y="' + (ty + 4).toFixed(2) +
        '" text-anchor="end" font-size="11" fill="#6b7a92">' + esc(fmtNum(tv, tickDec)) + "</text>");
    }

    // X 軸時間標籤（最多 5 個，依時間順序等距）
    var idxs = [], drawn = {};
    if (n <= 5) { for (i = 0; i < n; i++) idxs.push(i); }
    else { for (var li = 0; li < 5; li++) idxs.push(Math.round((li * (n - 1)) / 4)); }
    for (i = 0; i < idxs.length; i++) {
      var idx = idxs[i];
      if (drawn[idx]) continue;
      drawn[idx] = true;
      var anchor = n > 1 && idx === 0 ? "start" : (n > 1 && idx === n - 1 ? "end" : "middle");
      s.push('<text x="' + xOf(idx).toFixed(2) + '" y="' + (H - 12) + '" text-anchor="' + anchor +
        '" font-size="11" fill="#6b7a92">' + esc(timeShort(pts[idx][0])) + "</text>");
    }

    // 折線與下方淡色面積
    var seg = [];
    for (i = 0; i < n; i++) seg.push(xOf(i).toFixed(2) + "," + yOf(pts[i][1]).toFixed(2));
    var baseY = (padT + iH).toFixed(2);
    s.push('<path d="M' + xOf(0).toFixed(2) + "," + baseY + " L" + seg.join(" L") +
      " L" + xOf(n - 1).toFixed(2) + "," + baseY + ' Z" fill="url(#' + gid + ')"/>');
    s.push('<polyline points="' + seg.join(" ") + '" fill="none" stroke="' + color +
      '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>');
    if (n <= 60) {
      for (i = 0; i < n; i++) {
        s.push('<circle cx="' + xOf(i).toFixed(2) + '" cy="' + yOf(pts[i][1]).toFixed(2) +
          '" r="2.4" fill="#0d1524" stroke="' + color + '" stroke-width="1.4"/>');
      }
    }
    s.push('<line class="ec-guide" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + iH) +
      '" stroke="rgba(232,238,251,0.5)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>');
    s.push('<circle class="ec-hot" cx="0" cy="0" r="4.5" fill="#0d1524" stroke="' + color +
      '" stroke-width="2" opacity="0"/>');
    s.push("</svg>");

    var wrap = document.createElement("div");
    wrap.className = "chart-wrap";
    wrap.innerHTML = s.join("");
    var tip = document.createElement("div");
    tip.className = "chart-tip";
    wrap.appendChild(tip);
    host.appendChild(wrap);

    var svg = wrap.querySelector("svg");
    var guide = wrap.querySelector(".ec-guide");
    var hot = wrap.querySelector(".ec-hot");
    if (!svg || !guide || !hot) return wrap;

    function locate(clientX) {
      var box = svg.getBoundingClientRect();
      if (!box.width) return -1;
      var vx = ((clientX - box.left) / box.width) * W, best = 0, bestDist = Infinity;
      for (var j = 0; j < n; j++) {
        var d = Math.abs(xOf(j) - vx);
        if (d < bestDist) { bestDist = d; best = j; }
      }
      return best;
    }
    function show(idx) {
      if (idx < 0 || idx >= n) return;
      var px = xOf(idx).toFixed(2), py = yOf(pts[idx][1]).toFixed(2);
      guide.setAttribute("x1", px); guide.setAttribute("x2", px); guide.setAttribute("opacity", "1");
      hot.setAttribute("cx", px); hot.setAttribute("cy", py); hot.setAttribute("opacity", "1");
      tip.innerHTML = '<div class="t-time">' + esc(timeFull(pts[idx][0])) + "</div>" +
        '<div class="t-val">' + esc(fmtNum(pts[idx][1], decimals)) + (unit ? " " + esc(unit) : "") + "</div>";
      tip.classList.add("on");
      var box = svg.getBoundingClientRect(), wbox = wrap.getBoundingClientRect();
      var left = (box.left - wbox.left) + (xOf(idx) / W) * box.width;
      var top = (box.top - wbox.top) + (yOf(pts[idx][1]) / H) * box.height;
      var half = tip.offsetWidth / 2 || 60;
      if (left < half) left = half;
      if (left > wbox.width - half) left = wbox.width - half;
      tip.style.left = left + "px";
      tip.style.top = Math.max(top, 26) + "px";
    }
    function hide() {
      guide.setAttribute("opacity", "0");
      hot.setAttribute("opacity", "0");
      tip.classList.remove("on");
    }
    svg.addEventListener("pointermove", function (e) { show(locate(e.clientX)); });
    svg.addEventListener("pointerdown", function (e) { show(locate(e.clientX)); });
    svg.addEventListener("pointerleave", function () { hide(); });
    svg.addEventListener("pointercancel", function () { hide(); });
    document.addEventListener("pointerdown", function (e) {
      if (!wrap.contains(e.target)) hide();
    });
    return wrap;
  }

  var api = { drawLine: drawLine, timeShort: timeShort, timeFull: timeFull };
  global.IdeaChart = api;
  global.IdeaCart = api;
})(window);
