// HomeLedger views: every page as a function of the household state.
// All figures come from the state, so the screen always agrees with the
// data — there are no hard-coded totals anywhere in these templates.

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

function catName(state, id) {
  if (id === 'income') return 'Income';
  const c = state.categories.find((x) => x.id === id);
  return c ? c.name : id;
}

function catColor(state, id) {
  const c = state.categories.find((x) => x.id === id);
  return c ? c.color : '#166534';
}

export function totals(state) {
  const income = state.transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const spent = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  return { income, spent, saved: income - spent, rate: income > 0 ? (income - spent) / income : 0 };
}

export function spentByCategory(state, id) {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category === id)
    .reduce((s, t) => s + t.amount, 0);
}

function progressBar(pct, over, near) {
  const cls = over ? 'bar over' : near ? 'bar near' : 'bar';
  return `<div class="${cls}"><span style="width:${Math.min(100, Math.round(pct * 100))}%"></span></div>`;
}

function txRow(state, t, withDelete) {
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'income' : 'expense';
  const del = withDelete
    ? `<button type="button" class="tx-del" data-action="delete-tx" data-id="${t.id}">Delete</button>`
    : '';
  return `<li><span class="tx-date">${t.date.slice(5)}</span>` +
    `<span class="tx-desc">${escapeHtml(t.desc)}<span class="cat"><span class="dot" style="background:${catColor(state, t.category)}"></span>${catName(state, t.category)}</span></span>` +
    `<span class="tx-amount ${cls}">${sign}${money(t.amount)}</span>${del}</li>`;
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function dashboard(state) {
  const t = totals(state);
  const ratePct = Math.round(t.rate * 100);
  const dash = 2 * Math.PI * 54;
  const oct = state.pastMonths[state.pastMonths.length - 1];
  const vsOct = t.spent - oct.spent;
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const topCats = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ ...c, spent: spentByCategory(state, c.id) }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  const overdue = state.bills.filter((b) => !b.paid && b.due < state.household.today);

  return `<div class="pagehead"><h1>November at a glance</h1><p>${escapeHtml(state.household.name)} · ${escapeHtml(state.household.month)} · every figure is live from your own records</p></div>
  ${overdue.length ? `<div class="notice"><strong>${overdue.length} bill${overdue.length > 1 ? 's' : ''} overdue:</strong> ${overdue.map((b) => `${escapeHtml(b.name)} (${money(b.amount)}, due ${b.due.slice(5)})`).join('; ')} — see the <a href="#/bills">Bills</a> page to mark them paid.</div>` : ''}
  <div class="grid grid-4">
    <div class="card"><div class="stat-label">Income</div><div class="stat-value">${money0(t.income)}</div><div class="stat-note">${state.incomeSources.length} sources this month</div></div>
    <div class="card"><div class="stat-label">Spent</div><div class="stat-value">${money0(t.spent)}</div><div class="stat-note">${money0(oct.spent)} in October · ${vsOct >= 0 ? '+' : '−'}${money0(Math.abs(vsOct))} vs last month</div></div>
    <div class="card"><div class="stat-label">Left over</div><div class="stat-value good">${money0(t.saved)}</div><div class="stat-note">income minus spending</div></div>
    <div class="card"><div class="stat-label">Savings rate</div><div class="donut-wrap">
      <svg width="76" height="76" viewBox="0 0 120 120" role="img" aria-label="Savings rate ${ratePct} percent">
        <circle cx="60" cy="60" r="54" fill="none" stroke="#ede8df" stroke-width="12"/>
        <circle cx="60" cy="60" r="54" fill="none" stroke="#166534" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(t.rate * dash).toFixed(1)} ${dash.toFixed(1)}" transform="rotate(-90 60 60)"/>
        <text x="60" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#1f2937">${ratePct}%</text>
      </svg>
      <div class="donut-legend"><strong>${money0(t.saved)} kept</strong>of ${money0(t.income)} earned</div>
    </div></div>
  </div>
  <h2 class="section-title">Where the money went</h2>
  <div class="grid grid-2">
    <div class="card"><h2>Biggest categories</h2>
      ${topCats.map((c) => {
        const pct = c.budget > 0 ? c.spent / c.budget : 0;
        const flag = pct > 1 ? '<span class="flag over">over budget</span>' : pct >= 0.9 ? '<span class="flag near">almost there</span>' : '';
        return `<div class="budget-row clickable" role="link" tabindex="0" data-action="view-category" data-id="${c.id}" title="See ${c.name} transactions"><div class="budget-top"><span><span class="dot" style="background:${c.color}"></span>${c.name}${flag}</span><span><span class="pct">${Math.round(pct * 100)}%</span> <span class="spent">${money0(c.spent)}</span> <span class="of">of ${money0(c.budget)}</span></span></div>${progressBar(pct, pct > 1, pct >= 0.9 && pct <= 1)}</div>`;
      }).join('')}
      <p style="margin:14px 0 0"><a href="#/budgets">See all budgets →</a></p>
    </div>
    <div class="card"><h2>Recent transactions</h2>
      <ul class="tx-list">${recent.map((x) => txRow(state, x, false)).join('')}</ul>
      <p style="margin:14px 0 0"><a href="#/transactions">All transactions →</a></p>
    </div>
  </div>`;
}

