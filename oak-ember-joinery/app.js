(function () {
  var KEY = "oak-ember-demo-v1";
  var SERVICES = [
    "Kitchen fitting",
    "Fitted furniture",
    "Repair or restoration",
    "Workshop visit"
  ];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function seed() {
    return {
      next: 1043,
      selected: "OE-1041",
      items: [
        {
          id: "OE-1041",
          name: "Mara Quinn",
          email: "mara.quinn@example.test",
          phone: "Demo contact",
          kind: "enquiry",
          service: "Kitchen fitting",
          when: "Weekday morning",
          message: "Galley kitchen needs a new run of wall units. Prefer oak fronts and a quiet close.",
          created: "2026-12-22T09:14:00",
          status: "new",
          category: "",
          draft: "",
          reminder: ""
        },
        {
          id: "OE-1040",
          name: "Jonah Pell",
          email: "jonah.pell@example.test",
          phone: "Demo contact",
          kind: "booking",
          service: "Workshop visit",
          when: "Thursday afternoon",
          message: "Coming in to look at timber samples for a hallway bench.",
          created: "2026-12-21T15:02:00",
          status: "ready",
          category: "Visit",
          draft: "Hello Jonah,\n\nThank you for booking a workshop visit at Oak & Ember. We have noted Thursday afternoon and will have oak and ash samples ready on the bench.\n\nThis is a simulated draft for the Digi Sense demo.\n\nOak & Ember Joinery",
          reminder: "Thu 24 Dec, 14:00 · Sample bench ready"
        },
        {
          id: "OE-1038",
          name: "Sinead Hart",
          email: "sinead.hart@example.test",
          phone: "Demo contact",
          kind: "enquiry",
          service: "Repair or restoration",
          when: "Any morning next week",
          message: "A pine dresser drawer is sticking and one runner has split. Can someone look at it in the workshop?",
          created: "2026-12-19T11:40:00",
          status: "ready",
          category: "Repair",
          draft: "Hello Sinead,\n\nThank you for writing about the pine dresser. We can inspect the drawer and runner in the workshop and confirm what the repair needs.\n\nThis is a simulated draft for the Digi Sense demo.\n\nOak & Ember Joinery",
          reminder: "Mon 28 Dec, 10:00 · Repair intake"
        }
      ]
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seed();
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.items)) return seed();
      return data;
    } catch (e) {
      return seed();
    }
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  var state = load();
  save(state);

  function categorize(item) {
    var text = (item.service + " " + item.message).toLowerCase();
    if (item.service === "Kitchen fitting" || /kitchen|unit|worktop|galley/.test(text)) return "Kitchen";
    if (item.service === "Repair or restoration" || /repair|drawer|runner|restore|split/.test(text)) return "Repair";
    if (item.service === "Workshop visit" || /visit|sample|bench/.test(text)) return "Visit";
    if (item.service === "Fitted furniture" || /wardrobe|shelf|cabinet|furniture/.test(text)) return "Furniture";
    return "General";
  }

  function draftFor(item, category) {
    var first = item.name.split(" ")[0];
    var lines = {
      Kitchen: "Thank you for the kitchen enquiry. We can arrange a measure at the workshop or talk through the run of units you described.",
      Repair: "Thank you for writing about the repair. We can inspect the piece in the workshop and confirm what the work needs.",
      Visit: "Thank you for booking a workshop visit. We will have timber samples ready and time to talk through the piece.",
      Furniture: "Thank you for the fitted furniture enquiry. We can review the space and the storage you need before any making starts.",
      General: "Thank you for getting in touch with Oak & Ember. We have your note and will reply with a useful next step."
    };
    return "Hello " + first + ",\n\n" + lines[category] + "\n\nPreferred time: " + item.when + ".\n\nThis is a simulated draft for the Digi Sense demo. No email is sent.\n\nOak & Ember Joinery";
  }

  function reminderFor(item, category) {
    var map = {
      Kitchen: "Measure follow-up",
      Repair: "Repair intake",
      Visit: "Workshop visit",
      Furniture: "Furniture consult",
      General: "Enquiry follow-up"
    };
    var d = new Date();
    d.setDate(d.getDate() + 2);
    var day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    return day + ", 10:00 · " + map[category];
  }

  function setDesk(on) {
    document.body.classList.toggle("desk-mode", on);
    $("desk").classList.toggle("open", on);
    $("desk").setAttribute("aria-hidden", on ? "false" : "true");
    if (on) {
      window.scrollTo(0, 0);
      renderDesk();
      $("desk-title").focus();
    }
  }

  function showPanel(name) {
    ["inbox", "calendar", "flow"].forEach(function (id) {
      $("panel-" + id).classList.toggle("hidden", id !== name);
    });
    document.querySelectorAll(".side button.navi").forEach(function (btn) {
      btn.setAttribute("aria-current", btn.getAttribute("data-panel") === name ? "page" : "false");
    });
  }

  function selectedItem() {
    return state.items.find(function (it) { return it.id === state.selected; }) || state.items[0];
  }

  function renderDesk() {
    var items = state.items.slice().sort(function (a, b) {
      return Number(b.id.replace(/\D/g, "")) - Number(a.id.replace(/\D/g, ""));
    });
    var open = items.filter(function (it) { return it.status === "new"; }).length;
    var booked = items.filter(function (it) { return it.kind === "booking"; }).length;
    var automated = items.filter(function (it) { return it.status === "ready"; }).length;
    $("stat-open").textContent = String(open);
    $("stat-all").textContent = String(items.length);
    $("stat-book").textContent = String(booked);
    $("stat-auto").textContent = String(automated);

    var list = $("inbox-list");
    if (!items.length) {
      list.innerHTML = '<p class="empty">No enquiries in this browser yet.</p>';
    } else {
      list.innerHTML = items.map(function (it) {
        return '<button class="item" type="button" data-id="' + esc(it.id) + '" aria-selected="' + (it.id === state.selected ? "true" : "false") + '">' +
          '<span class="meta"><span>' + esc(it.id) + '</span><span class="pill ' + (it.status === "new" ? "new" : "run") + '">' + (it.status === "new" ? "New" : "Ready") + "</span></span>" +
          "<b>" + esc(it.name) + "</b>" +
          "<small>" + esc(it.service) + " · " + esc(it.kind) + "</small>" +
          "</button>";
      }).join("");
    }

    var it = selectedItem();
    var detail = $("detail-body");
    if (!it) {
      detail.innerHTML = '<p class="empty">Select an enquiry.</p>';
    } else {
      detail.innerHTML =
        "<h3>" + esc(it.name) + "</h3>" +
        '<div class="kv">' +
        "<div><span>Job</span><b>" + esc(it.id) + "</b></div>" +
        "<div><span>Type</span><b>" + esc(it.kind) + "</b></div>" +
        "<div><span>Service</span><b>" + esc(it.service) + "</b></div>" +
        "<div><span>Preferred time</span><b>" + esc(it.when) + "</b></div>" +
        "<div><span>Email</span><b>" + esc(it.email) + "</b></div>" +
        "</div>" +
        '<p class="msg">' + esc(it.message) + "</p>" +
        '<div class="flow" id="flow-live">' +
        flowStep(1, "Categorize", it.category || "Waiting to run", !!it.category) +
        flowStep(2, "Draft follow-up", it.draft ? "Draft ready in the panel below" : "Waiting to run", !!it.draft) +
        flowStep(3, "Schedule reminder", it.reminder || "Waiting to run", !!it.reminder) +
        "</div>" +
        (it.draft ? '<pre class="draft">' + esc(it.draft) + "</pre>" : "") +
        '<p class="sim-note">Simulated automation. Rules and templates run in this browser. No live AI model is called.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
        '<button class="btn btn-p btn-sm" type="button" id="run-auto">' + (it.status === "ready" ? "Run simulation again" : "Run simulated automation") + "</button>" +
        "</div>";
    }

    var cal = items.filter(function (row) { return row.reminder; });
    $("cal-list").innerHTML = cal.length
      ? cal.map(function (row) {
          return '<div class="cal-row"><time>' + esc(row.reminder.split(" · ")[0]) + "</time><div><b>" + esc(row.name) + "</b><span>" + esc(row.id) + " · " + esc(row.reminder.split(" · ")[1] || row.service) + "</span></div></div>";
        }).join("")
      : '<p class="empty">Reminders appear here after the simulation runs.</p>';

    var flowItem = items.find(function (row) { return row.status === "ready"; }) || items[0];
    $("flow-explain").innerHTML = flowItem
      ? "<p>Latest prepared job: <b>" + esc(flowItem.id) + "</b> for " + esc(flowItem.name) + ".</p>" +
        '<div class="flow" style="margin-top:12px">' +
        flowStep(1, "Categorize the enquiry", flowItem.category || "Not run yet", !!flowItem.category) +
        flowStep(2, "Draft a follow-up", flowItem.draft ? "Draft stored with the job" : "Not run yet", !!flowItem.draft) +
        flowStep(3, "Schedule a reminder", flowItem.reminder || "Not run yet", !!flowItem.reminder) +
        "</div>"
      : '<p class="empty">Submit an enquiry on the website to start a flow.</p>';
  }

  function flowStep(n, title, body, on) {
    return '<div class="flow-step' + (on ? " on" : "") + '"><span class="dot">' + n + "</span><div><b>" + esc(title) + "</b><p>" + esc(body) + "</p></div></div>";
  }

  function runAutomation(id) {
    var it = state.items.find(function (row) { return row.id === id; });
    if (!it) return;
    var steps = $("flow-live") ? $("flow-live").querySelectorAll(".flow-step") : [];
    var category = categorize(it);
    var draft = draftFor(it, category);
    var reminder = reminderFor(it, category);

    function finish() {
      it.category = category;
      it.draft = draft;
      it.reminder = reminder;
      it.status = "ready";
      save(state);
      renderDesk();
    }

    if (!steps.length) {
      finish();
      return;
    }

    steps[0].classList.add("on");
    steps[0].querySelector("p").textContent = category;
    setTimeout(function () {
      if (steps[1]) {
        steps[1].classList.add("on");
        steps[1].querySelector("p").textContent = "Draft ready";
      }
      setTimeout(function () {
        if (steps[2]) {
          steps[2].classList.add("on");
          steps[2].querySelector("p").textContent = reminder;
        }
        setTimeout(finish, 280);
      }, 420);
    }, 420);
  }

  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function setBad(id, bad) {
    var el = $(id);
    if (!el) return;
    el.classList.toggle("bad", bad);
  }

  $("enquiry-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("name").value.trim();
    var email = $("email").value.trim();
    var service = $("service").value;
    var when = $("when").value.trim();
    var message = $("message").value.trim();
    var kind = document.querySelector('input[name="kind"]:checked');
    var ok = true;
    setBad("f-name", !name); if (!name) ok = false;
    setBad("f-email", !validEmail(email)); if (!validEmail(email)) ok = false;
    setBad("f-service", SERVICES.indexOf(service) === -1); if (SERVICES.indexOf(service) === -1) ok = false;
    setBad("f-when", !when); if (!when) ok = false;
    setBad("f-message", message.length < 12); if (message.length < 12) ok = false;
    $("f-kind").classList.toggle("bad", !kind); if (!kind) ok = false;
    if (!ok) return;

    var id = "OE-" + state.next;
    state.next += 1;
    var item = {
      id: id,
      name: name,
      email: email,
      phone: "Demo contact",
      kind: kind.value,
      service: service,
      when: when,
      message: message,
      created: new Date().toISOString(),
      status: "new",
      category: "",
      draft: "",
      reminder: ""
    };
    state.items.unshift(item);
    state.selected = id;
    save(state);

    $("enquiry-form").classList.add("done");
    $("ok-panel").classList.add("show");
    $("ok-name").textContent = name.split(" ")[0];
    $("ok-sum").innerHTML =
      "<div><span>Job</span><b>" + esc(id) + "</b></div>" +
      "<div><span>Type</span><b>" + esc(kind.value) + "</b></div>" +
      "<div><span>Service</span><b>" + esc(service) + "</b></div>" +
      "<div><span>Preferred time</span><b>" + esc(when) + "</b></div>";
    $("ok-panel").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("open-desk").addEventListener("click", function () {
    setDesk(true);
    showPanel("inbox");
    runAutomation(state.selected);
  });
  $("another").addEventListener("click", function () {
    $("enquiry-form").reset();
    $("enquiry-form").classList.remove("done");
    $("ok-panel").classList.remove("show");
    $("book").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("open-desk-nav").addEventListener("click", function (e) {
    e.preventDefault();
    setDesk(true);
    showPanel("inbox");
  });
  $("open-desk-nav-m").addEventListener("click", function (e) {
    e.preventDefault();
    $("mobile-nav").classList.remove("open");
    setDesk(true);
    showPanel("inbox");
  });
  $("back-site").addEventListener("click", function () { setDesk(false); });
  $("reset-demo").addEventListener("click", function () {
    state = seed();
    save(state);
    renderDesk();
  });

  $("inbox-list").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-id]");
    if (!btn) return;
    state.selected = btn.getAttribute("data-id");
    save(state);
    renderDesk();
  });

  $("detail-body").addEventListener("click", function (e) {
    if (e.target.id === "run-auto") runAutomation(state.selected);
  });

  document.querySelectorAll(".side button.navi").forEach(function (btn) {
    btn.addEventListener("click", function () { showPanel(btn.getAttribute("data-panel")); });
  });

  $("menu-btn").addEventListener("click", function () {
    var nav = $("mobile-nav");
    var open = nav.classList.toggle("open");
    $("menu-btn").setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("mobile-nav").addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      $("mobile-nav").classList.remove("open");
      $("menu-btn").setAttribute("aria-expanded", "false");
    }
  });

  if (location.hash === "#desk") {
    setDesk(true);
    showPanel("inbox");
  }
})();
