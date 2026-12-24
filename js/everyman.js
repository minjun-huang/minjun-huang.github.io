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
  return { hero, context, study: everymanStudy() };
}

// Baker Street field observation. Keep each callout with the corresponding screen.
function everymanStudy() {
  const findings = [
    {
      title: "Guests asked staff how to order.",
      fix: "I used the confirmation to explain that guests can order from their ticket, scan the table code or ask the team.",

      name: "Booking confirmation",
      src: "s-booked.png",
      alt: "Booking confirmation with the three options and the times for seat service.",
      note: "Explain it before<br>guests arrive.",
      mark: "M 44 364 Q 108 362 160 364 M 46 366 Q 96 364 122 365",
      arrow: "M 351 297 C 305 298 307 361 171 355 M 183 349 Q 180 352 170 355 L 181 362",
      y: 221,
    },
    {
      title: "Guests had to scan to see ordering times.",
      fix: "I added the times beside each screening and repeated them on the ticket.",

      name: "Film page",
      src: "s-film.png",
      alt: "Film page with seat service times directly below the selected screening.",
      note: "Let people plan<br>when to arrive.",
      mark: "M 124 350 Q 164 349 201 351 M 128 352 Q 163 351 177 352",
      arrow: "M 345 286 C 306 284 290 350 207 345 M 218 339 L 206 345 L 217 352",
      y: 202,
    },
    {
      title: "After last orders, the only link led home.",
      fix: "I added a link to the bar menu on the ticket stub so guests still had a way to order.",

      name: "Ticket stub",
      src: "s-stub.png",
      alt: "Ticket stub after seat service has ended, with a link to see the bar menu.",
      note: "Missed the cut-off?<br>There’s still the bar.",
      mark: "M 103 399 C 105 380 195 380 194 398 C 194 415 98 418 103 396 L 105 393",
      arrow: "M 344 322 C 314 352 297 394 201 398 M 211 391 L 200 398 L 212 404",
      y: 241,
    },
    {
      title: "The sticker didn’t explain the QR code.",
      fix: "I labelled the code with what it does, when ordering stops and where to go afterwards.",

      name: "Table sticker",
      src: "s-sticker.webp?v=1",
      sticker: true,
      alt: "Table sticker telling guests to scan to order to their seat until the film starts, then order at the bar.",
      note: "Give people a reason<br>to scan the code.",
      mark: "M 205 280 Q 290 278 388 280 M 211 282 Q 252 280 308 281",
      arrow: "M 303 412 C 412 431 490 311 439 277 M 441 289 L 438 276 L 451 277",
      y: 391,
    },
  ];

  const root = el("section", "fn-study");
  root.setAttribute("aria-label", "The problem and findings");
  root.id = "field-study";
  const small = (i) => String(i + 1).padStart(2, "0");
  const photo = (d) =>
    `<img src="assets/everyman/${d.src}" width="${d.sticker ? 748 : 390}" height="${d.sticker ? 358 : 844}" alt="${d.alt}" decoding="async">`;
  function seating() {
    // A pictogram of the count. It does not describe an auditorium or observed positions.
    const seats = [];
    const rowSizes = [14, 14, 16, 18, 18, 16, 16, 18];
    rowSizes.forEach((size, r) => {
      for (let j = 0; j < size; j++) {
        const column = j - (size - 1) / 2;
        const side = Math.abs(column) > 3.5;
        const dx = column * 25 + (side ? 19 * Math.sign(column) : 0);
        const y = 64 + r * 29 + (r >= 5 ? 5 : 0) - Math.pow(dx / 240, 2) * (18 + r * 0.65);
        const angle = -dx * 0.044;
        seats.push(
          `<use href="#fn-seat" class="${seats.length < 80 ? "counted" : "remainder"}" transform="translate(${250 + dx} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`,
        );
      }
    });
    return `<figure class="fn-seating"><svg viewBox="0 0 500 290" role="img" aria-label="The pink seats represent the first 80 guests who asked for help, out of about 130. The seating is illustrative.">
   <defs><g id="fn-seat"><path fill="currentColor" d="M-6.65 1.5V-4.4Q-6.65-7.35-3.2-7.35H3.2Q6.65-7.35 6.65-4.4V1.5Q6.65 3.2 4.9 3.2H-4.9Q-6.65 3.2-6.65 1.5Z"/>
   <path d="M-8.6-.8V3.2Q-8.6 5.55-6 5.55H6Q8.6 5.55 8.6 3.2V-.8M-6.3 5.55v1.8m12.6-1.8v1.8" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round"/></g></defs>
   <path d="M54 22 Q250 -11 446 22" stroke="#e6ddd7" opacity=".65" stroke-width="1.1" fill="none"/>
   <text x="250" y="28" text-anchor="middle" font-family="Archivo,sans-serif" font-size="10.5" letter-spacing="3.3" fill="#bdb5b0">SCREEN</text>
   ${seats.join("")}</svg>
   <figcaption><span><i></i>First 80 guests who asked</span><span>Illustrative seating</span></figcaption></figure>`;
  }

  root.innerHTML = `
 <div class="fn-kicker fn-label">
   <h2 class="section-rule"><b>01</b><i></i><span>The problem</span></h2>
   <span>Everyman Baker Street <i></i> One day</span>
 </div>
 <div class="fn-overview"><div class="fn-summary">
 <h3 class="fn-title">Three ways to order.<br>None in the app.</h3>
 <p class="fn-copy">Everyman’s FAQ says to ask the team, scan the QR code on your table or use the link in your booking email. The app leaves all three out, and seat service ends just before the film starts.</p>
 <div class="fn-count"><strong>80+</strong><p>guests asked staff how to order food.<br><span>I counted about 130 guests that day.</span></p></div>
 </div>${seating()}</div>
 
 <div class="fn-notes"><div class="fn-list"><h3 class="fn-label">Findings <i></i> My design notes</h3>
 ${findings
   .map(
     (
       d,
       i,
     ) => `<div class="fn-entry"><h4><button type="button" aria-controls="fn-panel-${i}" aria-expanded="${i === 0}" data-toggle="${i}"><span class="fn-index">${small(i)}</span>${d.title}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 10h16"/><path d="M10 2v16"/></svg></button></h4>
 <div class="fn-panel" id="fn-panel-${i}" ${i === 0 ? "" : "hidden"}><p>${d.fix}</p>
 <figure class="fn-example"><div class="fn-drawing">
 <button type="button" class="fn-focus ${d.sticker ? "sticker" : ""}" data-open="${i}" aria-label="View redesign, ${d.name}" aria-haspopup="dialog">${photo(d)}</button>
 <svg viewBox="0 0 500 500" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path stroke="${d.sticker ? "#58272d" : "currentColor"}" d="${d.mark}"/><path d="${d.arrow}"/></svg>
 <span class="fn-note" style="top:${d.y / 5}%">${d.note}</span></div>
 <figcaption class="fn-label">${small(i)} / ${d.name} <i></i> Redesign</figcaption></figure></div></div>`,
   )
   .join("")}</div></div>`;

  const modal = document.createElement("dialog");
  modal.className = "fn-dialog";
  modal.setAttribute("aria-label", "Design detail");
  modal.innerHTML = `<button type="button" aria-label="Close" autofocus>×</button><figure></figure>`;
  modal.addEventListener("click", (e) => {
    if (!e.target.matches("img")) modal.close();
  });
  modal.addEventListener("close", () => {
    modal.querySelector("figure").replaceChildren();
  });

  root.append(modal);
  const wide = matchMedia("(min-width:761px)");
  const buttons = Array.from(root.querySelectorAll("[data-toggle]"));
  function displayNote(active) {
    buttons.forEach((button) => {
      const expanded = button === active;
      button.setAttribute("aria-expanded", String(expanded));
      button.setAttribute("aria-disabled", String(expanded && wide.matches));
      root.querySelector("#" + button.getAttribute("aria-controls")).hidden = !expanded;
    });
  }
  // The side-by-side layout always shows one screen. On phones all entries can collapse.
  wide.addEventListener("change", () => {
    const current = buttons.find((button) => button.getAttribute("aria-expanded") === "true");
    displayNote(current || buttons[0]);
  });
  displayNote(buttons[0]);
  root.addEventListener("click", (e) => {
    const view = e.target.closest("[data-open]");
    if (view) {
      const d = findings[Number(view.dataset.open)];
      modal.querySelector("figure").innerHTML = photo(d) + `<figcaption>${d.name} · Redesign</figcaption>`;
      modal.showModal();
      return;
    }
    const question = e.target.closest("[data-toggle]");
    if (!question || question.getAttribute("aria-disabled") === "true") return;
    const open = question.getAttribute("aria-expanded") !== "true";
    displayNote(open ? question : null);
    if (!wide.matches && open) {
      const top = document.querySelector(".nav").offsetHeight + 12;
      window.scrollBy({ top: question.getBoundingClientRect().top - top, behavior: "instant" });
    }
  });
  return root;
}
