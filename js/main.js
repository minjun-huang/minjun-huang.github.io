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
  const cover = !wip && document.getElementById("cover-" + project.slug);
  const content = cover ? cover.content.cloneNode(true) : null;
  // Covers with two destinations use sibling links, never a link inside another link.
  const caseLink = content?.querySelector("[data-case-link]");
  const row = el(wip ? "div" : caseLink ? "article" : "a", wip ? "project-row project-row--wip" : "project-row");
  if (wip) {
    row.tabIndex = 0;
  } else {
    (caseLink || row).href = caseUrl(project);
    const prototype = content?.querySelector("[data-prototype-link]");
    if (prototype) prototype.href = caseUrl(project) + "#prototype";
  }

  if (content) {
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

// The first group shows one ticket at three different points in the screening.
function renderEverymanScreens(blocks, moments) {
  const first = blocks.querySelector(".case-figure .feature-m")?.closest(".case-figure");
  const label = first?.previousElementSibling;
  if (!label?.matches(".section-rule")) return;

  const screens = el("section", "scenes");
  screens.id = "screens";
  label.id = "screens-label";
  screens.setAttribute("aria-labelledby", label.id);
  label.before(screens);
  screens.append(label);

  const topics = ["The ticket", "Ticket access", "Showtimes", "Seats", "Membership"];
  let index = 0;
  while (screens.nextElementSibling?.matches(".case-figure")) {
    const figure = screens.nextElementSibling;
    const row = figure.querySelector(".feature-m__shots");
    if (!row) break;
    const rail = el("div", "rail");
    row.before(rail);
    rail.append(row);
    if (topics[index]) {
      figure.querySelector(".feature-m__no")?.append(el("span", "topic", topics[index]));
    }
    if (index === 0) {
      figure.classList.add("first");
      row.querySelectorAll(".feature-m__cap").forEach((cap, i) => {
        if (!moments?.[i]) return;
        const stamp = el("time", "", moments[i]);
        stamp.dateTime = moments[i];
        cap.prepend(stamp);
      });
    }
    screens.append(figure);
    index++;
  }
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
    if (project.slug === "sitaware" && typeof renderMarginBell === "function") {
      renderMarginBell(root, nextProject(projects, project));
      return;
    }
    if (project.theme) document.body.classList.add(`theme-${project.theme}`);
    const programme = project.slug === "everyman" && project.programme &&
      typeof everymanProgramme === "function" ? everymanProgramme(project) : null;

    const back = el("a", "label back-link", "Back to work");
    back.href = "index.html#work";
    const blocks = el("div", "case-blocks");
    let sectionIndex = 0;
    // The interactive opening replaces the split introduction and static timeline.
    const story = programme ? project.blocks.slice(2) : project.blocks;
    // The interactive findings replace the first chapter. Keep its place in the numbering.
    if (programme && programme.study) {
      const nextSection = story.findIndex((block, index) => index > 0 && block.type === "section");
      if (nextSection > 0 && story[0].type === "section") {
        blocks.append(programme.study);
        story.splice(0, nextSection);
        sectionIndex = 1;
      }
    }
    story.forEach((block) => {
      if (block.type === "section") sectionIndex += 1;
      const element = renderBlock(block, project, sectionIndex);
      blocks.append(element);
      // The walkthrough is never hidden behind a reveal: its pinned screen must be there when you arrive.
      if (block.type !== "scrolly") reveal(element);
    });

    const next = nextProject(projects, project);
    if (programme) {
      document.body.classList.add("has-programme");
      root.classList.remove("wrap", "page-head");
      const reading = el("div", "wrap em-story");
      renderEverymanScreens(blocks, project.programme.moments);
      reading.append(programme.context, blocks);
      if (next) reading.append(next);
      root.replaceChildren(programme.hero, reading);
      return;
    }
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
