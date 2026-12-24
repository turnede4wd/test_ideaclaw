/* IdeaClaw Â· åŸç”Ÿ SVG æŠ˜ç·šåœ–
   ç„¡ä»»ä½•å¤–éƒ¨å‡½å¼åº«æˆ– CDNã€‚æä¾› window.IdeaChart.drawLine(host, opts)ã€‚

   opts = {
     points: [[msTimestamp, value], ...],  // ä¾æ™‚é–“æ’åºï¼Œå…§éƒ¨æœƒå†æ’åº
     color:  "#2dd4bf",
     unit:   "Â°C",
     fmt:    1,                            // å°æ•¸ä½æ•¸
     name:   "æº«åº¦"
   }
   å›å‚³å»ºç«‹çš„ wrapper å…ƒç´ ï¼›ç„¡è³‡æ–™æ™‚å›å‚³ nullï¼ˆä¸ç¹ªè£½ï¼‰ã€‚
*/
(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var seq = 0;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }

  function timeShort(ms) {
    var d = new Date(ms);
    return pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function timeFull(ms) {
    var d = new Date(ms);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }

  function niceStep(range, count) {
    if (!(range > 0)) return 1;
    var raw = range / count;
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag;
    var step;
    if (norm <= 1) step = 1;
    else if (norm <= 2) step = 2;
    else if (norm <= 5) step = 5;
    else step = 10;
    return step * mag;
  }

  function fmtNum(v, decimals) {
    if (typeof v !== "number" || !isFinite(v)) return "â€”";
    return v.toFixed(decimals);
  }

  function drawLine(host, opts) {
    if (!host) return null;
    opts = opts || {};

    var raw = opts.points || [];
    var pts = [];
    for (var i = 0; i < raw.length; i++) {
      var p = raw[i];
      if (!p || p.length < 2) continue;
      var t = Number(p[0]);
      var v = Number(p[1]);
      if (!isFinite(t) || !isFinite(v)) continue;
      pts.push([t, v]);
    }
    pts.sort(function (a, b) { return a[0] - b[0]; });
    if (!pts.length) return null;

    var color = opts.color || "#2dd4bf";
    var unit = opts.unit || "";
    var decimals = (typeof opts.fmt === "number" && opts.fmt >= 0) ? opts.fmt : 1;
    var W = 720, H = 280;
    var padL = 54, padR = 18, padT = 18, padB = 38;
    var iW = W - padL - padR;
    var iH = H - padT - padB;
    var n = pts.length;

    var lo = pts[0][1], hi = pts[0][1];
    for (i = 1; i < n; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    var step = niceStep(hi - lo > 0 ? hi - lo : (Math.abs(hi) > 0 ? Math.abs(hi) * 0.1 : 1), 4);
    var yMin = Math.floor(lo / step) * step;
    var yMax = Math.ceil(hi / step) * step;
    if (yMax - yMin < step) yMax = yMin + step;

    var xOf = function (idx) {
      return n === 1 ? padL + iW / 2 : padL + (iW * idx) / (n - 1);
    };
    var yOf = function (val) {
      return padT + iH
ˆ
HH
˜[HSZ[ŠHÈ
SX^HSZ[ŠJNÂˆNÂ‚ˆ˜\ˆÜ˜YYH™XËX\™XKHˆ
È

ÊÜÙ\JNÂˆ˜\ˆ\ÈH×NÂ‚ˆ\Ëœ\Ú
	Ïİ™ÈšY]Ğ›ŞHŒ	È
ÈÈ
È	È	È
È
È	Èˆ™\Ù\™P\ÜXİ˜][ÏHZYSZYYY]ˆ	È
Âˆ	Ü›ÛOHš[YÈˆ\šXK[X™[H‰È
È\ØÊ
ÜË›˜[YH¹¥n9`/ŠH
Èˆ9«mùcì¹¢¦9íæ¹g%ˆŠH
È	È‰ÊNÂˆ\Ëœ\Ú
	ÏYœÏ[™X\‘Ü˜YY[YH‰È
ÈÜ˜YY
È	ÈˆOHŒˆLOHŒˆHŒˆLHŒH‰È
Âˆ	ÏİÜÙ™œÙ]HŒ	HˆİÜXÛÛÜH‰È
ÈÛÛÜˆ
È	ÈˆİÜ[ÜXÚ]OHŒŒˆ‹Ï‰È
Âˆ	ÏİÜÙ™œÙ]HŒL	HˆİÜXÛÛÜH‰È
ÈÛÛÜˆ
È	ÈˆİÜ[ÜXÚ]OHŒ‹Ï‰È
ÂˆÛ[™X\‘Ü˜YY[ÙYœÏˆŠNÂ‚ˆËÈ9îj¹g%¹c`9n¥z"l‚ˆ\Ëœ\Ú
	Ï™XİH‰È
ÈY
È	ÈˆOH‰È
ÈY
È	ÈˆÚYH‰È
ÈUÈ
È	ÈˆZYÚH‰È
ÈR
Âˆ	Èˆš[Hœ™Ø˜JMMŒËNŒ
HˆHˆ‹Ï‰ÊNÂ‚ˆËÈ9¬-9nlùí¬¹¨/:"!ÈH:.î9b.ùn©‚ˆ˜\ˆXÚÑXÚ[X[ÈHİ\ŒHÈˆˆ
İ\HÈHˆ
NÂˆ˜\ˆHHSZ[Âˆ˜\ˆİX\™HÂˆÚ[H
HHSX^
Èİ\
ˆŒH	‰ˆİX\™
ÊÈ
HÂˆ˜\ˆŞHHSÙŠJNÂˆ\Ëœ\Ú
	Ï[™HOH‰È
ÈY
È	ÈˆLOH‰È
ÈŞKÑš^Y
ŠH
È	ÈˆH‰È
È
Y
ÈUÊH
Âˆ	ÈˆLH‰È
ÈŞKÑš^Y
ŠH
È	Èˆİ›ÚÙOHœ™Ø˜JMMŒËNŒMŠHˆİ›ÚÙK]ÚYHŒH‹Ï‰ÊNÂˆ\Ëœ\Ú
	Ï^H‰È
È
YH
H
È	ÈˆOH‰È
È
ŞH
È
KÑš^Y
ŠH
Âˆ	Èˆ^X[˜ÚÜH™[™ˆ›Û\Ú^™OHŒLHˆš[HˆÍ˜ØNLˆˆ›ÛY˜[Z[OHš[š\š]‰È
Âˆ\ØÊ›][JKXÚÑXÚ[X[ÊJH
Èİ^ˆŠNÂˆH
ÏHİ\ÂˆB‚ˆËÈ:.î9gî¹íæ‚ˆ\Ëœ\Ú
	Ï[™HOH‰È
ÈY
È	ÈˆLOH‰È
È
Y
ÈR
H
È	ÈˆH‰È
È
Y
ÈUÊH
Âˆ	ÈˆLH‰È
È
Y
ÈR
H
È	Èˆİ›ÚÙOHœ™Ø˜JMMŒËNŒÍ
Hˆİ›ÚÙK]ÚYHŒH‹Ï‰ÊNÂˆËÈH:.î9gî¹íæ‚ˆ\Ëœ\Ú
	Ï[™HOH‰È
ÈY
È	ÈˆLOH‰È
ÈY
È	ÈˆH‰È
ÈY
È	ÈˆLH‰È
È
Y
ÈR
H
Âˆ	Èˆİ›ÚÙOHœ™Ø˜JMMŒËNŒÍ
Hˆİ›ÚÙK]ÚYHŒH‹Ï‰ÊNÂ‚ˆËÈ:.î9b.ùn©»ï"9§ 9i&ˆ9`"ûï#9ëbz-çycå¹ª(ûï"Bˆ˜\ˆXÚÒYH×NÂˆYˆ
ˆOOHJHÂˆXÚÒYHÌNÂˆH[ÙHÂˆ˜\ˆØ[HX]›Z[ŠŠNÂˆ›Üˆ
˜\ˆÈHÈÈØ[ÈÊÊÊHÂˆ˜\ˆYHX]œ›İ[™

È
ˆ
ˆHJJHÈ
Ø[HJJNÂˆYˆ
XÚÒYš[™^ÙŠY
HOOHLJHXÚÒYœ\Ú
Y
NÂˆBˆBˆ›Üˆ
HHÈHXÚÒY›[™İÈJÊÊHÂˆ˜\ˆHHXÚÒYÚWNÂˆ˜\ˆHÙŠJNÂˆ\Ëœ\Ú
	Ï[™HOH‰È
ÈÑš^Y
ŠH
È	ÈˆLOH‰È
È
Y
ÈR
H
È	ÈˆH‰È
ÈÑš^Y
ŠH
Âˆ	ÈˆLH‰È
È
Y
ÈR
ÈJH
È	Èˆİ›ÚÙOHœ™Ø˜JMMŒËNŒÍ
Hˆİ›ÚÙK]ÚYHŒH‹Ï‰ÊNÂˆ˜\ˆ[˜ÚÜˆH›ZYHÂˆYˆ
ˆˆH	‰ˆHOOH
H[˜ÚÜˆHœİ\Âˆ[ÙHYˆ
ˆˆH	‰ˆHOOHˆHJH[˜ÚÜˆH™[™Âˆ\Ëœ\Ú
	Ï^H‰È
ÈÑš^Y
ŠH
È	ÈˆOH‰È
È
Y
ÈR
ÈŒ
H
Âˆ	Èˆ^X[˜ÚÜH‰È
È[˜ÚÜˆ
È	Èˆ›Û\Ú^™OHŒLHˆš[HˆÍ˜ØNLˆˆ›ÛY˜[Z[OHš[š\š]‰È
Âˆ\ØÊ[YTÚÜ
ÖİWVÌJJH
Èİ^ˆŠNÂˆB‚ˆËÈ9¢¦9íæº"!úgh¹êcBˆ˜\ˆHˆÂˆ›Üˆ
HHÈHÈJÊÊHÂˆ
ÏH
HÈ“ˆˆ“HŠH
ÈÙŠJKÑš^Y
ŠH
Èˆˆ
ÈSÙŠÖÚWVÌWJKÑš^Y
ŠH
ÈˆÂˆBˆYˆ
ˆˆJHÂˆ\Ëœ\Ú
	Ï]H‰È
È
È	Ó	È
ÈÙŠˆHJKÑš^Y
ŠH
Èˆˆ
È
Y
ÈR
H
Âˆ“ˆ
È
Y
ÈUÊH
Âˆ	Èˆˆš[H\›
ÉÈ
ÈÜ˜YY
È	ÊHˆİ›ÚÙOH››Û™H‹Ï‰ÊNÂˆBˆ\Ëœ\Ú
	Ï]H‰È
È
È	Èˆš[H››Û™Hˆİ›ÚÙOH‰È
ÈÛÛÜˆ
Âˆ	Èˆİ›ÚÙK]ÚYHŒˆˆİ›ÚÙK[[™Z›Ú[Hœ›İ[™ˆİ›ÚÙK[[™XØ\Hœ›İ[™‹Ï‰ÊNÂ‚ˆËÈ:,áù¥¦znç‚ˆ˜\ˆˆHˆˆŒÈKˆˆ
ˆˆÈˆˆ‹ŠNÂˆYˆ
ˆH
HÂˆ›Üˆ
HHÈHÈJÊÊHÂˆ\Ëœ\Ú
	ÏÚ\˜ÛHŞH‰È
ÈÙŠJKÑš^Y
ŠH
È	ÈˆŞOH‰È
ÈSÙŠÖÚWVÌWJKÑš^Y
ŠH
Âˆ	ÈˆH‰È
Èˆ
È	Èˆš[H‰È
ÈÛÛÜˆ
È	Èˆš[[ÜXÚ]OHŒH‹Ï‰ÊNÂˆBˆB‚ˆËÈİ™\ˆ:"eyberç·’èˆ‡é«˜äºé¹ï¼ˆé¡è®­èš‡å–ï¼‰
    parts.push('<line class="ec-guide" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + iH) +
      '" stroke="rgba(232,238,251,0.5)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>');
    parts.push('<circle class="ec-hot" cx="0" cy="0" r="4.5" fill="#0d1524" stroke="' + color +
      '" stroke-width="2" opacity="0"/>');
    parts.push("</svg>");

    var wrap = document.createElement("div");
    wrap.className = "chart-wrap";
    wrap.innerHTML = parts.join("");

    var tip = document.createElement("div");
    tip.className = "chart-tip";
    wrap.appendChild(tip);
    host.appendChild(wrap);

    var svg = wrap.querySelector("svg");
    var guide = wrap.querySelector(".ec-guide");
    var hot = wrap.querySelector(".ec-hot");
    if (!svg) return wrap;

    function locate(clientX) {
      var box = svg.getBoundingClientRect();
      if (!box.width) return -1;
      var vx = ((clientX - box.left) / box.width) * W;
      var best = 0, bestDist = Infinity;
      for (var j = 0; j < n; j++) {
        var dist = Math.abs(xOf(j) - vx);
        if (dist < bestDist) { bestDist = dist; best = j; }
      }
      return best;
    }

    function show(idx) {
      if (idx < 0 || idx >= n) return;
      var px = xOf(idx);
      var py = yOf(pts[idx][1]);
      guide.setAttribute("x1", px.toFixed(2));
      guide.setAttribute("x2", px.toFixed(2));
      guide.setAttribute("opacity", "1");
      hot.setAttribute("cx", px.toFixed(2));
      hot.setAttribute("cy", py.toFixed(2));
      hot.setAttribute("opacity", "1");

      tip.innerHTML = '<div class="t-time">' + esc(timeFull(pts[idx][0])) + "</div>" +
        '<div class="t-val">' + esc(fmtNum(pts[idx][1], decimals)) +
        (unit ? " " + esc(unit) : "") + "</div>";
      tip.classList.add("on");

      // ä»¥å®³å™¨å®éš›åƒç´ å®šä½ï¼ˆè€ƒæ…® SVG ç¸®æ”¾ï¼‰
      var box = svg.getBoundingClientRect();
      var wbox = wrap.getBoundingClientRect();
      var left = (box.left - wbox.left) + (px / W) * box.width;
      var top = (box.top - wbox.top) + (py / H) * box.height;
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

    svg.addEventListener("pointermove", function (e) {
      show(locate(e.clientX));
    });
    svg.addEventListener("pointerdown", function (e) {
      show(locate(e.clientX));
    });
    svg.addEventListener("pointerleave", function () { hide(); });
    svg.addEventListener("pointercancel", function () { hide(); });
    document.addEventListener("pointerdown", function (e) {
      if (!wrap.contains(e.target)) hide();
    });

    return wrap;
  }

  global.IdeaCart = {
    drawLine: drawLine,
    timeShort: timeShort,
    timeFull: timeFull
  };
})(window);
