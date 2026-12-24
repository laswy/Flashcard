// Nút "hôm nay" trên đầu trang và màn hình mục tiêu: tiến độ hôm nay, chuỗi ngày, 7 ngày gần đây, kiểu câu hỏi.
const GOALS = [5, 10, 20, 30];
const goalSheet = document.getElementById("goal");
const change = op => run(ctx => { act(ctx.state, { ...op, at: ctx.now }); return sync(ctx, true); });
const dateOf = day => new Date(day * 86400000);   // dùng với timeZone: "UTC"
const doneOn = day => state.days?.[day] || 0;
let shownToday = "";
function showToday() {   // paint() gọi mỗi giây
  const now = Date.now(), n = streakOf(state, now), text = `${doneOn(dayOf(now))}/${state.goal}` + (n ? ` · ${n} ngày` : " từ");
  if (text === shownToday) return;
  shownToday = text;
  const button = document.getElementById("today");
  button.textContent = text;
  button.setAttribute("aria-label", `Hôm nay xong ${doneOn(dayOf(now))} trên ${state.goal} từ, chuỗi ${n} ngày. Xem mục tiêu`);
  if (goalSheet.open) drawGoal();
}
function drawGoal() {
  const now = Date.now(), today = dayOf(now), done = doneOn(today), n = streakOf(state, now), due = dueIds(state, now).length, on = kindsOn();
  const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), top = Math.max(state.goal, ...days.map(doneOn));
  const name = (day, o) => dateOf(day).toLocaleDateString("vi-VN", { timeZone: "UTC", ...o });
  goalSheet.innerHTML = `<h1>${done >= state.goal ? "Đạt mục tiêu hôm nay" : `Còn ${state.goal - done} từ hôm nay`}</h1>
    <p>Đã xong ${done}/${state.goal} từ. ${n ? `Chuỗi ${n} ngày đạt mục tiêu.` : "Đạt mục tiêu hôm nay để bắt đầu chuỗi ngày."} ${due ? `Có ${due} từ đến ngày ôn.` : "Không còn từ nào cần ôn hôm nay."}</p>
    <h2>7 ngày gần đây</h2>
    <div class="chart" role="list" style="--goal:${state.goal / top}"><i aria-hidden="true"></i>${days.map(day => `<div role="listitem" title="${name(day, { day: "numeric", month: "numeric" })}: ${doneOn(day)} từ" ${day === today ? 'class="now"' : ""}><span>${doneOn(day)}</span><b style="--part:${doneOn(day) / top}"></b><small>${day === today ? "Nay" : name(day, { weekday: "narrow" })}</small></div>`).join("")}</div>
    <p class="note">Đường gạch là mục tiêu. Một từ được tính khi bạn thuộc từ mới, hoặc ôn đúng một từ đến hạn.</p>
    <h2 id="per-day">Mục tiêu mỗi ngày</h2><div class="picks" role="group" aria-labelledby="per-day">${GOALS.map(g => `<button type="button" data-goal="${g}" aria-pressed="${g === state.goal}">${g} từ</button>`).join("")}</div>
    <h2>Kiểu câu hỏi</h2>${Object.entries(KINDS).map(([k, label]) => `<label class="check"><input type="checkbox" value="${k}" ${on.includes(k) ? "checked" : ""}>${label}</label>`).join("")}
    <p class="note">Từ mới gặp luôn được hỏi bằng cách chọn nghĩa trước. Lựa chọn này lưu riêng trên máy này.</p>
    <button type="button" class="strong" data-close>Học tiếp</button>`;
}
document.getElementById("today").onclick = () => { drawGoal(); goalSheet.showModal(); goalSheet.scrollTop = 0; };
goalSheet.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if ("close" in b.dataset) return goalSheet.close();
  const goal = +b.dataset.goal;
  change({ goal });
  drawGoal();
  goalSheet.querySelector(`[data-goal="${goal}"]`).focus();
});
goalSheet.addEventListener("change", () => store.set(KINDS_KEY, [...goalSheet.querySelectorAll("input:checked")].map(x => x.value).join(",")));
