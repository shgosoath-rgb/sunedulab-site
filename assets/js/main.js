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
    var AUTO_MS = 2500;   // 2.5초 간격 · 확대 없이 부드러운 크로스페이드 (2026-12-10 확정)

    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function play() {
      stop();
      timer = setInterval(function () { if (!paused) show(i + 1); }, AUTO_MS);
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

    /* 터치 좌우 스와이프 — 모바일에서도 손으로 넘길 수 있게 */
    var tx = 0, ty = 0, tracking = false;
    root.addEventListener("touchstart", function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        show(dx < 0 ? i + 1 : i - 1);
        play();
      }
    }, { passive: true });
    root.addEventListener("touchcancel", function () { tracking = false; }, { passive: true });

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
    // 모바일 메뉴 안의 검색 버튼: 메뉴를 먼저 닫고 검색 패널을 연다
    menu.querySelectorAll(".js-open-search").forEach(function (b) { b.addEventListener("click", close); });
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

  /* ---------------- 후기 가로 흐름(마키) ---------------- */
  (function reviewFlow() {
    var flows = [].slice.call(document.querySelectorAll(".rv-flow"));
    if (!flows.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

    flows.forEach(function (flow) {
      // 터치 기기: 한 번 누르면 멈추고, 다시 누르면 이어서 흐른다.
      flow.addEventListener("click", function () {
        if (reduce && reduce.matches) return;
        flow.classList.toggle("is-paused");
      });
      flow.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          flow.classList.toggle("is-paused");
        }
      });
      // 화면 밖에 있을 때는 애니메이션을 세워 둔다.
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            flow.classList.toggle("is-offscreen", !en.isIntersecting);
          });
        }, { threshold: 0 });
        io.observe(flow);
      }
    });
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

  /* ---------------- 최신 글 ---------------- */
  (function blog() {
    var grid = document.querySelector("[data-blog-grid]");
    if (!grid) return;
    var updated = document.querySelector("[data-blog-updated]");
    var url = "data/blog-posts.json";
    function isEN() {
      return !!(window.SunEduI18N && window.SunEduI18N.lang && window.SunEduI18N.lang() === "en");
    }

    function fmt(d) {
      if (!d) return "";
      var p = String(d).slice(0, 10).split("-");
      return p.length === 3 ? p[0] + "." + Number(p[1]) + "." + Number(p[2]) : d;
    }
    function card(post) {
      var cat = post.category || "";
      if (cat && isEN() && window.SunEduI18N) cat = window.SunEduI18N.category(cat);
      var thumb = post.thumbnail
        ? '<img src="' + post.thumbnail + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        : '<div class="noimg">N</div>';
      return (
        '<a class="blog-card" href="' + post.link + '" target="_blank" rel="noopener">' +
          '<div class="blog-card__thumb">' + thumb + "</div>" +
          '<div class="blog-card__body">' +
            (cat ? '<span class="blog-card__cat">' + cat + "</span>" : "") +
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
          var stamp = fmt(data.updated || (items[0] && items[0].date));
          updated.textContent = isEN()
            ? "Updated automatically · " + stamp
            : "최신 글 자동 반영 · 기준 " + stamp;
        }
        if (window.SunEduI18N && window.SunEduI18N.apply) window.SunEduI18N.apply();
      })
      .catch(function () { /* 오프라인/파일 직접 열기: 미리 렌더된 카드를 그대로 둡니다. */ });
  })();

  /* ---------------- 원페이지 탭 · 아코디언 ---------------- */
  (function tabsAccordion() {
    function activate(root, key) {
      if (!root || !key) return;
      [].slice.call(root.querySelectorAll("[data-tab]")).forEach(function (b) {
        var on = b.getAttribute("data-tab") === key;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      [].slice.call(root.querySelectorAll("[data-panel]")).forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-panel") === key);
      });
      // 숨겨져 있던 패널이 보이면 그 안의 요소도 은은하게 등장시킨다
      setTimeout(function () { if (window.__rvRefresh) window.__rvRefresh(); }, 30);
    }
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var head = t.closest("[data-acc-head]");
      if (head) {
        var box = head.closest("[data-acc]");
        if (box) {
          var open = box.classList.toggle("is-open");
          head.setAttribute("aria-expanded", open ? "true" : "false");
          setTimeout(function () { if (window.__rvRefresh) window.__rvRefresh(); }, 30);
        }
        return;
      }

      var btn = t.closest("[data-tab]");
      if (btn) {
        var tabsRoot = btn.closest("[data-tabs]");
        /* 프로그램 탭: 사용자가 직접 누른 탭만 레몬 옐로로 바뀐다 */
        if (tabsRoot && tabsRoot.classList.contains("ptabs")) {
          [].slice.call(tabsRoot.querySelectorAll("[data-tab]")).forEach(function (b) { b.classList.remove("is-picked"); });
          btn.classList.add("is-picked");
        }
        activate(tabsRoot, btn.getAttribute("data-tab"));
        return;
      }

      var jump = t.closest("[data-open-tab]");
      if (jump) {
        var name = jump.getAttribute("data-tabs-of") || "programs";
        var target = document.querySelector('[data-tabs="' + name + '"]');
        activate(target, jump.getAttribute("data-open-tab"));
      }
    });
  })();

  /* ---------------- 맨 위로 ---------------- */
  (function toTop() {
    var b = document.querySelector(".js-top");
    if (!b) return;
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  })();

  /* ---------------- 자주 묻는 질문 아코디언 (전부 접힌 상태로 시작) ---------------- */
  (function faqAccordion() {
    var list = document.querySelector("[data-qa]");
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll(".qa"));
    if (!items.length) return;
    document.documentElement.classList.add("qa-js");

    function panelOf(qa) { return qa.querySelector(".qa__a"); }

    function closeItem(qa) {
      var pnl = panelOf(qa), btn = qa.querySelector(".qa__q");
      qa.classList.remove("is-open");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (pnl) {
        pnl.style.maxHeight = pnl.scrollHeight + "px";
        void pnl.offsetHeight;
        pnl.style.maxHeight = "0px";
      }
    }

    items.forEach(function (qa) {
      var btn = qa.querySelector(".qa__q");
      var pnl = panelOf(qa);
      if (!btn || !pnl) return;
      pnl.style.maxHeight = "0px";

      btn.addEventListener("click", function () {
        var willOpen = !qa.classList.contains("is-open");
        items.forEach(function (other) { if (other !== qa && other.classList.contains("is-open")) closeItem(other); });
        qa.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (willOpen) {
          pnl.style.maxHeight = pnl.scrollHeight + "px";
        } else {
          closeItem(qa);
        }
      });

      // 다 펼쳐진 뒤에는 높이 고정을 풀어 두어 글자가 커져도 잘리지 않게 한다
      pnl.addEventListener("transitionend", function (e) {
        if (e.propertyName !== "max-height") return;
        if (qa.classList.contains("is-open")) pnl.style.maxHeight = "none";
      });
    });
  })();

  /* ---------------- 브랜드 스토리 접이식 (기본 접힘) ---------------- */
  (function storyFold() {
    var box = document.querySelector("[data-story]");
    if (!box) return;
    var head = box.querySelector("[data-story-head]");
    var pnl = box.querySelector(".story__panel");
    if (!head || !pnl) return;

    document.documentElement.classList.add("story-js");
    pnl.style.maxHeight = "0px";

    head.addEventListener("click", function () {
      var open = !box.classList.contains("is-open");
      box.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        pnl.style.maxHeight = pnl.scrollHeight + "px";
      } else {
        pnl.style.maxHeight = pnl.scrollHeight + "px";
        void pnl.offsetHeight;
        pnl.style.maxHeight = "0px";
      }
    });

    // 다 펼쳐진 뒤에는 높이 고정을 풀어 두어 글자가 커져도 잘리지 않게 한다
    pnl.addEventListener("transitionend", function (e) {
      if (e.propertyName !== "max-height") return;
      if (box.classList.contains("is-open")) pnl.style.maxHeight = "none";
    });
  })();

  /* ---------------- 스크롤 등장 · 숫자 카운트업 ---------------- */
  (function motion() {
    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (mq && mq.matches) return;                 // 움직임을 줄이는 설정: 그대로 보여 준다
    if (!("IntersectionObserver" in window)) return;
    if (!window.requestAnimationFrame) return;

    /* 1) 은은한 스크롤 등장 ------------------------------------------------ */
    var RV_SELECTORS = [
      ".eyebrow", ".sec-title", ".sec-sub", ".sec-head",
      ".about-photo", ".about-body", ".about-gallery__item", ".acc",
      ".aud-card", ".stat",
      ".tabs__bar", ".program-card", ".points",
      ".bcard", ".book-note",
      ".talk-video", ".video-card",
      ".press-collage", ".press-caps li",
      ".blog-card", ".blog-latest .updated",
      ".qa", ".faq-more",
      ".request-form-col", ".request-side"
    ];
    var targets = [];
    var initial = [];
    RV_SELECTORS.forEach(function (sel) {
      var found = document.querySelectorAll(sel);
      for (var i = 0; i < found.length; i++) {
        if (initial.indexOf(found[i]) === -1) initial.push(found[i]);
      }
    });

    var inIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio >= 0.08) en.target.classList.add("is-in");
      });
    }, { threshold: [0.08, 0.3, 0.6], rootMargin: "0px 0px -5% 0px" });

    // 완전히 화면 밖으로 나가면 되돌린다 → 다시 스크롤해 들어올 때 또 은은하게 등장
    var outIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) en.target.classList.remove("is-in");
      });
    }, { threshold: 0 });

    function register(list) {
      [].slice.call(list).forEach(function (el) {
        if (!el || targets.indexOf(el) !== -1) return;
        el.classList.add("rv");
        // 같은 줄에 나란한 카드끼리 0.07초씩 순서대로 나타난다
        var p = el.parentNode, n = p && p.firstElementChild, idx = 0;
        while (n && n !== el) {
          if (n.classList && n.classList.contains("rv")) idx++;
          n = n.nextElementSibling;
        }
        if (idx > 0) el.style.setProperty("--rv-d", Math.min(idx * 0.08, 0.48).toFixed(2) + "s");
        targets.push(el);
        inIO.observe(el);
        outIO.observe(el);
      });
    }
    register(initial);

    // 블로그 카드처럼 나중에 그려지는 요소도 같은 방식으로 등장시킨다
    var blogGrid = document.querySelector("[data-blog-grid]");
    if (blogGrid && window.MutationObserver) {
      new MutationObserver(function () {
        register(blogGrid.querySelectorAll(".blog-card"));
        if (window.__rvRefresh) window.__rvRefresh();
      }).observe(blogGrid, { childList: true });
    }

    // display:none 패널이 열릴 때처럼 IntersectionObserver가 놓치는 경우를 위한 수동 확인
    function inViewport(el) {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      return r.height > 0 && r.bottom > 0 && r.top < vh;
    }
    window.__rvRefresh = function () {
      targets.forEach(function (el) {
        if (!el.classList.contains("is-in") && inViewport(el)) el.classList.add("is-in");
      });
    };

    // 로고 마키는 이미 움직이므로 이동 없이 은은한 페이드만
    var clientBox = document.querySelector(".clients__viewport");
    if (clientBox) {
      clientBox.classList.add("rv", "rv--fade");
      inIO.observe(clientBox);
      outIO.observe(clientBox);
    }

    /* 2) 숫자 카운트업 (실적 섹션이 화면에 들어올 때마다) ------------------- */
    var numEls = document.querySelectorAll(".stat__num");
    if (!numEls.length) return;

    var statsSection = numEls[0].closest ? (numEls[0].closest(".stats") || numEls[0].parentNode) : numEls[0].parentNode;
    var items = [];
    for (var k = 0; k < numEls.length; k++) {
      var el = numEls[k];
      var raw = (el.textContent || "").trim();
      var m = raw.match(/^([0-9][0-9,]*)([^0-9]*)$/);
      if (!m) continue;
      var value = parseInt(m[1].replace(/,/g, ""), 10) || 0;
      items.push({
        el: el,
        target: value,
        suffix: m[2] || "",
        comma: m[1].indexOf(",") !== -1 || value >= 1000
      });
      el.setAttribute("aria-label", raw);   // 화면 낭독기에는 최종 값을 알려 준다
    }
    if (!items.length) return;

    var DUR = 1250, GAP = 90, raf = null, running = false;

    function paint(it, v) {
      it.el.textContent = (it.comma ? v.toLocaleString("en-US") : String(v)) + it.suffix;
    }
    function stopCount() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      running = false;
    }
    function startCount() {
      if (running) return;
      running = true;
      var t0 = null;
      function frame(ts) {
        if (t0 === null) t0 = ts;
        var t = ts - t0, pending = false;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var p = (t - i * GAP) / DUR;
          if (p <= 0) { paint(it, 0); pending = true; continue; }
          if (p >= 1) { paint(it, it.target); continue; }
          paint(it, Math.round(it.target * (1 - Math.pow(1 - p, 3))));   // ease-out
          pending = true;
        }
        if (pending) { raf = requestAnimationFrame(frame); } else { raf = null; running = false; }
      }
      raf = requestAnimationFrame(frame);
    }
    function resetCount() {
      stopCount();
      items.forEach(function (it) { paint(it, 0); });
    }

    var cIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (en.intersectionRatio >= 0.12) startCount();
        } else {
          resetCount();   // 섹션이 완전히 벗어났을 때만 0으로 되돌린다
        }
      });
    }, { threshold: [0, 0.12, 0.4] });
    cIO.observe(statsSection);
  })();
})();
