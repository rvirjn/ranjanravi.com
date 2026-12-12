(() => {
  const { esc, fmtDate, fmtTime, fmtDateTime, fmtMonth, money, badge, card, stat, empty, table, kv, openForm, modal, printDoc, run, todayIso, avatar } = UI;
  const CODE_LABEL = { P: "Present", A: "Absent", LT: "Late", HD: "Half Day", L: "Leave" };
  const weekday = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" });

  // =====================================================================
  // Class attendance: class tiles -> roster with PRESENT / ABSENT buttons
  // =====================================================================
  async function classAttendance(view, ctx, state = {}) {
    await UI.runScreen(view, () => renderClassAttendance(view, ctx, state));
  }

  async function renderClassAttendance(view, ctx, state = {}) {
    const day = state.date || todayIso();
    if (state.classId) return await attendanceRoster(view, ctx, { ...state, date: day });
    const d = await MPS.get(`/attendance/classes?date=${day}`);
    const marked = d.classes.filter((c) => c.marked).length;
    view.innerHTML = `
      <div class="toolbar"><div class="filters"><label style="margin:0">Date</label>
        <input type="date" id="day" value="${day}" max="${todayIso()}"></div>
        ${badge(`${marked} of ${d.classes.length} classes marked`, marked === d.classes.length ? "success" : "warn")}</div>
      ${d.is_holiday ? '<div class="form-error">This date is a holiday or Sunday.</div>' : ""}
      <div class="class-tiles">${d.classes
        .map(
          (c) => `<button type="button" class="class-tile ${c.marked ? "done" : ""}" data-class="${c.id}">
            <b>${esc(c.label)}</b><span>${c.student_count} students</span>
            ${c.marked ? `<span class="tile-status ok"><i class="fa fa-check"></i> ${c.present} P &middot; ${c.absent} A</span>` : '<span class="tile-status pending">Not marked</span>'}
            ${c.is_my_class ? '<em>My class</em>' : ""}</button>`
        )
        .join("")}</div>`;
    view.querySelector("#day").addEventListener("change", (e) => classAttendance(view, ctx, { date: e.target.value }));
    view.querySelectorAll("[data-class]").forEach((b) => b.addEventListener("click", () => classAttendance(view, ctx, { date: day, classId: b.dataset.class })));
  }

  async function attendanceRoster(view, ctx, state) {
    const d = await MPS.get(`/attendance/class?class_id=${state.classId}&date=${state.date}`);
    const status = Object.fromEntries(d.students.map((s) => [s.id, s.status]));
    const isToday = d.date === todayIso();

    view.innerHTML = `
      <div class="toolbar">
        <button class="btn btn-light btn-sm" id="back"><i class="fa fa-arrow-left"></i> All classes</button>
        <button class="btn" id="allP"><i class="fa fa-check-square-o"></i> Mark All Present</button>
        <span class="small muted">Tap the same button again to leave a student unmarked.</span>
      </div>
      ${d.marked ? `<div class="form-ok">Already marked by ${esc(d.marked_by)} at ${fmtTime(d.marked_on)}. You can change and submit again (WhatsApp goes only to newly absent students).</div>` : ""}
      ${d.is_holiday ? '<div class="form-error">This date is a holiday or Sunday.</div>' : ""}
      ${!isToday ? '<div class="form-error">Past date: WhatsApp alerts are sent only for today\'s attendance.</div>' : ""}
      ${card(`${d.class_label} · ${d.day}, ${fmtDate(d.date)}`, `<div id="rows">${d.students
        .map(
          (s) => `<div class="att-row" data-sid="${s.id}">
            <div class="att-name"><span class="roll">${esc(s.roll_no)}</span><div><b>${esc(s.name)}</b>
              <div class="small muted">${esc(s.father_name || "")}${s.has_phone ? "" : ' &middot; <span style="color:var(--danger)">no mobile</span>'}</div></div></div>
            <div class="att-actions">
              <button type="button" class="att-btn present" data-set="P">PRESENT</button>
              <button type="button" class="att-btn absent" data-set="A">ABSENT</button>
              <span class="att-more"><button type="button" class="att-mini" data-set="LT">Late</button><button type="button" class="att-mini" data-set="HD">Half day</button><button type="button" class="att-mini" data-set="L">Leave</button></span>
            </div></div>`
        )
        .join("")}</div>`, { icon: "fa-check-square-o", flush: true })}
      <div class="sticky-bar"><span id="summary"></span><button class="btn" id="submit"><i class="fa fa-paper-plane"></i> Submit Attendance</button></div>`;

    const paintRow = (sid) => {
      const row = view.querySelector(`[data-sid="${sid}"]`);
      row.querySelectorAll("[data-set]").forEach((b) => b.classList.toggle("on", b.dataset.set === status[sid]));
      row.dataset.status = status[sid] || "";
    };
    const summarize = () => {
      const values = Object.values(status);
      const count = (c) => values.filter((v) => v === c).length;
      const unmarked = values.filter((v) => !v).length;
      view.querySelector("#summary").innerHTML = `<b style="color:var(--success)">${count("P") + count("LT") + count("HD")} present</b> &middot; <b style="color:var(--danger)">${count("A")} absent</b>${count("L") ? ` &middot; ${count("L")} leave` : ""}${unmarked ? ` &middot; <span class="muted">${unmarked} not marked</span>` : ""}`;
    };
    d.students.forEach((s) => paintRow(s.id));
    summarize();

    view.querySelectorAll(".att-row [data-set]").forEach((b) =>
      b.addEventListener("click", () => {
        const sid = b.closest(".att-row").dataset.sid;
        status[sid] = status[sid] === b.dataset.set ? "" : b.dataset.set;
        paintRow(sid);
        summarize();
      })
    );
    view.querySelector("#allP").addEventListener("click", () => {
      d.students.forEach((s) => {
        status[s.id] = "P";
        paintRow(s.id);
      });
      summarize();
    });
    view.querySelector("#back").addEventListener("click", () => classAttendance(view, ctx, { date: state.date }));
    view.querySelector("#submit").addEventListener("click", async (e) => {
      const skipped = d.students.filter((s) => !status[s.id]);
      const absent = d.students.filter((s) => status[s.id] === "A");
      const note = absent.length && isToday ? `\n\nWhatsApp message will be sent to the parents of ${absent.length} absent student(s):\n${absent.map((s) => "- " + s.name).join("\n")}` : "";
      const skipNote = skipped.length ? `\n\n${skipped.length} student(s) will be left unmarked.` : "";
      if (!confirm(`Submit attendance for ${d.class_label}?${skipNote}${note}`)) return;
      e.target.disabled = true;
      const result = await run(() => MPS.post("/attendance/class", { class_id: d.class_id, date: d.date, records: status }));
      e.target.disabled = false;
      if (result) classAttendance(view, ctx, { date: state.date });
    });
  }

  // =====================================================================
  // HW / CW update -> class WhatsApp group
  // =====================================================================
  async function diary(view, ctx, state = {}) {
    await UI.runScreen(view, () => renderDiary(view, ctx, state));
  }

  async function renderDiary(view, ctx, state = {}) {
    const day = state.date || todayIso();
    if (state.classId) return await diaryForm(view, ctx, { ...state, date: day });
    const d = await MPS.get(`/diary/overview?date=${day}`);
    view.innerHTML = `
      <div class="toolbar"><div class="filters"><label style="margin:0">Date</label><input type="date" id="day" value="${day}" max="${todayIso()}"></div>
        <span class="small muted">Select a class to add Classwork (CW) and Homework (HW). Each class WhatsApp group gets one message with all subjects after school closes (${esc(d.send_time)}).</span></div>
      <div class="class-tiles">${d.classes
        .map(
          (c) => `<button type="button" class="class-tile ${c.posts ? "done" : ""}" data-class="${c.id}">
            <b>${esc(c.label)}</b><span><i class="fa fa-whatsapp"></i> WhatsApp group name: ${c.whatsapp_group ? `<b>${esc(c.whatsapp_group)}</b>` : "No WhatsApp group set"}</span>
            ${c.posts ? `<span class="tile-status ok"><i class="fa fa-${c.queued ? "clock-o" : "check"}"></i> ${esc(c.subjects.join(", "))}</span>` : '<span class="tile-status pending">Not posted</span>'}
            ${c.queued ? `<span class="small muted">Queued, sends after ${esc(d.send_time)}</span>` : ""}</button>`
        )
        .join("")}</div>`;
    view.querySelector("#day").addEventListener("change", (e) => diary(view, ctx, { date: e.target.value }));
    view.querySelectorAll("[data-class]").forEach((b) => b.addEventListener("click", () => diary(view, ctx, { date: day, classId: b.dataset.class })));
  }

  async function diaryForm(view, ctx, state) {
    const d = await MPS.get(`/diary?class_id=${state.classId}&date=${state.date}`);
    const filled = {};
    Object.entries(d.filled || {}).forEach(([subject, value]) => {
      filled[String(subject).toLowerCase()] = value || {};
    });
    const box = (name, value, placeholder) =>
      `<input name="${name}" value="${esc(value || "")}" placeholder="${esc(placeholder)}" maxlength="300">`;
    const rows = d.subjects
      .map((s, i) => {
        const value = filled[String(s).toLowerCase()] || {};
        return `<tr data-row="${i}"><td><b>${esc(s)}</b><input type="hidden" name="subject" value="${esc(s)}"></td>
          <td>${box("cw", value.cw, "CW - one or two lines")}</td>
          <td>${box("hw", value.hw, "HW - one or two lines")}</td></tr>`;
      })
      .join("");

    view.innerHTML = `
      <div class="toolbar"><button class="btn btn-light btn-sm" id="back"><i class="fa fa-arrow-left"></i> All classes</button>
        <span class="badge ${d.whatsapp_group ? "success" : "danger"}">WhatsApp group name: ${d.whatsapp_group ? `<b>${esc(d.whatsapp_group)}</b>` : "No WhatsApp group set"}</span></div>
      ${card(`${d.class_label} · ${weekday(d.date)}, ${fmtDate(d.date)}`, `<div class="table-wrap"><table class="table diary-table"><thead><tr><th>Subject</th><th>Classwork (CW)</th><th>Homework (HW)</th></tr></thead>
          <tbody>${rows}<tr data-row="extra"><td><input name="subject" placeholder="Other subject"></td><td><input name="cw" placeholder="CW"></td><td><input name="hw" placeholder="HW"></td></tr></tbody></table></div>
          <div class="sticky-bar static"><span class="small muted">${esc(d.send_note)} <span>Leave CW or HW empty to send NO CW or NO HW in bold.</span>${(d.exam_subjects || []).length ? ` <span>A subject in today's exam time sends Exam is going instead of NO CW and NO HW.</span>` : ""}</span><button class="btn" id="send"><i class="fa fa-clock-o"></i> Save to Queue</button></div>`,
          { icon: "fa-pencil-square-o", flush: true })}
      ${d.queued_message ? card("Queued WhatsApp Message", `<div class="preview-box" id="queued">${esc(d.queued_message)}</div>`, { icon: "fa-whatsapp" }) : ""}`;

    const collect = () =>
      [...view.querySelectorAll("[data-row]")]
        .map((tr) => ({
          subject: tr.querySelector('[name="subject"]').value.trim(),
          cw: tr.querySelector('[name="cw"]').value.trim(),
          hw: tr.querySelector('[name="hw"]').value.trim(),
        }))
        .filter((e) => e.subject);
    const refreshQueued = () => {
      const preview = view.querySelector("#queued");
      if (!preview || !d.queued_message) return;
      let text = d.queued_message;
      const exam = new Set((d.exam_subjects || []).map((subject) => String(subject).toLowerCase()));
      collect().forEach((entry) => {
        const onExam = exam.has(entry.subject.toLowerCase());
        const cw = entry.cw || (onExam ? "*Exam is going*" : "*NO CW*");
        const hw = entry.hw || (onExam ? "*Exam is going*" : "*NO HW*");
        const pattern = new RegExp(`(\\*${entry.subject.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\*[^\n]*\\n)CW - [^\\n]*\\nHW - [^\\n]*`);
        if (pattern.test(text)) {
          text = text.replace(pattern, `$1CW - ${cw}\nHW - ${hw}`);
          return;
        }
        if (!entry.cw && !entry.hw && !onExam) return;
        const block = `*${entry.subject}*\nCW - ${cw}\nHW - ${hw}`;
        const splitAt = text.lastIndexOf("\n\n");
        const tail = splitAt >= 0 ? text.slice(splitAt + 2) : "";
        text = tail && !tail.startsWith("*") ? `${text.slice(0, splitAt)}\n\n${block}${text.slice(splitAt)}` : `${text}\n\n${block}`;
      });
      preview.textContent = text;
    };
    view.querySelectorAll(".diary-table input").forEach((i) => i.addEventListener("input", refreshQueued));
    view.querySelector("#back").addEventListener("click", () => diary(view, ctx, { date: state.date }));
    view.querySelector("#send").addEventListener("click", async (e) => {
      const entries = collect();
      if (!entries.some((entry) => entry.cw || entry.hw) && !(d.posts || []).length) {
        UI.toast("Write CW or HW for at least one subject", "error");
        return;
      }
      e.target.disabled = true;
      const result = await run(() => MPS.post("/diary", { class_id: d.class_id, date: d.date, entries }));
      e.target.disabled = false;
      if (result) diaryForm(view, ctx, state);
    });
  }

  // =====================================================================
  // Fee receipt
  // =====================================================================
  function receiptHtml(r) {
    const p = r.payment;
    const s = r.student;
    const cell = (v) => (v ? money(v) : "");
    const siblings = (r.siblings || []).filter((person) => person.name);
    const familyLine = siblings.length > 1 || r.mobile
      ? `<tr><td>${siblings.length > 1 ? `<b>Siblings:</b> ${siblings.map((person) => `${esc(person.name)} (${esc(person.class_label)})`).join(", ")}` : ""}</td><td>${r.mobile ? `<b>Mobile:</b> ${esc(r.mobile)}` : ""}</td></tr>`
      : "";
    const entries = p.entries || [];
    const rebateTotal = entries.reduce((sum, row) => sum + Number(row.rebate || 0), 0);
    const paidTotal = entries.reduce((sum, row) => sum + Number(row.paid || 0), 0);
    const duesTotal = entries.reduce((sum, row) => sum + Number(row.due || 0), 0);
    const received = entries.length
      ? table(
        [
          { label: "Item", render: (row) => `${esc(row.item)}${row.description ? `<div class="small muted">${esc(row.description)}</div>` : ""}` },
          { label: "Rate", render: (row) => money(row.rate), className: "right" },
          { label: "Rebate", render: (row) => (row.rebate ? money(row.rebate) : ""), className: "right" },
          { label: "PAID", render: (row) => money(row.paid), className: "right" },
          { label: "Dues", render: (row) => money(row.due), className: "right" },
        ],
        entries,
        { footer: `<td colspan="2">Total</td><td class="right"><b>${money(rebateTotal)}</b></td><td class="right"><b>${money(paidTotal)}</b></td><td class="right"><b>${money(duesTotal)}</b></td>` }
      )
      : table([{ label: "Particulars", render: (l) => esc(l.description) }, { label: "Amount", render: (l) => money(l.amount), className: "right" }], r.particulars || p.lines,
        { footer: `<td>Total</td><td class="right">${money(p.total)}</td>` });
    const otherItems = entries.length
      ? ""
      : `<h4>Other items</h4>
      ${table(
        [
          { label: "Item", key: "head" },
          { label: "Charged", render: (i) => cell(i.charged), className: "right" },
          { label: "Paid now", render: (i) => cell(i.paid_now), className: "right" },
          { label: "Total paid", render: (i) => cell(i.paid_total), className: "right" },
          { label: "Due", render: (i) => cell(i.due), className: "right" },
        ],
        r.item_rows
      )}`;
    return `<div class="receipt">
      <h3 style="text-align:center;margin:0 0 10px">FEE RECEIPT</h3>
      <table class="table receipt-head"><tbody>
        <tr><td><b>Receipt No.</b> ${esc(p.receipt_no)}</td><td><b>Date:</b> ${fmtDate(p.date)}</td></tr>
        <tr><td><b>Student:</b> ${esc(s.name)}</td><td><b>Class:</b> ${esc(r.class_label)} &nbsp; <b>Roll:</b> ${esc(s.roll_no)}</td></tr>
        <tr><td colspan="2"><b>Father:</b> ${esc(s.father_name)}</td></tr>
        <tr><td><b>Paid by:</b> ${esc(p.paid_by)}</td><td><b>Given to:</b> ${esc(p.received_by)}</td></tr>
        <tr><td><b>Date paid by parent:</b> ${fmtDate(p.paid_on)}</td><td><b>Mode:</b> ${esc(p.method)}${p.reference ? ` (${esc(p.reference)})` : ""}</td></tr>
        ${familyLine}
      </tbody></table>
      <h4>Fee received</h4>
      ${received}
      ${otherItems}
      ${p.note ? `<p class="small"><b>Note:</b> ${esc(p.note)}</p>` : ""}
      <div class="print-sign"><span>Parent's signature</span><span>Received by: ${esc(p.received_by)}</span></div></div>`;
  }

  function showReceipt(r, opts = {}) {
    const remove = opts.onDelete
      ? `<button type="button" class="btn btn-light" id="deleteReceipt"><i class="fa fa-trash"></i> Delete</button>`
      : "";
    const m = modal(`Receipt ${r.payment.receipt_no}`, `${receiptHtml(r)}<div class="modal-actions">${remove}<button class="btn" id="printReceipt"><i class="fa fa-print"></i> Print</button></div>`, { wide: true });
    m.body.querySelector("#printReceipt").addEventListener("click", () => printDoc("Fee Receipt", receiptHtml(r)));
    if (opts.onDelete) {
      m.body.querySelector("#deleteReceipt").addEventListener("click", async () => {
        const no = r.payment.receipt_no || "this receipt";
        if (!confirm(`Delete receipt ${no}? The amount goes back to the student's dues.`)) return;
        if (await opts.onDelete()) m.close();
      });
    }
  }

  // =====================================================================
  // Holistic Progress Card
  // =====================================================================
  function progressCardHtml(d) {
    const s = d.student;
    const exams = d.results;
    const subjects = [...new Set(exams.flatMap((e) => e.subjects.map((x) => x.subject)))];
    const scholastic = subjects.length
      ? `<table class="table"><thead><tr><th>Subject</th>${exams.map((e) => `<th class="right">${esc(e.exam_name)}</th>`).join("")}</tr></thead><tbody>
        ${subjects.map((sub) => `<tr><td>${esc(sub)}</td>${exams.map((e) => {
          const x = e.subjects.find((y) => y.subject === sub);
          return `<td class="right">${x ? `${x.marks}/${x.max_marks} <b>${esc(x.grade)}</b>` : "-"}</td>`;
        }).join("")}</tr>`).join("")}</tbody>
        <tfoot><tr><td>Total / %</td>${exams.map((e) => `<td class="right">${e.total}/${e.max_total} (${e.percentage}%) ${esc(e.grade)}</td>`).join("")}</tr>
        <tr><td>Rank</td>${exams.map((e) => `<td class="right">${e.rank || "-"} / ${e.class_size}</td>`).join("")}</tr></tfoot></table>`
      : '<p class="muted">No exam results yet.</p>';
    const terms = d.co_scholastic.map((c) => c.term);
    const areas = [...new Set(d.co_scholastic.flatMap((c) => Object.keys(c.grades)))];
    const co = areas.length
      ? `<table class="table"><thead><tr><th>Area</th>${terms.map((t) => `<th class="right">${esc(t)}</th>`).join("")}</tr></thead><tbody>
        ${areas.map((a) => `<tr><td>${esc(a)}</td>${d.co_scholastic.map((c) => `<td class="right"><b>${esc(c.grades[a] || "-")}</b></td>`).join("")}</tr>`).join("")}</tbody></table>`
      : '<p class="muted">Co-scholastic grades not entered yet.</p>';
    const att = d.attendance;
    return `<div class="hpc">
      <h3 style="text-align:center;margin:0">HOLISTIC PROGRESS CARD</h3>
      <p style="text-align:center;margin:2px 0 12px">Academic Session ${esc(d.school.academic_year || "")}</p>
      <div class="hpc-top">${s.photo ? `<img src="${esc(UI.fileUrl(s.photo))}" class="hpc-photo" alt="">` : `<div class="hpc-photo">${esc(UI.initials(s.name))}</div>`}
        ${kv([["Name", s.name], ["Class", d.class_label], ["Roll No.", s.roll_no], ["Admission No.", s.admission_no], ["Date of Birth", fmtDate(s.dob)],
          ["Father", s.father_name], ["Mother", s.mother_name], ["Class Teacher", d.class_teacher]])}</div>
      <h4>Part A: Scholastic Areas</h4>${scholastic}
      <h4>Part B: Co-Scholastic Areas (Grades A / B / C)</h4>${co}
      <h4>Part C: Attendance</h4>
      <p>Working days: <b>${att.working_days}</b> &middot; Present: <b>${att.present}</b> &middot; Late: ${att.late} &middot; Half day: ${att.half_day} &middot; Absent: ${att.absent} &middot; Leave: ${att.leave} &middot; <b>${att.percentage}%</b></p>
      <h4>Part D: Teacher's Remarks</h4>
      ${d.remarks.length ? `<ul>${d.remarks.slice(0, 5).map((r) => `<li>${esc(r.text)} <span class="muted small">(${esc(r.teacher_name)}, ${fmtDate(r.date)})</span></li>`).join("")}</ul>` : '<p class="muted">-</p>'}
      <h4>Part E: Achievements</h4>
      ${d.achievements.length ? `<ul>${d.achievements.map((a) => `<li><b>${esc(a.title)}</b> <span class="muted small">${fmtDate(a.date)}</span></li>`).join("")}</ul>` : '<p class="muted">-</p>'}
      <p class="small muted">Grades: A1 91-100, A2 81-90, B1 71-80, B2 61-70, C1 51-60, C2 41-50, D 33-40, E below 33. Co-scholastic: A Outstanding, B Very good, C Fair.</p>
      <div class="print-sign"><span>Class Teacher</span><span>Parent</span><span>Principal</span></div></div>`;
  }

  async function showProgressCard(path) {
    const m = modal("Holistic Progress Card", UI.loading(), { wide: true });
    const load = async (session) => {
      try {
        const joiner = path.includes("?") ? "&" : "?";
        const d = await MPS.get(session ? `${path}${joiner}session=${encodeURIComponent(session)}` : path);
        const sessions = d.sessions || [];
        const picker = sessions.length > 1
          ? `<div class="toolbar"><label class="small">Session <select id="hpcSession">${sessions.map((s) => `<option value="${esc(s.session)}" ${s.session === d.session ? "selected" : ""}>${esc(s.session)} · ${esc(s.class_label)}</option>`).join("")}</select></label></div>`
          : "";
        m.body.innerHTML = `${picker}${progressCardHtml(d)}<div class="modal-actions"><button class="btn" id="printHpc"><i class="fa fa-print"></i> Print</button></div>`;
        const sel = m.body.querySelector("#hpcSession");
        if (sel) sel.addEventListener("change", () => load(sel.value));
        m.body.querySelector("#printHpc").addEventListener("click", () => printDoc("Progress Card", progressCardHtml(d)));
      } catch (e) {
        m.body.innerHTML = UI.errorBox(e.message);
      }
    };
    await load("");
  }

  // =====================================================================
  // Admit card
  // =====================================================================
  function admitCardHtml(s, exam, classLabel) {
    return `<div class="admit-card">
      <h3 style="text-align:center;margin:0 0 4px">ADMIT CARD</h3>
      <p style="text-align:center;margin:0 0 10px"><b>${esc(exam.name)}</b> (${fmtDate(exam.start_date)} to ${fmtDate(exam.end_date)})</p>
      <div class="hpc-top">${s.photo ? `<img src="${esc(UI.fileUrl(s.photo))}" class="hpc-photo" alt="">` : `<div class="hpc-photo">${esc(UI.initials(s.name))}</div>`}
        ${kv([["Name", s.name], ["Class", classLabel], ["Roll No.", s.roll_no], ["Admission No.", s.admission_no], ["Father", s.father_name]])}</div>
      ${table([{ label: "Date", render: (r) => `${fmtDate(r.date)} (${weekday(r.date).slice(0, 3)})` }, { label: "Subject", key: "subject" }, { label: "Time", key: "time" }], exam.schedule || [])}
      <p class="small">Bring this admit card to every exam. Reach school 15 minutes before the exam.</p>
      <div class="print-sign"><span>Student</span><span>Principal</span></div></div>`;
  }

  // =====================================================================
  // Gallery
  // =====================================================================
  async function gallery(view, ctx, opts = {}) {
    const { albums } = await MPS.get("/gallery");
    view.innerHTML = `${opts.manage ? '<div class="toolbar"><div></div><button class="btn" id="newAlbum"><i class="fa fa-plus"></i> New Album</button></div>' : ""}
      ${albums.length ? albums
        .map((a) => card(a.title, `<p class="muted small">${fmtDate(a.date)}${a.description ? " &middot; " + esc(a.description) : ""}</p>
          <div class="gallery-grid">${a.photos.map((p) => `<a href="${esc(UI.fileUrl(p))}" target="_blank" rel="noopener"><img src="${esc(UI.fileUrl(p))}" alt="" loading="lazy"></a>`).join("")}</div>
          ${a.link ? `<p style="margin-top:10px"><a class="btn btn-light btn-sm" href="${esc(a.link)}" target="_blank" rel="noopener"><i class="fa fa-youtube-play"></i> Watch / more photos</a></p>` : ""}`,
          { icon: "fa-picture-o", actions: opts.manage ? `<button class="btn btn-light btn-sm" data-del="${a.id}"><i class="fa fa-trash"></i></button>` : "" }))
        .join("") : card("Photo Gallery", empty("No albums yet.", "fa-picture-o"))}`;
    if (!opts.manage) return;
    view.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (confirm("Delete this album?") && (await run(() => MPS.del(`/principal/gallery/${b.dataset.del}`)))) gallery(view, ctx, opts);
      })
    );
    view.querySelector("#newAlbum").addEventListener("click", () => {
      let photos = [];
      const m = openForm({
        title: "New Album",
        intro: '<button type="button" class="btn btn-light btn-sm" id="pickPhotos"><i class="fa fa-upload"></i> Choose photos</button> <span id="photoCount" class="small muted">No photos selected</span>',
        fields: [
          { name: "title", label: "Title", required: true },
          { name: "date", label: "Date", type: "date", value: todayIso() },
          { name: "description", label: "Description", type: "textarea" },
          { name: "link", label: "YouTube / Google Drive link (optional)", type: "url" },
        ],
        submitLabel: "Publish",
        onSubmit: async (v) => {
          const r = await MPS.post("/principal/gallery", { ...v, photos });
          gallery(view, ctx, opts);
          return r;
        },
      });
      m.body.querySelector("#pickPhotos").addEventListener("click", async () => {
        try {
          photos = photos.concat(await UI.pickAndUpload({ accept: "image/*", multiple: true }));
          m.body.querySelector("#photoCount").textContent = `${photos.length} photo(s) uploaded`;
        } catch (e) {
          UI.toast(e.message, "error");
        }
      });
    });
  }

  // =====================================================================
  // WhatsApp connection, groups and message log (accountant)
  // =====================================================================
  const MODE_TEXT = {
    dry_run: "Dry run: messages are saved below but NOT sent. Set SCHOOL_WHATSAPP_MODE=test (to your own number) or live in docker-compose.",
    test: "Test mode: every message is delivered to the test number instead of parents / groups.",
    live: "Live: messages go to parents and class groups.",
  };

  function linkedGroupNames() {
    return MPS.get("/whatsapp/groups").then((d) => (d.groups || []).map((g) => (g.subject || "").trim()).filter(Boolean)).catch(() => []);
  }

  async function whatsappPage(view, ctx, filter = "") {
    const sortKey = whatsappPage.sortKey || "";
    const sortDir = whatsappPage.sortDir || "asc";
    const [s, o] = await Promise.all([MPS.get("/whatsapp/status"), MPS.get(`/whatsapp/outbox${filter ? `?purpose=${filter}` : ""}`)]);
    const messages = (o.messages || []).slice();
    if (sortKey === "status") {
      const rank = { failed: 0, queued: 1, sent: 2, dry_run: 3 };
      const dir = sortDir === "desc" ? -1 : 1;
      messages.sort((a, b) => dir * ((rank[a.status] ?? 9) - (rank[b.status] ?? 9)) || String(b.created_on || "").localeCompare(String(a.created_on || "")));
    }
    const failed = messages.filter((m) => m.status === "failed");
    const linked = s.connected;
    const principal = ctx.role === "principal" || ctx.role === "accountant";
    const alertBanner = s.alert
      ? `<p class="small" style="padding:10px 12px;border-radius:6px;background:${s.alert.level === "danger" ? "#fdecea" : "#fff8e1"};color:${s.alert.level === "danger" ? "var(--danger)" : "#8a6d00"}"><i class="fa fa-exclamation-triangle"></i> ${esc(s.alert.message)}</p>`
      : "";
    const statusBody = alertBanner + (linked
      ? `<p>${badge("Connected", "success")} Linked to <b>+${esc(s.number)}</b> ${s.name ? `(${esc(s.name)})` : ""}</p>
         ${principal ? '<button class="btn btn-light btn-sm" id="unlink"><i class="fa fa-chain-broken"></i> Unlink</button> <button class="btn btn-light btn-sm" id="groups"><i class="fa fa-users"></i> Check groups</button>' : ""}`
      : s.state === "offline"
        ? `<p>${badge("Offline", "danger")} The WhatsApp service is not running. Start it with <code>docker compose up -d</code>.</p>`
        : `<p>${badge(s.state === "qr" ? "Waiting for scan" : s.state, "warn")} Link the school WhatsApp number <b>${esc(s.school_number)}</b>:</p>
           ${s.state === "replaced" ? '<p class="small" style="color:var(--danger)">This login was opened on another computer or server. Close it there; the portal tries again every 5 minutes.</p>' : ""}
           ${s.error && s.state !== "qr" ? `<p class="small muted">Last reply from WhatsApp: ${esc(s.error)}${s.code ? ` (code ${esc(s.code)})` : ""}</p>` : ""}
           <ol class="small"><li>Open WhatsApp on that phone &gt; <b>Settings &gt; Linked devices &gt; Link a device</b></li><li>Scan this QR code (it refreshes every ~20 seconds)</li></ol>
           ${s.qr ? `<img src="${s.qr}" alt="WhatsApp QR" class="qr-box">` : '<p class="muted">QR code is loading... click Refresh.</p>'}
           <div class="btn-group" style="margin-top:10px"><button class="btn btn-light btn-sm" id="refresh"><i class="fa fa-refresh"></i> Refresh</button>
           ${principal ? '<button class="btn btn-light btn-sm" id="pair"><i class="fa fa-mobile"></i> Link with phone number instead</button>' : ""}</div>`);
    view.innerHTML = `
      <div class="grid grid-2">
        ${card("WhatsApp Connection", statusBody, { icon: "fa-whatsapp" })}
        ${card("Sending Mode", `<p>${badge(s.mode)} ${esc(MODE_TEXT[s.mode] || "")}</p>${s.mode === "test" ? `<p class="small">Test number: +${esc(s.test_number)}</p>` : ""}
          <p class="small muted">Messages: ${Object.entries(s.counts).map(([k, v]) => `${esc(k)} ${v}`).join(" &middot; ") || "none yet"}</p>
          <button class="btn btn-sm" id="testMsg"><i class="fa fa-paper-plane"></i> Send test message</button>`, { icon: "fa-sliders" })}
      </div>
      ${card("Class WhatsApp Groups", `<p class="small muted" style="padding:12px 18px 0">Homework goes to the class group. The school number must be a member of each group.</p>
        ${table([
          { label: "Class", key: "label" },
          { label: "WhatsApp group name", render: (c) => (c.group ? `<b>${esc(c.group)}</b>` : badge("Not set", "danger")) },
          { label: "", className: "right nowrap", render: (c) => (c.group
            ? `<button class="btn btn-light btn-sm" data-class-group="${esc(c.id)}"><i class="fa fa-pencil"></i></button>`
            : `<button class="btn btn-sm" data-class-group="${esc(c.id)}"><i class="fa fa-plus"></i> Add</button>`) },
        ], s.class_groups)}`,
        { icon: "fa-users", flush: true })}
      ${card("Other WhatsApp Groups", `<p class="small muted" style="padding:12px 18px 0">School-wide groups. The school number must be a member of each group.</p>
        ${table([
          { label: "Group", key: "label" },
          { label: "WhatsApp group name", render: (g) => (g.group ? `<b>${esc(g.group)}</b>` : badge("Not set", "danger")) },
          { label: "Used for", key: "used_for" },
          { label: "", className: "right nowrap", render: (g) => `${g.group
            ? `<button class="btn btn-light btn-sm" data-other-group="${esc(g.id)}" title="Edit"><i class="fa fa-pencil"></i></button>`
            : `<button class="btn btn-sm" data-other-group="${esc(g.id)}"><i class="fa fa-plus"></i> Add</button>`}${g.fixed ? "" : ` <button class="btn btn-light btn-sm" data-other-del="${esc(g.id)}" title="Remove"><i class="fa fa-trash"></i></button>`}` },
        ], s.other_groups || [])}`,
        { icon: "fa-users", flush: true, actions: `<button class="btn btn-sm" id="addOtherGroup"><i class="fa fa-plus"></i> Add</button>` })}
      ${card("Message Log", `<div style="padding:12px 18px 0" class="filters"><select id="purpose"><option value="">All messages</option>
        ${["student_absent", "diary", "fee_notice", "fee_reminder", "fee_overdue", "fee_receipt", "expense", "notice", "test"].map((p) => `<option ${p === filter ? "selected" : ""}>${p}</option>`).join("")}</select></div>
        ${table([
          { label: "Time", render: (m) => fmtDateTime(m.created_on), className: "nowrap" },
          { label: "To", render: (m) => `${m.kind === "group" ? '<i class="fa fa-users"></i> ' : ""}<b>${esc(m.to_label || "")}</b><div class="small muted">${esc(m.kind === "group" ? "group" : "+" + m.to)}</div>` },
          { label: "Type", render: (m) => badge(m.purpose, "neutral") },
          { label: "Message", render: (m) => `<div class="small pre" style="max-width:420px;max-height:90px;overflow:auto">${esc(m.text)}</div>` },
          { label: "Status", sort: "status", render: (m) => badge(m.status) + (m.error ? `<div class="small" style="color:var(--danger)">${esc(m.error)}</div>` : "") },
          { label: "", render: (m) => (m.status === "failed" ? `<button class="btn btn-light btn-sm" data-retry="${m.id}">Retry</button>` : "") },
        ], messages, { empty: "No WhatsApp messages yet.", emptyIcon: "fa-whatsapp", sort: { key: sortKey, dir: sortDir } })}`, { icon: "fa-list", flush: true, actions: `${failed.length ? `<button type="button" class="btn btn-sm" id="retryFailed"><i class="fa fa-repeat"></i> Retry failed (${failed.length})</button> ` : ""}<button type="button" class="btn btn-light btn-sm" id="refreshLog"><i class="fa fa-refresh"></i> Refresh</button>` })}`;

    const reload = () => whatsappPage(view, ctx, filter);
    const on = (id, fn) => view.querySelector(id) && view.querySelector(id).addEventListener("click", fn);
    on("#refresh", reload);
    on("#refreshLog", reload);
    on("#unlink", async () => confirm("Unlink WhatsApp from the portal?") && (await run(() => MPS.post("/whatsapp/logout"))) && reload());
    on("#groups", async () => {
      try {
        const { groups } = await MPS.get("/whatsapp/groups");
        modal("Groups of the school number", table([{ label: "Group name", key: "subject" }, { label: "Members", key: "size" }], groups, { empty: "The number is not in any group." }));
      } catch (e) {
        UI.toast(e.message, "error");
      }
    });
    on("#pair", async () => {
      try {
        const r = await MPS.post("/whatsapp/pair", {});
        modal("Link with phone number", `<p>On the phone with WhatsApp ${esc(s.school_number)}: <b>Settings &gt; Linked devices &gt; Link a device &gt; Link with phone number instead</b>, then enter:</p><p class="pair-code">${esc(r.code)}</p>`);
      } catch (e) {
        UI.toast(e.message, "error");
      }
    });
    on("#testMsg", () =>
      openForm({
        title: "Send test WhatsApp",
        fields: [
          { name: "number", label: "Mobile number", type: "mobile", required: true, value: s.school_number },
          { name: "text", label: "Message", type: "textarea", value: `Test message from ${ctx.school.name || "the school"} portal.` },
        ],
        submitLabel: "Send",
        onSubmit: async (v) => {
          const r = await MPS.post("/whatsapp/test", v);
          reload();
          return r;
        },
      })
    );
    const groupNames = linkedGroupNames();
    const groupField = (value, required) => `<div class="field"><label for="f_group">WhatsApp group name</label>
      <input id="f_group" name="group" maxlength="100" placeholder="exact group name" value="${esc(value || "")}" list="waGroupNames" ${required ? "required" : ""}>
      <datalist id="waGroupNames"></datalist>
      <div class="field-hint">Exact name in WhatsApp. The school number must be a member of the group.</div></div>`;
    const textField = (name, label, value, required) => `<div class="field"><label for="f_${name}">${esc(label)}</label>
      <input id="f_${name}" name="${name}" maxlength="160" value="${esc(value || "")}" ${required ? "required" : ""}></div>`;
    const openGroupForm = (title, bodyHtml, onSubmit) => {
      const m = modal(title, `<form>${bodyHtml}<div class="form-error" hidden></div>
        <div class="modal-actions"><button type="button" class="btn btn-light" data-close>Cancel</button>
        <button type="submit" class="btn">Save</button></div></form>`);
      const form = m.body.querySelector("form");
      const errorEl = form.querySelector(".form-error");
      groupNames.then((names) => {
        const list = form.querySelector("#waGroupNames");
        if (list) list.innerHTML = names.map((n) => `<option value="${esc(n)}"></option>`).join("");
      });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        errorEl.hidden = true;
        try {
          const result = await onSubmit(form);
          m.close();
          if (result && result.message) UI.toast(result.message);
          reload();
        } catch (err) {
          errorEl.textContent = err.message;
          errorEl.hidden = false;
          submit.disabled = false;
        }
      });
      const first = form.querySelector("input");
      if (first) first.focus();
    };
    view.querySelectorAll("[data-class-group]").forEach((b) => b.addEventListener("click", () => {
      const row = (s.class_groups || []).find((c) => c.id === b.dataset.classGroup);
      if (!row) return;
      openGroupForm(row.group ? "Edit class WhatsApp group" : "Add class WhatsApp group",
        `<p class="small" style="margin-top:0"><span>Class</span>: <b>${esc(row.label)}</b></p>${groupField(row.group, !row.group)}`,
        (form) => MPS.post(`/whatsapp/class-groups/${row.id}`, { group: form.group.value.trim() }));
    }));
    on("#addOtherGroup", () => openGroupForm("Add WhatsApp group",
      `${textField("label", "Name", "", true)}${groupField("", true)}${textField("used_for", "Used for", "", false)}`,
      (form) => MPS.post("/whatsapp/other-groups", { label: form.label.value.trim(), group: form.group.value.trim(), used_for: form.used_for.value.trim() })));
    view.querySelectorAll("[data-other-group]").forEach((b) => b.addEventListener("click", () => {
      const row = (s.other_groups || []).find((g) => g.id === b.dataset.otherGroup);
      if (!row) return;
      const fields = row.fixed
        ? `<p class="small" style="margin-top:0"><b>${esc(row.label)}</b>${row.used_for ? ` · ${esc(row.used_for)}` : ""}</p>${groupField(row.group, !row.group)}`
        : `${textField("label", "Name", row.label, true)}${groupField(row.group, !row.group)}${textField("used_for", "Used for", row.used_for, false)}`;
      openGroupForm(row.group ? "Edit WhatsApp group" : "Add WhatsApp group", fields,
        (form) => MPS.post("/whatsapp/other-groups", {
          id: row.id,
          label: form.label ? form.label.value.trim() : row.label,
          group: form.group.value.trim(),
          used_for: form.used_for ? form.used_for.value.trim() : row.used_for,
        }));
    }));
    view.querySelectorAll("[data-other-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Remove this WhatsApp group?")) return;
      if (await run(() => MPS.del(`/whatsapp/other-groups/${b.dataset.otherDel}`))) reload();
    }));
    view.querySelector("#purpose").addEventListener("change", (e) => whatsappPage(view, ctx, e.target.value));
    view.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      if (whatsappPage.sortKey === key) whatsappPage.sortDir = whatsappPage.sortDir === "asc" ? "desc" : "asc";
      else {
        whatsappPage.sortKey = key;
        whatsappPage.sortDir = "asc";
      }
      reload();
    }));
    view.querySelectorAll("[data-retry]").forEach((b) => b.addEventListener("click", async () => (await run(() => MPS.post(`/whatsapp/retry/${b.dataset.retry}`))) && reload()));
    on("#retryFailed", async () => {
      if (!confirm(`Retry ${failed.length} failed message(s)?`)) return;
      let ok = 0;
      let bad = 0;
      for (const m of failed) {
        try {
          await MPS.post(`/whatsapp/retry/${m.id}`);
          ok += 1;
        } catch (e) {
          bad += 1;
        }
      }
      UI.toast(bad ? `${ok} queued, ${bad} could not be retried` : `${ok} message(s) queued again`);
      reload();
    });
    const waiting = linked && (o.messages || []).some((m) => m.status === "queued");
    if (waiting || (!linked && s.state !== "offline")) {
      clearTimeout(whatsappPage.timer);
      whatsappPage.timer = setTimeout(() => document.body.contains(view) && reload(), waiting ? 3000 : 20000);
    }
  }

  // =====================================================================
  // Attendance report for a class (teacher / principal)
  // =====================================================================
  async function attendanceReport(view, ctx, state = {}) {
    const { classes } = await MPS.get("/classes");
    const office = ctx.role === "principal" || ctx.role === "accountant";
    const day = state.date || todayIso();
    const classId = state.classId != null
      ? state.classId
      : (office ? "" : (ctx.user.class_teacher_of || (classes[0] && classes[0].id) || ""));
    const q = new URLSearchParams(state.month ? { month: state.month } : { date: day });
    if (classId) q.set("class_id", classId);
    const d = await MPS.get(`/attendance/report?${q}`);
    const allClasses = !classId;
    const option = (value, label, picked) => `<option value="${value}" ${value === picked ? "selected" : ""}>${esc(label)}</option>`;
    const statusTone = (s) => ({ P: "success", LT: "warn", HD: "warn", A: "danger", L: "neutral" }[s] || "warn");
    const monthLabel = state.month === "all" ? "All months" : state.month ? fmtMonth(state.month) : fmtDate(d.date);
    const title = `${d.class_label} · ${monthLabel}`;
    let sortKey = "";
    let sortDir = "asc";
    let absentDays = String(state.absentDays || "").replace(/\D/g, "").slice(0, 2);
    const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" });
    const minDays = () => {
      const n = parseInt(absentDays, 10);
      return Number.isFinite(n) && n > 0 ? n : 0;
    };
    const sortedStudents = () => {
      const least = minDays();
      const list = d.students.filter((s) => !least || (Number(s.absent_streak) || 0) >= least);
      if (sortKey !== "percentage") return list;
      const dir = sortDir === "desc" ? -1 : 1;
      list.sort((a, b) => dir * ((Number(a.percentage) || 0) - (Number(b.percentage) || 0)) || byName(a, b));
      return list;
    };
    const hintHtml = () => {
      const least = minDays();
      if (least) {
        const count = d.students.filter((s) => (Number(s.absent_streak) || 0) >= least).length;
        return count
          ? badge(`${count} absent for ${least}+ days in a row`, "danger")
          : badge(`None absent for ${least} days in a row`, "success");
      }
      if (state.month) {
        const low = d.students.filter((s) => s.working_days && s.percentage < 75).length;
        return low ? badge(`${low} student(s) below 75%`, "danger") : badge("All students above 75%", "success");
      }
      return d.summary ? badge(d.summary, "neutral") : "";
    };
    const streakColumn = () => (minDays()
      ? [{ label: "Continuous absent", className: "right", render: (s) => `<b>${s.absent_streak || 0}</b>` }]
      : []);
    const columns = () => (state.month
      ? [
          ...(allClasses ? [{ label: "Class", render: (s) => esc(s.class_label) }] : []),
          { label: "Roll", key: "roll_no" },
          { label: "Student", render: (s) => `<b>${esc(s.name)}</b>` },
          { label: "Days", key: "working_days", className: "right" },
          { label: "Present on Time", key: "present", className: "right" },
          { label: "Late", key: "late", className: "right" },
          { label: "Absent", key: "absent", className: "right" },
          { label: "Half day", key: "half_day", className: "right" },
          { label: "Leave", key: "leave", className: "right" },
          { label: "Not marked", render: (s) => (s.not_marked ? `<b style="color:var(--danger)">${s.not_marked}</b>` : "0"), className: "right" },
          ...streakColumn(),
          { label: "Attendance", sort: "percentage", render: (s) => `<div style="min-width:120px"><b>${s.percentage}%</b>${UI.progress(s.percentage)}</div>` },
        ]
      : [
          ...(allClasses ? [{ label: "Class", render: (s) => esc(s.class_label) }] : []),
          { label: "Roll", key: "roll_no" },
          { label: "Student", render: (s) => `<b>${esc(s.name)}</b>` },
          { label: "Status", render: (s) => (s.status ? badge(CODE_LABEL[s.status] || s.status, statusTone(s.status)) : badge("Not marked", "warn")) },
          ...streakColumn(),
        ]);
    const bindSort = () => {
      view.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) sortDir = sortDir === "asc" ? "desc" : "asc";
        else {
          sortKey = key;
          sortDir = "desc";
        }
        fillTable();
      }));
    };
    const fillTable = () => {
      const least = minDays();
      view.querySelector("#hint").innerHTML = hintHtml();
      view.querySelector("#reportCard").innerHTML = card(
        title,
        table(columns(), sortedStudents(), {
          empty: least ? "No student has been absent that many days in a row." : "No students to show.",
          sort: { key: sortKey, dir: sortDir },
        }),
        { icon: "fa-bar-chart", flush: true }
      );
      bindSort();
    };
    view.innerHTML = `
      <div class="toolbar"><div class="filters">
        <select id="month"><option value="">Single day</option>${option("all", "All months", state.month)}${d.months.map((m) => option(m, fmtMonth(m), state.month)).join("")}</select>
        ${state.month ? "" : `<input type="date" id="day" value="${day}" max="${todayIso()}">`}
        <select id="cls"><option value="">All classes</option>${classes.map((c) => option(c.id, c.label, classId)).join("")}</select>
        <label for="absentDays">Absent for continuous days</label>
        <input id="absentDays" type="number" min="1" max="99" inputmode="numeric" placeholder="days" value="${esc(absentDays)}" style="width:5rem">
      </div><span id="hint"></span></div>
      <div id="reportCard"></div>`;
    const reload = (change) => UI.runScreen(view, () => attendanceReport(view, ctx, { ...state, date: day, classId, absentDays, ...change }));
    view.querySelector("#month").addEventListener("change", (e) => reload({ month: e.target.value, date: e.target.value ? undefined : day }));
    view.querySelector("#day")?.addEventListener("change", (e) => reload({ date: e.target.value, month: "" }));
    view.querySelector("#cls").addEventListener("change", (e) => reload({ classId: e.target.value }));
    view.querySelector("#absentDays").addEventListener("input", (e) => {
      absentDays = e.target.value.replace(/\D/g, "").slice(0, 2);
      fillTable();
    });
    fillTable();
  }

  // ---------- Office staff accounts (admin -> accountants, accountant -> principals) ----------
  /**
   * opts: { title, noun, icon, rows, defaultPassword, extraFields, extraColumns,
   *         create(values), update(row, values), resetPassword(row), remove(row), reload() }
   */
  function admissionSuffix(record) {
    if (record && record.admission_number) return record.admission_number;
    const id = String((record && (record.employee_id || record.admission_no)) || "");
    const dated = id.match(/[STPA](\d{4})(\d{3,})$/);
    if (dated) return dated[2];
    const plain = id.match(/[STPA](\d{3,})$/);
    if (plain) return plain[1];
    const tail = id.match(/(\d{3})$/);
    return tail ? tail[1] : "";
  }

  function staffAccounts(view, opts) {
    const FORM = (s) => {
      const isNew = !s.employee_id && !s.id;
      return [
      { name: "photo", label: "Photo", type: "photo", value: s.photo },
      ...(opts.extraFields ? opts.extraFields(s) : []),
      { name: "name", label: "Name", required: true, value: s.name, person: true, title: "Name cannot contain a number" },
      { name: "admission_number", label: "Admission No.", required: true, value: admissionSuffix(s) || (isNew ? (opts.nextAdmissionNumber || "") : ""), hint: "Last digits of the User ID, such as 001", pattern: "[0-9]{1,12}", inputmode: "numeric", maxlength: 12, title: "Admission No. must be a number such as 001 or 002" },
      { name: "admission_date", label: "Date of Admission", type: "date", required: true, min: UI.admissionDate.min, max: UI.admissionDate.max, value: s.admission_date || (isNew ? todayIso() : "") },
      { name: "designation", label: "Designation", value: s.designation || opts.noun },
      { name: "phone", label: "Mobile", type: "mobile", required: true, value: s.phone },
      { name: "email", label: "Email", type: "email", pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "Enter a valid email address", value: s.email },
    ];
    };
    view.innerHTML = card(`${opts.title} (${opts.rows.length})`, table(
      [
        { label: opts.noun, render: (s) => `<div class="who"><div class="avatar">${avatar(s.name, s.photo)}</div><div><b>${esc(s.name)}</b>${s.active === false ? ` ${badge("Inactive", "neutral")}` : ""}<div class="small muted">${esc(s.employee_id)} &middot; ${esc(s.designation || "")}</div></div></div>` },
        ...(opts.extraColumns || []),
        { label: "Mobile", key: "phone" },
        { label: "Email", key: "email" },
        { label: "", className: "right nowrap", render: (s) => `<button class="btn btn-light btn-sm" data-edit="${esc(s.key || s.id)}" title="Edit"><i class="fa fa-pencil"></i></button>${opts.rowActions ? ` <button class="btn btn-light btn-sm" data-left="${esc(s.key || s.id)}" title="Left school"><i class="fa fa-sign-out"></i></button> <button class="btn btn-light btn-sm" data-del="${esc(s.key || s.id)}" title="Delete"><i class="fa fa-trash"></i></button>` : ""}` },
      ],
      opts.rows,
      { empty: `No ${opts.noun.toLowerCase()} added yet.` }
    ), { icon: opts.icon, flush: true, actions: `<button class="btn btn-sm" id="addStaff"><i class="fa fa-user-plus"></i> Add ${esc(opts.noun)}</button>` });

    view.querySelector("#addStaff").addEventListener("click", () => openForm({
      title: `Add ${opts.noun}`,
      loginPreview: {
        letter: opts.idLetter,
        password: opts.defaultPassword,
        suggest: true,
        nextNumber: opts.nextAdmissionNumber || "",
        nextBySchool: opts.nextBySchool,
        code: opts.schoolCode || ((MPS.session().school || {}).code) || ((MPS.session().school || {}).short_name) || "",
        schoolField: opts.schoolField,
      },
      admissionCheck: {
        usedNumbers: opts.usedAdmissionNumbers || [],
        usedBySchool: opts.usedBySchool,
        schoolField: opts.schoolField,
        who: String(opts.noun || "").toLowerCase(),
      },
      fields: FORM({}), submitLabel: "Add",
      onSubmit: async (v) => { const r = await opts.create(v); opts.reload(); return r; },
    }));
    view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      UI.buttonBusy(b, () => {
      const s = opts.rows.find((x) => String(x.key || x.id) === b.dataset.edit);
      const m = openForm({
        title: `Edit ${s.name}`,
        intro: `Login ID: <b>${esc(s.employee_id)}</b>`,
        admissionCheck: {
          usedNumbers: (opts.usedBySchool && s.school_id && opts.usedBySchool[s.school_id]) || opts.usedAdmissionNumbers || [],
          who: String(opts.noun || "").toLowerCase(),
          allow: { number: admissionSuffix(s) },
        },
        fields: [...FORM(s).filter((f) => !f.createOnly), { name: "active", label: "Status", type: "select", options: [{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }], value: String(s.active !== false) }],
        onSubmit: async (v) => { const r = await opts.update(s, v); opts.reload(); return r; },
      });
      const actions = m.body.querySelector(".modal-actions");
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "btn btn-light btn-sm";
      reset.textContent = "Reset password";
      reset.addEventListener("click", () => confirm(`Reset password to ${opts.defaultPassword}?`) && run(() => opts.resetPassword(s)));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-danger btn-sm";
      remove.textContent = "Remove";
      remove.addEventListener("click", async () => {
        if (!confirm(`Remove ${s.name} (${s.employee_id})? They will no longer be able to log in.`)) return;
        if (await run(() => opts.remove(s))) { m.close(); opts.reload(); }
      });
      actions.prepend(reset);
      actions.prepend(remove);
      });
    }));
    if (opts.rowActions) {
      const who = String(opts.noun || "person").toLowerCase();
      view.querySelectorAll("[data-left]").forEach((b) => b.addEventListener("click", async () => {
        const s = opts.rows.find((x) => String(x.key || x.id) === b.dataset.left);
        if (!s || !confirm(`Mark this ${who} as left school?`)) return;
        if (await run(() => opts.update(s, { active: "false" }))) opts.reload();
      }));
      view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
        const s = opts.rows.find((x) => String(x.key || x.id) === b.dataset.del);
        if (!s || !confirm(`Delete this ${who}? All data for this ${who} will be deleted.`)) return;
        if (await run(() => opts.remove(s))) opts.reload();
      }));
    }
  }

  const CHANGE_LABEL = { phone: "Mobile", email: "Email", address: "Address" };
  const ROLE_TITLE = { teacher: "Teacher", principal: "Principal", accountant: "Accountant" };

  async function myProfile(view, ctx) {
    const d = await MPS.get("/me/profile");
    const u = d.user;
    const title = ROLE_TITLE[d.role] || "Staff";
    const pending = d.pending_requests.length
      ? `<div class="form-ok" style="margin-top:14px">Update request pending with the office: ${d.pending_requests
          .map((r) => Object.entries(r.changes).map(([k, v]) => `${esc(CHANGE_LABEL[k] || k)} → ${esc(v)}`).join(", "))
          .join("; ")}</div>`
      : "";
    const rows = [
      ["Name", u.name],
      ["Employee ID", u.employee_id],
      ["Designation", u.designation || title],
    ];
    if (u.qualification) rows.push(["Qualification", u.qualification]);
    if (u.subjects && u.subjects.length) rows.push(["Subjects", u.subjects.join(", ")]);
    if (u.joining_date) rows.push(["Joining Date", fmtDate(u.joining_date)]);
    else if (u.admission_date) rows.push(["Date of Admission", fmtDate(u.admission_date)]);
    if (u.dob) rows.push(["Date of Birth", fmtDate(u.dob)]);
    if (u.gender) rows.push(["Gender", u.gender]);
    if (u.blood_group) rows.push(["Blood Group", u.blood_group]);
    view.innerHTML = `
      ${card("Photo", `<div style="display:flex;gap:16px;align-items:center"><div class="avatar" style="width:84px;height:84px;font-size:28px">${avatar(u.name, u.photo)}</div>
        <button class="btn btn-light btn-sm" id="photoBtn"><i class="fa fa-camera"></i> ${u.photo ? "Change" : "Upload"} photo</button></div>`, { icon: "fa-camera" })}
      ${card(`${title} Details`, kv(rows), { icon: "fa-user" })}
      ${card("Contact", kv([
        ["Mobile", u.phone], ["Email", u.email], ["Address", u.address],
      ]) + pending, { icon: "fa-home", actions: '<button class="btn btn-sm" id="editBtn"><i class="fa fa-pencil"></i> Request Update</button>' })}`;
    view.querySelector("#photoBtn").addEventListener("click", async () => {
      try {
        const [file] = await UI.pickAndUpload({ accept: "image/png,image/jpeg,image/webp", icon: true });
        if (!file) return;
        await run(() => MPS.post("/me/photo", { file }));
        MPS.saveSession({ ...MPS.session(), user: { ...MPS.session().user, photo: file } });
        location.reload();
      } catch (e) {
        UI.toast(e.message, "error");
      }
    });
    view.querySelector("#editBtn").addEventListener("click", (e) =>
      UI.buttonBusy(e.currentTarget, () => openForm({
        title: "Request Contact Update",
        intro: "The school office will verify and update your record.",
        fields: [
          { name: "phone", label: "Mobile", type: "mobile", required: true, value: u.phone },
          { name: "email", label: "Email", type: "email", pattern: "[^@\\s]+@[^@\\s]+\\.[^@\\s]+", title: "Enter a valid email address", value: u.email },
          { name: "address", label: "Address", type: "textarea", value: u.address },
        ],
        submitLabel: "Send Request",
        onSubmit: async (v) => {
          const r = await MPS.post("/me/profile/update-request", v);
          ctx.refresh();
          return r;
        },
      }))
    );
  }

  async function complaints(view) {
    const d = await MPS.get("/complaints");
    view.innerHTML = card("Complains", table([
      { label: "Student", render: (r) => `<b>${esc(r.student_name)}</b><div class="small muted">${esc(r.class_label || "-")} · ${fmtDate(r.date)} · ${esc(r.category)}</div>` },
      { label: "Complaint", render: (r) => esc(r.description) },
      { label: "Status", render: (r) => badge(r.status) + (r.response ? `<div class="small muted">${esc(r.response)}</div>` : "") },
      { label: "", className: "right", render: (r) => (r.status === "Pending" ? `<button class="btn btn-sm" data-reply="${r.id}">Respond</button>` : "") },
    ], d.complaints, { empty: "No complaints.", emptyIcon: "fa-comments-o" }), { icon: "fa-comments-o", flush: true });
    view.querySelectorAll("[data-reply]").forEach((b) => b.addEventListener("click", () => openForm({
      title: "Respond to complaint",
      fields: [{ name: "response", label: "Response", type: "textarea", required: true }],
      submitLabel: "Send",
      onSubmit: async (v) => {
        const r = await MPS.post(`/complaints/${b.dataset.reply}`, v);
        complaints(view);
        return r;
      },
    })));
  }

  const studentPhoto = (s) => ({ name: "photo", label: "Photo", type: "photo", value: s.photo });

  function siblingField(s, d) {
    const options = [{ value: "", label: "Unknown" }, { value: "yes", label: "Yes" }];
    (d.sibling_options || []).forEach((row) => {
      if (!s || row.id !== s.id) options.push({ value: row.id, label: row.label });
    });
    if (s && s.sibling_of && !options.some((row) => row.value === s.sibling_of)) options.push({ value: s.sibling_of, label: "Sibling" });
    const value = s && s.sibling_of ? s.sibling_of : s && s.has_siblings ? "yes" : "";
    return {
      name: "sibling_of", label: "Sibling of", type: "select", options, value,
      hint: "Leave Unknown to match the same father and address. A match is saved as Yes.",
    };
  }

  function siblingButtons(siblings) {
    return (siblings || []).map((sib) => `<button type="button" class="btn" data-sibling="${esc(sib.id)}"><i class="fa fa-users"></i> Sibling <span>${esc(sib.name)}</span></button>`).join(" ");
  }

  const STUDENT_FORM = (s, d) => {
    const suggested = s.id ? "" : ((d && d.next_admission_number) || "001");
    return [
      studentPhoto(s),
      { name: "name", label: "Student name", required: true, value: s.name, person: true, title: "Name cannot contain a number" },
      { name: "designation", label: "Designation", value: s.designation || "Student" },
      { name: "admission_number", label: "Admission No.", required: true, value: admissionSuffix(s) || suggested, hint: "The number and the year, such as 0012026", pattern: "[0-9]{1,12}", inputmode: "numeric", maxlength: 12, title: "Admission No. must be a number such as 0012026" },
      { name: "admission_date", label: "Date of Admission", type: "date", required: true, min: UI.admissionDate.min, max: UI.admissionDate.max, value: s.admission_date || (s.id ? "" : todayIso()) },
      { name: "class_id", label: "Class", type: "select", required: true, options: d.classes.map((c) => ({ value: c.id, label: c.label })), value: s.class_id, hint: s.id ? "Changing class updates unpaid tuition to that class fee. A sibling in a different class is charged their own class fee, and both show the same due." : "" },
      { name: "fee_rebate", label: "Monthly fee rebate (Rs)", type: "number", min: 0, value: s.fee_rebate || 0, hint: "Taken off this student's class fee. Leave 0 to charge the full class fee. A father with 3 or more children gets Rs 100 on each child when this is left at 0. Siblings in the same class share one fee, and each child's own rebate is taken off that fee." },
      { name: "roll_no", label: "Roll No.", type: "number", value: s.roll_no },
      { name: "gender", label: "Gender", type: "select", options: ["", "Male", "Female"], value: s.gender },
      { name: "dob", label: "Date of birth", type: "date", value: s.dob },
      { name: "father_name", label: "Father's name", required: true, value: s.father_name, person: true, title: "Name cannot contain a number" },
      { name: "father_phone", label: "Father's mobile (WhatsApp)", type: "mobile", required: true, value: s.father_phone },
      siblingField(s, d),
      { name: "mother_name", label: "Mother's name", value: s.mother_name, person: true, title: "Name cannot contain a number" },
      { name: "mother_phone", label: "Mother's mobile (WhatsApp)", type: "mobile", value: s.mother_phone },
      { name: "phone", label: "Parent / guardian mobile", type: "mobile", value: s.phone },
      { name: "address", label: "Address", type: "textarea", value: s.address },
      { name: "transport_route_id", label: "Transport", type: "select", options: [{ value: "", label: "Own transport" }, ...d.routes.map((r) => ({ value: r.id, label: r.label }))], value: s.transport_route_id || "" },
      { name: "blood_group", label: "Blood group", value: s.blood_group },
    ];
  };

  async function peopleStudents(view, ctx, state = {}) {
    if (!state.classId && !state.q) return studentTiles(view, ctx);
    return studentList(view, ctx, state);
  }

  async function studentTiles(view, ctx) {
    const d = await MPS.get("/principal/students");
    view.innerHTML = `<div class="toolbar"><div class="filters">
        <input id="q" placeholder="Search name / admission / father / mobile" style="min-width:240px"></div>
        <div class="btn-group"><button class="btn" id="add"><i class="fa fa-user-plus"></i> New Admission</button></div></div>
      <div class="class-tiles">${d.classes.map((c) => `<button type="button" class="class-tile" data-class="${c.id}"><b>${esc(c.label)}</b><span>${c.student_count} students</span></button>`).join("")}</div>`;
    view.querySelectorAll("[data-class]").forEach((b) => b.addEventListener("click", () => {
      UI.runScreen(view, () => peopleStudents(view, ctx, { classId: b.dataset.class }));
    }));
    let timer;
    view.querySelector("#q").addEventListener("input", (e) => {
      clearTimeout(timer);
      const value = e.target.value.trim();
      timer = setTimeout(() => {
        if (value.length >= 2) peopleStudents(view, ctx, { q: value });
      }, 400);
    });
    view.querySelector("#add").addEventListener("click", () => openAdmission(view, ctx, {}, d, null));
  }

  async function openAdmission(view, ctx, state, d, student, reload) {
    const meta = await MPS.get("/principal/students?admissions=1");
    const formD = { ...d, ...meta };
    const s = student || { class_id: state.classId };
    const m = openForm({
      title: student ? `Edit ${student.name}` : "New Admission",
      loginPreview: student ? null : {
        letter: "S", password: "s@123", withYear: true, suggest: true,
        nextNumber: meta.next_admission_number || "0012026",
        nextByYear: meta.next_admission_by_year || null,
        code: (ctx.school && (ctx.school.code || ctx.school.short_name)) || "",
      },
      admissionCheck: { usedNumbers: meta.used_admission_numbers || [], who: "student", allow: student ? { number: admissionSuffix(student) } : null },
      fields: student
        ? [...STUDENT_FORM(student, formD), { name: "active", label: "Status", type: "select", options: [{ value: "true", label: "Active" }, { value: "false", label: "Left school (inactive)" }], value: String(student.active !== false) }]
        : STUDENT_FORM(s, formD),
      submitLabel: student ? "Save" : "Add Student",
      onSubmit: async (v) => {
        const r = student ? await MPS.post(`/principal/students/${student.id}`, v) : await MPS.post("/principal/students", v);
        if (reload) reload();
        else peopleStudents(view, ctx, state);
        return r;
      },
    });
    if (!student) return;
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-light btn-sm";
    reset.textContent = "Reset password";
    reset.addEventListener("click", () => confirm("Reset password to s@123?") && run(() => MPS.post(`/principal/users/student/${student.id}/reset-password`)));
    m.body.querySelector(".modal-actions").prepend(reset);
  }

  async function studentList(view, ctx, state = {}) {
    const q = new URLSearchParams();
    if (state.classId) q.set("class_id", state.classId);
    if (state.q) q.set("q", state.q);
    const d = await MPS.get(`/principal/students?${q}`);
    let sortKey = "";
    let sortDir = "asc";
    const byName = (a, b) => (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base", numeric: true });
    const rollValue = (s) => {
      if (s.roll_no === null || s.roll_no === undefined || s.roll_no === "") return null;
      const n = Number(s.roll_no);
      return Number.isFinite(n) ? n : null;
    };

    function sortedStudents() {
      const list = d.students.slice();
      const dir = sortDir === "desc" ? -1 : 1;
      if (sortKey === "roll") {
        list.sort((a, b) => {
          const ar = rollValue(a);
          const br = rollValue(b);
          if (ar === null && br === null) return byName(a, b);
          if (ar === null) return 1;
          if (br === null) return -1;
          return dir * (ar - br) || byName(a, b);
        });
      } else if (sortKey === "name") {
        list.sort((a, b) => dir * byName(a, b) || ((rollValue(a) ?? 0) - (rollValue(b) ?? 0)));
      }
      return list;
    }

    function paint() {
      const title = state.q ? `Search · ${d.students.length}` : `${(d.classes.find((c) => c.id === state.classId) || {}).label || "Class"} · ${d.students.length}`;
      view.innerHTML = `<div class="toolbar"><div class="filters">
        <button class="btn btn-light btn-sm" id="back"><i class="fa fa-arrow-left"></i> All classes</button>
        <input id="q" placeholder="Search name / admission / father / mobile" value="${esc(state.q || "")}" style="min-width:240px"></div>
        <div class="btn-group"><button class="btn" id="add"><i class="fa fa-user-plus"></i> New Admission</button></div></div>
      ${card(title, table(
        [
          { label: "Class", key: "class_label" },
          { label: "Roll", sort: "roll", key: "roll_no" },
          { label: "Student", sort: "name", render: (s) => `<div class="who"><div class="avatar">${avatar(s.name, s.photo)}</div><div><b>${esc(s.name)}</b>${s.active === false ? ` ${badge("Inactive", "neutral")}` : ""}<div class="small muted">${esc(s.admission_no)}</div></div></div>` },
          { label: "Siblings", render: (s) => ((s.sibling_names || []).length ? esc(s.sibling_names.join(", ")) : '<span class="muted">-</span>') },
          { label: "Father / Mobile", render: (s) => `${esc(s.father_name)}<div class="small muted">${esc(s.father_phone || "")}${s.mother_phone ? ` &middot; M: ${esc(s.mother_phone)}` : ""}</div>` },
          { label: "", className: "right nowrap", render: (s) => `<button class="btn btn-light btn-sm" data-view="${s.id}">View</button> <button class="btn btn-light btn-sm" data-edit="${s.id}" title="Edit"><i class="fa fa-pencil"></i></button> <button class="btn btn-light btn-sm" data-left="${s.id}" title="Left school"><i class="fa fa-sign-out"></i></button> <button class="btn btn-light btn-sm" data-del="${s.id}" title="Delete"><i class="fa fa-trash"></i></button>` },
        ],
        sortedStudents(),
        { sort: { key: sortKey, dir: sortDir } }
      ), { icon: "fa-users", flush: true })}`;
      view.querySelector("#back").addEventListener("click", () => peopleStudents(view, ctx, {}));
      view.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) sortDir = sortDir === "asc" ? "desc" : "asc";
        else {
          sortKey = key;
          sortDir = "asc";
        }
        paint();
      }));
      let timer;
      view.querySelector("#q").addEventListener("input", (e) => {
        clearTimeout(timer);
        timer = setTimeout(() => peopleStudents(view, ctx, { ...state, q: e.target.value.trim() }), 400);
      });
      view.querySelector("#add").addEventListener("click", () => openAdmission(view, ctx, state, d, null));
      view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
        const s = d.students.find((x) => x.id === b.dataset.edit);
        UI.buttonBusy(b, () => openAdmission(view, ctx, state, d, s));
      }));
      view.querySelectorAll("[data-left]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("Mark this student as left school? A sibling who stays keeps the family fee.")) return;
        if (await run(() => MPS.post(`/principal/students/${b.dataset.left}`, { active: "false" }))) peopleStudents(view, ctx, state);
      }));
      view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("Delete this student? A sibling who stays keeps the family fee. Everything else for this student is deleted.")) return;
        if (await run(() => MPS.del(`/principal/students/${b.dataset.del}`))) peopleStudents(view, ctx, state);
      }));
      view.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => studentDetail(b.dataset.view)));
    }

    paint();
  }

  async function leftStudents(view, ctx) {
    const d = await MPS.get("/principal/students?left=1");
    let sortKey = "";
    let sortDir = "asc";
    const byText = (a, b, key) => (a[key] || "").localeCompare(b[key] || "", undefined, { sensitivity: "base", numeric: true });
    function sortedStudents() {
      const list = d.students.slice();
      const dir = sortDir === "desc" ? -1 : 1;
      if (sortKey === "name") list.sort((a, b) => dir * byText(a, b, "name") || byText(a, b, "father_name"));
      else if (sortKey === "father") list.sort((a, b) => dir * byText(a, b, "father_name") || byText(a, b, "name"));
      return list;
    }
    function paint() {
      view.innerHTML = card(`Students Left (${d.students.length})`, table(
        [
          { label: "Class", render: (s) => esc(s.class_label || "-") },
          { label: "Student", sort: "name", render: (s) => `<div class="who"><div class="avatar">${avatar(s.name, s.photo)}</div><div><b>${esc(s.name)}</b><div class="small muted">${esc(s.admission_no || "")}</div></div></div>` },
          { label: "Father", sort: "father", render: (s) => `${esc(s.father_name || "-")}${s.father_phone ? `<div class="small muted">${esc(s.father_phone)}</div>` : ""}` },
          { label: "Siblings", render: (s) => ((s.sibling_names || []).length ? esc(s.sibling_names.join(", ")) : '<span class="muted">-</span>') },
          { label: "", className: "right nowrap", render: (s) => `<button class="btn btn-light btn-sm" data-view="${s.id}">View</button> <button class="btn btn-light btn-sm" data-edit="${s.id}" title="Edit"><i class="fa fa-pencil"></i></button> <button class="btn btn-light btn-sm" data-del="${s.id}" title="Delete"><i class="fa fa-trash"></i></button>` },
        ],
        sortedStudents(),
        { empty: "No students have left.", sort: { key: sortKey, dir: sortDir } }
      ), { icon: "fa-sign-out", flush: true });
      view.querySelectorAll("[data-sort]").forEach((btn) => btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (sortKey === key) sortDir = sortDir === "asc" ? "desc" : "asc";
        else {
          sortKey = key;
          sortDir = "asc";
        }
        paint();
      }));
      const again = () => leftStudents(view, ctx);
      view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
        const s = d.students.find((x) => x.id === b.dataset.edit);
        UI.buttonBusy(b, () => openAdmission(view, ctx, {}, d, s, again));
      }));
      view.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
        if (!confirm("Delete this student? A sibling who stays keeps the family fee. Everything else for this student is deleted.")) return;
        if (await run(() => MPS.del(`/principal/students/${b.dataset.del}`))) again();
      }));
      view.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => studentDetail(b.dataset.view)));
    }
    paint();
  }

  async function studentDetail(id, existing) {
    const m = existing || modal("Student", UI.loading(), { wide: true });
    if (existing) m.body.innerHTML = UI.loading();
    const d = await MPS.get(`/principal/students/${id}`);
    const s = d.student;
    m.body.innerHTML = `<div class="grid grid-4" style="margin-bottom:14px">
        ${stat("Attendance", `${d.attendance.percentage}%`, { icon: "fa-calendar-check-o" })}
        ${stat("Fee due", money(d.fees.due), { icon: "fa-inr", tone: d.fees.due ? "warn" : "ok" })}
        ${stat("Last result", d.results.length ? `${d.results[d.results.length - 1].percentage}%` : "-", { icon: "fa-trophy", tone: "info" })}
        ${stat("Pending months", d.fees.pending_months.length, { icon: "fa-exclamation-circle", tone: d.fees.pending_months.length >= 2 ? "danger" : "ok" })}</div>
      ${kv([["Name", s.name], ["User ID", s.admission_no], ["Admission No.", admissionSuffix(s)], ["Date of Admission", fmtDate(s.admission_date)], ["Class", d.class_label], ["Monthly rebate", money(s.fee_rebate || 0)], ["Roll", s.roll_no], ["DOB", fmtDate(s.dob)], ["Father", s.father_name],
        ["Father mobile", s.father_phone], ["Mother", s.mother_name], ["Mother mobile", s.mother_phone], ["Address", s.address], ["Sibling", s.sibling_of ? "Yes" : s.has_siblings ? "Yes" : "Unknown"]])}
      ${(s.history || []).length ? `<h4>Previous sessions</h4><ul>${s.history.map((h) => `<li>${esc(h.session)} · ${esc(h.class_label || "")}${h.roll_no ? `, roll ${esc(h.roll_no)}` : ""} · ${esc(h.status || "")}</li>`).join("")}</ul>` : ""}
      <div class="modal-actions"><button type="button" class="btn" id="hpc"><i class="fa fa-id-badge"></i> Progress Card</button>${siblingButtons(d.siblings)}</div>`;
    m.body.querySelector("#hpc").addEventListener("click", () => UI.showProgressCard(`/principal/students/${id}/progress-card`));
    m.body.querySelectorAll("[data-sibling]").forEach((b) => b.addEventListener("click", () => studentDetail(b.dataset.sibling, m)));
  }

  Object.assign(UI.shared, { classAttendance, diary, gallery, whatsapp: whatsappPage, attendanceReport, staffAccounts, myProfile, admissionSuffix, complaints, peopleStudents, leftStudents });
  Object.assign(UI, { receiptHtml, showReceipt, progressCardHtml, showProgressCard, admitCardHtml, CODE_LABEL });
})();
