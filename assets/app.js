/* IdeaClaw · 靜態快照頁渲染腳本
   讀取 window.ONENET（assets/data.js）並渲染 #snap / #cards / #charts / #files / #fileNote。
   不含任何憑證、token 或 API key。 */
(function () {
  "use strict";

  var DATA = (typeof window !== "undefined" && window.ONENET) ? window.ONENET : null;

  /* OneNET 香港節點設備文件下載端點：實測不帶 Authorization 也回傳影像位元組，
     可直接作為 <img src> 的內嵌預覽來源。 */
  var DL_DEFAULT = "https://www.onenet.hk.chinamobile.com:2616";
  function dlBase() {
    var b = "";
    try {
      var el = document.getElementById("base");
      if (el) b = String(el.value || "").trim();
    } catch (e) {}
    return (b || DL_DEFAULT).replace(/\/+$/, "");
  }
  function dlUrl(fid) {
    return dlBase() + "/device/file-download?fid=" + encodeURIComponent(fid);
  }

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }

  function fmtTime(ms) {
    if (ms === null || ms === undefined || ms === "") return "—";
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) return "—";
    var d = new Date(n);
    if (isNaN(d.getTime())) return "—";
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }

  function fmtISO(s) {
    if (!s) return "—";
    var d = new Date(s);
    if (isNaN(d.getTime())) return String(s);
    return fmtTime(d.getTime());
  }

  function fmtSize(bytes) {
    var b = Number(bytes);
    if (!isFinite(b) || b < 0) return "—";
    if (b < 1024) return b + " B";
    var units = ["KB", "MB", "GB"];
    var v = b / 1024, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + " " + units[i];
  }

  function fmtValue(v, decimals) {
    if (v === null || v === undefined || v === "") return null;
    var n = Number(v);
    if (!isFinite(n)) return String(v);
    var d = (typeof decimals === "number" && decimals >= 0) ? decimals : 1;
    return n.toFixed(d);
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function row(k, v) {
    var r = el("div", "card-row");
    r.appendChild(el("span", "k", k));
    r.appendChild(el("span", "v", v));
    return r;
  }

  /* ---------- 快照時間 ---------- */
  function renderSnap() {
    var host = document.getElementById("snap");
    if (!host) return;
    host.textContent = (DATA && DATA.snap) ? fmtTime(DATA.snap) : "—";
  }

  /* ---------- 屬性功能點卡片 ---------- */
  function renderCards(props) {
    var host = document.getElementById("cards");
    if (!host) return;
    host.textContent = "";

    if (!props.length) {
      var empty = el("div", "card");
      empty.appendChild(el("div", "card-name", "沒有可顯示的功能點"));
      empty.appendChild(el("div", "card-row", "資料來源未提供 props 陣列。"));
      host.appendChild(empty);
      return;
    }

    props.forEach(function (p) {
      var card = el("div", "card");

      var head = el("div", "card-head");
      head.appendChild(el("div", "card-name", p.name || p.id || "未命名"));
      head.appendChild(el("div", "card-id", p.id || "—"));
      card.appendChild(head);

      var text = fmtValue(p.value, p.fmt);
      var valBox = el("div", "card-value" + (text === null ? " is-empty" : ""));
      if (text === null) {
        valBox.textContent = "尚無資料";
      } else {
        valBox.appendChild(document.createTextNode(text));
        if (p.unit) valBox.appendChild(el("span", "unit", p.unit));
      }
      card.appendChild(valBox);

      var rows = el("div", "card-rows");
      rows.appendChild(row("更新時間", fmtTime(p.time)));
      rows.appendChild(row("數值範圍", p.range || "—"));
      rows.appendChild(row("歷史筆數", (p.data && p.data.length ? p.data.length : 0) + " 筆"));

      var badge = el("span", "badge" + (text === null ? " muted" : ""),
        text === null ? "空狀態" : "已上報");
      var badgeRow = el("div", "card-row");
      badgeRow.appendChild(el("span", "k", "狀態"));
      badgeRow.appendChild(badge);
      rows.appendChild(badgeRow);

      card.appendChild(rows);
      host.appendChild(card);
    });
  }

  /* ---------- 歷史趨勢圖表 ---------- */
  function renderCharts(props) {
    var host = document.getElementById("charts");
    if (!host) return;
    host.textContent = "";

    if (!props.length) {
      var none = el("div", "card");
      none.appendChild(el("div", "chart-empty", "沒有可繪製的功能點"));
      host.appendChild(none);
      return;
    }

    props.forEach(function (p) {
      var card = el("div", "card chart-card");

      var head = el("div", "chart-head");
      var title = el("div", "chart-title");
      var sw = el("span", "swatch");
      sw.style.background = p.color || "#2dd4bf";
      title.appendChild(sw);
      title.appendChild(document.createTextNode((p.name || p.id || "未命名") +
        (p.unit ? "（" + p.unit + "）" : "")));
      head.appendChild(title);

      var arr = (p.data && p.data.length) ? p.data : [];
      head.appendChild(el("div", "chart-count", arr.length ? arr.length + " 筆" : "0 筆"));
      card.appendChild(head);

      var wrapHost = el("div", "chart-wrap-host");
      card.appendChild(wrapHost);
      host.appendChild(card);

      var chart = null;
      if (arr.length && window.IdeaChart && typeof window.IdeaChart.drawLine === "function") {
        chart = window.IdeaChart.drawLine(wrapHost, {
          points: arr,
          color: p.color || "#2dd4bf",
          unit: p.unit || "",
          fmt: (typeof p.fmt === "number" ? p.fmt : 1),
          name: p.name || p.id
        });
      }
      if (!chart) {
        wrapHost.textContent = "";
        wrapHost.appendChild(el("div", "chart-empty",
          arr.length ? "圖表無法繪製（IdeaChart 未載入）" : "查詢區間內無上報資料"));
      }
    });
  }

  /* ---------- 設備照片文件 ---------- */
  function renderFiles(files) {
    var host = document.getElementById("files");
    if (!host) return;
    host.textContent = "";

    if (!files.length) {
      var empty = el("div", "card");
      empty.appendChild(el("div", "file-name", "帳號下沒有檔案"));
      host.appendChild(empty);
    } else {
      files.forEach(function (f) {
        var card = el("div", "card");
        var head = el("div", "card-head");
        head.appendChild(el("div", "file-name", f.name || "未命名檔案"));
        head.appendChild(el("span", "badge", f.kind || "檔案"));
        card.appendChild(head);

        var rows = el("div", "card-rows");
        rows.appendChild(row("大小", fmtSize(f.size)));
        rows.appendChild(row("建立時間", fmtISO(f.ct)));
        rows.appendChild(row("類型", f.kind || "—"));
        card.appendChild(rows);

        var fid = f.fid || "—";
        var isImg = /^(jpeg|jpg|png|bmp|gif|webp|tiff|tif)/i.test(String(f.kind || "")) ||
          /^image\//i.test(String(f.ct || "")) ||
          /\.(jpe?g|png|bmp|gif|webp|tiff?)$/i.test(String(f.name || ""));
        var imgSrc = f.src || (isImg && f.fid ? DL + encodeURIComponent(f.fid) : "");
        if (imgSrc) {
          var thumb = el("img", "file-thumb");
          thumb.alt = f.name || "設備圖片預覽";
          thumb.loading = "lazy";
          thumb.style.display = "block";
          thumb.style.width = "100%";
          thumb.style.marginTop = "10px";
          thumb.style.borderRadius = "10px";
          thumb.style.background = "rgba(148,163,184,.07)";
          thumb.onerror = function () {
            var fb = el("div", "file-thumb-err", "預覽圖載入失敗（fid: " + fid + "）");
            if (thumb.parentNode) thumb.parentNode.replaceChild(fb, thumb);
          };
          thumb.src = imgSrc;
          card.appendChild(thumb);
        }
        card.appendChild(el("div", "file-fid", "fid: " + fid));
        host.appendChild(card);
      });
    }

    var note = document.getElementById("fileNote");
    if (note) {
      note.textContent =
        "共 " + files.length + " 筆檔案。影像檔的二進位內容無法透過 OneNET Connector 取得可嵌入的 base64 資料，" +
        "因此本頁僅顯示檔案資訊（檔名、大小、建立時間、類型與檔案 ID），不內嵌預覽圖。" +
        "若需要實際影像，請於裝置端或平台上另行下載。";
    }
  }

  /* ---------- 進入點 ---------- */
  function render() {
    if (!DATA) {
      var host = document.getElementById("cards");
      if (host) {
        host.textContent = "";
        var warn = el("div", "card");
        warn.appendChild(el("div", "card-name", "找不到快照資料"));
        warn.appendChild(el("div", "card-row", "assets/data.js 未載入或格式有誤。"));
        host.appendChild(warn);
      }
      renderSnap();
      return;
    }

    var props = (DATA.props && DATA.props.length) ? DATA.props : [];
    var files = (DATA.files && DATA.files.length) ? DATA.files : [];

    renderSnap();
    renderCards(props);
    renderCharts(props);
    renderFiles(files);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