export function txListHtml(state, filter) {
  let list = [...state.transactions];
  const sort = filter.sort || 'newest';
  if (sort === 'oldest') list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  else if (sort === 'highest') list.sort((a, b) => b.amount - a.amount || (a.date < b.date ? 1 : -1));
  else if (sort === 'lowest') list.sort((a, b) => a.amount - b.amount || (a.date < b.date ? 1 : -1));
  else list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filter.category && filter.category !== 'all') list = list.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  return `<h2>Showing ${list.length} of ${state.transactions.length} · in ${money(shownIncome)} · out ${money(shownSpent)}</h2>` +
    (list.length ? `<ul class="tx-list">${list.map((x) => txRow(state, x, true)).join('')}</ul>` : '<p class="empty">No transactions match. Clear the search or pick another category.</p>');
}

export function transactionsPage(state, filter) {
  const cats = state.categories;

  return `<div class="pagehead"><h1>Transactions</h1><p>Every dollar in and out, newest first. Add one below and the totals update everywhere.</p></div>
  <div class="card" style="margin-bottom:16px"><h2>Add a transaction</h2>
    <form id="add-tx" class="inline-form">
      <div><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="${state.household.today}" required></div>
      <div><label for="tx-type">Type</label><select id="tx-type" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div class="full"><label for="tx-desc">Description</label><input id="tx-desc" name="desc" type="text" placeholder="e.g. GreenMart — weekly groceries" required maxlength="80"></div>
      <div><label for="tx-cat">Category</label><select id="tx-cat" name="category">${cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}<option value="income">Income</option></select></div>
      <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div class="full"><button class="btn" type="submit">Add transaction</button></div>
    </form>
  </div>
  <div class="toolbar">
    <div class="field"><label for="f-cat">Category</label><select id="f-cat"><option value="all">All categories</option>${cats.map((c) => `<option value="${c.id}"${filter.category === c.id ? ' selected' : ''}>${c.name}</option>`).join('')}<option value="income"${filter.category === 'income' ? ' selected' : ''}>Income</option></select></div>
    <div class="field"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="Search descriptions…" value="${escapeHtml(filter.q || '')}"></div>
    <div class="field"><label for="f-sort">Sort by</label><select id="f-sort"><option value="newest"${filter.sort === 'newest' ? ' selected' : ''}>Newest first</option><option value="oldest"${filter.sort === 'oldest' ? ' selected' : ''}>Oldest first</option><option value="highest"${filter.sort === 'highest' ? ' selected' : ''}>Highest amount</option><option value="lowest"${filter.sort === 'lowest' ? ' selected' : ''}>Lowest amount</option></select></div>
  </div>
  <div class="card" id="tx-results">${txListHtml(state, filter)}</div>`;
}

