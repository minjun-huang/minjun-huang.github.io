// Everyman. One screening, three real ticket exports, one fixed service window.
function everymanProgramme(project) {
  const cfg = project.programme;
  const [intro, schedule] = project.blocks;
  const shots = project.blocks.find((block) => block.mobile?.no === "01")?.mobile.shots;
  if (intro.variant !== "hero" || schedule.type !== "timeline" || shots?.length !== 3) return null;

  const toMinutes = (time) => {
    const [hh, mm] = time.split(":").map(Number);
    return hh * 60 + mm;
  };
  const zero = toMinutes(cfg.moments[0]);
  const offset = (time) => toMinutes(time) - zero;
  const [first, initial, last] = cfg.moments.map(offset);
  const opens = offset(schedule.start.time),
    closes = offset(schedule.end.time);
  const position = (n) => (100 * n) / last + "%";
  const stamp = (n) => Math.floor((zero + n) / 60) + ":" + String((zero + n) % 60).padStart(2, "0");

  const hero = el("section", "em-show");
  hero.setAttribute("aria-labelledby", "em-title");
  const get = (q) => hero.querySelector(q),
    all = (q) => Array.from(hero.querySelectorAll(q));
  const timeFields =
    '<span class="phone-time" aria-hidden="true" hidden></span><span class="until" aria-hidden="true" hidden></span>';
  const cue = (n, txt) =>
    `<button type="button" data-cue="${n}" aria-controls="ticket"><span>${stamp(n)}</span> <span>${txt}</span></button>`;
  hero.innerHTML = `
    <div class="stage">
      <div class="intro">
        <div class="meta">${cfg.number} <i></i> ${cfg.label} <span aria-hidden="true">/</span> ${project.year}</div>
        <h1 id="em-title">${project.title}</h1>
        <p class="lead">${cfg.lead}</p>
      </div>
      <div class="demo">
        <img class="art" id="beam" alt="" fetchpriority="high" src="${cfg.projector}"
          srcset="${cfg.compactProjector} 1600w, ${cfg.projector} 2400w" sizes="(max-width: 720px) 95vw, 84vw" width="2400" height="1600">
        <button class="ticket" type="button" id="ticket" aria-label="Enlarge the cinema ticket" aria-describedby="em-status" aria-haspopup="dialog">
          ${shots.map(({ src }, i) => `<img class="screen" src="${src}" width="390" height="844" alt="" ${i === 1 ? 'fetchpriority="high"' : "hidden"}>`).join("")}
          ${timeFields}
        </button>
      </div>
      <div class="ctrl">
        <section id="programme" aria-label="${cfg.film} screening schedule">
          <div class="listing">
            <div class="screenNo">Screen ${cfg.screen} <i></i> ${cfg.film}</div>
            <div class="pol" id="service"><span class="count"></span><span class="unit"></span><span class="detail"></span></div>
          </div>
          <div class="score">
            <div class="cue-track">
              <div class="cue-canvas" aria-hidden="true">
                <div class="cue-line"></div><div class="perfs"><i></i><i></i></div>
                <span class="cue-window"></span><span class="pointer"></span>
                <span class="cue-read">
                  <svg viewBox="0 0 16 10"><path d="M10 0L5 5l5 5"/></svg>
                  <span id="watch"></span>
                  <svg viewBox="0 0 16 10"><path d="M6 0l5 5-5 5"/></svg>
                </span>
              </div>
              <input id="dial" type="range" value="${initial}" min="${first}" max="${last}" step="1" aria-label="Time at the cinema" aria-controls="ticket service">
              <div class="cue-touch" aria-hidden="true"></div>
            </div>
            <div class="cues" role="group" aria-label="Select a moment in the screening">
              ${cue(first, "Before trailers")}
              ${cue(opens, 'Trailers<span class="extra"> begin</span>')}
              ${cue(closes, "Last orders")}
            </div>
          </div>
        </section>
        <p class="access" id="em-status"></p>
        <p class="access" aria-live="polite" id="em-announcement"></p>
      </div>
    </div>
    <dialog aria-label="Ticket detail">
      <div class="closeup"><img alt="">${timeFields}</div>
      <button type="button" aria-label="Close ticket">×</button>
    </dialog>`;
  const controls = get(".ctrl"),
    dial = get("#dial"),
    ticket = get("#ticket"),
    modal = get("dialog");
  const screens = all(".screen"),
    surface = get(".cue-touch"),
    choices = all("[data-cue]");
  const summary = get("#em-status");
  controls.style.setProperty("--start", position(opens));
  controls.style.setProperty("--end", position(closes));
  let minute = initial,
    state = 1,
    grab = null;
  function paint(value, notify = false) {
    const n = Math.min(last, Math.max(first, Math.round(Number(value))));
    const exact = stamp(n),
      before = n < opens,
      closed = n >= closes;
    const remaining = (before ? opens : closes) - n;
    minute = n;
    state = before ? 0 : closed ? 2 : 1;
    dial.value = n;
    controls.dataset.act = state;
    controls.style.setProperty("--pos", position(n));
    get("#watch").textContent = exact;
    get(".count").textContent = closed ? "Order at the bar" : remaining;
    get(".unit").textContent = closed ? "" : " min";
    get(".detail").textContent = closed ? "" : before ? " until orders open" : " left to order";
    const duration = remaining + (remaining === 1 ? " minute" : " minutes");
    const spoken =
      exact +
      ". " +
      (closed
        ? "Seat ordering closed at " + schedule.end.time + ". Order at the bar."
        : before
          ? "Seat ordering opens in " + duration + "."
          : duration + " left to order to your seat.");
    dial.setAttribute("aria-valuetext", spoken);
    summary.textContent = spoken;
    if (notify) get("#em-announcement").textContent = spoken;
    screens.forEach((img, i) => {
      img.hidden = i !== state;
    });
    choices.forEach((btn) => btn.setAttribute("aria-pressed", Number(btn.dataset.cue) === n));
    all(".phone-time").forEach((node) => {
      node.textContent = exact;
      node.hidden = exact === cfg.moments[state];
    });
    all(".until").forEach((node) => {
      node.hidden = !before || n === first;
      node.textContent = before ? "Opens in " + remaining + " min" : "";
    });
  }
  choices.forEach((button, i) => {
    button.onclick = () => paint(button.dataset.cue, true);
    button.onkeydown = (e) => {
      const destinations = { Home: 0, End: 2, ArrowLeft: Math.max(0, i - 1), ArrowRight: Math.min(i + 1, 2) };
      if (!Object.hasOwn(destinations, e.key)) return;
      e.preventDefault();
      const next = choices[destinations[e.key]];
      next.focus({ preventScroll: true });
      next.click();
    };
  });
  dial.oninput = () => paint(dial.valueAsNumber);
  dial.onchange = dial.oninput;

  // The marker tracks time while the highlighted interval stays fixed.
  function readPoint(ev) {
    const rail = surface.getBoundingClientRect(),
      face = get(".cue-read").getBoundingClientRect(),
      digits = get("#watch").getBoundingClientRect();
    const inText = ev.clientX >= face.left - 5 && ev.clientX <= face.right + 5 && ev.clientY < face.bottom + 6;
    const delta = ev.clientX - rail.left - (minute / last) * rail.width;
    const by = inText ? (ev.clientX < digits.left - 1 ? -1 : ev.clientX > digits.right + 1 ? 1 : 0) : 0;
    return { rail, inText, delta, by };
  }
  surface.addEventListener("pointerdown", (ev) => {
    if (!ev.isPrimary || ev.button !== 0 || grab) return;
    ev.preventDefault();
    const { rail, inText, delta, by } = readPoint(ev);
    const direct = !inText && Math.abs(delta) > Math.min(7, rail.width / 132);
    grab = {
      x: ev.clientX,
      left: rail.left,
      width: rail.width,
      id: ev.pointerId,
      by,
      delta: direct ? 0 : delta,
      moved: false,
    };
    surface.setPointerCapture(ev.pointerId);
    dial.focus({ preventScroll: true });
    surface.parentNode.classList.add("moving");
    if (direct) paint(((ev.clientX - rail.left) / rail.width) * last);
  });
  surface.addEventListener("pointermove", (ev) => {
    if (!grab) {
      if (ev.pointerType === "mouse") {
        const { by, inText } = readPoint(ev);
        surface.style.cursor = by ? "pointer" : inText ? "grab" : "ew-resize";
        surface.parentNode.dataset.side = by;
      }
      return;
    }
    if (ev.pointerId !== grab.id || (!grab.moved && Math.abs(ev.clientX - grab.x) < 3)) return;
    grab.moved = true;
    const local = ev.clientX - grab.left;
    paint(local <= 0 ? 0 : local >= grab.width ? last : ((local - grab.delta) / grab.width) * last);
  });
  surface.addEventListener("pointerleave", () => {
    delete surface.parentNode.dataset.side;
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    surface.addEventListener(event, (ev) => {
      if (!grab || ev.pointerId !== grab.id) return;
      if (event === "pointerup" && !grab.moved && grab.by) paint(minute + grab.by);
      grab = null;
      surface.parentNode.classList.remove("moving");
    });
  ticket.addEventListener("click", () => {
    const z = get(".closeup img");
    z.src = screens[state].src;
    z.alt = cfg.film + " at Baker Street, seats E3 and E4. " + summary.textContent;
    modal.showModal();
  });
  modal.addEventListener("click", () => modal.close());
  paint(initial);
  const context = el("div", "em-context");
  const facts = el("dl", "facts facts--row");
  for (const { k, v } of intro.headFacts) {
    const field = el("div", "facts__item");
    field.append(el("dt", "label", k), el("dd", "facts__value", v));
    facts.append(field);
  }
  const credit = el("a", null, cfg.credit.name);
  credit.href = cfg.credit.url;
  credit.target = "_blank";
  credit.rel = "noopener";
  const note = el("p", "em-note", cfg.notice + " Projector photograph by ");
  note.append(credit, ".");
  context.append(facts, note);
  return { hero, context };
}
