const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver =
  !reducedMotion && "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px 80px 0px" }
      )
    : null;

function reveal(element) {
  if (!revealObserver) return;
  element.classList.add("reveal");
  revealObserver.observe(element);
}

function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function initTown() {
  const town = document.querySelector("[data-town]");
  if (!town) return;
  const svg = town.querySelector(".town__svg");
  window.addEventListener("pageshow", () => {
    town.classList.remove("is-leaving");
    svg.style.removeProperty("transform-origin");
  });
  town.querySelectorAll(".town__plot[href]").forEach((plot) => {
    plot.addEventListener("click", (event) => {
      if (reducedMotion || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      // Zoom toward the plot that was clicked, then go to its case page.
      const box = svg.viewBox.baseVal;
      const x = ((plot.dataset.cx - box.x) / box.width) * 100;
      const y = ((plot.dataset.cy - box.y) / box.height) * 100;
      svg.style.transformOrigin = `${x}% ${y}%`;
      town.classList.add("is-leaving");
      window.setTimeout(() => { window.location.href = plot.getAttribute("href"); }, 420);
    });
  });
}

function initNav() {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  const update = () => nav.classList.toggle("is-scrolled", window.scrollY > 0);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function loadProjects() {
  // Project data is loaded by <script src="data/projects.js"> so that opening
  // index.html straight from disk works. fetch() would be blocked on file://.
  if (!Array.isArray(window.PROJECTS)) throw new Error("data/projects.js did not load");
  return window.PROJECTS;
}

function caseUrl(project) {
  return project.slug === "greener" ? "greener.html" : `case.html?slug=${encodeURIComponent(project.slug)}`;
}

function projectRow(project, index) {
  const wip = project.status === "wip";
  // A project in progress has no case page yet: a plain block, not a link.
  const row = el(wip ? "div" : "a", wip ? "project-row project-row--wip" : "project-row");
  if (wip) {
    row.tabIndex = 0;
  } else {
    row.href = caseUrl(project);
  }

  // Cover layouts are optional. Other projects still use the standard image row.
  const cover = !wip && document.getElementById("cover-" + project.slug);
  if (cover) {
    const content = cover.content.cloneNode(true);
    content.querySelector(".project-row__title").prepend(project.title);
    content.querySelector("[data-index]").textContent = String(index + 1).padStart(2, "0");
    row.classList.add("work-cover", "work-cover--" + project.slug);
    row.append(content);
    return row;
  }

  const media = el("div", "project-row__media");
  const image = el("img");
  image.src = project.cover;
  image.alt = "";
  image.loading = "lazy";
  media.append(image);
  if (wip) {
    const tape = el("div", "wip-tape");
    tape.setAttribute("aria-hidden", "true");
    const text = el("span", "wip-tape__text", "Under construction \u00b7 ".repeat(8));
    tape.append(text);
    media.append(tape);
  }

  row.append(
    media,
    el("h2", "h3 project-row__title", project.title),
    el("p", "body project-row__summary", project.summary),
    el("p", "label project-row__meta", [...project.tags, project.year].join(" / "))
  );
  return row;
}

async function renderHome(list) {
  const year = document.querySelector("[data-work-year]");
  try {
    const projects = loadProjects();
    if (year && projects.length) {
      year.textContent = Math.max(...projects.map((project) => project.year));
    }
    projects.forEach((project, index) => {
      const row = projectRow(project, index);
      list.append(row);
      reveal(row);
    });
  } catch (error) {
    console.error(error);
    list.append(el("p", "body", "The project list could not be loaded."));
  }
}

function sectionRule(index, title) {
  const rule = el("div", "section-rule");
  rule.append(el("span", "label", `${String(index).padStart(2, "0")} / ${title}`));
  return rule;
}

// Phone-width version of a feature board: the words are real text and each
// screen is its own image, so nothing has to be read at a quarter of its size.
function featureMobile(data) {
  const wrap = el("div", "feature-m");
  const head = el("div", "feature-m__head");
  head.append(el("span", "feature-m__no", data.no), el("h3", "feature-m__title", data.title), el("p", "feature-m__text", data.text));
  const useGrid = data.shots.length > 2 && !data.swipe;
  const shots = el("div", `feature-m__shots feature-m__shots--${useGrid ? "grid" : "row"}`);
  shots.style.setProperty("--n", data.shots.length);
  data.shots.forEach((shot) => {
    const fig = el("figure", "feature-m__shot");
    const img = el("img");
    img.src = shot.src;
    img.alt = `${data.title}: ${shot.label} screen`;
    img.width = shot.width;
    img.height = shot.height;
    img.loading = "lazy";
    const cap = el("figcaption", "feature-m__cap");
    cap.append(el("span", "label", shot.label));
    if (shot.caption) cap.append(el("span", "feature-m__note", shot.caption));
    fig.append(zoomable(img), cap);
    shots.append(fig);
  });
  wrap.append(head, shots);
  return wrap;
}

// Opens a screenshot at full size. Closes on click or Escape.
function zoomable(img) {
  const button = el("button", "zoom-btn");
  button.type = "button";
  button.setAttribute("aria-label", `Enlarge: ${img.alt}`);
  button.append(img);
  button.addEventListener("click", () => {
    const dialog = el("dialog", "zoom-dialog");
    const big = el("img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    dialog.setAttribute("aria-label", "Enlarged image");
    const close = el("button", "zoom-dialog__close", "Close ×");
    close.type = "button";
    close.autofocus = true;
    dialog.append(close, big);
    dialog.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  });
  return button;
}

// Words on the left as real text, one picture or a set of swatches on the right.
function splitBlock(block) {
  const wrap = el("div", block.variant ? "spec spec--" + block.variant : "spec");
  const head = el("div", "spec__head");
  head.append(el("span", "label spec__label", block.label));
  if (block.title) head.append(el("h3", "spec__title", block.title));
  if (block.text) head.append(el("p", "body spec__text", block.text));
  const factList = (facts, cls) => {
    const dl = el("dl", cls);
    facts.forEach((f) => {
      const item = el("div", "facts__item");
      item.append(el("dt", "label", f.k), el("dd", "facts__value", f.v));
      dl.append(item);
    });
    return dl;
  };
  if (block.headFacts) head.append(factList(block.headFacts, "facts facts--row"));
  const side = el("div", "spec__side");
  if (block.facts) side.append(factList(block.facts, "facts facts--grid"));
  if (block.stats) {
    const grid = el("div", "stats");
    block.stats.forEach((s) => {
      const card = el("div", "stat");
      card.append(el("strong", "stat__value", s.value), el("span", "stat__text", s.text), el("span", "label stat__source", s.source));
      grid.append(card);
    });
    side.append(grid);
  }
  if (block.rows) {
    const list = el("ol", "rows");
    block.rows.forEach((r) => {
      const li = el("li", "rows__item");
      li.append(el("strong", "rows__title", r.title), el("span", "rows__text", r.text));
      list.append(li);
    });
    side.append(list);
    if (block.note) side.append(el("p", "rows__note", block.note));
  }
  if (block.phases) {
    const grid = el("div", "phases");
    block.phases.forEach((ph) => {
      const col = el("div", "phase");
      col.append(el("span", "label phase__no", ph.no), el("strong", "phase__name", ph.name));
      const ul = el("ul", "chips");
      ph.items.forEach((t) => ul.append(el("li", "chip", t)));
      col.append(ul);
      grid.append(col);
    });
    side.append(grid);
  }
  if (block.changes) {
    const grid = el("div", "changes");
    block.changes.forEach((c) => {
      const card = el("div", "change");
      card.append(el("span", "label change__stage", c.stage), el("span", "change__problem", c.problem), el("strong", "change__fix", c.fix));
      grid.append(card);
    });
    side.append(grid);
  }
  (block.chipGroups || []).forEach((g) => {
    const group = el("div", "chip-group");
    if (g.label) group.append(el("span", "label chip-group__label", g.label));
    const ul = el("ul", g.muted ? "chips chips--muted" : "chips");
    g.items.forEach((t) => ul.append(el("li", "chip", t)));
    group.append(ul);
    side.append(group);
  });
  (block.images || (block.image ? [block.image] : [])).forEach((data) => {
    const fig = el("figure", "spec__figure");
    const img = el("img", "spec__image");
    img.src = data.src;
    img.alt = data.alt;
    img.width = data.width;
    img.height = data.height;
    img.loading = "lazy";
    fig.append(zoomable(img));
    if (data.label) fig.append(el("figcaption", "label spec__cap", data.label));
    side.append(fig);
  });
  if (block.swatches) {
    const bar = el("div", "swatch-bar");
    block.swatches.forEach((s) => {
      const seg = el("span", "swatch-bar__seg");
      seg.style.flexGrow = s.share;
      seg.style.background = s.hex;
      bar.append(seg);
    });
    const grid = el("div", "swatches");
    block.swatches.forEach((s) => {
      const card = el("div", "swatch");
      const top = el("div", "swatch__top");
      const dot = el("span", "swatch__dot");
      dot.style.background = s.hex;
      top.append(dot, el("span", "swatch__name", s.name), el("span", "swatch__hex", s.hex));
      card.append(top, el("strong", "swatch__role", s.role), el("span", "swatch__note", s.note));
      grid.append(card);
    });
    side.append(bar, grid);
    if (block.utility) {
      const row = el("div", "swatch-utility");
      row.append(el("span", "label", "Utility"));
      block.utility.forEach((s) => {
        const item = el("span", "swatch-utility__item");
        const dot = el("span", "swatch__dot");
        dot.style.background = s.hex;
        item.append(dot, document.createTextNode(`${s.name} ${s.hex}`));
        row.append(item);
      });
      side.append(row);
    }
  }
  wrap.append(head, side);
  return wrap;
}

// Scroll walkthrough: steps scroll on the left, one screen stays pinned on the right.
// No scroll hijacking; under 900px each step carries its own screen instead.
let scrollyCount = 0;
function scrollyBlock(block) {
  scrollyCount += 1;
  const afterId = `scrolly-after-${scrollyCount}`;
  const wrap = el("div", "scrolly");
  const skip = el("a", "label scrolly__skip", `${block.skip || "Skip the walkthrough"} \u2193`);
  skip.href = `#${afterId}`;
  const grid = el("div", "scrolly__grid");
  const steps = el("div", "scrolly__steps");
  const figure = el("div", "scrolly__figure");
  figure.setAttribute("aria-hidden", "true");
  const screen = el("div", "scrolly__screen");
  const pinned = [];
  block.steps.forEach((step, i) => {
    const item = el("article", i === 0 ? "scrolly__step is-active" : "scrolly__step");
    item.dataset.step = i;
    const time = el("p", "label scrolly__time");
    time.append(el("span", "scrolly__clock", step.time), el("span", "", step.tag));
    const inline = el("img", "scrolly__inline");
    inline.src = step.src;
    inline.alt = step.alt;
    inline.width = step.width;
    inline.height = step.height;
    inline.loading = "lazy";
    item.append(time, el("h3", "scrolly__title", step.title), el("p", "body", step.text), inline);
    steps.append(item);
    const img = el("img", i === 0 ? "is-on" : "");
    img.src = step.src;
    img.alt = "";
    img.width = step.width;
    img.height = step.height;
    pinned.push(img);
    screen.append(img);
  });
  figure.append(screen);
  grid.append(steps, figure);
  const after = el("div", "scrolly__after");
  after.id = afterId;
  after.tabIndex = -1;
  wrap.append(skip, grid, after);

  if ("IntersectionObserver" in window) {
    wrap.classList.add("scrolly--pinned");
    const items = [...steps.children];
    const show = (n) => {
      items.forEach((s, k) => s.classList.toggle("is-active", k === n));
      pinned.forEach((m, k) => m.classList.toggle("is-on", k === n));
    };
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && show(Number(e.target.dataset.step))),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    items.forEach((s) => observer.observe(s));
  }
  return wrap;
}

// Everyman's motif: the window when food comes to your seat, drawn as one bar.
function timelineBlock(block) {
  const wrap = el("div", "timeline");
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", `${block.label}: ${block.start.time} to ${block.end.time}. ${block.after}`);
  wrap.append(el("span", "label timeline__label", block.label));
  const bar = el("div", "timeline__bar");
  bar.append(el("span", "timeline__window"));
  wrap.append(bar);
  const marks = el("div", "timeline__marks");
  [block.start, block.end].forEach((m) => {
    const mark = el("div", "timeline__mark");
    mark.append(el("strong", "timeline__time", m.time), el("span", "timeline__text", m.text));
    marks.append(mark);
  });
  const after = el("div", "timeline__mark timeline__mark--after");
  after.append(el("span", "timeline__text", block.after));
  marks.append(after);
  wrap.append(marks);
  return wrap;
}

function renderBlock(block, project, sectionIndex) {
  if (block.type === "section") return sectionRule(sectionIndex, block.value);
  if (block.type === "split") return splitBlock(block);
  if (block.type === "scrolly") return scrollyBlock(block);
  if (block.type === "timeline") return timelineBlock(block);
  if (block.type === "compare") {
    const wrap = el("div", "compare");
    wrap.append(el("span", "label spec__label", block.label));
    const grid = el("div", "compare__grid");
    block.items.forEach((item) => {
      const fig = el("figure", "compare__item");
      const img = el("img");
      img.src = item.src;
      img.alt = item.label + ", before and after: " + item.caption;
      img.width = item.width;
      img.height = item.height;
      img.loading = "lazy";
      const cap = el("figcaption", "compare__cap");
      cap.append(el("span", "label", item.label), el("span", "compare__note", item.caption));
      fig.append(zoomable(img), cap);
      grid.append(fig);
    });
    wrap.append(grid);
    return wrap;
  }
  if (block.type === "list") {
    const list = el("ul", "case-list");
    block.items.forEach((item) => list.append(el("li", "body", item)));
    return list;
  }
  if (block.type === "heading") return el("h2", "h3 case-heading", block.value);
  if (block.type === "text") return el("p", "body", block.value);
  if (block.type === "quote") {
    const quote = el("blockquote", "case-quote");
    quote.append(el("p", "case-quote__text", block.value), el("cite", "label case-quote__cite", block.cite));
    return quote;
  }
  if (block.type === "caption") return el("p", "body case-caption", block.value);
  const image = el("img", "case-image");
  image.src = block.value;
  image.alt = block.alt || `${project.title} case study image`;
  if (block.width && block.height) {
    image.width = block.width;
    image.height = block.height;
  }
  image.loading = "lazy";
  if (block.mobile) {
    // Real text and single screens at every width. The board image stays in the data for Behance parity.
    const both = el("div", "case-figure");
    image.classList.add("case-figure__board");
    both.append(image, featureMobile(block.mobile));
    return both;
  }
  // Boards carry small text. On a phone, tapping opens the full image to zoom.
  const link = el("a", "case-zoom");
  link.href = block.value;
  link.target = "_blank";
  link.rel = "noopener";
  link.append(image, el("span", "label case-zoom__hint", "Tap to enlarge"));
  return link;
}

function nextProject(allProjects, project) {
  const projects = allProjects.filter((item) => item.status !== "wip");
  if (projects.length < 2) return null;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const link = el("a", "next-project");
  link.href = caseUrl(next);
  const title = el("span", "h2 next-project__title", next.title);
  title.append(el("span", "stop", "."));
  link.append(el("span", "label", "Next project"), title, el("span", "body", next.summary));
  return link;
}

function renderMissing(root, message) {
  const back = el("a", "label back-link", "Back to work");
  back.href = "index.html#work";
  root.replaceChildren(back, el("h1", "h2", message));
}

// Everyman background: a line-drawn projector. Its reels turn as you scroll (the film advances)
// and its beam leans a few degrees toward the pointer. Decorative only; off for reduced motion and under 900px.
function initProjector() {
  if (window.matchMedia("(max-width: 899px)").matches) return;
  const wrap = el("div", "projector");
  wrap.setAttribute("aria-hidden", "true");
  const P = (cx, cy, r, a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  const window_ = (cx, cy, a) => `<path class="pj-win" d="M${P(cx, cy, 18, a - 34)} L${P(cx, cy, 43, a - 30)} A43 43 0 0 1 ${P(cx, cy, 43, a + 30)} L${P(cx, cy, 18, a + 34)} A18 18 0 0 0 ${P(cx, cy, 18, a - 34)} Z"/>`;
  const reel = (cx, cy) => `<g class="projector__reel" style="transform-origin:${cx}px ${cy}px">
    <circle class="pj-solid" cx="${cx}" cy="${cy}" r="52"/><circle cx="${cx}" cy="${cy}" r="48"/>
    <circle class="pj-film" cx="${cx}" cy="${cy}" r="36"/>
    ${[90, 210, 330].map((a) => window_(cx, cy, a)).join("")}
    <circle cx="${cx}" cy="${cy}" r="14"/><circle cx="${cx}" cy="${cy}" r="5"/>
  </g>`;
  wrap.innerHTML = `<div class="projector__beam"></div>
  <svg class="projector__body" viewBox="0 0 360 300" fill="none">
    <path d="M113 122 L121 150 M125 122 L131 150"/><path d="M236 122 L231 135 M246 122 L243 135"/>
    ${reel(119, 70)}${reel(241, 70)}
    <path class="pj-strip" d="M71 82 C 74 130, 92 150, 104 156"/><path class="pj-perf" d="M71 82 C 74 130, 92 150, 104 156"/>
    <path class="pj-strip" d="M160 226 C 190 238, 208 200, 212 150 S 205 112, 197 100"/><path class="pj-perf" d="M160 226 C 190 238, 208 200, 212 150 S 205 112, 197 100"/>
    <rect class="pj-solid" x="88" y="148" width="116" height="88" rx="6"/>
    <rect class="pj-solid" x="200" y="134" width="92" height="102" rx="7"/>
    <path d="M262 134 V120 H286 V134 M258 120 H290"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${214 + i * 11} 150 V182"/>`).join("")}
    <circle cx="246" cy="208" r="13"/><circle cx="246" cy="208" r="6"/>
    <circle cx="110" cy="166" r="9"/><circle class="pj-teeth" cx="110" cy="166" r="12"/>
    <circle cx="156" cy="218" r="9"/><circle class="pj-teeth" cx="156" cy="218" r="12"/>
    <circle cx="170" cy="178" r="15"/><circle cx="170" cy="178" r="5"/><path d="M170 163 V193 M155 178 H185"/>
    <rect x="114" y="200" width="28" height="9" rx="1.5"/><circle cx="190" cy="224" r="3.5"/>
    <rect class="pj-solid" x="62" y="170" width="28" height="40" rx="3"/>
    <rect class="pj-solid" x="42" y="175" width="20" height="30" rx="2"/><path d="M50 175 V205 M56 175 V205"/>
    <rect class="pj-solid" x="32" y="170" width="10" height="40" rx="3"/>
    <ellipse class="pj-lens" cx="32" cy="190" rx="3" ry="14"/>
    <path d="M178 236 V262 M206 236 V262"/><rect class="pj-solid" x="110" y="262" width="168" height="12" rx="6"/>
    <path d="M122 274 V282 H140 V274 M248 274 V282 H266 V274"/>
  </svg>`;
  document.body.prepend(wrap);
  // Wide screens: pin it in the empty margin right of the content column, where it never covers anything.
  // Narrower screens have no margin, so it sits at the top of the page and scrolls away with the hero.
  const place = () => {
    const col = document.querySelector("main.wrap") || document.querySelector("main");
    const right = col ? col.getBoundingClientRect().right - parseFloat(getComputedStyle(col).paddingRight) : window.innerWidth;
    const gutter = window.innerWidth - right;
    const pinned = gutter >= 360;
    wrap.classList.toggle("projector--pinned", pinned);
    wrap.style.right = pinned ? `${Math.max(16, (gutter - 330) / 2)}px` : "";
  };
  place();
  window.addEventListener("resize", place, { passive: true });
  const reels = wrap.querySelectorAll(".projector__reel");
  const beam = wrap.querySelector(".projector__beam");
  if (reducedMotion) return;
  let target = 0, current = 0, raf = 0;
  const frame = () => {
    current += (target - current) * 0.08;
    beam.style.transform = `rotate(${current.toFixed(2)}deg)`;
    reels.forEach((r) => { r.style.transform = `rotate(${(window.scrollY * 0.25) % 360}deg)`; });
    raf = Math.abs(target - current) > 0.01 ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("pointermove", (e) => {
    // Aim the beam at the pointer, measured from the lens, capped at 15 degrees either way.
    // The beam points left from its pivot, so a pointer below the lens needs a negative (anticlockwise) turn.
    const box = wrap.getBoundingClientRect();
    const lensX = box.left + box.width * (32 / 360), lensY = box.top + box.height * (190 / 300);
    const dx = lensX - e.clientX, dy = e.clientY - lensY;
    const angle = (Math.atan2(dy, Math.max(dx, 1)) * 180) / Math.PI;
    target = -Math.max(-15, Math.min(15, angle));
    kick();
  }, { passive: true });
}

async function renderCase(root) {
  const slug = new URLSearchParams(window.location.search).get("slug");
  try {
    const projects = loadProjects();
    const project = projects.find((item) => item.slug === slug && item.status !== "wip");
    if (!project) {
      renderMissing(root, "Project not found");
      return;
    }

    document.title = `${project.title}, MinJun Huang`;
    if (project.theme) document.body.classList.add(`theme-${project.theme}`);
    if (project.theme === "cinema") initProjector();

    const back = el("a", "label back-link", "Back to work");
    back.href = "index.html#work";
    const blocks = el("div", "case-blocks");
    let sectionIndex = 0;
    project.blocks.forEach((block) => {
      if (block.type === "section") sectionIndex += 1;
      const element = renderBlock(block, project, sectionIndex);
      blocks.append(element);
      // The walkthrough is never hidden behind a reveal: its pinned screen must be there when you arrive.
      if (block.type !== "scrolly") reveal(element);
    });

    const next = nextProject(projects, project);
    root.replaceChildren(
      back,
      el("h1", "h2", project.title),
      el("p", "label case-meta", [...project.tags, project.year].join(" / ")),
      blocks,
      ...(next ? [next] : [])
    );
  } catch (error) {
    console.error(error);
    renderMissing(root, "This project could not be loaded");
  }
}

initNav();
initTown();
document.querySelectorAll("[data-reveal]").forEach(reveal);

const projectList = document.querySelector("[data-project-list]");
if (projectList) renderHome(projectList);

const caseRoot = document.querySelector("[data-case]");
if (caseRoot) renderCase(caseRoot);