export function budgetsPage(state) {
  const t = totals(state);
  const rows = state.categories.map((c) => {
    const spent = spentByCategory(state, c.id);
    const pct = c.budget > 0 ? spent / c.budget : 0;
    const left = c.budget - spent;
    const flag = pct > 1 ? '<span class="flag over">over budget</span>' : pct >= 0.9 ? '<span class="flag near">almost there</span>' : '';
    return `<div class="card clickable" role="link" tabindex="0" data-action="view-category" data-id="${c.id}" title="See ${c.name} transactions"><div class="goal-head"><h3><span class="dot" style="background:${c.color}"></span>${c.name}${flag}</h3><span class="saved"><span class="pct">${Math.round(pct * 100)}%</span> ${money0(spent)} <span style="color:var(--muted);font-weight:400;font-size:14px">of ${money0(c.budget)}</span></span></div>
      ${progressBar(pct, pct > 1, pct >= 0.9 && pct <= 1)}
      <p class="goal-note">${left >= 0 ? `${money(left)} left for the rest of November.` : `${money(-left)} over budget — spending here is eating into savings.`}</p>
      <form class="goal-add" data-budget-form="${c.id}"><input type="number" min="0" step="1" value="${c.budget}" aria-label="Monthly budget for ${c.name}"><button class="btn small ghost" type="submit">Set budget</button></form>
    </div>`;
  }).join('');

  return `<div class="pagehead"><h1>Budgets</h1><p>Monthly limits for each category. Click a card to see that category's transactions; change a limit and the progress updates at once.</p></div>
  <div class="notice">Total budgeted: <strong>${money0(state.categories.reduce((s, c) => s + c.budget, 0))}</strong> of ${money0(t.income)} income — <strong>${money0(t.income - state.categories.reduce((s, c) => s + c.budget, 0))}</strong> unassigned.</div>
  <div class="grid grid-2">${rows}</div>`;
}

export function goalsPage(state) {
  const t = totals(state);
  const pace = t.saved; // what November leaves over each month, at this rate
  const cards = state.goals.map((g) => {
    const pct = g.target > 0 ? g.saved / g.target : 0;
    const remain = g.target - g.saved;
    const months = pace > 0 && remain > 0 ? Math.ceil(remain / pace) : 0;
    const paceLine = remain <= 0
      ? 'Goal reached — nicely done.'
      : pace > 0
        ? `At November's pace (${money0(pace)} left over a month), about ${months} more month${months === 1 ? '' : 's'}.`
        : '';
    return `<div class="card"><div class="goal-head"><h3>${escapeHtml(g.name)}</h3><span class="saved">${money0(g.saved)} <span style="color:var(--muted);font-weight:400;font-size:14px">of ${money0(g.target)}</span></span></div>
      ${progressBar(pct, false, false)}
      <p class="goal-note">${escapeHtml(g.note)} ${money(remain)} to go.${paceLine ? ` ${paceLine}` : ''}</p>
      <form class="goal-add" data-goal-form="${g.id}"><input type="number" min="1" step="1" placeholder="Add $…" aria-label="Add money to ${escapeHtml(g.name)}"><button class="btn small" type="submit">Add money</button></form>
    </div>`;
  }).join('');

  return `<div class="pagehead"><h1>Savings goals</h1><p>What the household is saving toward. Add money to a goal and watch the bar move.</p></div>
  <div class="grid grid-3">${cards}</div>
  <div class="card" style="margin-top:16px"><h2>Start a new goal</h2>
    <form id="new-goal" class="inline-form">
      <div><label for="goal-name">Goal name</label><input id="goal-name" name="name" type="text" placeholder="e.g. New washing machine" required maxlength="60"></div>
      <div><label for="goal-target">Target amount ($)</label><input id="goal-target" name="target" type="number" min="1" step="1" placeholder="1000" required></div>
      <div class="full"><button class="btn" type="submit">Create goal</button></div>
    </form>
  </div>`;
}

