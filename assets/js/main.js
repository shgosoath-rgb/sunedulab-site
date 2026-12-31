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
    var AUTO_MS = 2500;   // 2~4번 슬라이드 2.5초 간격 · 크로스페이드 (2026-12-31 대표님 "성급하다, 전이 낫다"로 1.6초→2.5초 복원)
    var FIRST_MS = 2500;  // 1번도 같은 2.5초 (2026-12-30 13:11 이전 원래 값)
    var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    function motionOff() {
      return !!(reduce && reduce.matches) || document.documentElement.hasAttribute("data-a11y-motion");
    }

    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    function tick() {
      timer = null;
      if (!paused && !motionOff()) show(i + 1);
      play();
    }
    function play() {
      stop();
      timer = setTimeout(tick, i === 0 ? FIRST_MS : AUTO_MS);
    }
    function stop() { if (timer !== null) clearTimeout(timer); timer = null; }

    dots.forEach(function (d, k) {
      d.addEventListener("click", function () { show(k); play(); });
    });
    /* 2026-12-31 히어로 좌우 ‹ › 버튼 복원 — 클릭으로 이전·다음 슬라이드, 누르면 자동 재생 타이머를 처음부터 다시 센다 */
    var prevBtn = root.querySelector(".hero__arrow--prev");
    var nextBtn = root.querySelector(".hero__arrow--next");
    if (prevBtn) prevBtn.addEventListener("click", function () { show(i - 1); play(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(i + 1); play(); });
    /* 화살표·하단 점에 포커스가 있을 때 ←/→ 키로도 이동 (2026-12-30 점 전용 → 2026-12-31 화살표까지) */
    root.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var t = e.target;
      if (!(t && t.closest && t.closest(".hero__arrow, .hero__dots"))) return;
      e.preventDefault();
      show(i + (e.key === "ArrowRight" ? 1 : -1));
      play();
      if (t.closest(".hero__dots")) {
        var cur = dots[i];
        if (cur) cur.focus();
      }
    });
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

  /* ---------------- 히어로 ↓ 스크롤 안내 ---------------- */
  (function heroScrollCue() {
    var cue = document.querySelector(".hero__scroll");
    if (!cue) return;
    cue.addEventListener("click", function () {
      var hero = cue.closest(".hero");
      var next = hero ? hero.nextElementSibling : null;
      var target = (next && next.nodeType === 1) ? next : document.getElementById("about");
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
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

  /* ---------------- 대표강의 영상 · 썸네일 클릭 시 인라인 재생 (검은 박스 방지 & 초기 로딩 최적화) ---------------- */
  (function inlineVideoFacade() {
    var cards = [].slice.call(document.querySelectorAll('.js-play-video[data-autoplay="true"]'));
    if (!cards.length) return;

    function isEN() {
      return document.documentElement.getAttribute("data-lang") === "en" || document.documentElement.lang === "en";
    }
    function labelFor(card) {
      var t = isEN() ? card.getAttribute("data-autoplay-title-en") : null;
      return t || card.getAttribute("data-autoplay-title") || "대표 강의 영상";
    }

    var mounted = [];

    function mountInline(card, opts) {
      var id = card.getAttribute("data-video");
      if (!id || card.getAttribute("data-inline-mounted") === "true") return;
      card.setAttribute("data-inline-mounted", "true");

      var muted = !!(opts && opts.muted); // 스크롤 자동재생(무음 + 자막)
      var enMode = isEN();
      var params = ["autoplay=1", "rel=0", "playsinline=1"];
      var start = parseInt(card.getAttribute("data-start"), 10);
      if (!isNaN(start) && start > 0) params.push("start=" + start);
      if (muted) {
        params.push("mute=1", "cc_load_policy=1");
        if (enMode) {
          params.push("cc_lang_pref=en", "hl=en");
        } else {
          params.push("cc_lang_pref=ko", "hl=ko");
        }
      } else if (enMode) {
        params.push("cc_load_policy=1", "cc_lang_pref=en", "hl=en");
      } else {
        params.push("cc_load_policy=0");
      }

      var box = document.createElement("div");
      box.className = "video-card video-card--autoplay";
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube.com/embed/" + encodeURIComponent(id) + "?" + params.join("&");
      iframe.setAttribute("title", labelFor(card));
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      iframe.setAttribute("allowfullscreen", "");
      iframe.setAttribute("frameborder", "0");
      box.appendChild(iframe);
      card.parentNode.replaceChild(box, card);
      mounted.push({ card: card, frame: iframe });
    }

    cards.forEach(function (card) {
      card.setAttribute("data-inline-facade", "true");
      card.addEventListener("click", function (e) {
        e.preventDefault();
        mountInline(card);
      });
    });

    /* PC·모바일 모두 스크롤 도달 시 무음 + 자막 자동재생 (prefers-reduced-motion: reduce면 클릭 재생 유지). */
    var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!reduceMotion && "IntersectionObserver" in window) {
      var autoIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          autoIO.unobserve(entry.target);
          mountInline(entry.target, { muted: true });
        });
      }, { threshold: 0.25, rootMargin: "120px 0px" });
      cards.forEach(function (card) { autoIO.observe(card); });
    }

    if (window.MutationObserver) {
      new MutationObserver(function () {
        mounted.forEach(function (m) {
          var t = labelFor(m.card);
          if (t && m.frame && m.frame.getAttribute("title") !== t) {
            m.frame.setAttribute("title", t);
          }
        });
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    }
  })();

  /* ---------------- 유튜브 모달 ---------------- */
  (function video() {
    var modal = document.querySelector(".video-modal");
    if (!modal) return;
    var frame = modal.querySelector("iframe");
    function isEN() {
      return document.documentElement.getAttribute("data-lang") === "en" || document.documentElement.lang === "en";
    }
    function open(id) {
      if (!id) return;
      var cc = isEN() ? "&cc_load_policy=1&cc_lang_pref=en&hl=en" : "";
      frame.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0" + cc;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      modal.classList.remove("is-open");
      frame.src = "";
      document.body.style.overflow = "";
    }
    document.querySelectorAll(".js-play-video").forEach(function (b) {
      if (b.getAttribute("data-inline-facade") === "true" || b.getAttribute("data-autoplay") === "true") return;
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
    var url = grid.getAttribute("data-blog-src") || "data/blog-posts.json";
    function isEN() {
      return !!(window.SunEduI18N && window.SunEduI18N.lang && window.SunEduI18N.lang() === "en");
    }

    function fmt(d) {
      if (!d) return "";
      var p = String(d).slice(0, 10).split("-");
      return p.length === 3 ? p[0] + "." + Number(p[1]) + "." + Number(p[2]) : d;
    }
    function esc(t) {
      return String(t == null ? "" : t)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    /* 2026-12-30 1안: #blog(.blog-rows)는 작은 정사각 썸네일 + 제목 2줄 전체 + 날짜의 컴팩트 행 리스트 */
    function row(post) {
      var t = esc(post.title || "");
      var thumb = post.thumbnail
        ? '<img src="' + esc(post.thumbnail) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        : '<div class="noimg">N</div>';
      return (
        '<a class="blog-row" href="' + esc(post.link || "") + '" target="_blank" rel="noopener" title="' + t + '">' +
          '<span class="blog-row__thumb">' + thumb + "</span>" +
          '<span class="blog-row__body">' +
            '<span class="blog-row__title">' + t + "</span>" +
            '<span class="blog-row__date">' + fmt(post.date) + "</span>" +
          "</span>" +
        "</a>"
      );
    }
    /* news.html 같은 .blog-grid 컨테이너는 예전 카드(.blog-card) 그대로 그린다 */
    function card(post) {
      var cat = post.category || "";
      if (cat && isEN() && window.SunEduI18N) cat = window.SunEduI18N.category(cat);
      var thumb = post.thumbnail
        ? '<img src="' + esc(post.thumbnail) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.innerHTML=\'<div class=&quot;noimg&quot;>N</div>\'">'
        : '<div class="noimg">N</div>';
      return (
        '<a class="blog-card" href="' + esc(post.link || "") + '" target="_blank" rel="noopener">' +
          '<div class="blog-card__thumb">' + thumb + "</div>" +
          '<div class="blog-card__body">' +
            (cat ? '<span class="blog-card__cat">' + esc(cat) + "</span>" : "") +
            '<h3 class="blog-card__title">' + esc(post.title || "") + "</h3>" +
            '<p class="blog-card__desc">' + esc(post.summary || "") + "</p>" +
            '<span class="blog-card__date">' + fmt(post.date) + "</span>" +
          "</div>" +
        "</a>"
      );
    }
    var render = grid.classList.contains("blog-rows") ? row : card;
    fetch(url + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var items = (data.items || []).slice(0, parseInt(grid.getAttribute("data-blog-limit") || "6", 10));
        if (!items.length) return;
        grid.innerHTML = items.map(render).join("");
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
        b.tabIndex = on ? 0 : -1;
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
      if (btn) { activate(btn.closest("[data-tabs]"), btn.getAttribute("data-tab")); return; }

      var jump = t.closest("[data-open-tab]");
      if (jump) {
        var name = jump.getAttribute("data-tabs-of") || "programs";
        var target = document.querySelector('[data-tabs="' + name + '"]');
        activate(target, jump.getAttribute("data-open-tab"));
      }
    });
  })();

  /* ---------------- 탭 키보드 이동 (← → · Home · End) ---------------- */
  (function tabKeyboard() {
    var bars = [].slice.call(document.querySelectorAll('[role="tablist"]'));
    if (!bars.length) return;
    bars.forEach(function (bar) {
      var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
      tabs.forEach(function (t, i) { t.tabIndex = t.classList.contains("is-active") ? 0 : -1; });
    });
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var tab = t.closest('[role="tab"]');
      if (!tab) return;
      var bar = tab.closest('[role="tablist"]');
      if (!bar) return;
      var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
      var i = tabs.indexOf(tab), n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") n = tabs[0];
      else if (e.key === "End") n = tabs[tabs.length - 1];
      if (!n) return;
      e.preventDefault();
      var root = n.closest("[data-tabs]");
      if (root) {
        var key = n.getAttribute("data-tab");
        [].slice.call(root.querySelectorAll("[data-tab]")).forEach(function (b) {
          var on = b.getAttribute("data-tab") === key;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
          b.tabIndex = on ? 0 : -1;
        });
        [].slice.call(root.querySelectorAll("[data-panel]")).forEach(function (p) {
          p.classList.toggle("is-active", p.getAttribute("data-panel") === key);
        });
      }
      n.focus();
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
    if ((mq && mq.matches) || document.documentElement.hasAttribute("data-a11y-motion")) return;
    if (!("IntersectionObserver" in window)) return;
    if (!window.requestAnimationFrame) return;

    /* 1) 은은한 스크롤 등장 (한 번 나타나면 다시 숨기지 않음 · 빈 여백 방지) --------- */
    var RV_SELECTORS = [
      ".eyebrow", ".sec-title", ".sec-sub", ".sec-head",
      ".about-photo", ".about-body", ".about-gallery__item", ".acc",
      ".aud-card", ".stat",
      ".tabs__bar", ".program-card", ".points",
      ".bcard", ".book-note",
      ".talk-video", ".video-card",
      ".press-collage", ".press-caps li",
      ".blog-row", ".blog-card", ".blog-latest .updated",
      ".qa", ".faq-more",
      ".request-form-col", ".req-faq", ".cs-card"
    ];
    var targets = [];
    var initial = [];
    RV_SELECTORS.forEach(function (sel) {
      var found = document.querySelectorAll(sel);
      for (var i = 0; i < found.length; i++) {
        if (initial.indexOf(found[i]) === -1) initial.push(found[i]);
      }
    });

    function revealEl(el) {
      if (!el || el.classList.contains("is-in")) return;
      el.classList.add("is-in");
      inIO.unobserve(el);
    }

    var inIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) revealEl(en.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 90px 0px" });

    function inOrAboveViewport(el) {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      return r.height > 0 && r.top < vh + 90;
    }

    function register(list) {
      [].slice.call(list).forEach(function (el) {
        if (!el || targets.indexOf(el) !== -1) return;
        el.classList.add("rv");
        // 같은 줄에 나란한 카드끼리 짧게 순서대로 나타난다
        var p = el.parentNode, n = p && p.firstElementChild, idx = 0;
        while (n && n !== el) {
          if (n.classList && n.classList.contains("rv")) idx++;
          n = n.nextElementSibling;
        }
        if (idx > 0) el.style.setProperty("--rv-d", Math.min(idx * 0.05, 0.25).toFixed(2) + "s");
        targets.push(el);
        if (inOrAboveViewport(el)) {
          el.classList.add("is-in");
        } else {
          inIO.observe(el);
        }
      });
    }
    register(initial);

    // 블로그 카드처럼 나중에 그려지는 요소도 같은 방식으로 등장시킨다
    var blogGrid = document.querySelector("[data-blog-grid]");
    if (blogGrid && window.MutationObserver) {
      new MutationObserver(function () {
        register(blogGrid.querySelectorAll(".blog-row, .blog-card"));
        if (window.__rvRefresh) window.__rvRefresh();
      }).observe(blogGrid, { childList: true });
    }

    // display:none 패널이 열릴 때처럼 IntersectionObserver가 놓치는 경우를 위한 수동 확인
    window.__rvRefresh = function () {
      targets.forEach(function (el) {
        if (!el.classList.contains("is-in") && inOrAboveViewport(el)) revealEl(el);
      });
    };

    // 로고 마키는 이미 움직이므로 이동 없이 은은한 페이드만
    var clientBox = document.querySelector(".clients__viewport");
    if (clientBox) {
      clientBox.classList.add("rv", "rv--fade");
      targets.push(clientBox);
      if (inOrAboveViewport(clientBox)) clientBox.classList.add("is-in");
      else inIO.observe(clientBox);
    }

    /* 2) 숫자 카운트업 (최초 1회, 빠르게 도달 후 최종 수치 유지) ------------------- */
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

    var DUR = 620, GAP = 40, counted = false;

    function paint(it, v) {
      it.el.textContent = (it.comma ? v.toLocaleString("en-US") : String(v)) + it.suffix;
    }
    function startCount() {
      if (counted) return;
      counted = true;
      if (document.documentElement.hasAttribute("data-a11y-motion")) {
        items.forEach(function (it) { paint(it, it.target); });
        return;
      }
      var t0 = null;
      function frame(ts) {
        if (t0 === null) t0 = ts;
        var t = ts - t0, pending = false;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var p = (t - i * GAP) / DUR;
          if (p <= 0) { paint(it, Math.round(it.target * 0.25)); pending = true; continue; }
          if (p >= 1) { paint(it, it.target); continue; }
          var eased = 0.25 + 0.75 * (1 - Math.pow(1 - p, 3));
          paint(it, Math.round(it.target * eased));
          pending = true;
        }
        if (pending) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    var cIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          startCount();
          cIO.unobserve(statsSection);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px 60px 0px" });
    cIO.observe(statsSection);
  })();

  /* ---------------- 접근성 패널 (글자 크기 · 고대비 · 움직임 정지 · 읽기 간격) ---------------- */
  (function a11yPanel() {
    var root = document.documentElement;
    var box = document.querySelector("[data-a11y]");
    if (!box) return;
    var toggle = box.querySelector("[data-a11y-toggle]");
    var panel = box.querySelector("#a11yPanel");
    var status = box.querySelector("[data-a11y-status]");
    var live = box.querySelector("[data-a11y-live]");
    if (!toggle || !panel) return;

    var KEYS = { size: "sunedu_a11y_size", contrast: "sunedu_a11y_contrast", motion: "sunedu_a11y_motion", reading: "sunedu_a11y_reading" };
    var SIZE_LABEL = { md: { ko: "기본", en: "Default" }, lg: { ko: "크게", en: "Large" }, xl: { ko: "더 크게", en: "Larger" } };
    function isEN() { return root.getAttribute("data-lang") === "en" || root.lang === "en"; }
    function say(ko, en) {
      var msg = isEN() ? en : ko;
      if (status) status.textContent = msg;
      if (live) {
        live.textContent = "";
        window.setTimeout(function () { live.textContent = msg; }, 40);
      }
    }
    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    /* --- 글자 크기 --- */
    var sizeBtns = [].slice.call(box.querySelectorAll("[data-a11y-size]"));
    var size = root.getAttribute("data-a11y-size");
    if (size !== "lg" && size !== "xl") size = "md";
    function applySize(v, announce) {
      size = (v === "lg" || v === "xl") ? v : "md";
      if (size === "md") root.removeAttribute("data-a11y-size");
      else root.setAttribute("data-a11y-size", size);
      store(KEYS.size, size);
      sizeBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-a11y-size") === size ? "true" : "false");
      });
      refreshMark();
      if (announce) {
        var msg = {
          md: ["글자 크기를 기본으로 바꿨습니다.", "Text size set to default."],
          lg: ["글자 크기를 크게로 바꿨습니다.", "Text size set to large."],
          xl: ["글자 크기를 더 크게로 바꿨습니다.", "Text size set to larger."]
        }[size];
        say(msg[0], msg[1]);
      }
    }

    /* --- 켜고 끄는 항목 --- */
    var SWITCHES = {
      contrast: { on: ["고대비 모드를 켰습니다.", "High contrast on."], off: ["고대비 모드를 껐습니다.", "High contrast off."] },
      motion: { on: ["자동 넘김과 로고 흐름을 멈췄습니다.", "Automatic slides and logo motion paused."], off: ["자동 넘김과 로고 흐름을 다시 시작했습니다.", "Automatic slides and logo motion resumed."] },
      reading: { on: ["읽기 편한 간격으로 넓혔습니다.", "Comfortable spacing on."], off: ["기본 간격으로 되돌렸습니다.", "Comfortable spacing off."] }
    };
    var switchBtns = [].slice.call(box.querySelectorAll("[data-a11y-key]"));
    function isOn(key) { return root.getAttribute("data-a11y-" + key) === "on"; }
    function applyKey(key, on, announce) {
      if (on) root.setAttribute("data-a11y-" + key, "on");
      else root.removeAttribute("data-a11y-" + key);
      store(KEYS[key], on ? "on" : "off");
      switchBtns.forEach(function (b) {
        if (b.getAttribute("data-a11y-key") === key) b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      refreshMark();
      if (announce) {
        var n = SWITCHES[key][on ? "on" : "off"];
        say(n[0], n[1]);
      }
    }

    /* 패널이 닫혀 있어도 켜 둔 항목이 있으면 버튼에 표시 */
    function refreshMark() {
      var any = size !== "md" || isOn("contrast") || isOn("motion") || isOn("reading");
      toggle.classList.toggle("has-on", any);
    }

    /* --- 열고 닫기 --- */
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      var first = panel.querySelector("[data-a11y-size]");
      if (first) first.focus();
      document.addEventListener("keydown", onKey, true);
    }
    function close(returnFocus) {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      document.removeEventListener("keydown", onKey, true);
      if (returnFocus) toggle.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); close(true); }
    }
    toggle.addEventListener("click", function () {
      if (panel.hidden) open(); else close(true);
    });
    box.querySelectorAll("[data-a11y-close]").forEach(function (b) {
      b.addEventListener("click", function () { close(false); });
    });
    document.addEventListener("click", function (e) {
      if (panel.hidden) return;
      if (box.contains(e.target)) return;
      close(false);
    });

    sizeBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-a11y-size") === size ? "true" : "false");
      b.addEventListener("click", function () { applySize(b.getAttribute("data-a11y-size"), true); });
    });
    switchBtns.forEach(function (b) {
      var key = b.getAttribute("data-a11y-key");
      b.setAttribute("aria-pressed", isOn(key) ? "true" : "false");
      b.addEventListener("click", function () { applyKey(key, !isOn(key), true); });
    });
    refreshMark();

    /* 다른 탭에서 바뀐 설정도 따라간다 */
    window.addEventListener("storage", function (e) {
      if (!e.key || e.key.indexOf("sunedu_a11y_") !== 0) return;
      var s = localStorage.getItem(KEYS.size);
      applySize(s === "lg" || s === "xl" ? s : "md", false);
      Object.keys(SWITCHES).forEach(function (k) { applyKey(k, localStorage.getItem(KEYS[k]) === "on", false); });
    });
  })();

  /* ---------------- 해외 강연 영문 문의 폼 (메일 작성 + 원클릭 복사) & Speaker Kit 인쇄 ---------------- */
  (function globalSpeaking() {
    document.querySelectorAll(".js-print-kit").forEach(function (btn) {
      btn.addEventListener("click", function () { window.print(); });
    });

    var forms = [].slice.call(document.querySelectorAll("[data-en-inquiry-form]"));
    if (!forms.length) return;

    function buildSummary(form) {
      var fd = new FormData(form);
      var get = function (k) { return String(fd.get(k) || "").trim(); };
      var lines = [
        "Hello Sun Education Research Institute,",
        "",
        "We would like to inquire about inviting Director Sunyoung Roh to speak.",
        "",
        "- Organization / Event: " + (get("organization") || "(not provided)"),
        "- Contact Name & Role: " + (get("name") || "(not provided)"),
        "- Email: " + (get("email") || "(not provided)"),
        "- Country & Time Zone: " + (get("location") || "(not provided)"),
        "- Engagement Format: " + (get("format") || "(not provided)"),
        "- Preferred Topic: " + (get("topic") || "(not provided)"),
        "- Target Date(s) & Audience Size: " + (get("date") || "(flexible / TBD)"),
        "- Language & Interpretation Needs: " + (get("interpretation") || "(to be discussed)"),
        "",
        "Event Details / Budget / Notes:",
        get("notes") || "(none)",
        "",
        "Sent via sunedu.kr"
      ];
      return {
        org: get("organization"),
        name: get("name"),
        email: get("email"),
        location: get("location"),
        subject: "[International Speaking Inquiry] " + (get("organization") || "Event Inquiry") + " — Sunyoung Roh",
        body: lines.join("\n")
      };
    }

    forms.forEach(function (form) {
      var status = form.querySelector("[data-en-form-status]");
      var copyBtn = form.querySelector("[data-en-copy-btn]");

      function setStatus(msg, isError) {
        if (!status) return;
        status.textContent = msg;
        status.classList.toggle("is-error", !!isError);
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var data = buildSummary(form);
        if (!data.org || !data.name || !data.email || !data.location) {
          setStatus("Please fill in Organization/Event, Name, Email, and Country/Time Zone.", true);
          var firstMissing = form.querySelector(":invalid");
          if (firstMissing && firstMissing.focus) firstMissing.focus();
          return;
        }
        var href = "mailto:contact@sunedu.kr?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(data.body);
        setStatus("Opening your email app addressed to contact@sunedu.kr. If it does not open, click 'Copy Inquiry Text' and email contact@sunedu.kr directly.", false);
        window.location.href = href;
      });

      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          var data = buildSummary(form);
          var text = "To: contact@sunedu.kr\nSubject: " + data.subject + "\n\n" + data.body;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              setStatus("Copied! Paste directly into your email to contact@sunedu.kr.", false);
            }, function () {
              setStatus("Please email your inquiry to contact@sunedu.kr.", false);
            });
          } else {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); setStatus("Copied! Paste directly into your email to contact@sunedu.kr.", false); }
            catch (err) { setStatus("Please email your inquiry to contact@sunedu.kr.", false); }
            document.body.removeChild(ta);
          }
        });
      }
    });
  })();

  /* ---------------- 대표 강연 사례 카테고리 필터 (cases.html · en/cases.html) ---------------- */
  (function caseFilters() {
    var bar = document.querySelector("[data-case-filters]");
    var grid = document.querySelector("[data-case-grid]");
    if (!bar || !grid) return;
    var btns = [].slice.call(bar.querySelectorAll("[data-case-filter]"));
    var cards = [].slice.call(grid.querySelectorAll("[data-case-cat]"));
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-case-filter") || "all";
        btns.forEach(function (x) {
          var on = x === b;
          x.classList.toggle("is-active", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        cards.forEach(function (c) {
          var show = key === "all" || c.getAttribute("data-case-cat") === key;
          c.classList.toggle("is-hidden", !show);
        });
      });
    });
  })();

  /* ---------------- GA4 마케팅·전환 이벤트 추적 (G-S9RY4HHR6L · 2026-12-28) ---------------- */
  (function ga4MarketingEvents() {
    var pageLang = (document.documentElement.getAttribute("lang") || "ko").toLowerCase().indexOf("en") === 0 ? "en" : "ko";
    function track(eventName, params) {
      if (typeof window.gtag !== "function") return;
      try {
        var payload = Object.assign({ page_lang: pageLang }, params || {});
        window.gtag("event", eventName, payload);
      } catch (e) {}
    }
    function detectLocation(el) {
      if (!el || !el.closest) return "page";
      if (el.closest(".float-stack")) return "float";
      if (el.closest("header, .site-header")) return "header";
      if (el.closest(".hero")) return "hero";
      if (el.closest("#programs-guide, .process-sec")) return "process";
      if (el.closest("#audience, #programs")) return "programs";
      if (el.closest("#contact")) return "contact";
      if (el.closest(".cs-section")) return "cs";
      if (el.closest("footer, .site-footer")) return "footer";
      return "page";
    }

    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest("a, button") : null;
      if (!target) return;
      var href = (target.getAttribute("href") || "").trim();
      var loc = detectLocation(target);

      if (href.indexOf("pf.kakao.com") !== -1) {
        track("cta_kakao_click", { link_location: loc });
      } else if (href.indexOf("proposal.html") !== -1) {
        track("cta_proposal_pdf", { link_location: loc, doc_type: "proposal_pdf" });
      } else if (target.classList.contains("js-print-kit")) {
        track("cta_proposal_pdf", { link_location: loc, doc_type: "speaker_kit_pdf" });
      } else if (href.indexOf("mailto:") === 0) {
        track("cta_inquiry_click", { channel: "email", link_location: loc });
      } else if (href === "#request" || href.indexOf("#contact") !== -1 || href.indexOf("request.html") !== -1) {
        track("cta_inquiry_click", { channel: "form_jump", link_location: loc });
      } else if (href.indexOf("cases.html") !== -1) {
        track("case_study_click", { link_location: loc });
      } else if (href.indexOf("planner.html") !== -1) {
        track("planner_click", { link_location: loc });
      } else if (href.indexOf("blog.naver.com") !== -1) {
        track("blog_post_click", { link_location: loc, link_url: href });
      } else if (target.classList.contains("js-play-video")) {
        track("video_play", {
          video_id: target.getAttribute("data-video") || "",
          video_title: target.getAttribute("data-autoplay-title") || ""
        });
      }
    }, true);

    /* 프로그램 필터 선택 & 커리큘럼 펼침 추적 */
    var filterInputs = document.querySelectorAll("#programs .prog-tab-input");
    filterInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        if (!input.checked) return;
        track("program_filter", { category: (input.id || "").replace("prog-tab-", "") || "all" });
      });
    });
    var progItems = document.querySelectorAll("#audience details.prog-item");
    progItems.forEach(function (det) {
      det.addEventListener("toggle", function () {
        if (!det.open) return;
        var titleEl = det.querySelector(".prog-item__title");
        var cardEl = det.closest("[data-cat]");
        track("program_curriculum_open", {
          program_title: titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : "",
          category: cardEl ? (cardEl.getAttribute("data-cat") || "") : ""
        });
      });
    });

    /* 뉴스레터 구독 제출 추적 */
    var nlForm = document.getElementById("newsletterForm");
    if (nlForm) {
      nlForm.addEventListener("submit", function () {
        track("newsletter_subscribe", { form_id: "newsletterForm" });
      });
    }

    /* 교육의뢰 신청서(#request) 도달 1회 추적 */
    var reqEl = document.getElementById("request");
    if (reqEl && "IntersectionObserver" in window) {
      var reqIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          track("view_request_form", { section_id: "request" });
          reqIO.disconnect();
        });
      }, { threshold: 0.25 });
      reqIO.observe(reqEl);
    }
  })();

})();
