(() => {
  const { esc, badge, card, table, openForm, run, avatar } = UI;

  const hasCampus = (s) => typeof s.campus_latitude === "number" && typeof s.campus_longitude === "number";
  const campusText = (s) => (hasCampus(s) ? `${s.campus_latitude}, ${s.campus_longitude}` : "");

  const SCHOOL_FORM = (s, isNew) => [
    ...(isNew ? [{ name: "code", label: "School code", required: true, placeholder: "e.g. ABC", hint: "2 to 6 letters. Login IDs start with it (ABCS2026001, ABCT001, ABCP001, ABCA001). Cannot be changed later." }] : []),
    { name: "photo", label: "School icon", type: "photo", value: s.photo },
    { name: "name", label: "School name", required: true, value: s.name },
    { name: "short_name", label: "Short name (logo text)", value: s.short_name },
    { name: "tagline", label: "Tagline", value: s.tagline, placeholder: "e.g. Nursery to Class 8 (English Medium)" },
    { name: "address", label: "Address", type: "textarea", value: s.address },
    { name: "phones", label: "Phone numbers (comma separated)", value: (s.phones || []).join(", "), hint: "10 digits each, separated by commas. Do not add +91." },
    { name: "email", label: "Email", type: "email", pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "Enter a valid email address", value: s.email },
    { name: "website", label: "Website", value: s.website, placeholder: "https://" },
    { name: "academic_year", label: "Academic year", value: s.academic_year, placeholder: "e.g. 2026-27", hint: "Set once, when the school is added. The principal moves students to the next year." },
    ...(isNew ? [
      { name: "school_open_time", label: "School opening time", type: "time", required: true, value: "", hint: "Teachers are late after this time. Check-in opens 15 minutes before. Change it later with the Timing button." },
      { name: "school_close_time", label: "School closing time", type: "time", required: true, value: "", hint: "Check-in is not allowed after this time. A missed check-out is saved 2 hours later." },
      { name: "assembly_from", label: "Assembly from", type: "time", required: true, value: "" },
      { name: "assembly_to", label: "Assembly to", type: "time", required: true, value: "", hint: "Periods start after assembly ends." },
    ] : []),
    { name: "campus_location", label: "School location (for check-in)", value: campusText(s), placeholder: "Google Maps link, or 26.6266194, 84.8068035",
      hint: "Teachers and staff can check in only inside the school campus. In Google Maps open the school, tap Share, copy the link and paste it here. Leave empty to allow check-in by time only." },
    { name: "campus_radius_m", label: "Campus radius (metres)", type: "number", min: 30, max: 2000, step: 1, value: s.campus_radius_m || 150,
      hint: "Check-in works within this distance of the school pin. 150 m covers most campuses and phone GPS error." },
    { name: "upi", label: "UPI ID for fees", value: s.upi },
    { name: "payment_qr_name", label: "Name shown on payment scanner", value: s.payment_qr_name },
    { name: "bank_bank_name", label: "Bank name", value: (s.bank || {}).bank_name },
    { name: "bank_branch", label: "Bank branch", value: (s.bank || {}).branch },
    { name: "bank_account_no", label: "Bank account number", value: (s.bank || {}).account_no },
    { name: "bank_ifsc", label: "IFSC", value: (s.bank || {}).ifsc },
    { name: "whatsapp_number", label: "School WhatsApp number", type: "mobile", value: s.whatsapp_number },
    { name: "whatsapp_group_all", label: "WhatsApp group name for everyone", value: s.whatsapp_group_all, placeholder: "SAV All student & Teachers" },
    { name: "whatsapp_group_teachers", label: "WhatsApp group name for teachers", value: s.whatsapp_group_teachers, placeholder: "SAV All Teachers" },
    { name: "whatsapp_group_fees", label: "WhatsApp group name for fee receipts", value: s.whatsapp_group_fees, placeholder: "MPS Fee Collection", hint: "Every fee receipt is also sent to this group." },
    { name: "whatsapp_group_expenses", label: "WhatsApp group name for expenses", value: s.whatsapp_group_expenses, placeholder: "MPS Expenses", hint: "Every expense added or changed on Expenses Report, and every salary paid there, is sent to this group." },
    { name: "whatsapp_signature", label: "WhatsApp message signature", type: "textarea", value: s.whatsapp_signature, placeholder: "- School name, Town\nPh: ..." },
    { name: "facebook", label: "Facebook page", value: s.facebook },
    { name: "youtube", label: "YouTube channel", value: s.youtube },
    ...(isNew ? [] : [{ name: "active", label: "Status", type: "select", options: [{ value: "true", label: "Active" }, { value: "false", label: "Inactive (nobody of this school can log in)" }], value: String(s.active !== false) }]),
  ];

  async function schools(view) {
    const { schools: rows } = await MPS.get("/admin/schools");
    view.innerHTML = card(`Schools (${rows.length})`, table(
      [
        { label: "School", render: (s) => `<div class="who"><div class="avatar">${avatar(s.short_name || s.name, s.photo)}</div><div><b>${esc(s.name)}</b> ${badge(s.code, "neutral")}${s.active === false ? ` ${badge("Inactive", "danger")}` : ""}<div class="small muted">${esc(s.tagline || "")}</div><div class="small muted">${s.school_open_time && s.school_close_time ? `School ${esc(UI.fmtTime(s.school_open_time))} – ${esc(UI.fmtTime(s.school_close_time))}` : "School time not set"}${s.assembly_from && s.assembly_to ? ` · Assembly ${esc(UI.fmtTime(s.assembly_from))} – ${esc(UI.fmtTime(s.assembly_to))}` : ""}${s.timing_name ? ` · ${badge(s.timing_name, "info")}` : ""}</div><div class="small muted">${hasCampus(s) ? `<i class="fa fa-map-marker"></i> Check-in inside ${esc(s.campus_radius_m || 150)} m of the school · <a href="https://www.google.com/maps?q=${encodeURIComponent(campusText(s).replace(" ", ""))}" target="_blank" rel="noopener">View on map</a>` : "Location not set: check-in by time only"}</div></div></div>` },
        { label: "Contact", render: (s) => `<span class="small">${esc((s.phones || []).join(", "))}${s.email ? `<br>${esc(s.email)}` : ""}</span>` },
        { label: "Classes", render: (s) => s.counts.classes, className: "right" },
        { label: "Students", render: (s) => s.counts.students, className: "right" },
        { label: "Teachers", render: (s) => s.counts.teachers, className: "right" },
        { label: "Principal / Accounts", render: (s) => `${s.counts.principals} / ${s.counts.accountants}`, className: "right" },
        { label: "", className: "right nowrap", render: (s) => `<button class="btn btn-light btn-sm" data-timing="${s.id}" title="School timing and periods"><i class="fa fa-clock-o"></i> Timing</button>
          <button class="btn btn-light btn-sm" data-edit="${s.id}"><i class="fa fa-pencil"></i></button>
          <button class="btn btn-light btn-sm" data-del="${s.id}" title="Remove"><i class="fa fa-trash"></i></button>` },
      ],
      rows,
      { empty: "No schools yet. Add the first school." }
    ), { icon: "fa-university", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Add School</button>' })
      + '<p class="small muted">After adding a school, add its accountant under Accountants. The accountant adds the principal, and the principal adds classes, teachers and students.</p>';

    view.querySelector("#add").addEventListener("click", () => openForm({
      title: "Add School", fields: SCHOOL_FORM({}, true), submitLabel: "Add",
      onSubmit: async (v) => { const r = await MPS.post("/admin/schools", v); schools(view); return r; },
    }));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const s = rows.find((x) => x.id === b.dataset.edit);
      UI.buttonBusy(b, () => openForm({
        title: `Edit ${s.name} (${s.code})`, fields: SCHOOL_FORM(s, false),
        onSubmit: async (v) => { const r = await MPS.post(`/admin/schools/${s.id}`, v); schools(view); return r; },
      }));
    }));
    view.querySelectorAll("[data-timing]").forEach((b) => b.addEventListener("click", () => {
      const s = rows.find((x) => x.id === b.dataset.timing);
      UI.buttonBusy(b, () => timingWindow(s, () => schools(view)));
    }));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      const s = rows.find((x) => x.id === b.dataset.del);
      const typed = prompt(`This permanently removes ${s.name} and ALL its data: ${s.counts.students} students, ${s.counts.teachers} teachers, fees, attendance and results.\n\nType the school code ${s.code} to confirm.`);
      if (typed === null) return;
      if (await run(() => MPS.post(`/admin/schools/${s.id}/delete`, { confirm: typed }))) schools(view);
    }));
  }

  // ---------- School timing: hours, teacher time, assembly, periods, lunch; saved as Normal, Winter, ... ----------
  const toMin = (v) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(String(v || ""));
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  const toClock = (n) => {
    const t = Math.max(0, Math.min(23 * 60 + 59, n));
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  };
  const shift = (v, by) => (toMin(v) === null ? v : toClock(toMin(v) + by));
  const t12 = (v) => (v ? UI.fmtTime(v) : "-");
  const TIME_KEYS = ["school_open_time", "school_close_time", "saturday_close_time", "assembly_from", "assembly_to", "lunch_from", "lunch_to"];
  const NUM_KEYS = ["teacher_time_gap_min", "checkin_early_min", "first_period_gap_min"];

  async function timingWindow(s, reload) {
    const d = await MPS.get(`/admin/schools/${s.id}/timing`);
    const saved = d.saved || [];
    // Last known time of every period number, so a paused period can be ticked back on.
    const known = {};
    [...saved, d.current].forEach((t) => (t.periods || []).forEach((p) => (known[p.period] = { start: p.start, end: p.end })));

    let t; // the timing being edited
    let rows; // [{ period, start, end, paused }]
    let autoMove = false; // off unless ticked: periods keep the times typed in the table
    const load = (src) => {
      t = { ...src };
      const running = new Set((src.periods || []).map((p) => p.period));
      const numbers = [...new Set([...Object.keys(known).map(Number), ...(d.paused_periods || []), ...running])].sort((a, b) => a - b);
      rows = numbers.map((n) => {
        const p = (src.periods || []).find((x) => x.period === n) || known[n] || { start: "", end: "" };
        return { period: n, start: p.start, end: p.end, paused: !running.has(n) };
      });
      if (autoMove) align();
    };
    const running = () => rows.filter((r) => !r.paused);
    // When ticked: period 1 starts at assembly end + x, and every period (and lunch) moves with it, keeping its length.
    const align = () => {
      if (!autoMove) return;
      const first = running()[0];
      const want = toMin(t.assembly_to);
      if (!first || want === null || toMin(first.start) === null) return;
      const by = want + Number(t.first_period_gap_min || 0) - toMin(first.start);
      if (!by) return;
      rows.forEach((r) => { r.start = shift(r.start, by); r.end = shift(r.end, by); });
      t.lunch_from = shift(t.lunch_from, by);
      t.lunch_to = shift(t.lunch_to, by);
    };
    const payload = () => ({
      name: t.name, ...Object.fromEntries(TIME_KEYS.map((k) => [k, t[k] || ""])), ...Object.fromEntries(NUM_KEYS.map((k) => [k, t[k] ?? ""])),
      periods: running().map((r) => ({ period: r.period, start: r.start, end: r.end })),
    });

    const m = UI.modal(`Timing · ${s.name} (${s.code})`, '<div id="timingRoot"></div>', { wide: true });
    const root = m.body.querySelector("#timingRoot");
    const time = (k, label, opts = {}) => `<div class="field"><label>${esc(label)}</label><input type="time" data-k="${k}" value="${esc(t[k] || "")}" ${opts.required ? "required" : ""}>${opts.hint ? `<div class="field-hint">${opts.hint}</div>` : ""}</div>`;
    const num = (k, label, hint) => `<div class="field"><label>${esc(label)}</label><input type="number" min="0" max="${k === "checkin_early_min" ? 120 : 180}" step="1" data-k="${k}" value="${esc(t[k] ?? 0)}"><div class="field-hint" data-hint="${k}">${hint || ""}</div></div>`;

    const notes = () => {
      const close = toMin(t.school_close_time);
      const sat = toMin(t.saturday_close_time);
      const live = running();
      return Object.fromEntries(rows.map((r) => {
        if (r.paused) return [r.period, badge("Paused", "neutral")];
        const i = live.indexOf(r);
        const out = [];
        if (toMin(r.start) === null || toMin(r.end) === null || toMin(r.end) <= toMin(r.start)) out.push(badge("Check times", "danger"));
        else if (i > 0 && toMin(r.start) < toMin(live[i - 1].end)) out.push(badge(`Starts before period ${live[i - 1].period} ends`, "danger"));
        if (close !== null && toMin(r.end) > close) out.push(badge("Ends after closing – pause it", "danger"));
        else if (sat !== null && toMin(r.end) > sat) out.push(badge("Not on Saturday", "warn"));
        return [r.period, out.join(" ")];
      }));
    };
    const hints = () => {
      const teacher = toMin(t.school_open_time) === null ? "" : toClock(toMin(t.school_open_time) + Number(t.teacher_time_gap_min || 0));
      const opens = teacher ? toClock(toMin(teacher) - Number(t.checkin_early_min ?? 15)) : "";
      const first = running()[0];
      return {
        teacher_time_gap_min: teacher ? `Teacher time <b>${t12(teacher)}</b>. Late after this.` : "",
        checkin_early_min: opens ? `Check-in opens <b>${t12(opens)}</b>.` : "",
        first_period_gap_min: first ? `Period ${first.period} starts <b>${t12(first.start)}</b>.` : "",
        assembly_to: first && toMin(first.start) !== null && toMin(t.assembly_to) !== null && toMin(first.start) < toMin(t.assembly_to)
          ? `<span style="color:var(--danger)">Period ${first.period} starts ${t12(first.start)}, before assembly ends.</span>` : "",
      };
    };

    const paint = () => {
      const n = notes();
      const h = hints();
      root.innerHTML = `
        <div class="inline-form">
          <div class="field"><label>Saved timings</label><select id="tmSaved">${saved.map((x) => `<option value="${esc(x.name)}" ${x.name === t.name ? "selected" : ""}>${esc(x.name)}${x.name === d.current.name ? " (in use)" : ""}</option>`).join("")}
            <option value="" ${saved.some((x) => x.name === t.name) ? "" : "selected"}>New timing…</option></select>
            <div class="field-hint">Load one to use it again, e.g. Normal after winter.</div></div>
          <div class="field"><label>Timing name</label><input id="tmName" maxlength="30" value="${esc(t.name || "")}" placeholder="e.g. Winter"><div class="field-hint">Saved under this name when you apply it.</div></div>
        </div>
        <h4 style="margin:14px 0 6px">School and teachers</h4>
        <div class="inline-form">
          ${time("school_open_time", "School opens", { required: true })}
          ${time("school_close_time", "School closes", { required: true, hint: "Check-in closes then. HW/CW goes on WhatsApp then." })}
          ${time("saturday_close_time", "Saturday closes", { hint: "Leave empty if Saturday is a full day." })}
        </div>
        <div class="inline-form">
          ${num("teacher_time_gap_min", "Teacher time: minutes after opening", h.teacher_time_gap_min)}
          ${num("checkin_early_min", "Check-in opens: minutes before teacher time", h.checkin_early_min)}
        </div>
        <h4 style="margin:14px 0 6px">Assembly, periods and lunch</h4>
        <div class="inline-form">
          ${time("assembly_from", "Assembly from", { required: true })}
          ${time("assembly_to", "Assembly to", { required: true, hint: h.assembly_to })}
          ${autoMove ? num("first_period_gap_min", "1st period: minutes after assembly ends", h.first_period_gap_min) : ""}
        </div>
        <label class="small" style="display:flex;gap:8px;align-items:center;margin:4px 0 8px"><input type="checkbox" id="tmAuto" ${autoMove ? "checked" : ""}>
          Update periods automatically after assembly timing</label>
        <div class="inline-form">
          ${time("lunch_from", "Lunch from")}
          ${time("lunch_to", "Lunch to", { hint: "Students and teachers see lunch in the timetable." })}
        </div>
        <p class="small muted" style="margin:10px 0 6px">${autoMove ? "Assembly end moves every period (and lunch) by the same minutes, keeping each period's length." : "Periods keep the times in this table. Type each period's from and to."} A period you pause keeps its teacher, class, subject and day, and comes back when a timing has it again.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th>Period</th><th>From</th><th>To</th><th>Runs</th><th></th></tr></thead><tbody>
          ${rows.map((r) => {
            const first = running()[0] === r;
            return `<tr data-row="${r.period}" style="${r.paused ? "opacity:.55" : ""}"><td><b>Period ${r.period}</b></td>
              <td><input type="time" data-p="start" value="${esc(r.start || "")}" ${(first && autoMove) || r.paused ? "readonly" : ""} title="${first && autoMove ? "Set by assembly end and the minutes after it" : ""}"></td>
              <td><input type="time" data-p="end" value="${esc(r.end || "")}" ${r.paused ? "readonly" : ""}></td>
              <td><label class="small" style="white-space:nowrap"><input type="checkbox" data-p="run" ${r.paused ? "" : "checked"}> Runs</label></td>
              <td>${n[r.period] || ""}</td></tr>`;
          }).join("")}
          ${t.lunch_from && t.lunch_to ? `<tr><td><b>Lunch</b></td><td>${t12(t.lunch_from)}</td><td>${t12(t.lunch_to)}</td><td></td><td></td></tr>` : ""}
        </tbody></table></div>
        <button type="button" class="btn btn-light btn-sm" id="tmAdd" style="margin-top:8px"><i class="fa fa-plus"></i> Add period</button>
        <div class="form-error" id="tmError" hidden style="margin-top:12px"></div>
        <div id="tmPreview"></div>
        <div class="modal-actions" style="margin-top:14px">
          ${saved.some((x) => x.name === t.name) && t.name !== d.current.name ? '<button type="button" class="btn btn-light" id="tmForget" style="margin-right:auto"><i class="fa fa-trash"></i> Remove saved</button>' : ""}
          <button type="button" class="btn btn-light" data-close>Cancel</button>
          <button type="button" class="btn" id="tmPreviewBtn"><i class="fa fa-eye"></i> Preview</button>
        </div>`;
      bind();
    };

    const showError = (msg) => {
      const el = root.querySelector("#tmError");
      el.textContent = msg || "";
      el.hidden = !msg;
    };

    const bind = () => {
      root.querySelector("#tmSaved").addEventListener("change", (e) => {
        const pick = saved.find((x) => x.name === e.target.value);
        if (pick) load(pick);
        else t = { ...t, name: "" };
        paint();
      });
      root.querySelector("#tmName").addEventListener("input", (e) => { t.name = e.target.value; });
      root.querySelector("#tmAuto").addEventListener("change", (e) => {
        autoMove = e.target.checked;
        align();
        paint();
      });
      root.querySelectorAll("[data-k]").forEach((el) => el.addEventListener("change", () => {
        const k = el.dataset.k;
        t[k] = NUM_KEYS.includes(k) ? (el.value === "" ? "" : Number(el.value)) : el.value;
        if (k === "assembly_to" || k === "first_period_gap_min") align();
        paint();
      }));
      root.querySelectorAll("[data-row]").forEach((tr) => {
        const r = rows.find((x) => String(x.period) === tr.dataset.row);
        tr.querySelector('[data-p="start"]').addEventListener("change", (e) => { r.start = e.target.value; paint(); });
        tr.querySelector('[data-p="end"]').addEventListener("change", (e) => {
          // The next period, if it started right when this one ended, now starts at the new end.
          const next = running()[running().indexOf(r) + 1];
          if (next && next.start === r.end) next.start = e.target.value;
          r.end = e.target.value;
          paint();
        });
        tr.querySelector('[data-p="run"]').addEventListener("change", (e) => {
          r.paused = !e.target.checked;
          if (!r.paused && (!r.start || !r.end)) {
            const before = running().filter((x) => x.period < r.period).pop();
            r.start = before ? before.end : t.assembly_to;
            r.end = shift(r.start, 40);
          }
          align();
          paint();
        });
      });
      root.querySelector("#tmAdd").addEventListener("click", () => {
        const last = rows[rows.length - 1];
        const n = last ? last.period + 1 : 1;
        if (n > 12) return showError("A school can have at most 12 periods.");
        const start = last && last.end ? last.end : toClock((toMin(t.assembly_to) || 0) + Number(t.first_period_gap_min || 0));
        rows.push({ period: n, start, end: shift(start, 40), paused: false });
        paint();
      });
      const forget = root.querySelector("#tmForget");
      if (forget) forget.addEventListener("click", async () => {
        if (!confirm(`Remove the saved timing ${t.name}?`)) return;
        if (await run(() => MPS.post(`/admin/schools/${s.id}/timing/forget`, { name: t.name }))) {
          m.close();
          timingWindow(s, reload);
        }
      });
      root.querySelector("#tmPreviewBtn").addEventListener("click", (e) => UI.buttonBusy(e.currentTarget, preview));
    };

    const statusBadge = (r) => ({
      same: badge("Same", "neutral"), moved: badge("New time", "info"), paused: badge("Paused", "warn"),
      still_paused: badge("Stays paused", "neutral"), back: badge("Comes back", "success"), new: badge("New", "success"),
    }[r.status] || "");
    const span = (a, b) => (a ? `${t12(a)} – ${t12(b)}` : "-");

    async function preview() {
      showError("");
      if (!String(t.name || "").trim()) return showError("Give this timing a name, e.g. Winter.");
      let p;
      try {
        p = await MPS.post(`/admin/schools/${s.id}/timing/preview`, payload());
      } catch (err) {
        return showError(err.message);
      }
      const b = p.before;
      const a = p.after;
      const line = (label, before, after) => `<tr><td>${label}</td><td>${before}</td><td><b>${after}</b></td></tr>`;
      const sat = (v, satV) => (satV ? `${t12(v)} (Sat ${t12(satV)})` : t12(v));
      root.querySelector("#tmPreview").innerHTML = `
        <h4 style="margin:16px 0 6px">Preview: ${esc(p.name)} ${p.name === p.current_name ? "" : `<span class="small muted">(now ${esc(p.current_name)})</span>`}</h4>
        <div class="table-wrap"><table class="table"><thead><tr><th>Period</th><th>Now</th><th>After</th><th></th><th class="right">Entries</th></tr></thead><tbody>
          ${p.periods.map((r) => `<tr><td><b>Period ${r.period}</b></td><td>${span(r.old_start, r.old_end)}</td><td>${span(r.new_start, r.new_end)}</td>
            <td>${statusBadge(r)}${r.saturday_off ? ` ${badge("Not on Saturday", "warn")}` : ""}</td><td class="right">${r.entries}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="table-wrap"><table class="table"><thead><tr><th></th><th>Now</th><th>After</th></tr></thead><tbody>
          ${line("Teacher time (late after)", t12(b.teacher_time), t12(a.teacher_time))}
          ${line("Check-in opens", t12(b.checkin_opens), t12(a.checkin_opens))}
          ${line("School closes, check-in closes", sat(b.close, b.saturday_close), sat(a.close, a.saturday_close))}
          ${line("HW/CW sent on WhatsApp", sat(b.diary_send, b.diary_send_saturday), sat(a.diary_send, a.diary_send_saturday))}
          ${line("Missed check-out saved at", sat(b.auto_checkout, b.auto_checkout_saturday), sat(a.auto_checkout, a.auto_checkout_saturday))}
          ${line("Check-out WhatsApp only before", t12(b.checkout_whatsapp_before), t12(a.checkout_whatsapp_before))}
        </tbody></table></div>
        <p class="small muted">${p.moved} timetable entries get a new time${p.paused ? `, ${p.paused} are paused` : ""}${p.back ? `, ${p.back} come back` : ""}. ${p.first_timing && p.name !== p.current_name ? `The timing in use now is saved as ${esc(p.current_name)}, so you can switch back to it.` : ""} Check-ins already made keep the teacher time of their day.</p>
        <div class="modal-actions"><button type="button" class="btn" id="tmApply"><i class="fa fa-check"></i> Apply ${esc(p.name)} timing</button></div>`;
      root.querySelector("#tmApply").addEventListener("click", (e) => UI.buttonBusy(e.currentTarget, async () => {
        try {
          const r = await MPS.post(`/admin/schools/${s.id}/timing`, payload());
          m.close();
          UI.toast(r.message, "success");
          reload();
        } catch (err) {
          showError(err.message);
        }
      }));
      // Any change after the preview needs a new preview.
      root.querySelectorAll("input, select").forEach((el) => el.addEventListener("change", () => {
        const box = root.querySelector("#tmPreview");
        if (box) box.innerHTML = "";
      }, { once: true }));
    }

    load(d.current);
    paint();
  }

  async function accountants(view) {
    const [{ accountants: rows, default_password: defaultPassword, next_admission_numbers: nextNumbers, used_admission_numbers: usedNumbers }, { schools: schoolRows }] = await Promise.all([MPS.get("/admin/accountants"), MPS.get("/admin/schools")]);
    const path = (s) => `/admin/schools/${s.school_id}/accountants/${s.id}`;
    UI.shared.staffAccounts(view, {
      title: "Accountants",
      noun: "Accountant",
      icon: "fa-inr",
      rows: rows.map((r) => ({ ...r, key: `${r.school_id}:${r.id}` })),
      defaultPassword,
      idLetter: "A",
      schoolField: "school_id",
      nextBySchool: nextNumbers || {},
      usedBySchool: usedNumbers || {},
      extraFields: () => [{ name: "school_id", label: "School", type: "select", required: true, createOnly: true, placeholder: "Choose school",
        options: schoolRows.map((s) => ({ value: s.id, label: `${s.name} (${s.code})`, code: s.code })) }],
      extraColumns: [{ label: "School", render: (s) => esc(s.school_name) }],
      create: (v) => MPS.post(`/admin/schools/${v.school_id}/accountants`, v),
      update: (s, v) => MPS.post(path(s), v),
      resetPassword: (s) => MPS.post(`${path(s)}/reset-password`),
      remove: (s) => MPS.del(path(s)),
      reload: () => accountants(view),
    });
  }

  UI.startApp({
    role: "admin",
    portalName: "Admin Portal",
    userSub: (u) => `${u.login_id} · Administrator`,
    modules: [
      { id: "schools", label: "Schools", icon: "fa-university", group: "Manage", render: schools },
      { id: "accountants", label: "Accountants", icon: "fa-inr", group: "Manage", render: accountants },
      { id: "password", label: "Change Password", icon: "fa-key", group: "Account", render: UI.shared.password },
    ],
  });
})();