export function reportsPage(state) {
  const t = totals(state);
  const months = [...state.pastMonths, { month: 'Nov', spent: Math.round(t.spent) }];
  const maxSpent = Math.max(...months.map((m) => m.spent));
  const oct = state.pastMonths[state.pastMonths.length - 1];
  const diff = t.spent - oct.spent;
  const treats = [...state.transactions]
    .filter((x) => x.type === 'expense' && (x.category === 'entertainment' || x.category === 'clothing'))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 2);
  const day = Number(state.household.today.slice(8, 10));
  const dailyAvg = t.spent / day;
  const byDay = {};
  state.transactions
    .filter((x) => x.type === 'expense' && x.category !== 'housing' && x.category !== 'savings')
    .forEach((x) => { byDay[x.date] = (byDay[x.date] || 0) + x.amount; });
  const topDay = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
  const cats = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ ...c, spent: spentByCategory(state, c.id) }))
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const top = cats[0];
  const biggest = [...state.transactions]
    .filter((x) => x.type === 'expense' && x.category !== 'savings')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return `<div class="pagehead"><h1>Reports</h1><p>Six months of spending, and where November's money actually went.</p></div>
  <div class="card" style="margin-bottom:16px"><div class="stat-strip">
    <div><div class="stat-label">Daily average</div><div class="stat-value">${money0(dailyAvg)}</div><div class="stat-note">per day, Nov 1–${day}</div></div>
    <div><div class="stat-label">Biggest day</div><div class="stat-value">${money0(topDay[1])}</div><div class="stat-note">Nov ${Number(topDay[0].slice(8, 10))}, rent &amp; savings excluded</div></div>
    <div><div class="stat-label">Top category</div><div class="stat-value">${cats.filter((c) => c.id !== 'housing')[0].name}</div><div class="stat-note">${money0(cats.filter((c) => c.id !== 'housing')[0].spent)} after housing</div></div>
  </div></div>
  <div class="grid grid-2">
    <div class="card"><h2>Spending trend — last 6 months</h2>
      <div class="trend">${months.map((m, i) => `<div class="trend-col${i === months.length - 1 ? ' now' : ''}"><span class="tval">${money0(m.spent)}</span><div class="tbar" style="height:${Math.max(6, Math.round((m.spent / maxSpent) * 130))}px"></div><span class="tmon">${m.month}</span></div>`).join('')}</div>
      <p class="goal-note">November is ${money0(Math.abs(diff))} ${diff >= 0 ? 'more' : 'less'} than October.${treats.length === 2 ? ` The two biggest treats were ${escapeHtml(treats[0].desc)} (${money(treats[0].amount)}) and ${escapeHtml(treats[1].desc)} (${money(treats[1].amount)}).` : ''}</p>
    </div>
    <div class="card"><h2>November by category</h2>
      ${cats.map((c) => `<div class="share-row"><span class="sname"><span class="dot" style="background:${c.color}"></span>${c.name}</span><div class="bar"><span style="width:${Math.round((c.spent / t.spent) * 100)}%;background:${c.color}"></span></div><span class="sval">${money0(c.spent)} · ${Math.round((c.spent / t.spent) * 100)}%</span></div>`).join('')}
      <p class="goal-note">Housing is ${Math.round((cats.find((c) => c.id === 'housing').spent / t.spent) * 100)}% of all spending — ${cats.find((c) => c.id !== 'housing') ? `${cats.find((c) => c.id !== 'housing').name} is the biggest everyday cost after rent.` : ''}</p>
    </div>
  </div>
  <div class="card" style="margin-top:16px"><h2>Biggest single expenses</h2>
    <ul class="tx-list">${biggest.map((x) => txRow(state, x, false)).join('')}</ul>
  </div>`;
}

export function billsPage(state) {
  const today = state.household.today;
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).map((b) => {
    let pill;
    if (b.paid) pill = '<span class="pill paid">Paid</span>';
    else if (b.due < today) pill = '<span class="pill overdue">Overdue</span>';
    else pill = '<span class="pill due">Due soon</span>';
    const action = b.paid
      ? `<button type="button" class="btn small ghost" data-action="unpay-bill" data-id="${b.id}">Mark unpaid</button>`
      : `<button type="button" class="btn small ghost" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`;
    return `<div class="bill-row"><span class="bill-name">${escapeHtml(b.name)}<span class="due">Due ${b.due}</span></span><span class="bill-amount">${money(b.amount)}</span>${pill}${action}</div>`;
  }).join('');

  return `<div class="pagehead"><h1>Bills</h1><p>Recurring household bills, in due-date order. Mark one paid and it stays paid.</p></div>
  <div class="notice"><strong>${money(unpaidTotal)}</strong> still to pay in November across ${unpaid.length} bill${unpaid.length === 1 ? '' : 's'}.</div>
  <div class="card">${rows}</div>
  <div class="card" style="margin-top:16px"><h2>Add a bill</h2>
    <form id="add-bill" class="inline-form">
      <div class="full"><label for="bill-name">Bill name</label><input id="bill-name" name="name" type="text" placeholder="e.g. Water — City Water" required maxlength="80"></div>
      <div><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div><label for="bill-due">Due date</label><input id="bill-due" name="due" type="date" value="${today}" required></div>
      <div class="full"><button class="btn" type="submit">Add bill</button></div>
    </form>
  </div>`;
}

export function missing() {
  return `<div class="pagehead"><h1>Page not found</h1><p>That section does not exist. Try one of the sections above.</p></div>`;
}
