/* 노선영교육연구소 — 정적 사이트 스크립트 */
(function () {
  "use strict";

  /* ---------------- 헤더 그림자 ---------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- 히어로 슬라이드 ---------------- */
  (function hero() {
    var root = document.querySelector(".hero");
    if (!root) return;
    var slides = [].slice.call(root.querySelectorAll(".hero__slide"));
    var dots = [].slice.call(root.querySelectorAll(".hero__dots button"));
    if (slides.length < 2) return;
    var i = 0, timer = null, paused = false;

    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function play() {
      stop();
      timer = setInterval(function () { if (!paused) show(i + 1); }, 6000);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; }

    dots.forEach(function (d, k) {
      d.addEventListener("click", function () { show(k); play(); });
    });
    var prev = root.querySelector(".hero__arrow--prev");
    var next = root.querySelector(".hero__arrow--next");
    if (prev) prev.addEventListener("click", function () { show(i - 1); play(); });
    if (next) next.addEventListener("click", function () { show(i + 1); play(); });
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    document.addEventListener("visibilitychange", function () { paused = document.hidden; });

    show(0);
    play();
  })();

  /* ---------------- 모바일 메뉴 ---------------- */
  (function mobileMenu() {
    var btn = document.querySelector(".menu-btn");
    var menu = document.querySelector(".mobile-menu");
    var overlay = document.querySelector(".menu-overlay");
    if (!btn || !menu) return;
    function close() {
      menu.classList.remove("is-open");
      if (overlay) overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }
    btn.addEventListener("click", function () {
      menu.classList.add("is-open");
      if (overlay) overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
    var closeBtn = menu.querySelector(".js-close-menu");
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) overlay.addEventListener("click", close);
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  })();

  /* ---------------- 사이트 검색 ---------------- */
  (function search() {
    var panel = document.querySelector(".search-panel");
    if (!panel) return;
    var input = panel.querySelector("input");
    var results = panel.querySelector(".search-results");
    var index = window.SITE_SEARCH_INDEX || [];
    function close() { panel.classList.remove("is-open"); document.body.style.overflow = ""; }
    function open() {
      panel.classList.add("is-open");
      document.body.style.overflow = "hidden";
      setTimeout(function () { input.focus(); }, 40);
    }
    document.querySelectorAll(".js-open-search").forEach(function (b) {
      b.addEventListener("click", open);
    });
    panel.addEventListener("click", function (e) { if (e.target === panel) close(); });
    var closeBtn = panel.querySelector(".js-close-search");
    if (closeBtn) closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    function render(q) {
      q = (q || "").trim().toLowerCase();
      if (!q) { results.innerHTML = ""; return; }
      var sq = q.replace(/\s+/g, "");
      var hits = index.filter(function (it) {
        var hay = (it.t + " " + (it.k || "") + " " + (it.d || "")).toLowerCase();
        return hay.indexOf(q) !== -1 || hay.replace(/\s+/g, "").indexOf(sq) !== -1;
      }).slice(0, 12);
      results.innerHTML = hits.length
        ? hits.map(function (it) {
            return '<a href="' + it.u + '">' + it.t + '<small>' + (it.d || "") + "</small></a>";
          }).join("")
        : '<p style="padding:14px 4px;color:#999;font-size:14px">검색 결과가 없습니다. 궁금한 점은 카카오톡 채널로 문의해 주세요.</p>';
    }
    input.addEventListener("input", function () { render(input.value); });
  })();

  /* ---------------- 후기 필터 + 슬라이더 ---------------- */
  (function reviews() {
    var root = document.querySelector(".reviews");
    if (!root) return;
    var track = root.querySelector(".review-track");
    var cards = [].slice.call(root.querySelectorAll(".review"));
    if (!track || !cards.length) return;
    var filters = [].slice.call(root.querySelectorAll(".tag-filters button"));
    var prev = root.querySelector(".js-review-prev");
    var next = root.querySelector(".js-review-next");
    var index = 0;
    var visible = cards;

    function perView() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1180) return 2;
      return 3;
    }
    function maxIndex() { return Math.max(0, visible.length - perView()); }

    function layout() {
      var pv = perView();
      cards.forEach(function (c) { c.style.display = "none"; });
      visible.forEach(function (c) { c.style.display = "flex"; });
      if (visible.length < pv) {
        // 카드 수가 적을 때는 빈 공간을 채우지 않고 그대로 표시
      }
      if (index > maxIndex()) index = maxIndex();
      var cardW = visible.length ? visible[0].getBoundingClientRect().width : 0;
      track.style.transform = "translateX(" + (-index * (cardW + 24)) + "px)";
      if (prev) prev.disabled = index <= 0;
      if (next) next.disabled = index >= maxIndex();
    }

    function filter(tag) {
      visible = tag === "전체보기" ? cards : cards.filter(function (c) {
        return (c.dataset.tags || "").split("|").indexOf(tag) !== -1;
      });
      index = 0;
      if (!visible.length) {
        track.innerHTML = '<p class="review-empty">해당 태그의 후기가 아직 없습니다.</p>';
        if (prev) prev.disabled = true;
        if (next) next.disabled = true;
        return;
      }
      if (!track.querySelector(".review")) {
        track.innerHTML = "";
        cards.forEach(function (c) { track.appendChild(c); });
      }
      layout();
    }

    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        filters.forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        filter(b.dataset.tag || b.textContent.trim());
      });
    });
    if (prev) prev.addEventListener("click", function () { index = Math.max(0, index - 1); layout(); });
    if (next) next.addEventListener("click", function () { index = Math.min(maxIndex(), index + 1); layout(); });
    window.addEventListener("resize", layout);
    layout();
  })();

  /* ---------------- 클라이언트 로고 슬라이더 ---------------- */
  (function clients() {
    var root = document.querySelector(".clients");
    if (!root) return;
    var track = root.querySelector(".clients__track");
    var pages = [].slice.call(root.querySelectorAll(".clients__page"));
    var dots = [].slice.call(root.querySelectorAll(".clients__dots button"));
    if (!track || pages.length < 2) return;
    var i = 0, timer = null;
    function show(n) {
      i = (n + pages.length) % pages.length;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
    }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); play(); }); });
    function play() { if (timer) clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5000); }
    root.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
    root.addEventListener("mouseleave", play);
    show(0); play();
  })();

  /* ---------------- 유튜브 모달 ---------------- */
  (function video() {
    var modal = document.querySelector(".video-modal");
    if (!modal) return;
    var frame = modal.querySelector("iframe");
    var base = frame.getAttribute("data-src") || frame.getAttribute("src") || "";
    function open(id) {
      if (!id) return;
      frame.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0";
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      modal.classList.remove("is-open");
      frame.src = "";
      document.body.style.overflow = "";
    }
    document.querySelectorAll(".js-play-video").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); open(b.dataset.video); });
    });
    modal.addEventListener("click", function (e) { if (e.target === modal || e.target.classList.contains("js-close-video")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  })();

  /* ---------------- 최신 블로그 글 ---------------- */
  (function blog() {
    var grid = document.querySelector("[data-blog-grid]");
    if (!grid) return;
    var updated = document.querySelector("[data-blog-updated]");
    var url = "data/blog-posts.json";

    function fmt(d) {
      if (!d) return "";
      var p = String(d).slice(0, 10).split("-");
      return p.length === 3 ? p[0] + "." + Number(p[1]) + "." + Number(p[2]) : d;
    }
    function card(post) {
      var thumb = post.thumbnail
        ? '<img src="' + post.thumbnail + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        : '<div class="noimg">N</div>';
      return (
        '<a class="blog-card" href="' + post.link + '" target="_blank" rel="noopener">' +
          '<div class="blog-card__thumb">' + thumb + "</div>" +
          '<div class="blog-card__body">' +
            (post.category ? '<span class="blog-card__cat">' + post.category + "</span>" : "") +
            '<h3 class="blog-card__title">' + post.title + "</h3>" +
            '<p class="blog-card__desc">' + (post.summary || "") + "</p>" +
            '<span class="blog-card__date">' + fmt(post.date) + "</span>" +
          "</div>" +
        "</a>"
      );
    }
    fetch(url + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var items = (data.items || []).slice(0, parseInt(grid.getAttribute("data-blog-limit") || "6", 10));
        if (!items.length) return;
        grid.innerHTML = items.map(card).join("");
        if (updated) {
          updated.textContent = "네이버 블로그(sunedukr) 최신 글 자동 반영 · 기준 " + fmt(data.updated || (items[0] && items[0].date));
        }
      })
      .catch(function () { /* 오프라인/파일 직접 열기: 미리 렌더된 카드를 그대로 둡니다. */ });
  })();

  /* ---------------- 맨 위로 ---------------- */
  (function toTop() {
    var b = document.querySelector(".js-top");
    if (!b) return;
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  })();
})();
