(() => {
  const { esc, fmtDate, fmtTime, fmtDateTime, fmtMonth, money, badge, card, stat, empty, table, kv, tabs, onTabs, openForm, modal, printDoc, run, todayIso, dateChip, eventSpan, avatar } = UI;
  const PHOTO = (s) => ({ name: "photo", label: "Photo", type: "photo", value: s.photo });

  const checkInCase = (row) => esc(row.checkin_label || (row.check_in ? "Check-In" : ""));

  function punchHtml(c) {
    c = c || {};
    let action;
    if (c.check_out) {
      action = `<p style="margin:0 0 8px"><b>${checkInCase(c)}</b> &middot; <b>Out</b> ${fmtTime(c.check_out)}${c.auto_checkout ? ` ${badge("Auto check-out", "warn")}` : ""}</p>`;
      if (c.checkin_open !== false) action += UI.checkinButton(c);
    } else if (c.check_in) {
      const note = c.checkout_whatsapp
        ? "Early check-out (more than 1 hour before school closing) is sent on WhatsApp."
        : "Check-out near or after school closing time is saved on your attendance. It is not sent on WhatsApp.";
      action = `<p style="margin:0 0 8px"><b>${checkInCase(c)}</b></p>
        <button class="btn" id="checkoutBtn" type="button"><i class="fa fa-sign-out"></i> Check out</button>
        <p class="small muted" style="margin-top:8px">${note}</p>`;
    } else if (c.checkin_block === "before") {
      action = `<p style="margin:0">${c.checkin_opens ? `Check-in opens at ${fmtTime(c.checkin_opens)}.` : "Check-in is not allowed before school timing."}</p>`;
    } else if (c.checkin_open === false) {
      action = `<p style="margin:0">Check-in is not allowed after school closing time.</p>`;
    } else {
      action = UI.checkinButton(c);
    }
    return card("Check In / Check Out", action, { icon: "fa-sign-in" });
  }

  function bindPunch(root, reload, c) {
    const out = root.querySelector("#checkoutBtn");
    UI.bindCheckin(root, c, "/principal/checkin", reload);
    if (out) out.addEventListener("click", async () => { if (await run(() => MPS.post("/principal/checkout"))) reload(); });
  }

  function checkinWhatsapp(d) {
    const group = d.whatsapp_group
      ? `Sent to WhatsApp group name: <b>${esc(d.whatsapp_group)}</b> when you check in.`
      : "No WhatsApp group set, so this check-in message will not be sent.";
    const early = d.checkout_message
      ? `<p class="small" style="margin:12px 0 10px">Early check-out (more than 1 hour before school closing) is sent to the same group.</p><div class="preview-box">${esc(d.checkout_message)}</div>`
      : "";
    return card("Check-in WhatsApp message", `<p class="small" style="margin:0 0 10px">${group}</p><div class="preview-box">${esc(d.checkin_message || "")}</div>${early}`, { icon: "fa-whatsapp" });
  }

  async function checkIn(view) {
    const d = await MPS.get("/principal/checkin");
    view.innerHTML = `${punchHtml(d.today)}
      ${checkinWhatsapp(d)}
      ${card("Recent check-ins", table(
        [
          { label: "Date", render: (x) => fmtDate(x.date) },
          { label: "In", render: (x) => (x.check_in ? checkInCase(x) : "-") },
          { label: "Out", render: (x) => (x.check_out ? `${fmtTime(x.check_out)}${x.auto_checkout ? ` ${badge("Auto", "warn")}` : ""}` : "-") },
        ],
        d.recent,
        { empty: "No check-ins yet.", emptyIcon: "fa-sign-in" }
      ), { icon: "fa-clock-o", flush: true })}`;
    bindPunch(view, () => checkIn(view), d.today);
  }

  // ---------- Dashboard ----------
  async function dashboard(view, ctx) {
    const d = await MPS.get("/principal/dashboard");
    const p = d.pending;
    const pendingTotal = Object.values(p).reduce((a, b) => a + b, 0);
    const office = ctx && ctx.role === "accountant";
    const approvalsHash = office ? "#school-approvals" : "#approvals";
    const complaints = d.complaints || { pending: p.complaints || 0, resolved: 0, total: p.complaints || 0, categories: [] };
    const complaintDetail = (complaints.categories || []).filter((row) => row.count)
      .map((row) => `<span>${esc(row.name)}</span> ${row.count}`).join(" · ");
    const middle = office
      ? `${stat("Fee Collected (month)", money(d.fees.collected_month), { icon: "fa-inr", tone: "info", sub: `Today ${money(d.fees.collected_today)}`, href: "#report" })}
        ${stat("Total Dues", d.fees.dues_total != null ? money(d.fees.dues_total) : "By class", { icon: "fa-exclamation-circle", tone: "info", sub: "All students", href: "#collect", attrs: 'data-collect-all="1"' })}`
      : `${stat("Pending Complains", complaints.pending, { icon: "fa-comments-o", tone: complaints.pending ? "warn" : "ok", sub: "Open", href: "#complaints" })}
        ${stat("Complains", complaints.total, { icon: "fa-comments-o", tone: "info", sub: complaintDetail || "No complaints.", href: "#complaints" })}`;
    view.innerHTML = `
      <div class="welcome"><div><h2>Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, Principal</h2>
        <p>${esc(d.weekday)}, ${fmtDate(d.today)}${d.is_holiday ? " &middot; Holiday" : ""}</p></div>
        <div class="btn-group"><a class="btn btn-light" href="#teacher-attendance"><i class="fa fa-user-circle"></i> Teacher Attendance</a>
        <a class="btn btn-light" href="${approvalsHash}"><i class="fa fa-check-circle"></i> Approvals${pendingTotal ? ` (${pendingTotal})` : ""}</a></div></div>
      ${punchHtml(d.checkin)}
      <div class="grid grid-4">
        ${stat("Students Present", `${d.present} / ${d.students_total}`, { icon: "fa-users", tone: d.classes_marked < d.classes.length ? "warn" : "ok", sub: `${d.absent} absent &middot; ${d.classes_marked}/${d.classes.length} classes marked`, href: "#attendance-report" })}
        ${stat("Teachers Present", d.teachers_recorded ? `${d.teachers_present} / ${d.teachers_total}` : "Not marked", { icon: "fa-user-circle", tone: d.teachers_marked ? "ok" : d.teachers_recorded ? "warn" : "danger", sub: d.teachers_marked ? `${d.teachers_absent} absent` : (d.teachers_recorded ? `${d.teachers_total - d.teachers_recorded} not marked` : "Mark now"), href: d.teachers_recorded ? "#teacher-report" : "#teacher-attendance" })}
        ${middle}
        ${stat("Pending Approvals", pendingTotal, { icon: "fa-check-circle", tone: pendingTotal ? "warn" : "ok", sub: "Open", href: approvalsHash })}
      </div>
      <div class="grid grid-side">
        ${card("Today's Classes", table(
          [
            { label: "Class", render: (c) => `<b>${esc(c.label)}</b><div class="small muted">${esc(c.class_teacher)}</div>` },
            { label: "Attendance", render: (c) => (c.marked ? `${badge("Marked")} <span class="small">${c.present} P &middot; ${c.absent} A</span>` : badge("Not marked")) },
            { label: "HW/CW", render: (c) => badge(c.diary ? "Posted" : "Not posted") },
          ],
          d.classes
        ), { icon: "fa-th-large", flush: true })}
        <div class="stack">
          ${card("Pending Approvals", `<ul class="list">${[
            ["Teacher leave", p.teacher_leaves], ["Lesson plans", p.lesson_plans], ["Certificates", p.certificates], ["Complaints", p.complaints],
            ["Profile changes", p.profile_requests], ["Parent fee payments", p.payment_intimations],
          ].map(([label, n]) => `<li><div class="grow">${label}</div>${n ? badge(n, "warn") : '<span class="muted">0</span>'}</li>`).join("")}</ul>`,
            { icon: "fa-check-circle", flush: true, actions: '<a class="small" href="#approvals">Open</a>' })}
          ${card("Upcoming", d.events.length ? `<ul class="list">${d.events.map((e) => `<li>${dateChip(e.date)}<div class="grow"><div class="title">${esc(e.title)}</div><div class="meta">${esc(eventSpan(e))} · ${e.type}</div></div></li>`).join("")}</ul>` : empty("Nothing upcoming"), { icon: "fa-calendar", flush: true })}
        </div>
      </div>`;
    view.querySelectorAll("[data-collect-all]").forEach((el) => {
      el.addEventListener("click", () => sessionStorage.setItem("school_collect_class", "all"));
    });
    bindPunch(view, () => dashboard(view, ctx), d.checkin);
  }

  // ---------- Teacher attendance ----------
  async function teacherAttendance(view, ctx, day = todayIso()) {
    const d = await MPS.get(`/principal/staff-attendance?date=${day}`);
    const status = Object.fromEntries(d.teachers.map((t) => [t.id, t.status || (t.on_leave ? "L" : null)]));
    view.innerHTML = `
      <div class="toolbar"><div class="filters"><label style="margin:0">Date</label><input type="date" id="day" value="${day}" max="${todayIso()}"></div>
        <button class="btn" id="allP"><i class="fa fa-check-square-o"></i> Mark All Present</button>
        <span class="small muted">Tap the same button again to leave a teacher unmarked.</span></div>
      ${d.marked ? `<div class="form-ok">Already marked at ${fmtTime(d.marked_on)}. You can change and submit again.</div>` : ""}
      ${d.is_holiday ? '<div class="form-error">This date is a holiday or Sunday.</div>' : ""}
      ${d.school_open_time ? `<p class="small muted">School time ${fmtTime(d.school_open_time)} – ${fmtTime(d.school_close_time)}.${d.teacher_time ? ` Teachers are late after ${fmtTime(d.teacher_time)}; check-in opens ${fmtTime(d.checkin_opens)}.` : ""} In and out times come from teacher check-in.</p>` : ""}
      ${card(`Teachers · ${d.day}, ${fmtDate(d.date)}`, d.teachers
        .map((t) => `<div class="att-row" data-sid="${t.id}"><div class="att-name"><div class="avatar" style="width:36px;height:36px;background:var(--info-bg);color:var(--info)">${UI.avatar(t.name, t.photo)}</div>
          <div><b>${esc(t.name)}</b><div class="small muted">${esc(t.employee_id)} &middot; ${esc(t.designation || "")}${t.on_leave ? ` &middot; ${badge("On approved leave", "warn")}` : ""}</div>
          <div class="small muted">${t.check_in ? `${esc(t.checkin_label || "Check-In")}${t.check_out ? ` · Out ${fmtTime(t.check_out)}${t.auto_checkout ? " (auto)" : ""}` : " · Not checked out"}` : "Not checked in"}</div></div></div>
          <div class="att-actions"><button type="button" class="att-btn present" data-set="P">PRESENT</button><button type="button" class="att-btn absent" data-set="A">ABSENT</button>
          <span class="att-more"><button type="button" class="att-mini" data-set="LT">Late</button><button type="button" class="att-mini" data-set="HD">Half day</button><button type="button" class="att-mini" data-set="L">Leave</button></span></div></div>`)
        .join(""), { icon: "fa-user-circle", flush: true })}
      <div class="sticky-bar"><span id="summary"></span><button class="btn" id="submit"><i class="fa fa-check"></i> Submit Teacher Attendance</button></div>`;
    const paint = (id) => {
      const row = view.querySelector(`[data-sid="${id}"]`);
      row.querySelectorAll("[data-set]").forEach((b) => b.classList.toggle("on", b.dataset.set === status[id]));
      row.dataset.status = status[id] || "";
    };
    const summarize = () => {
      const v = Object.values(status);
      view.querySelector("#summary").innerHTML = `<b style="color:var(--success)">${v.filter((x) => ["P", "LT", "HD"].includes(x)).length} present</b> &middot; <b style="color:var(--danger)">${v.filter((x) => x === "A").length} absent</b> &middot; ${v.filter((x) => x === "L").length} leave${v.filter((x) => !x).length ? ` &middot; <span class="muted">${v.filter((x) => !x).length} not marked</span>` : ""}`;
    };
    d.teachers.forEach((t) => paint(t.id));
    summarize();
    view.querySelectorAll(".att-row [data-set]").forEach((b) => b.addEventListener("click", () => {
      const id = b.closest(".att-row").dataset.sid;
      status[id] = status[id] === b.dataset.set ? "" : b.dataset.set;
      paint(id);
      summarize();
    }));
    view.querySelector("#allP").addEventListener("click", () => {
      d.teachers.forEach((t) => {
        if (status[t.id] !== "L") status[t.id] = "P";
        paint(t.id);
      });
      summarize();
    });
    view.querySelector("#day").addEventListener("change", (e) => teacherAttendance(view, ctx, e.target.value));
    view.querySelector("#submit").addEventListener("click", async () => {
      const skipped = d.teachers.filter((t) => !status[t.id]).length;
      const note = skipped ? `\n\n${skipped} teacher(s) will be left unmarked.` : "";
      if (!confirm(`Submit teacher attendance?${note}`)) return;
      if (await run(() => MPS.post("/principal/staff-attendance", { date: d.date, records: status }))) teacherAttendance(view, ctx, d.date);
    });
  }

  async function teacherAttendanceReport(view, ctx, state = {}) {
    const day = state.date || todayIso();
    const q = new URLSearchParams(state.month ? { month: state.month } : { date: day });
    const d = await MPS.get(`/principal/staff-attendance/report?${q}`);
    const option = (value, label, picked) => `<option value="${value}" ${value === picked ? "selected" : ""}>${esc(label)}</option>`;
    const statusTone = (s) => ({ P: "success", LT: "warn", HD: "warn", A: "danger", L: "neutral" }[s] || "warn");
    const monthLabel = state.month === "all" ? "All months" : state.month ? fmtMonth(state.month) : fmtDate(d.date);
    let sortKey = "";
    let sortDir = "asc";
    const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" });
    const sortedTeachers = () => {
      const list = [...d.teachers];
      if (sortKey !== "percentage") return list;
      const dir = sortDir === "desc" ? -1 : 1;
      list.sort((a, b) => dir * ((Number(a.percentage) || 0) - (Number(b.percentage) || 0)) || byName(a, b));
      return list;
    };
    const paint = () => {
      const columns = state.month
        ? [
            { label: "Teacher", render: (t) => `<b>${esc(t.name)}</b>` },
            { label: "Days", key: "working_days", className: "right" },
            { label: "Present on Time", key: "present", className: "right" },
            { label: "Late", key: "late", className: "right" },
            { label: "Absent", key: "absent", className: "right" },
            { label: "Leave", key: "leave", className: "right" },
            { label: "Not marked", render: (t) => (t.not_marked ? `<b style="color:var(--danger)">${t.not_marked}</b>` : "0"), className: "right" },
            { label: "%", sort: "percentage", render: (t) => `<div style="min-width:110px"><b>${t.percentage}%</b>${UI.progress(t.percentage)}</div>` },
          ]
        : [
            { label: "Teacher", render: (t) => `<b>${esc(t.name)}</b><div class="small muted">${esc(t.employee_id || "")}${t.designation ? ` · ${esc(t.designation)}` : ""}</div>` },
            { label: "Status", render: (t) => (t.status ? badge(UI.CODE_LABEL[t.status] || t.status, statusTone(t.status)) : badge("Not marked", "warn")) },
            { label: "In / Out", render: (t) => (t.check_in ? `${esc(t.checkin_label || "Check-In")}${t.check_out ? ` · Out ${fmtTime(t.check_out)}${t.auto_checkout ? " (auto)" : ""}` : " · Not checked out"}` : '<span class="muted">-</span>') },
          ];
      view.innerHTML = `
        <div class="toolbar"><div class="filters">
          <select id="month"><option value="">Single day</option>${option("all", "All months", state.month)}${d.months.map((m) => option(m, fmtMonth(m), state.month)).join("")}</select>
          ${state.month ? "" : `<input type="date" id="day" value="${day}" max="${todayIso()}">`}
        </div>${d.summary ? badge(d.summary, "neutral") : ""}</div>
        ${card(`Teacher Attendance · ${monthLabel}`, table(columns, sortedTeachers(), { empty: "No teachers to show.", sort: { key: sortKey, dir: sortDir } }), { icon: "fa-bar-chart", flush: true })}`;
      const reload = (change) => teacherAttendanceReport(view, ctx, { ...state, date: day, ...change });
      view.querySelector("#month").addEventListener("change", (e) => reload({ month: e.target.value, date: e.target.value ? undefined : day }));
      view.querySelector("#day")?.addEventListener("change", (e) => reload({ date: e.target.value, month: "" }));
      view.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) sortDir = sortDir === "asc" ? "desc" : "asc";
        else {
          sortKey = key;
          sortDir = "desc";
        }
        paint();
      }));
    };
    paint();
  }

  function students(view, ctx, state = {}) {
    return UI.shared.peopleStudents(view, ctx, state);
  }

  async function promote(view) {
    const d = await MPS.get("/principal/promotion");
    if (!d.session) {
      view.innerHTML = card("Promote to next session", `<p>${esc(d.message || "The academic year is not set yet.")} The admin sets it once on the school, for example <b>2026-27</b>.</p>`, { icon: "fa-level-up" });
      return;
    }
    const classOptions = d.classes.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("");
    const byClass = new Map(d.classes.map((c) => [c.id, []]));
    const other = [];
    d.students.forEach((s) => (byClass.has(s.class_id) ? byClass.get(s.class_id) : other).push(s));
    const section = (title, rows) => {
      if (!rows.length) return "";
      return card(title, `<table class="table"><thead><tr><th>Roll</th><th>Student</th><th>Move</th><th>New class</th></tr></thead><tbody>
        ${rows.map((s) => `<tr>
          <td>${esc(s.roll_no ?? "")}</td>
          <td><b>${esc(s.name)}</b></td>
          <td><select class="move" data-id="${esc(s.id)}">
            <option value="promoted" ${s.action === "promoted" ? "selected" : ""}>Promoted</option>
            <option value="detained" ${s.action === "detained" ? "selected" : ""}>Detained</option>
            <option value="left" ${s.action === "left" ? "selected" : ""}>Left school</option>
          </select></td>
          <td><select class="dest" data-id="${esc(s.id)}">${classOptions}</select></td>
        </tr>`).join("")}
      </tbody></table>`, { icon: "fa-users", flush: true });
    };
    const groups = d.classes.map((c) => section(c.label, byClass.get(c.id) || [])).join("") + section("Other", other);
    const undo = d.undo;
    const undoCard = undo
      ? card("Move back", `<p><b>${esc(undo.to_session)}</b> was opened from <b>${esc(undo.from_session)}</b>. ${undo.students.length} student${undo.students.length === 1 ? "" : "s"} can go back to their earlier classes.</p>
          <button class="btn btn-light" id="undoBtn" type="button"><i class="fa fa-undo"></i> Move back to ${esc(undo.from_session)}</button>`, { icon: "fa-undo" })
      : "";
    view.innerHTML = `${undoCard}<div class="toolbar"><div><b>${esc(d.session)}</b> moves to <b>${esc(d.next_session)}</b>
        <div class="small muted">Attendance, marks, diary, homework and fees for ${esc(d.session)} stay. Roll numbers in each class start again from 1, in name order. The last class defaults to Left school.</div></div>
        <button class="btn" id="promoteBtn" type="button"><i class="fa fa-level-up"></i> Review and open ${esc(d.next_session)}</button></div>
      ${groups || card("Students", "<p>No active students. Opening the next year only changes the academic year.</p>", { icon: "fa-users" })}`;
    const sync = (id) => {
      const move = view.querySelector(`.move[data-id="${CSS.escape(id)}"]`);
      const dest = view.querySelector(`.dest[data-id="${CSS.escape(id)}"]`);
      const student = d.students.find((s) => s.id === id);
      if (!move || !dest || !student) return;
      if (![...dest.options].some((o) => o.value === (student.next_class_id || student.class_id))) dest.value = student.class_id || "";
      else dest.value = student.next_class_id || student.class_id || "";
      dest.disabled = move.value !== "promoted";
    };
    const placeText = (label, roll) => `${label || ""}${roll != null && roll !== "" ? `, roll ${roll}` : ""}`;
    const outcomeText = (row) => (row.action === "left" ? "Left school" : placeText(row.to_label, row.to_roll));
    const moveName = (action) => (action === "promoted" ? "Promoted" : action === "detained" ? "Detained" : "Left school");
    d.students.forEach((s) => sync(s.id));
    view.querySelectorAll(".move").forEach((sel) => sel.addEventListener("change", () => sync(sel.dataset.id)));
    const chosenMoves = () => d.students.map((s) => ({
      student_id: s.id,
      action: view.querySelector(`.move[data-id="${CSS.escape(s.id)}"]`).value,
      class_id: view.querySelector(`.dest[data-id="${CSS.escape(s.id)}"]`).value,
    }));
    view.querySelector("#promoteBtn").addEventListener("click", async () => {
      const moves = chosenMoves();
      let plan;
      try {
        plan = await MPS.post("/principal/promotion/review", { next_session: d.next_session, moves });
      } catch (e) {
        UI.toast(e.message, "error");
        return;
      }
      const m = modal(`Open ${plan.next_session}`, `<p>The school year changes from <b>${esc(plan.session)}</b> to <b>${esc(plan.next_session)}</b>.</p>
        <p>${plan.promoted} promoted, ${plan.detained} detained, ${plan.left} left school.</p>
        <p class="small muted">Attendance, marks, diary, homework and fees for ${esc(plan.session)} stay as they are. You can move back to ${esc(plan.session)} afterwards if this was a mistake, until another year is opened.</p>
        <div style="max-height:50vh;overflow:auto"><table class="table"><thead><tr><th>Student</th><th>Now</th><th>Move</th><th>After opening ${esc(plan.next_session)}</th></tr></thead><tbody>
          ${plan.rows.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${esc(placeText(r.from_label, r.from_roll))}</td><td>${esc(moveName(r.action))}</td><td>${esc(outcomeText(r))}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="modal-actions"><button class="btn btn-light" id="reviewCancel" type="button">Cancel</button>
          <button class="btn" id="reviewOpen" type="button">Open ${esc(plan.next_session)}</button></div>`, { wide: true });
      m.body.querySelector("#reviewCancel").addEventListener("click", () => m.close());
      m.body.querySelector("#reviewOpen").addEventListener("click", async () => {
        if (await run(() => MPS.post("/principal/promotion", { next_session: d.next_session, moves }))) {
          m.close();
          promote(view);
        }
      });
    });
    const undoBtn = view.querySelector("#undoBtn");
    if (undoBtn && undo) undoBtn.addEventListener("click", () => {
      const m = modal(`Move back to ${undo.from_session}`, `<p>The school year returns to <b>${esc(undo.from_session)}</b>. Students go back to the class and roll they had then. Students who had left school become active again.</p>
        <p class="small muted">Records saved under ${esc(undo.to_session)} stay in the database and do not show while ${esc(undo.from_session)} is open. Students added after this move stay in their current class. Only this latest move can be taken back.</p>
        <div style="max-height:50vh;overflow:auto"><table class="table"><thead><tr><th>Student</th><th>Now</th><th>Will go back to</th></tr></thead><tbody>
          ${undo.students.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.now_label === "Left school" ? "Left school" : placeText(r.now_label, r.now_roll))}</td><td>${esc(placeText(r.back_label, r.back_roll))}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="modal-actions"><button class="btn btn-light" id="undoCancel" type="button">Cancel</button>
          <button class="btn" id="undoConfirm" type="button">Move back to ${esc(undo.from_session)}</button></div>`, { wide: true });
      m.body.querySelector("#undoCancel").addEventListener("click", () => m.close());
      m.body.querySelector("#undoConfirm").addEventListener("click", async () => {
        if (await run(() => MPS.post("/principal/promotion/undo", { from_session: undo.from_session }))) {
          m.close();
          promote(view);
        }
      });
    });
  }

  // ---------- Teachers ----------
  async function teachers(view, ctx) {
    const d = await MPS.get("/principal/teachers");
    const nextNumber = d.next_admission_number || "001";
    const FORM = (t) => [
      PHOTO(t),
      { name: "name", label: "Name", required: true, value: t.name, person: true, title: "Name cannot contain a number" },
      { name: "admission_number", label: "Admission No.", required: true, value: UI.shared.admissionSuffix(t) || (t.id ? "" : nextNumber), hint: "Last digits of the User ID, such as 001", pattern: "[0-9]{1,12}", inputmode: "numeric", maxlength: 12, title: "Admission No. must be a number such as 001 or 002" },
      { name: "joining_date", label: "Joining date", type: "date", required: true, min: UI.admissionDate.min, max: UI.admissionDate.max, value: t.joining_date || t.admission_date || (t.id ? "" : todayIso()) },
      { name: "designation", label: "Designation", value: t.designation || "Teacher" },
      { name: "subjects", label: "Subjects (comma separated)", value: (t.subjects || []).join(", ") },
      { name: "phone", label: "Mobile", type: "mobile", required: true, value: t.phone },
      { name: "email", label: "Email", type: "email", pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "Enter a valid email address", value: t.email },
      { name: "qualification", label: "Qualification", value: t.qualification },
      { name: "gender", label: "Gender", type: "select", options: ["", "Male", "Female"], value: t.gender },
      { name: "address", label: "Address", type: "textarea", value: t.address },
    ];
    view.innerHTML = card(`Teachers (${d.teachers.length})`, table(
      [
        { label: "Teacher", render: (t) => `<div class="who"><div class="avatar">${avatar(t.name, t.photo)}</div><div><b>${esc(t.name)}</b>${t.active === false ? ` ${badge("Inactive", "neutral")}` : ""}<div class="small muted">${esc(t.employee_id)} &middot; ${esc(t.designation || "")}</div></div></div>` },
        { label: "Subjects", render: (t) => `<span class="small">${esc((t.subjects || []).join(", "))}</span>` },
        { label: "Classes", render: (t) => `<span class="small">${esc(t.class_labels.join(", "))}</span>${t.class_teacher_label ? `<div>${badge(`CT ${t.class_teacher_label}`, "success")}</div>` : ""}` },
        { label: "Mobile", key: "phone" },
        { label: "Leave", className: "nowrap", render: (t) => {
          const lines = (t.leave || []).map((b) => `<div class="small">${esc(b.type)} <b>${b.remaining}/${b.allowed}</b></div>`).join("");
          return `${lines}<button class="btn btn-light btn-sm" data-leave="${esc(t.id)}" style="margin-top:4px">Update</button>`;
        } },
        { label: "", className: "right nowrap", render: (t) => `<button class="btn btn-light btn-sm" data-edit="${t.id}" title="Edit"><i class="fa fa-pencil"></i></button> <button class="btn btn-light btn-sm" data-left="${t.id}" title="Left school"><i class="fa fa-sign-out"></i></button> <button class="btn btn-light btn-sm" data-del="${t.id}" title="Delete"><i class="fa fa-trash"></i></button>` },
      ],
      d.teachers
    ), { icon: "fa-user-circle", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-user-plus"></i> Add Teacher</button>' });
    view.querySelector("#add").addEventListener("click", () => openForm({
      title: "Add Teacher",
      loginPreview: {
        letter: "T", password: "t@123", suggest: true, nextNumber,
        code: (ctx.school && (ctx.school.code || ctx.school.short_name)) || "",
      },
      admissionCheck: { usedNumbers: d.used_admission_numbers || [], who: "teacher" },
      fields: FORM({}), submitLabel: "Add",
      onSubmit: async (v) => {
        const r = await MPS.post("/principal/teachers", v);
        teachers(view, ctx);
        return r;
      },
    }));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const t = d.teachers.find((x) => x.id === b.dataset.edit);
      UI.buttonBusy(b, () => {
      const m = openForm({
        title: `Edit ${t.name}`,
        admissionCheck: { usedNumbers: d.used_admission_numbers || [], who: "teacher", allow: { number: UI.shared.admissionSuffix(t) } },
        fields: [...FORM(t), { name: "active", label: "Status", type: "select", options: [{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }], value: String(t.active !== false) }],
        onSubmit: async (v) => {
          const r = await MPS.post(`/principal/teachers/${t.id}`, v);
          teachers(view, ctx);
          return r;
        },
      });
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "btn btn-light btn-sm";
      reset.textContent = "Reset password";
      reset.addEventListener("click", () => confirm("Reset password to t@123?") && run(() => MPS.post(`/principal/users/teacher/${t.id}/reset-password`)));
      m.body.querySelector(".modal-actions").prepend(reset);
      });
    }));
    view.querySelectorAll("[data-leave]").forEach((b) => b.addEventListener("click", () => {
      const person = d.teachers.find((x) => x.id === b.dataset.leave);
      if (!person) return;
      const byType = Object.fromEntries((person.leave || []).map((row) => [row.type, row]));
      const field = (type) => {
        const row = byType[type] || { granted: 0, used: 0 };
        return {
          name: type,
          label: `${type} (days)`,
          type: "number",
          min: 0,
          max: 12,
          required: true,
          value: row.granted != null ? row.granted : 0,
          hint: row.used ? `${row.used} day(s) already applied` : "From 0 to 12",
        };
      };
      openForm({
        title: `Leave · ${person.name}`,
        intro: "Set casual, sick, and earned leave for this teacher. Each one can be from 0 to 12. Earned leave is shown out of 12.",
        fields: [field("Casual"), field("Sick"), field("Earned")],
        submitLabel: "Save",
        onSubmit: async (v) => {
          const r = await MPS.post(`/principal/teachers/${person.id}/leave`, { Casual: v.Casual, Sick: v.Sick, Earned: v.Earned });
          teachers(view, ctx);
          return r;
        },
      });
    }));
    view.querySelectorAll("[data-left]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Mark this teacher as left school?")) return;
      if (await run(() => MPS.post(`/principal/teachers/${b.dataset.left}`, { active: "false" }))) teachers(view, ctx);
    }));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Delete this teacher? All data, including salary slips, will be deleted.")) return;
      if (await run(() => MPS.del(`/principal/teachers/${b.dataset.del}`))) teachers(view, ctx);
    }));
  }

  // ---------- Exams & results ----------
  const EXAM_OTHER = "__other__";

  function examPaperRow(subjects, paper) {
    const subject = paper && paper.subject ? paper.subject : "";
    const known = subject && (subjects || []).includes(subject);
    const picked = subject ? (known ? subject : EXAM_OTHER) : "";
    const options = (subjects || []).map((s) => `<option value="${esc(s)}" ${s === picked ? "selected" : ""}>${esc(s)}</option>`).join("");
    const otherValue = subject && !known ? subject : "";
    return `<div class="inline-form exam-paper">
      <div class="field"><label>Date</label><input type="date" data-date required value="${esc((paper && paper.date) || "")}"></div>
      <div class="field"><label>Subject</label>
        <select data-subject required><option value="" ${picked ? "" : "selected"}>Select subject</option>${options}<option value="${EXAM_OTHER}" ${picked === EXAM_OTHER ? "selected" : ""}>Other</option></select></div>
      <div class="field" data-other-wrap ${picked === EXAM_OTHER ? "" : "hidden"}><label>Other subject</label><input data-other maxlength="60" placeholder="Type the subject" value="${esc(otherValue)}"></div>
      <div class="field"><label>Time</label><input data-time maxlength="40" placeholder="10:00 to 11:00 AM" required value="${esc((paper && paper.time) || "")}"></div>
      <button type="button" class="btn btn-light btn-sm" data-remove-paper>Remove</button>
    </div>`;
  }

  function bindExamPaper(row) {
    const sel = row.querySelector("[data-subject]");
    const wrap = row.querySelector("[data-other-wrap]");
    const other = row.querySelector("[data-other]");
    const sync = () => {
      const on = sel.value === EXAM_OTHER;
      wrap.hidden = !on;
      other.required = on;
      if (!on) other.value = "";
    };
    sel.addEventListener("change", sync);
    sync();
  }

  function openScheduleForm(d, reload, exam) {
    const classes = d.classes || [];
    const m = modal(exam ? "Edit exam" : "Schedule Exam", `<form>
      <p class="muted">Pick a class, then add each paper. The subject list is that class. Choose Other and type the name when the paper is not on the class list. Every student in a class you add sees this datesheet on the dashboard and under Exams Dates.</p>
      <div class="field"><label for="examName">Exam name</label><input id="examName" name="name" required placeholder="e.g. December Examination 2026" maxlength="200" value="${esc((exam && exam.name) || "")}"></div>
      <div class="field"><label for="examTerm">Term</label><select id="examTerm" name="term"><option ${exam && exam.term === "Term 1" ? "selected" : ""}>Term 1</option><option ${!exam || exam.term !== "Term 1" ? "selected" : ""}>Term 2</option></select></div>
      <div class="field"><label for="examMax">Maximum marks per subject</label><input id="examMax" name="max_marks" type="number" min="1" max="1000" value="${esc((exam && exam.max_marks) || 100)}" required></div>
      <div class="field"><label for="examSyllabus">Syllabus</label><textarea id="examSyllabus" name="syllabus" maxlength="4000">${esc((exam && exam.syllabus) || "")}</textarea></div>
      <div class="inline-form" style="margin-bottom:12px">
        <div class="field grow"><label for="examClass">Class</label><select id="examClass"><option value="">Select class</option></select></div>
        <button type="button" class="btn" id="addClass">Add class</button>
      </div>
      <div id="examSheets"></div>
      <div class="form-error" hidden></div>
      <div class="modal-actions"><button type="button" class="btn btn-light" data-close>Cancel</button>
        <button type="submit" class="btn">${exam ? "Save" : "Schedule"}</button></div>
    </form>`, { wide: true });
    const form = m.body.querySelector("form");
    const sheets = form.querySelector("#examSheets");
    const classSelect = form.querySelector("#examClass");
    const errorEl = form.querySelector(".form-error");
    const showError = (text) => { errorEl.textContent = text; errorEl.hidden = !text; };

    const primaries = () => new Set([...sheets.querySelectorAll("[data-class]")].map((el) => el.dataset.class));
    const paintDropdown = () => {
      const taken = new Set([...primaries(), ...[...sheets.querySelectorAll("[data-also] input:checked")].map((input) => input.value)]);
      const current = classSelect.value;
      classSelect.innerHTML = `<option value="">Select class</option>${classes.filter((c) => !taken.has(c.id)).map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("")}`;
      if (current && !taken.has(current)) classSelect.value = current;
    };
    const paintClasses = () => {
      const used = primaries();
      sheets.querySelectorAll("[data-class]").forEach((block) => {
        const box = block.querySelector("[data-also]");
        const checked = new Set([...box.querySelectorAll("input:checked")].map((input) => input.value));
        const others = classes.filter((c) => c.id !== block.dataset.class && !used.has(c.id));
        box.innerHTML = others.length
          ? others.map((c) => `<label class="small" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" value="${esc(c.id)}" ${checked.has(c.id) ? "checked" : ""}> ${esc(c.label)}</label>`).join("")
          : `<span class="small muted">Every other class already has its own datesheet.</span>`;
      });
      paintDropdown();
    };

    const addClassBlock = (cls, papers) => {
      const rows = papers && papers.length ? papers : [null];
      const block = document.createElement("div");
      block.className = "item-card";
      block.dataset.class = cls.id;
      block.style.marginBottom = "12px";
      block.innerHTML = `<div class="row"><b>${esc(cls.label)}</b><button type="button" class="btn btn-light btn-sm" data-remove-class>Remove class</button></div>
        <div data-papers>${rows.map((paper) => examPaperRow(cls.subjects, paper)).join("")}</div>
        <button type="button" class="btn btn-light btn-sm" data-add-paper style="margin-top:8px"><i class="fa fa-plus"></i> Add paper</button>
        <div class="field" style="margin-top:10px"><div class="small muted">Also for these classes. Same dates, subjects and times. Their students see this datesheet too.</div><div data-also style="display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:6px"></div></div>`;
      sheets.appendChild(block);
      block.querySelectorAll(".exam-paper").forEach(bindExamPaper);
      const lastDate = () => {
        const dates = [...block.querySelectorAll("[data-date]")].map((input) => input.value).filter(Boolean);
        return dates[dates.length - 1] || "";
      };
      block.querySelector("[data-add-paper]").addEventListener("click", () => {
        const holder = block.querySelector("[data-papers]");
        const date = lastDate();
        holder.insertAdjacentHTML("beforeend", examPaperRow(cls.subjects));
        const row = holder.lastElementChild;
        if (date) row.querySelector("[data-date]").value = date;
        bindExamPaper(row);
      });
      block.querySelector("[data-remove-class]").addEventListener("click", () => { block.remove(); paintClasses(); });
      paintClasses();
      return block;
    };

    form.querySelector("#addClass").addEventListener("click", () => {
      const cls = classes.find((c) => c.id === classSelect.value);
      if (!cls) { showError("Select a class"); return; }
      showError("");
      addClassBlock(cls);
    });
    sheets.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-paper]");
      if (!btn) return;
      const row = btn.closest(".exam-paper");
      const holder = row.parentElement;
      if (holder.querySelectorAll(".exam-paper").length < 2) { showError("A class needs at least one paper"); return; }
      row.remove();
    });
    sheets.addEventListener("change", (e) => {
      const input = e.target.closest("[data-also] input");
      if (!input) return;
      if (input.checked) {
        sheets.querySelectorAll(`[data-also] input[value="${CSS.escape(input.value)}"]`).forEach((other) => {
          if (other !== input) other.checked = false;
        });
      }
      paintDropdown();
    });
    paintClasses();
    if (exam && exam.schedules) {
      const order = classes.map((c) => c.id);
      const ids = Object.keys(exam.schedules).sort((a, b) => order.indexOf(a) - order.indexOf(b));
      const seen = new Set();
      ids.forEach((id) => {
        if (seen.has(id)) return;
        const key = JSON.stringify(exam.schedules[id]);
        const same = ids.filter((other) => !seen.has(other) && JSON.stringify(exam.schedules[other]) === key);
        same.forEach((other) => seen.add(other));
        const cls = classes.find((c) => c.id === same[0]);
        if (!cls) return;
        const block = addClassBlock(cls, exam.schedules[same[0]]);
        same.slice(1).forEach((otherId) => {
          const input = [...block.querySelectorAll("[data-also] input")].find((box) => box.value === otherId);
          if (!input) return;
          input.checked = true;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        });
      });
    }
    form.querySelector("#examName").focus();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        const bad = [...form.elements].find((el) => el.willValidate && !el.validity.valid);
        showError((bad && bad.validationMessage) || "Check the highlighted fields");
        if (bad) bad.reportValidity();
        return;
      }
      const blocks = [...sheets.querySelectorAll("[data-class]")];
      if (!blocks.length) { showError("Add at least one class"); return; }
      const schedules = {};
      const names = Object.fromEntries(classes.map((c) => [c.id, c.label]));
      for (const block of blocks) {
        const papers = [];
        for (const row of block.querySelectorAll(".exam-paper")) {
          const picked = row.querySelector("[data-subject]").value;
          const typed = row.querySelector("[data-other]").value.trim();
          const subject = picked === EXAM_OTHER ? typed : picked;
          const date = row.querySelector("[data-date]").value;
          const time = row.querySelector("[data-time]").value.trim();
          if (!date || !time || !subject) { showError("Each paper needs a date, subject and time"); return; }
          papers.push({ date, subject, time });
        }
        const ids = [block.dataset.class, ...[...block.querySelectorAll("[data-also] input:checked")].map((input) => input.value)];
        for (const id of ids) {
          if (schedules[id]) { showError(`${names[id] || "A class"} is on more than one datesheet`); return; }
          schedules[id] = papers;
        }
      }
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      showError("");
      try {
        const result = await MPS.post(exam ? `/principal/exams/${exam.id}` : "/principal/exams", {
          name: form.name.value.trim(),
          term: form.term.value,
          max_marks: form.max_marks.value,
          syllabus: form.syllabus.value,
          schedules,
        });
        m.close();
        if (result && result.message) UI.toast(result.message);
        reload();
      } catch (err) {
        showError(err.message);
        submit.disabled = false;
      }
    });
  }

  async function exams(view, ctx) {
    const d = await MPS.get("/principal/exams");
    const className = Object.fromEntries((d.classes || []).map((c) => [c.id, c.label]));
    view.innerHTML = card("Exams", table(
      [
        { label: "Exam", render: (e) => {
          const names = (e.class_ids || []).map((id) => className[id]).filter(Boolean);
          return `<b>${esc(e.name)}</b><div class="small muted">${esc(e.term || "")}${e.session ? ` · ${esc(e.session)}` : ""} &middot; max ${e.max_marks} per subject${names.length ? ` · ${esc(names.join(", "))}` : ""}</div>`;
        } },
        { label: "Dates", render: (e) => `${fmtDate(e.start_date)} - ${fmtDate(e.end_date)}`, className: "nowrap" },
        { label: "Status", render: (e) => badge(e.status) },
        { label: "", className: "right nowrap", render: (e) => `<button class="btn btn-light btn-sm" data-edit="${e.id}"><i class="fa fa-pencil"></i> Edit</button>
          <button class="btn btn-light btn-sm" data-sheet="${e.id}"><i class="fa fa-calendar"></i> Datesheet</button>
          <button class="btn btn-light btn-sm" data-admit="${e.id}"><i class="fa fa-id-card-o"></i> Admit cards</button>
          ${e.status === "Upcoming" ? `<button class="btn btn-light btn-sm" data-done="${e.id}">Mark completed</button>` : ""}` },
      ],
      d.exams
    ), { icon: "fa-file-text-o", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Schedule Exam</button>' });
    view.querySelector("#add").addEventListener("click", () => openScheduleForm(d, () => exams(view, ctx)));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const exam = d.exams.find((e) => e.id === b.dataset.edit);
      if (exam) openScheduleForm(d, () => exams(view, ctx), exam);
    }));
    view.querySelectorAll("[data-sheet]").forEach((b) => b.addEventListener("click", () => {
      const exam = d.exams.find((e) => e.id === b.dataset.sheet);
      const order = (d.classes || []).map((c) => c.id);
      const ids = Object.keys((exam && exam.schedules) || {}).sort((a, c) => order.indexOf(a) - order.indexOf(c));
      const body = ids.length
        ? ids.map((id) => `<h4 style="margin:14px 0 6px">${esc(className[id] || id)}</h4>${table(
          [
            { label: "Date", render: (r) => fmtDate(r.date), className: "nowrap" },
            { label: "Subject", render: (r) => `<b>${esc(r.subject)}</b>` },
            { label: "Time", key: "time", className: "nowrap" },
          ],
          exam.schedules[id]
        )}`).join("")
        : `<p class="muted">No datesheet.</p>`;
      modal(`${exam.name} datesheet`, body, { wide: true });
    }));
    view.querySelectorAll("[data-done]").forEach((b) => b.addEventListener("click", async () => (await run(() => MPS.post(`/principal/exams/${b.dataset.done}`, { status: "Completed" }))) && exams(view, ctx)));
    view.querySelectorAll("[data-admit]").forEach((b) => b.addEventListener("click", () => openForm({
      title: "Print admit cards",
      fields: [{ name: "class_id", label: "Class", type: "select", options: d.classes.filter((c) => ((d.exams.find((e) => e.id === b.dataset.admit) || {}).class_ids || []).includes(c.id)).map((c) => ({ value: c.id, label: c.label })), required: true }],
      submitLabel: "Print",
      onSubmit: async (v) => {
        const r = await MPS.get(`/principal/admit-cards?exam_id=${b.dataset.admit}&class_id=${v.class_id}`);
        printDoc("Admit Cards", r.students.map((s) => UI.admitCardHtml(s, r.exam, r.class_label)).join(""));
      },
    })));
  }

  async function results(view, ctx, state = {}) {
    const d = await MPS.get("/principal/exams");
    const examId = state.examId || (d.exams.find((e) => e.status === "Completed") || d.exams[0]).id;
    const classId = state.classId || d.classes[0].id;
    const r = await MPS.get(`/principal/results?exam_id=${examId}&class_id=${classId}`);
    const subjects = [...new Set(r.results.flatMap((x) => x.subjects.map((s) => s.subject)))];
    const sheet = table([
      { label: "Roll", key: "roll_no" }, { label: "Student", render: (x) => `<b>${esc(x.name)}</b>` },
      ...subjects.map((sub) => ({ label: sub, className: "right", render: (x) => { const s = x.subjects.find((y) => y.subject === sub); return s ? s.marks : "-"; } })),
      { label: "Total", render: (x) => (x.max_total ? `${x.total}/${x.max_total}` : "-"), className: "right" }, { label: "%", key: "percentage", className: "right" },
      { label: "Grade", render: (x) => (x.max_total ? badge(x.grade, "success") : "-") }, { label: "Rank", render: (x) => x.rank || "-", className: "right" },
    ], r.results);
    view.innerHTML = `<div class="toolbar"><div class="filters">
        <select id="exam">${d.exams.map((e) => `<option value="${e.id}" ${e.id === examId ? "selected" : ""}>${esc(e.name)}${e.session ? ` (${esc(e.session)})` : ""}</option>`).join("")}</select>
        <select id="cls">${d.classes.map((c) => `<option value="${c.id}" ${c.id === classId ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</select></div>
        <button class="btn" id="print"><i class="fa fa-print"></i> Print</button></div>
      <div class="grid grid-3">${stat("Class average", `${r.class_average}%`, { icon: "fa-line-chart", tone: "info" })}
        ${stat("Passed", r.pass_count, { icon: "fa-check" })}${stat("Topper", (r.results.find((x) => x.rank === 1) || {}).name || "-", { icon: "fa-trophy", tone: "warn" })}</div>
      ${card(`${r.exam.name} · ${r.class_label}`, sheet, { icon: "fa-trophy", flush: true })}`;
    view.querySelector("#exam").addEventListener("change", (e) => results(view, ctx, { examId: e.target.value, classId }));
    view.querySelector("#cls").addEventListener("change", (e) => results(view, ctx, { examId, classId: e.target.value }));
    view.querySelector("#print").addEventListener("click", () => printDoc("Result Sheet", `<h3 style="text-align:center">${esc(r.exam.name)} - ${esc(r.class_label)}</h3>${sheet}`));
  }

  // ---------- Approvals ----------
  async function approvals(view, ctx, tab = "teacher_leaves") {
    const d = await MPS.get("/principal/approvals");
    const c = d.counts;
    const tabsHtml = tabs([
      { id: "teacher_leaves", label: `Teacher Leave (${c.teacher_leaves})` }, { id: "lesson_plans", label: `Lesson Plans (${c.lesson_plans})` },
      { id: "certificates", label: `Certificates (${c.certificates})` }, { id: "complaints", label: `Complains (${c.complaints})` },
      { id: "profile_requests", label: `Profile Changes (${c.profile_requests})` },
    ], tab);
    const act = (id, kind) => `<button class="btn btn-sm" data-ok="${id}" data-kind="${kind}">Approve</button> <button class="btn btn-danger btn-sm" data-no="${id}" data-kind="${kind}">Reject</button>`;
    const bodies = {
      teacher_leaves: table([
        { label: "Teacher", render: (l) => `<b>${esc(l.teacher_name)}</b><div class="small muted">Applied ${fmtDate(l.applied_on)}</div>` },
        { label: "Dates", render: (l) => `${fmtDate(l.from_date)}${l.to_date !== l.from_date ? ` - ${fmtDate(l.to_date)}` : ""}`, className: "nowrap" },
        { label: "Type", key: "type" }, { label: "Reason", render: (l) => esc(l.reason) }, { label: "Status", render: (l) => badge(l.status) },
        { label: "", className: "right nowrap", render: (l) => (l.status === "Pending" ? act(l.id, "leave") : "") },
      ], d.teacher_leaves, { empty: "No leave applications." }),
      lesson_plans: table([
        { label: "Teacher", render: (p) => `<b>${esc(p.teacher_name)}</b><div class="small muted">${esc(p.class_label)} &middot; ${esc(p.subject)}</div>` },
        { label: "Week", render: (p) => fmtDate(p.week) }, { label: "Topic", render: (p) => `<b>${esc(p.topic)}</b><div class="small">${esc(p.objectives || "")}</div>` },
        { label: "Review", render: (p) => badge(p.review_status || "Pending") + (p.review_note ? `<div class="small muted">${esc(p.review_note)}</div>` : "") },
        { label: "", className: "right nowrap", render: (p) => (p.review_status === "Pending" ? `<button class="btn btn-sm" data-ok="${p.id}" data-kind="plan">Approve</button> <button class="btn btn-light btn-sm" data-no="${p.id}" data-kind="plan">Changes needed</button>` : "") },
      ], d.lesson_plans, { empty: "No lesson plans." }),
      certificates: table([
        { label: "Student", render: (r) => `<b>${esc(r.student_name)}</b><div class="small muted">${fmtDate(r.date)}</div>` },
        { label: "Certificate", key: "type" }, { label: "Purpose", render: (r) => esc(r.reason) }, { label: "Status", render: (r) => badge(r.status) + (r.remark ? `<div class="small muted">${esc(r.remark)}</div>` : "") },
        { label: "", className: "right nowrap", render: (r) => (r.status === "Pending" ? act(r.id, "cert") : "") },
      ], d.certificates, { empty: "No certificate requests." }),
      profile_requests: table([
        { label: "Person", render: (r) => `<b>${esc(r.person_name || r.student_name)}</b><div class="small muted">${esc(r.role_label || "Student")} · ${fmtDate(r.date)}</div>` },
        { label: "Changes", render: (r) => Object.entries(r.changes).map(([k, v]) => `<div class="small">${esc({ phone: "Mobile", email: "Email", address: "Address", father_phone: "Father's mobile", mother_phone: "Mother's mobile" }[k] || k)}: <b>${esc(v)}</b></div>`).join("") },
        { label: "Status", render: (r) => badge(r.status) }, { label: "", className: "right nowrap", render: (r) => (r.status === "Pending" ? act(r.id, "profile") : "") },
      ], d.profile_requests, { empty: "No profile change requests." }),
    };
    if (tab === "complaints") {
      view.innerHTML = `${tabsHtml}<div id="approvalBody"></div>`;
      onTabs(view, (t) => approvals(view, ctx, t));
      await UI.shared.complaints(view.querySelector("#approvalBody"));
      return;
    }
    view.innerHTML = `${tabsHtml}${card("Approvals", bodies[tab], { icon: "fa-check-circle", flush: true })}`;
    onTabs(view, (t) => approvals(view, ctx, t));
    const reload = () => { if (ctx.noteApprovals) ctx.noteApprovals(); approvals(view, ctx, tab); };
    const decide = (kind, id, approve) => {
      const map = {
        leave: () => MPS.post(`/principal/teacher-leaves/${id}`, { status: approve ? "Approved" : "Rejected" }),
        cert: () => MPS.post(`/principal/certificates/${id}`, { status: approve ? "Approved" : "Rejected", remark: approve ? "Collect from the school office" : "" }),
        profile: () => MPS.post(`/principal/profile-requests/${id}`, { status: approve ? "Approved" : "Rejected" }),
      };
      if (kind === "plan") {
        openForm({ title: approve ? "Approve lesson plan" : "Changes needed", fields: [{ name: "note", label: "Note to teacher", type: "textarea" }], submitLabel: approve ? "Approve" : "Send back",
          onSubmit: async (v) => { const r = await MPS.post(`/principal/lesson-plans/${id}`, { review_status: approve ? "Approved" : "Changes Needed", note: v.note }); reload(); return r; } });
        return;
      }
      run(map[kind]).then((r) => r && reload());
    };
    view.querySelectorAll("[data-ok]").forEach((b) => b.addEventListener("click", () => decide(b.dataset.kind, b.dataset.ok, true)));
    view.querySelectorAll("[data-no]").forEach((b) => b.addEventListener("click", () => decide(b.dataset.kind, b.dataset.no, false)));
  }

  // ---------- Notices & events ----------
  async function notices(view, ctx) {
    const [classData, { notices: items }] = await Promise.all([MPS.get("/classes"), MPS.get("/notices")]);
    const classes = classData.classes;
    const groupAll = classData.whatsapp_group_all || "";
    const groupTeachers = classData.whatsapp_group_teachers || "";
    view.innerHTML = card("Notices & Circulars", items.length ? `<ul class="list">${items
      .map((n) => `<li>${dateChip(n.date)}<div class="grow"><div class="title">${esc(n.title)} ${badge(n.audience, "neutral")} ${n.class_label ? badge(n.class_label, "neutral") : ""}</div>
        <p class="pre">${esc(n.body)}</p><div class="meta">${esc(n.posted_by)}</div></div><button class="btn btn-light btn-sm" data-del="${n.id}"><i class="fa fa-trash"></i></button></li>`)
      .join("")}</ul>` : empty("No notices."), { icon: "fa-bullhorn", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Post</button>' });
    view.querySelector("#add").addEventListener("click", () => {
      const m = openForm({
        title: "Post",
        fields: [
          { name: "audience", label: "For", type: "select", options: [{ value: "all", label: "Everyone" }, { value: "students", label: "Students & parents" }, { value: "teachers", label: "Teachers only" }] },
          { name: "class_id", label: "Class", type: "select", options: [{ value: "", label: "All classes" }, ...classes.map((c) => ({ value: c.id, label: c.label }))] },
          { name: "title", label: "Title", required: true },
          { name: "body", label: "Notice", type: "textarea", required: true },
          { name: "whatsapp", label: "Also send on WhatsApp?", type: "select", options: [{ value: "", label: "No" }, { value: "1", label: "Yes" }] },
        ],
        submitLabel: "Post",
        onSubmit: async (v) => { const r = await MPS.post("/principal/notices", { ...v, whatsapp: Boolean(v.whatsapp) }); notices(view, ctx); return r; },
      });
      const form = m.body.querySelector("form");
      const hint = document.createElement("div");
      hint.className = "field-hint";
      hint.hidden = true;
      const whatsappField = form.querySelector('[name="whatsapp"]').closest(".field");
      whatsappField.appendChild(hint);
      const previewField = document.createElement("div");
      previewField.className = "field";
      previewField.hidden = true;
      const previewLabel = document.createElement("label");
      previewLabel.textContent = "WhatsApp Preview";
      const preview = document.createElement("div");
      preview.className = "preview-box";
      previewField.append(previewLabel, preview);
      whatsappField.after(previewField);
      let previewTimer = 0;
      const showPreview = () => {
        window.clearTimeout(previewTimer);
        if (form.whatsapp.value !== "1") {
          previewField.hidden = true;
          preview.textContent = "";
          return;
        }
        previewField.hidden = false;
        const title = form.title.value.trim();
        const text = form.body.value.trim();
        if (!title && !text) {
          preview.textContent = "The WhatsApp message appears here.";
          return;
        }
        previewTimer = window.setTimeout(async () => {
          try {
            const seen = await MPS.post("/principal/notices/preview", { title, body: text });
            if (form.whatsapp.value !== "1" || form.title.value.trim() !== title || form.body.value.trim() !== text) return;
            preview.textContent = seen.message || "";
          } catch (err) {
            if (form.whatsapp.value !== "1") return;
            preview.textContent = err.message;
          }
        }, 250);
      };
      const showGroups = () => {
        if (form.whatsapp.value !== "1") {
          hint.hidden = true;
          hint.replaceChildren();
          showPreview();
          return;
        }
        hint.hidden = false;
        hint.replaceChildren();
        showPreview();
        const addGroup = (group, classLabel) => {
          const line = document.createElement("div");
          if (classLabel) line.append(document.createTextNode(`${classLabel} — `));
          line.append(document.createTextNode("WhatsApp group name: "));
          if (group) {
            const name = document.createElement("b");
            name.textContent = group;
            line.append(name);
          } else {
            line.append(document.createTextNode("No WhatsApp group set"));
          }
          hint.append(line);
        };
        if (form.audience.value === "teachers") {
          addGroup(groupTeachers);
          return;
        }
        if (!form.class_id.value && form.audience.value === "all") {
          addGroup(groupAll);
          return;
        }
        const picked = form.class_id.value ? classes.filter((c) => c.id === form.class_id.value) : classes;
        picked.forEach((c) => {
          addGroup(c.whatsapp_group, c.label);
        });
      };
      ["whatsapp", "class_id", "audience"].forEach((name) => form[name].addEventListener("change", showGroups));
      ["title", "body"].forEach((name) => form[name].addEventListener("input", showPreview));
    });
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => confirm("Delete this notice?") && (await run(() => MPS.del(`/principal/notices/${b.dataset.del}`))) && notices(view, ctx)));
  }

  async function events(view, ctx) {
    const { events: items } = await MPS.get("/events");
    view.innerHTML = card("Events & Holidays", table([
      { label: "Date", render: (e) => `<b>${esc(eventSpan(e))}</b>`, className: "nowrap" }, { label: "Title", render: (e) => `<b>${esc(e.title)}</b><div class="small muted">${esc(e.description || "")}</div>` },
      { label: "Type", render: (e) => badge(e.type, e.type === "holiday" ? "warn" : "neutral") },
      { label: "", className: "right", render: (e) => `<button class="btn btn-light btn-sm" data-del="${e.id}"><i class="fa fa-trash"></i></button>` },
    ], items), { icon: "fa-calendar", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Add</button>' });
    view.querySelector("#add").addEventListener("click", () => openForm({
      title: "Add Event / Holiday",
      fields: [
        { name: "title", label: "Title", required: true },
        { name: "date", label: "From date", type: "date", required: true, value: todayIso() },
        { name: "end_date", label: "To date", type: "date", required: true, value: todayIso(), hint: "Same as From date for one day. Pick a later To date when a festival or holiday lasts longer." },
        { name: "type", label: "Type", type: "select", options: [{ value: "event", label: "Event" }, { value: "holiday", label: "Holiday" }] },
        { name: "description", label: "Description", type: "textarea" },
      ],
      submitLabel: "Add",
      onSubmit: async (v) => { const r = await MPS.post("/principal/events", v); events(view, ctx); return r; },
    }));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => confirm("Remove?") && (await run(() => MPS.del(`/principal/events/${b.dataset.del}`))) && events(view, ctx)));
  }

  // ---------- Classes ----------
  async function classes(view, ctx) {
    const d = await MPS.get("/principal/classes");
    const FORM = (c) => [
      { name: "name", label: "Class name", required: true, value: c.name, placeholder: "e.g. Class 8" },
      { name: "section", label: "Section", value: c.section ?? "A" },
      { name: "room", label: "Room", value: c.room },
      { name: "subjects", label: "Subjects (comma separated)", value: (c.subjects || []).join(", "), placeholder: "English, Hindi, Mathematics" },
      { name: "whatsapp_group", label: "WhatsApp group name", value: c.whatsapp_group, hint: "Exact name of the class WhatsApp group" },
      { name: "class_teacher_id", label: "Class teacher", type: "select", placeholder: "Not assigned", options: d.teachers.map((t) => ({ value: t.id, label: t.name })), value: c.class_teacher_id },
      { name: "order", label: "Display order", type: "number", value: c.order, hint: "Lower numbers are listed first" },
    ];
    view.innerHTML = card(`Classes (${d.classes.length})`, table(
      [
        { label: "Class", render: (c) => `<b>${esc(c.name)}</b><div class="small muted">Section ${esc(c.section || "-")}${c.room ? ` &middot; ${esc(c.room)}` : ""}</div>` },
        { label: "Subjects", render: (c) => `<span class="small">${esc((c.subjects || []).join(", "))}</span>` },
        { label: "Class teacher", render: (c) => esc(c.class_teacher_name || "-") },
        { label: "Students", key: "student_count", className: "right" },
        { label: "Monthly fee", render: (c) => money(c.monthly_fee), className: "right" },
        { label: "", className: "right nowrap", render: (c) => `<button class="btn btn-light btn-sm" data-edit="${c.id}"><i class="fa fa-pencil"></i></button>
          <button class="btn btn-light btn-sm" data-del="${c.id}" title="Remove"><i class="fa fa-trash"></i></button>` },
      ],
      d.classes,
      { empty: "No classes yet. Add the first class." }
    ), { icon: "fa-th-large", flush: true, actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Add Class</button>' });
    view.querySelector("#add").addEventListener("click", () => openForm({
      title: "Add Class", fields: FORM({}), submitLabel: "Add",
      onSubmit: async (v) => { const r = await MPS.post("/principal/classes", v); classes(view, ctx); return r; },
    }));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const c = d.classes.find((x) => x.id === b.dataset.edit);
      UI.buttonBusy(b, () => openForm({
        title: `Edit ${c.name}`, fields: FORM(c),
        onSubmit: async (v) => { const r = await MPS.post(`/principal/classes/${c.id}`, v); classes(view, ctx); return r; },
      }));
    }));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      const c = d.classes.find((x) => x.id === b.dataset.del);
      if (!confirm(`Remove ${c.name}? Its timetable is removed too. Classes with students cannot be removed.`)) return;
      if (await run(() => MPS.del(`/principal/classes/${c.id}`))) classes(view, ctx);
    }));
  }

  async function diaryReport(view, ctx, state = {}) {
    const day = state.date || todayIso();
    const q = new URLSearchParams(state.month ? { month: state.month } : { date: day });
    if (state.classId) q.set("class_id", state.classId);
    if (state.teacherId) q.set("teacher_id", state.teacherId);
    const d = await MPS.get(`/principal/diary-report?${q}`);
    const dash = '<span class="muted">-</span>';
    const tone = state.teacherId ? "neutral" : d.posted_classes === d.total_classes && d.total_classes ? "success" : "warn";
    const option = (value, label, picked) => `<option value="${value}" ${value === picked ? "selected" : ""}>${esc(label)}</option>`;
    view.innerHTML = `
      <div class="toolbar"><div class="filters">
        <select id="month"><option value="">Single day</option>${d.months.map((m) => option(m, fmtMonth(m), state.month)).join("")}</select>
        ${state.month ? "" : `<input type="date" id="day" value="${day}" max="${todayIso()}">`}
        <select id="cls"><option value="">All classes</option>${d.classes.map((c) => option(c.id, c.label, state.classId)).join("")}</select>
        <select id="teacher"><option value="">All teachers</option>${d.teachers.map((t) => option(t.id, t.label, state.teacherId)).join("")}</select>
      </div>${badge(d.summary, tone)}</div>
      ${card(`HW/CW · ${d.month ? fmtMonth(d.month) : fmtDate(d.date)}`, table(
        [
          ...(d.month ? [{ label: "Date", render: (r) => `<span class="nowrap">${fmtDate(r.date)}</span>` }] : []),
          { label: "Class", render: (r) => `<b>${esc(r.class_label)}</b>` },
          { label: "Subject", render: (r) => (r.posted ? esc(r.subject) || dash : badge("Not posted", "warn")) },
          { label: "Classwork", render: (r) => (r.cw ? esc(r.cw) : dash) },
          { label: "Homework", render: (r) => (r.hw ? esc(r.hw) : dash) },
          { label: "Posted by", render: (r) => (r.teacher_name ? esc(r.teacher_name) : dash) },
          { label: "Time", render: (r) => (r.posted_on ? fmtTime(r.posted_on) : dash) },
          {
            label: "WhatsApp",
            render: (r) =>
              ({
                queued: badge("Queued", "warn"),
                sent: badge(r.wa_sent_on ? `Sent ${fmtTime(r.wa_sent_on)}` : "Sent", "success"),
                no_group: badge("No WhatsApp group", "danger"),
                off: badge("Not sent", "neutral"),
              })[r.wa_status] || dash,
          },
        ],
        d.rows,
        { empty: d.month || state.teacherId ? "No HW/CW posted for this selection." : "No classes to show." }
      ), { icon: "fa-book", flush: true })}`;
    const reload = (change) => diaryReport(view, ctx, { ...state, date: day, ...change });
    view.querySelector("#month").addEventListener("change", (e) => reload({ month: e.target.value }));
    view.querySelector("#day")?.addEventListener("change", (e) => reload({ date: e.target.value }));
    view.querySelector("#cls").addEventListener("change", (e) => reload({ classId: e.target.value }));
    view.querySelector("#teacher").addEventListener("change", (e) => reload({ teacherId: e.target.value }));
  }

  // ---------- Teachers timetable ----------
  async function teacherTimetable(view, ctx, state = {}) {
    const d = await MPS.get("/principal/timetable");
    const teacherId = d.teachers.some((t) => t.id === state.teacherId) ? state.teacherId : "";
    const mine = d.periods.filter((p) => !teacherId || p.teacher_id === teacherId);
    const teacher = d.teachers.find((t) => t.id === teacherId);
    const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
    const numbers = [...new Set(mine.map((p) => p.period))].sort((a, b) => a - b);
    const times = {};
    const starts = {};
    const pausedNumbers = new Set(mine.filter((p) => p.paused).map((p) => p.period));
    mine.forEach((p) => {
      if (times[p.period] && p.paused) return;
      times[p.period] = `${fmtTime(p.start)} - ${fmtTime(p.end)}`;
      starts[p.period] = String(p.start || "").slice(0, 5);
    });
    const marks = (p) => (p.paused ? ` ${badge("Paused", "neutral")}` : "") + (p.saturday_off ? ` ${badge("Not on Saturday", "warn")}` : "");
    const cell = (day, n) => {
      const p = mine.find((x) => x.day === day && x.period === n);
      if (!p) return `<td class="slot ${day === today ? "today" : ""}"><span class="muted">-</span></td>`;
      return `<td class="slot ${day === today ? "today" : ""} ${p.paused || p.saturday_off ? "paused" : ""}"><b>${esc(p.subject)}</b><span>${esc(p.class_label)}</span>${marks(p)}
        <div class="btn-group" style="margin-top:6px;justify-content:center">
          ${p.paused ? "" : `<button class="btn btn-light btn-sm" data-edit="${esc(p.id)}" title="Edit"><i class="fa fa-pencil"></i></button>`}
          <button class="btn btn-light btn-sm" data-del="${esc(p.id)}" title="Remove"><i class="fa fa-trash"></i></button>
        </div></td>`;
    };
    const gridRows = UI.withLunch(numbers, starts, d,
      (n) => `<tr><td class="period-col"><b>Period ${n}</b>${pausedNumbers.has(n) && !mine.some((p) => p.period === n && !p.paused) ? "Paused" : times[n]}</td>${d.days.map((day) => cell(day, n)).join("")}</tr>`,
      (label) => `<tr class="lunch-row"><td class="period-col"><b>Lunch</b>${label}</td><td colspan="${d.days.length}"><b>Lunch</b></td></tr>`);
    const grid = numbers.length
      ? `<div class="table-wrap"><table class="table timetable"><thead><tr><th>Time</th>${d.days
          .map((day) => `<th class="${day === today ? "today" : ""}">${esc(day)}</th>`).join("")}</tr></thead><tbody>${gridRows}</tbody></table></div>`
      : empty(teacherId ? "No periods for this teacher yet. Add the first one." : "No periods yet. Add the first one.", "fa-clock-o");
    const list = table(
      [
        { label: "Teacher", render: (p) => `<b>${esc(p.teacher_name)}</b>` },
        { label: "Day", key: "day" },
        { label: "Period", render: (p) => `Period ${p.period}${marks(p)}`, className: "nowrap" },
        { label: "Time", render: (p) => (p.paused ? '<span class="muted">Paused</span>' : `${fmtTime(p.start)} - ${fmtTime(p.end)}`), className: "nowrap" },
        { label: "Class", key: "class_label" },
        { label: "Subject", render: (p) => esc(p.subject) },
        { label: "", className: "right nowrap", render: (p) => `${p.paused ? "" : `<button class="btn btn-light btn-sm" data-edit="${esc(p.id)}" title="Edit"><i class="fa fa-pencil"></i></button>`}
          <button class="btn btn-light btn-sm" data-del="${esc(p.id)}" title="Remove"><i class="fa fa-trash"></i></button>` },
      ],
      mine,
      { empty: "No periods yet. Add the first one." }
    );
    view.innerHTML = `
      <div class="toolbar"><div class="filters">
        <label style="margin:0">Teacher</label>
        <select id="teacher"><option value="">All teachers</option>${d.teachers.map((t) => `<option value="${esc(t.id)}" ${t.id === teacherId ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select>
      </div><span class="small muted">${d.assembly_from && d.assembly_to ? `${UI.dayNote(d)}${d.lunch_from ? ` · Lunch ${fmtTime(d.lunch_from)} - ${fmtTime(d.lunch_to)}` : ""}. ${(d.bell || []).length ? `Period times come from the school's ${esc(d.timing_name || "")} timing.` : `Periods start at ${fmtTime(d.assembly_to)} or later.`}` : "Set the assembly timing on the school before adding a period."} Students see the periods of their own class.</span></div>
      ${card(teacher ? teacher.name : `All teachers (${mine.length})`, teacherId ? grid : list, {
        icon: "fa-clock-o", flush: true,
        actions: '<button class="btn btn-sm" id="add"><i class="fa fa-plus"></i> Add Period</button>',
      })}`;
    const reload = (id) => teacherTimetable(view, ctx, { teacherId: id === undefined ? teacherId : id });
    view.querySelector("#teacher").addEventListener("change", (e) => reload(e.target.value));
    view.querySelector("#add").addEventListener("click", () => periodForm(d, { teacher_id: teacherId }, reload));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const p = d.periods.find((x) => x.id === b.dataset.edit);
      if (p) UI.buttonBusy(b, () => periodForm(d, p, reload));
    }));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      const p = d.periods.find((x) => x.id === b.dataset.del);
      if (!p || !confirm(`Remove ${p.subject} (${p.class_label}) on ${p.day}, period ${p.period}?`)) return;
      if (await run(() => MPS.del(`/principal/timetable/${p.id}`))) reload();
    }));
  }

  function periodForm(d, period, reload) {
    if (!d.teachers.length) {
      UI.toast("Add a teacher first.", "error");
      return;
    }
    if (!d.classes.length) {
      UI.toast("Add a class first.", "error");
      return;
    }
    const teachers = d.teachers.slice();
    if (period.teacher_id && !teachers.some((t) => t.id === period.teacher_id)) {
      teachers.unshift({ id: period.teacher_id, name: period.teacher_name || period.teacher_id });
    }
    const classId = period.class_id || d.classes[0].id;
    const bellSlot = (n) => (d.bell || []).find((b) => String(b.period) === String(n));
    const known = bellSlot(period.period || 1) || d.periods.find((p) => !p.paused && p.period === Number(period.period || 1) && p.id !== period.id);
    const start = String((known && known.start) || period.start || "").slice(0, 5);
    const end = String((known && known.end) || period.end || "").slice(0, 5);
    const afterAssembly = (d.bell || []).length
      ? "Period times come from the school timing. A new period number must fit between the others."
      : d.assembly_to ? `Must start when assembly ends (${fmtTime(d.assembly_to)}) or later.` : "Set the assembly timing on the school first.";
    const subjectsOf = (id) => {
      const cls = d.classes.find((c) => c.id === id);
      return (cls && cls.subjects) || [];
    };
    const m = openForm({
      title: period.id ? "Edit Period" : "Add Period",
      fields: [
        { name: "teacher_id", label: "Teacher", type: "select", required: true, value: period.teacher_id || d.teachers[0].id, options: teachers.map((t) => ({ value: t.id, label: t.name })) },
        { name: "class_id", label: "Class", type: "select", required: true, value: classId, options: d.classes.map((c) => ({ value: c.id, label: c.label })) },
        { name: "subject", label: "Subject", type: "select", required: true, value: period.subject, placeholder: "Select a subject", options: subjectsOf(classId).map((s) => ({ value: s, label: s })), hint: "Subjects come from the class. Add them under Classes." },
        { name: "day", label: "Day", type: "select", required: true, value: period.day || "Monday", options: d.days },
        { name: "period", label: "Period", type: "number", required: true, min: 1, max: 12, value: period.period || 1 },
        { name: "start", label: "Start time", type: "time", required: true, value: start, hint: afterAssembly },
        { name: "end", label: "End time", type: "time", required: true, value: end },
      ],
      submitLabel: period.id ? "Save" : "Add",
      onSubmit: async (v) => {
        const path = period.id ? `/principal/timetable/${period.id}` : "/principal/timetable";
        const r = await MPS.post(path, v);
        reload(v.teacher_id);
        return r;
      },
    });
    const form = m.body.querySelector("form");
    const subject = form.subject;
    const paintSubjects = () => {
      const current = subject.value;
      const options = subjectsOf(form.class_id.value);
      subject.innerHTML = options.length
        ? options.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join("")
        : `<option value="">No subjects on this class</option>`;
      if (options.includes(current)) subject.value = current;
      subject.setCustomValidity(options.length ? "" : "Add subjects on this class first, under Classes");
    };
    form.class_id.addEventListener("change", paintSubjects);
    paintSubjects();
    const lockTimes = () => {
      const fixed = bellSlot(form.period.value);
      form.start.readOnly = !!fixed;
      form.end.readOnly = !!fixed;
      return fixed;
    };
    form.period.addEventListener("change", () => {
      const match = lockTimes() || d.periods.find((p) => !p.paused && String(p.period) === form.period.value && p.id !== period.id);
      if (!match) return;
      form.start.value = String(match.start).slice(0, 5);
      form.end.value = String(match.end).slice(0, 5);
    });
    lockTimes();
  }

  const selectHtml = (id, options) =>
    `<select id="${id}">${options.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("")}</select>`;

  async function messages(view, ctx, mode = "inbox") {
    const d = await MPS.get("/principal/messages");
    const recipients = [
      ...d.teachers.map((t) => ({ value: `teacher|${t.id}`, label: `Teacher: ${t.name}` })),
      ...d.classes.map((c) => ({ value: `class|${c.id}`, label: `Whole class: ${c.label}` })),
      ...d.students.map((s) => ({ value: `student|${s.id}`, label: `${s.name} (${s.class_label})` })),
    ];
    const waRecipients = [{ value: "teachers|all", label: "All teachers" }, ...recipients];
    const groupTeachers = d.whatsapp_group_teachers || "";
    const items = d[mode];
    const teacherList = d.teachers.length
      ? `<ul class="list">${d.teachers
        .map((t) => `<li><div class="avatar" style="background:var(--info-bg);color:var(--info)">${UI.initials(t.name)}</div><div class="grow"><div class="title">${esc(t.name)}</div><div class="meta">${esc(t.designation || t.employee_id)}</div></div></li>`)
        .join("")}</ul>`
      : empty("No teachers yet.", "fa-users");
    view.innerHTML = `<div class="grid grid-side">
      <div>${tabs([{ id: "inbox", label: `Inbox (${d.inbox.length})` }, { id: "sent", label: `Sent (${d.sent.length})` }], mode)}
      ${card(mode === "inbox" ? "Inbox" : "Sent Messages", items.length ? `<ul class="list">${items
        .map((m) => `<li style="cursor:pointer" data-msg="${m.id}"><div class="avatar" style="background:var(--green-100)">${UI.initials(mode === "inbox" ? m.from_name : m.to_name)}</div>
          <div class="grow"><div class="title">${esc(m.subject)}</div><div class="meta">${mode === "inbox" ? "From" : "To"} ${esc(mode === "inbox" ? m.from_name : m.to_name)} · ${fmtDateTime(m.date)}</div>
          <div class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.body)}</div></div>
          ${mode === "inbox" && (m.from_type === "student" || m.from_type === "teacher") ? `<button class="btn btn-light btn-sm" data-reply="${m.id}">Reply</button>` : ""}</li>`)
        .join("")}</ul>` : empty("No messages.", "fa-envelope-o"), { icon: "fa-envelope-o", flush: true, actions: '<button class="btn btn-sm" id="composeBtn"><i class="fa fa-pencil"></i> New Message</button>' })}
      <div style="margin-top:16px">${card("WhatsApp Message", `<p class="small muted">Same as the email above: who it is for, the subject and the message. This one is previewed, then sent on WhatsApp.</p>
        <div class="field"><label for="waTo">To</label>${selectHtml("waTo", waRecipients)}
          <p class="small muted" id="waGroupHint" hidden></p></div>
        <div class="field"><label for="waClass">Or one student</label>
          <div class="btn-group">
            <select id="waClass"><option value="">Class</option>${d.classes.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("")}</select>
            <select id="waStudent"><option value="">Student</option></select>
          </div></div>
        <div class="field"><label for="waSubject">Subject</label><input id="waSubject" maxlength="200"></div>
        <div class="field"><label for="waBody">Message</label><textarea id="waBody"></textarea></div>
        <button class="btn" id="waSend" type="button"><i class="fa fa-whatsapp"></i> View &amp; Send</button>`, { icon: "fa-whatsapp" })}</div></div>
      ${card("Teachers", teacherList, { icon: "fa-users", flush: true })}</div>`;
    onTabs(view, (tab) => messages(view, ctx, tab));
    view.querySelectorAll("[data-msg]").forEach((li) =>
      li.addEventListener("click", (e) => {
        if (e.target.closest("[data-reply]")) return;
        const m = items.find((x) => x.id === li.dataset.msg);
        modal(m.subject, `<p class="muted small">From <b>${esc(m.from_name)}</b> to <b>${esc(m.to_name)}</b> · ${fmtDateTime(m.date)}</p><p class="pre">${esc(m.body)}</p>`);
      })
    );
    const waHint = view.querySelector("#waGroupHint");
    const showGroupHint = () => {
      const allTeachers = view.querySelector("#waTo").value === "teachers|all";
      waHint.hidden = !allTeachers;
      waHint.replaceChildren();
      if (!allTeachers) return;
      waHint.append(document.createTextNode("Message will go to WhatsApp group name: "));
      const name = document.createElement("b");
      name.textContent = groupTeachers || "No WhatsApp group set";
      waHint.append(name);
    };
    view.querySelector("#waTo").addEventListener("change", showGroupHint);
    showGroupHint();
    view.querySelector("#waClass").addEventListener("change", async (e) => {
      const box = view.querySelector("#waStudent");
      box.innerHTML = `<option value="">Student</option>`;
      if (!e.target.value) return;
      const r = await MPS.get(`/principal/students?class_id=${encodeURIComponent(e.target.value)}`);
      box.innerHTML += r.students.filter((s) => s.active !== false).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    });
    view.querySelector("#waSend").addEventListener("click", () => {
      const studentId = view.querySelector("#waStudent").value;
      const to = studentId ? `student|${studentId}` : view.querySelector("#waTo").value;
      const subject = view.querySelector("#waSubject").value.trim();
      const body = view.querySelector("#waBody").value.trim();
      if (!to || !subject || !body) {
        UI.toast("Choose who it is for, and write the subject and message.", "error");
        return;
      }
      const [to_type, to_id] = to.split("|");
      UI.whatsappPreview({
        title: "View & Send",
        emptyMessage: "No one found for this message.",
        fetchPreview: () => MPS.post("/principal/messages/whatsapp/preview", { to_type, to_id, subject, body }),
        send: (payload) => MPS.post("/principal/messages/whatsapp", payload),
      });
    });
    const compose = async (preset) => {
      const toOptions = [...recipients];
      if (preset && preset.to && !toOptions.some((o) => o.value === preset.to)) toOptions.unshift({ value: preset.to, label: preset.toLabel || "Student" });
      const m = openForm({
        title: "New Message",
        fields: [
          { name: "class_pick", label: "Class, to choose one student", type: "select", options: [{ value: "", label: "Teachers and whole classes are in To" }, ...d.classes.map((c) => ({ value: c.id, label: c.label }))] },
          { name: "to", label: "To", type: "select", required: true, options: toOptions, value: preset && preset.to },
          { name: "subject", label: "Subject", required: true, maxlength: 200, value: preset && preset.subject },
          { name: "body", label: "Message", type: "textarea", required: true },
        ],
        submitLabel: "Send",
        onSubmit: async (v) => {
          const [to_type, to_id] = v.to.split("|");
          const r = await MPS.post("/principal/messages", { to_type, to_id, subject: v.subject, body: v.body });
          messages(view, ctx, "sent");
          return r;
        },
      });
      const form = m.body.querySelector("form");
      form.class_pick.addEventListener("change", async () => {
        [...form.to.options].forEach((o) => { if (o.value.startsWith("student|")) o.remove(); });
        if (!form.class_pick.value) return;
        const r = await MPS.get(`/principal/students?class_id=${encodeURIComponent(form.class_pick.value)}`);
        r.students.filter((s) => s.active !== false).forEach((s) => {
          const option = document.createElement("option");
          option.value = `student|${s.id}`;
          option.textContent = s.name;
          form.to.appendChild(option);
        });
      });
    };
    view.querySelector("#composeBtn").addEventListener("click", () => compose());
    view.querySelectorAll("[data-reply]").forEach((b) =>
      b.addEventListener("click", () => {
        const m = items.find((x) => x.id === b.dataset.reply);
        compose({ to: `${m.from_type}|${m.from_id}`, toLabel: m.from_name, subject: m.subject.startsWith("Re:") ? m.subject : `Re: ${m.subject}` });
      })
    );
  }

  async function meetings(view) {
    const d = await MPS.get("/principal/meetings");
    const rows = d.meetings || [];
    view.innerHTML = `${card("Scheduled Meeting", table([
      { label: "When", className: "nowrap", render: (m) => `<b>${fmtDate(m.next_start || m.start)}</b><div class="small muted">${fmtTime(m.next_start || m.start)} · ${m.duration_min} min</div>${m.repeat && m.repeat !== "none" ? `<div class="small">${esc(m.repeat_label)}</div>` : ""}` },
      { label: "Meeting", render: (m) => `<b>${esc(m.title)}</b><div class="small muted">${esc(m.who)}</div>${m.note ? `<div class="small">${esc(m.note)}</div>` : ""}` },
      { label: "Link", render: (m) => (m.link ? `<a href="${esc(m.link)}" target="_blank" rel="noopener">Open</a>` : '<span class="muted">-</span>') },
      { label: "", className: "right nowrap", render: (m) => `<button class="btn btn-light btn-sm" data-del="${esc(m.id)}">Remove</button>` },
    ], rows, { empty: "No meetings scheduled.", emptyIcon: "fa-calendar" }), {
      icon: "fa-calendar",
      flush: !!rows.length,
      actions: `<button class="btn btn-sm" id="scheduleMeeting"><i class="fa fa-plus"></i> Schedule</button>`,
    })}
    <p class="small muted">All teachers go to the teachers WhatsApp group. All students go to each class WhatsApp group. A selected teacher or student gets the message on their own WhatsApp number.</p>`;
    view.querySelector("#scheduleMeeting").addEventListener("click", () => meetingForm(d, () => meetings(view)));
    view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Remove this meeting?")) return;
      if (await run(() => MPS.del(`/principal/meetings/${b.dataset.del}`))) meetings(view);
    }));
  }

  function meetingForm(data, done) {
    const people = {
      teachers: data.teachers || [],
      students: data.students || [],
    };
    const m = modal("Schedule meeting", `<form id="meetingForm" class="grid" style="gap:0">
        ${UI.fieldHtml({ name: "title", label: "Title", required: true, maxlength: 200 })}
        ${UI.fieldHtml({ name: "start", label: "Date & time", type: "datetime-local", required: true })}
        ${UI.fieldHtml({ name: "duration_min", label: "Duration (minutes)", type: "number", value: 30, min: 10, max: 240 })}
        <div class="field"><label for="meetingRepeat">Repeats</label>
          <select id="meetingRepeat" name="repeat" required>
            ${(data.repeats || [{ id: "none", label: "Does not repeat" }, { id: "daily", label: "Every day" }, { id: "weekly", label: "Weekly" }, { id: "biweekly", label: "Every 2 weeks" }, { id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]).map((item) => `<option value="${esc(item.id)}">${esc(item.label)}</option>`).join("")}
          </select>
        </div>
        ${UI.fieldHtml({ name: "link", label: "Meeting link", type: "url", maxlength: 500, placeholder: "https://meet.google.com/..." })}
        ${UI.fieldHtml({ name: "note", label: "Note", maxlength: 500 })}
        <div class="field"><label for="meetingWho">Who</label>
          <select id="meetingWho" name="who" required>
            <option value="teachers-all">All teachers</option>
            <option value="students-all">All students</option>
            <option value="teachers-selected">Selected teachers</option>
            <option value="students-selected">Selected students</option>
          </select>
        </div>
        <div id="meetingPeople" hidden>
          <div class="field"><label for="meetingFind">Find</label><input id="meetingFind" placeholder="Type a name"></div>
          <div id="meetingChoices" style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px"></div>
        </div>
        <div class="form-error" hidden></div>
      </form>
      <div class="modal-actions"><button type="button" class="btn btn-light" data-close>Cancel</button>
        <button type="button" class="btn" id="saveMeeting">Schedule</button></div>`);
    const form = m.body.querySelector("#meetingForm");
    const errorEl = form.querySelector(".form-error");
    const who = form.querySelector("#meetingWho");
    const box = m.body.querySelector("#meetingPeople");
    const choices = m.body.querySelector("#meetingChoices");
    const find = m.body.querySelector("#meetingFind");
    const picked = new Set();
    const paint = () => {
      const selected = who.value.endsWith("selected");
      box.hidden = !selected;
      if (!selected) {
        choices.innerHTML = "";
        return;
      }
      const kind = who.value.startsWith("teachers") ? "teachers" : "students";
      const query = find.value.trim().toLowerCase();
      const rows = people[kind].filter((person) => !query || `${person.name} ${person.class_label || ""}`.toLowerCase().includes(query));
      choices.innerHTML = rows.length ? rows.map((person) => `<label class="small" style="display:flex;gap:8px;align-items:center;margin:0 0 6px">
          <input type="checkbox" value="${esc(person.id)}" ${picked.has(person.id) ? "checked" : ""} style="width:auto"> ${esc(person.name)}${person.class_label ? ` <span class="muted">${esc(person.class_label)}</span>` : ""}</label>`).join("")
        : `<p class="small muted" style="margin:0">No one matches.</p>`;
    };
    who.addEventListener("change", () => { picked.clear(); find.value = ""; paint(); });
    find.addEventListener("input", paint);
    choices.addEventListener("change", (event) => {
      const input = event.target;
      if (!input || input.type !== "checkbox") return;
      if (input.checked) picked.add(input.value);
      else picked.delete(input.value);
    });
    paint();
    m.body.querySelector("#saveMeeting").addEventListener("click", async () => {
      if (!form.reportValidity()) return;
      const [audience, scope] = who.value.split("-");
      const personIds = scope === "selected" ? [...picked] : [];
      if (scope === "selected" && !personIds.length) {
        errorEl.textContent = "Choose at least one person";
        errorEl.hidden = false;
        return;
      }
      errorEl.hidden = true;
      try {
        const result = await MPS.post("/principal/meetings", {
          title: form.title.value.trim(),
          start: form.start.value,
          duration_min: form.duration_min.value,
          repeat: form.repeat.value,
          link: form.link.value.trim(),
          note: form.note.value.trim(),
          audience,
          scope,
          person_ids: personIds,
        });
        m.close();
        UI.toast(result.message);
        done();
      } catch (err) {
        errorEl.textContent = err.message;
        errorEl.hidden = false;
      }
    });
  }

  UI.principal = {
    dashboard,
    approvals,
    checkIn,
    teacherAttendance,
    teachers,
    classes,
    promote,
    teacherTimetable,
    exams,
    teacherAttendanceReport,
    diaryReport,
    results,
    notices,
    messages,
    events,
    meetings,
  };

  const page = (location.pathname.split("/").pop() || "").toLowerCase();
  if (page === "accountant.html" || page === "accountant") return;

  function teacherMenus() {
    const skip = new Set(["dashboard", "approvals", "checkin", "students", "students-left", "notices", "messages", "complaints", "events", "profile", "password"]);
    const alias = {
      classes: { id: "student-reports" },
      timetable: { id: "my-timetable" },
      results: { id: "class-results", label: "Class Results" },
    };
    return (UI.teacherModules || []).filter((item) => !skip.has(item.id)).map((item) => ({ ...item, ...(alias[item.id] || {}) }));
  }

  function withTeacherMenus(modules) {
    const out = modules.slice();
    for (const item of teacherMenus()) {
      if (item.group === "Account") {
        const password = out.findIndex((m) => m.id === "password");
        out.splice(password === -1 ? out.length : password, 0, item);
        continue;
      }
      let index = -1;
      for (let i = 0; i < out.length; i += 1) if (out[i].group === item.group) index = i;
      if (index === -1) {
        const account = out.findIndex((m) => m.group === "Account");
        out.splice(account === -1 ? out.length : account, 0, item);
      } else out.splice(index + 1, 0, item);
    }
    return out;
  }

  UI.startApp({
    role: "principal",
    portalName: "Principal Portal",
    userSub: (u) => `${u.employee_id} · Principal`,
    modules: withTeacherMenus([
      { id: "dashboard", label: "Dashboard", icon: "fa-tachometer", group: "Overview", render: dashboard },
      { id: "approvals", label: "Approvals", icon: "fa-check-circle", group: "Overview", render: (v, c) => approvals(v, c) },
      { id: "checkin", label: "Check In / Out", icon: "fa-sign-in", group: "Daily", render: checkIn },
      { id: "teacher-attendance", label: "Teacher Attendance", icon: "fa-user-circle", group: "Daily", render: (v, c) => teacherAttendance(v, c) },
      { id: "meetings", label: "Scheduled Meeting", icon: "fa-calendar", group: "Daily", render: meetings },
      { id: "students", label: "Students", icon: "fa-users", group: "People", render: (v, c) => students(v, c) },
      { id: "students-left", label: "Students Left", icon: "fa-sign-out", group: "People", render: (v, c) => UI.shared.leftStudents(v, c) },
      { id: "teachers", label: "Teachers", icon: "fa-user-circle", group: "People", render: teachers },
      { id: "classes", label: "Classes", icon: "fa-th-large", group: "People", render: (v, c) => classes(v, c) },
      { id: "promote", label: "Promote", icon: "fa-level-up", group: "People", render: (v) => promote(v) },
      { id: "timetable", label: "Teachers Timetable", icon: "fa-clock-o", group: "Academics", render: (v, c) => teacherTimetable(v, c) },
      { id: "exams", label: "Exams & Admit Cards", icon: "fa-file-text-o", group: "Academics", render: exams },
      { id: "attendance-report", label: "Student Attendance Report", icon: "fa-bar-chart", group: "Reports", render: (v, c) => UI.shared.attendanceReport(v, c) },
      { id: "teacher-report", label: "Teacher Attendance Report", icon: "fa-line-chart", group: "Reports", render: (v, c) => teacherAttendanceReport(v, c) },
      { id: "diary-report", label: "HW/CW Reports", icon: "fa-book", group: "Reports", render: (v, c) => diaryReport(v, c) },
      { id: "results", label: "Student Results", icon: "fa-trophy", group: "Reports", render: (v, c) => results(v, c) },
      { id: "notices", label: "Notices", icon: "fa-bullhorn", group: "Communication", render: notices },
      { id: "messages", label: "Messages", icon: "fa-envelope-o", group: "Communication", render: (v, c) => messages(v, c) },
      { id: "complaints", label: "Complains", icon: "fa-comments-o", group: "Communication", render: (v) => UI.shared.complaints(v) },
      { id: "events", label: "Events & Holidays", icon: "fa-calendar", group: "Communication", render: events },
      { id: "gallery", label: "Photo Gallery", icon: "fa-picture-o", group: "Communication", render: (v, c) => UI.shared.gallery(v, c, { manage: true }) },
      { id: "profile", label: "My Profile", icon: "fa-user", group: "Account", render: (v, c) => UI.shared.myProfile(v, c) },
      { id: "password", label: "Change Password", icon: "fa-key", group: "Account", render: UI.shared.password },
    ]),
  });
})();
