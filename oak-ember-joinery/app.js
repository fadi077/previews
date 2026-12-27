(function () {
  var KEY = "oak-ember-v2";
  var SERVICES = [
    { id: "Kitchen fitting", title: "Kitchen fitting", note: "New or replacement units" },
    { id: "Fitted furniture", title: "Fitted furniture", note: "Wardrobes, shelves, benches" },
    { id: "Repair or restoration", title: "Repair", note: "Drawers, doors and joints" },
    { id: "Workshop visit", title: "Workshop visit", note: "Samples, measure or collection" }
  ];
  var OPTIONS = {
    "Kitchen fitting": [
      { id: "New kitchen", title: "New kitchen", note: "A full run of units" },
      { id: "Replace units", title: "Replace units", note: "Keep the layout, renew the fronts" },
      { id: "Worktops and finishing", title: "Worktops and finishing", note: "Tops, handles and making good" }
    ],
    "Fitted furniture": [
      { id: "Wardrobe", title: "Wardrobe", note: "Alcove or freestanding" },
      { id: "Shelving", title: "Shelving", note: "Hall, study or alcove" },
      { id: "Bench or seating", title: "Bench or seating", note: "Window seat or hallway bench" }
    ],
    "Repair or restoration": [
      { id: "Drawer or runner", title: "Drawer or runner", note: "Sticking, split or missing" },
      { id: "Door or hinge", title: "Door or hinge", note: "Drop, twist or loose ironmongery" },
      { id: "Restoration", title: "Restoration", note: "A piece that needs more than a repair" }
    ],
    "Workshop visit": [
      { id: "Timber samples", title: "Timber samples", note: "See oak, ash and finishes" },
      { id: "Measure at workshop", title: "Measure at the workshop", note: "Bring drawings or sizes" },
      { id: "Collect a repair", title: "Collect a repair", note: "Pick up a finished piece" }
    ]
  };
  var TIMES = [
    { id: "Morning", title: "Morning", note: "09:00–12:00" },
    { id: "Afternoon", title: "Afternoon", note: "13:00–17:00" },
    { id: "Saturday morning", title: "Saturday morning", note: "09:00–13:00" }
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
          email: "mara.quinn@oakandember.example",
          phone: "01632 960118",
          kind: "enquiry",
          service: "Kitchen fitting",
          option: "New kitchen",
          when: "2026-12-30 · Morning",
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
          email: "jonah.pell@oakandember.example",
          phone: "01632 960441",
          kind: "booking",
          service: "Workshop visit",
          option: "Timber samples",
          when: "2026-12-24 · Afternoon",
          message: "Coming in to look at timber samples for a hallway bench.",
          created: "2026-12-21T15:02:00",
          status: "ready",
          category: "Visit",
          draft: "Hello Jonah,\n\nThank you for booking a workshop visit at Oak & Ember. We have noted Thursday afternoon and will have oak and ash samples ready on the bench.\n\nOak & Ember Joinery",
          reminder: "Thu 24 Dec, 14:00 · Sample bench ready"
        },
        {
          id: "OE-1038",
          name: "Sinead Hart",
          email: "sinead.hart@oakandember.example",
          phone: "01632 960772",
          kind: "enquiry",
          service: "Repair or restoration",
          option: "Drawer or runner",
          when: "2026-12-28 · Morning",
          message: "A pine dresser drawer is sticking and one runner has split. Can someone look at it in the workshop?",
          created: "2026-12-19T11:40:00",
          status: "ready",
          category: "Repair",
          draft: "Hello Sinead,\n\nThank you for writing about the pine dresser. We can inspect the drawer and runner in the workshop and confirm what the repair needs.\n\nOak & Ember Joinery",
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

  var form = {
    step: 1,
    service: "",
    option: "",
    date: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    message: ""
  };

  function categorize(item) {
    var text = (item.service + " " + (item.option || "") + " " + item.message).toLowerCase();
    if (item.service === "Kitchen fitting" || /kitchen|unit|worktop|galley/.test(text)) return "Kitchen";
    if (item.service === "Repair or restoration" || /repair|drawer|runner|restore|split/.test(text)) return "Repair";
    if (item.service === "Workshop visit" || /visit|sample|bench/.test(text)) return "Visit";
    if (item.service === "Fitted furniture" || /wardrobe|shelf|cabinet|furniture/.test(text)) return "Furniture";
    return "General";
  }

  function draftFor(item, category) {
    var first = item.name.split(" ")[0];
    var lines = {
      Kitchen: "Thank you for the kitchen enquiry. We can arrange a measure and talk through the units you described.",
      Repair: "Thank you for writing about the repair. We can inspect the piece in the workshop and confirm what the work needs.",
      Visit: "Thank you for booking a workshop visit. We will have timber samples ready and time to talk through the piece.",
      Furniture: "Thank you for the fitted furniture enquiry. We can review the space and the storage you need before any making starts.",
      General: "Thank you for getting in touch with Oak & Ember. We have your note and will reply with a useful next step."
    };
    return "Hello " + first + ",\n\n" + lines[category] + "\n\nPreferred time: " + item.when + ".\n\nOak & Ember Joinery";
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
      list.innerHTML = '<p class="empty">No enquiries yet.</p>';
    } else {
      list.innerHTML = items.map(function (it) {
        return '<button class="item" type="button" data-id="' + esc(it.id) + '" aria-selected="' + (it.id === state.selected ? "true" : "false") + '">' +
          '<span class="meta"><span>' + esc(it.id) + '</span><span class="pill ' + (it.status === "new" ? "new" : "run") + '">' + (it.status === "new" ? "New" : "Ready") + "</span></span>" +
          "<b>" + esc(it.name) + "</b>" +
          "<small>" + esc(it.service) + (it.option ? " · " + esc(it.option) : "") + "</small>" +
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
        "<div><span>Service</span><b>" + esc(it.service) + "</b></div>" +
        "<div><span>Option</span><b>" + esc(it.option || "—") + "</b></div>" +
        "<div><span>Preferred time</span><b>" + esc(it.when) + "</b></div>" +
        "<div><span>Email</span><b>" + esc(it.email) + "</b></div>" +
        "<div><span>Phone</span><b>" + esc(it.phone || "—") + "</b></div>" +
        "</div>" +
        '<p class="msg">' + esc(it.message || "No extra notes.") + "</p>" +
        '<div class="flow" id="flow-live">' +
        flowStep(1, "Categorize", it.category || "Waiting", !!it.category) +
        flowStep(2, "Draft follow-up", it.draft ? "Draft ready below" : "Waiting", !!it.draft) +
        flowStep(3, "Schedule reminder", it.reminder || "Waiting", !!it.reminder) +
        "</div>" +
        (it.draft ? '<pre class="draft">' + esc(it.draft) + "</pre>" : "") +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
        '<button class="btn btn-p btn-sm" type="button" id="run-auto">' + (it.status === "ready" ? "Prepare follow-up again" : "Prepare follow-up") + "</button>" +
        "</div>";
    }

    var cal = items.filter(function (row) { return row.reminder; });
    $("cal-list").innerHTML = cal.length
      ? cal.map(function (row) {
          return '<div class="cal-row"><time>' + esc(row.reminder.split(" · ")[0]) + "</time><div><b>" + esc(row.name) + "</b><span>" + esc(row.id) + " · " + esc(row.reminder.split(" · ")[1] || row.service) + "</span></div></div>";
        }).join("")
      : '<p class="empty">Reminders appear here after a follow-up is prepared.</p>';

    var flowItem = items.find(function (row) { return row.status === "ready"; }) || items[0];
    $("flow-explain").innerHTML = flowItem
      ? "<p>Latest prepared job: <b>" + esc(flowItem.id) + "</b> for " + esc(flowItem.name) + ".</p>" +
        '<div class="flow" style="margin-top:12px">' +
        flowStep(1, "Categorize the enquiry", flowItem.category || "Not run yet", !!flowItem.category) +
        flowStep(2, "Draft a follow-up", flowItem.draft ? "Draft stored with the job" : "Not run yet", !!flowItem.draft) +
        flowStep(3, "Schedule a reminder", flowItem.reminder || "Not run yet", !!flowItem.reminder) +
        "</div>"
      : '<p class="empty">Send an enquiry on the website to start a follow-up.</p>';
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

  function optionButtons(list, selected, group) {
    return list.map(function (opt) {
      return '<button class="opt" type="button" data-group="' + group + '" data-value="' + esc(opt.id) + '" aria-pressed="' + (selected === opt.id ? "true" : "false") + '"><b>' + esc(opt.title) + "</b><span>" + esc(opt.note) + "</span></button>";
    }).join("");
  }

  function renderForm() {
    document.querySelectorAll(".step-panel").forEach(function (panel) {
      panel.classList.toggle("hidden", Number(panel.getAttribute("data-panel")) !== form.step);
    });
    document.querySelectorAll("#progress li").forEach(function (li) {
      var n = Number(li.getAttribute("data-step"));
      li.classList.toggle("on", n === form.step);
      li.classList.toggle("done", n < form.step);
    });
    $("back-step").hidden = form.step === 1;
    $("service-opts").innerHTML = optionButtons(SERVICES, form.service, "service");
    if (form.service) {
      $("option-title").textContent = form.service === "Workshop visit" ? "What is the visit for?" : "Which option suits the work?";
      $("option-opts").innerHTML = optionButtons(OPTIONS[form.service] || [], form.option, "option");
    }
    $("time-opts").innerHTML = optionButtons(TIMES, form.time, "time");
    $("date").value = form.date;
    $("name").value = form.name;
    $("email").value = form.email;
    $("phone").value = form.phone;
    $("message").value = form.message;
    if (form.step === 5) renderReview();
  }

  function go(step) {
    form.step = step;
    renderForm();
    $("enquiry-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function whenLabel() {
    if (!form.date || !form.time) return "";
    var d = new Date(form.date + "T12:00:00");
    var day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    return day + " · " + form.time;
  }

  function renderReview() {
    var rows = [
      ["Service", form.service, 1],
      ["Option", form.option, 2],
      ["When", whenLabel(), 3],
      ["Name", form.name, 4],
      ["Email", form.email, 4],
      ["Phone", form.phone, 4],
      ["Notes", form.message || "None", 4]
    ];
    $("review").innerHTML = rows.map(function (row) {
      return '<div class="review-row"><div><span>' + esc(row[0]) + "</span><b>" + esc(row[1]) + '</b></div><button type="button" data-edit="' + row[2] + '">Edit</button></div>';
    }).join("");
  }

  function saveDetails() {
    form.name = $("name").value.trim();
    form.email = $("email").value.trim();
    form.phone = $("phone").value.trim();
    form.message = $("message").value.trim();
    form.date = $("date").value;
  }

  function detailsOk() {
    saveDetails();
    var ok = true;
    $("f-name").classList.toggle("bad", !form.name); if (!form.name) ok = false;
    $("f-email").classList.toggle("bad", !validEmail(form.email)); if (!validEmail(form.email)) ok = false;
    $("f-phone").classList.toggle("bad", form.phone.replace(/\D/g, "").length < 8); if (form.phone.replace(/\D/g, "").length < 8) ok = false;
    return ok;
  }

  $("enquiry-form").addEventListener("click", function (e) {
    var opt = e.target.closest(".opt");
    if (opt) {
      var group = opt.getAttribute("data-group");
      var value = opt.getAttribute("data-value");
      if (group === "service") {
        if (form.service !== value) form.option = "";
        form.service = value;
        $("err-service").classList.remove("show");
        go(2);
      } else if (group === "option") {
        form.option = value;
        $("err-option").classList.remove("show");
        go(3);
      } else if (group === "time") {
        form.time = value;
        form.date = $("date").value;
        $("err-time").classList.remove("show");
        if (!form.date) {
          $("f-date").classList.add("bad");
          renderForm();
          return;
        }
        $("f-date").classList.remove("bad");
        go(4);
      }
      return;
    }
    var edit = e.target.closest("[data-edit]");
    if (edit) go(Number(edit.getAttribute("data-edit")));
  });

  $("date").addEventListener("change", function () {
    form.date = $("date").value;
    $("f-date").classList.toggle("bad", !form.date);
  });

  $("to-review").addEventListener("click", function () {
    if (detailsOk()) go(5);
  });

  $("back-step").addEventListener("click", function () {
    saveDetails();
    if (form.step > 1) go(form.step - 1);
  });

  $("enquiry-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.step !== 5) return;
    if (!form.service || !form.option || !form.date || !form.time || !detailsOk()) return;

    var id = "OE-" + state.next;
    state.next += 1;
    var item = {
      id: id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      kind: form.service === "Workshop visit" ? "booking" : "enquiry",
      service: form.service,
      option: form.option,
      when: whenLabel(),
      message: form.message,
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
    $("ok-name").textContent = form.name.split(" ")[0];
    $("ok-sum").innerHTML =
      "<div><span>Reference</span><b>" + esc(id) + "</b></div>" +
      "<div><span>Service</span><b>" + esc(form.service) + "</b></div>" +
      "<div><span>Option</span><b>" + esc(form.option) + "</b></div>" +
      "<div><span>When</span><b>" + esc(whenLabel()) + "</b></div>";
    $("ok-panel").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("open-desk").addEventListener("click", function () {
    setDesk(true);
    showPanel("inbox");
    runAutomation(state.selected);
  });
  $("another").addEventListener("click", function () {
    form = { step: 1, service: "", option: "", date: "", time: "", name: "", email: "", phone: "", message: "" };
    $("enquiry-form").classList.remove("done");
    $("ok-panel").classList.remove("show");
    renderForm();
    $("book").scrollIntoView({ behavior: "smooth", block: "start" });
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

  renderForm();

  if (location.hash === "#desk") {
    setDesk(true);
    showPanel("inbox");
  }
})();
