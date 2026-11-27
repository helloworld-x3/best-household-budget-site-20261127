// HomeLedger app: state, hash routing, and every control on the site.
// The household's data lives in localStorage under one key. First visit
// seeds it from data.js; every add, edit, delete or payment saves at once,
// so a refresh never loses anything the household entered.
//
// Routes (hash, so the whole site is static files):
//   #/                dashboard
//   #/transactions    list, search, add and delete
//   #/budgets         monthly limits, editable
//   #/goals           savings goals, add money, create a goal
//   #/reports         six-month trend and category shares
//   #/bills           recurring bills, mark paid
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import {
  household, incomeSources, categories, pastMonths,
  seedTransactions, seedGoals, seedBills,
} from './data.js';
import {
  dashboard, transactionsPage, txListHtml, budgetsPage,
  goalsPage, reportsPage, billsPage, missing,
} from './views.js';

const STORE_KEY = 'homeledger-v1';
const app = document.getElementById('app');
const filter = { category: 'all', q: '', sort: 'newest' };

function seedState() {
  return {
    household,
    incomeSources: incomeSources.map((x) => ({ ...x })),
    categories: categories.map((x) => ({ ...x })),
    pastMonths: pastMonths.map((x) => ({ ...x })),
    transactions: seedTransactions.map((x) => ({ ...x })),
    goals: seedGoals.map((x) => ({ ...x })),
    bills: seedBills.map((x) => ({ ...x })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) return seedState();
    return parsed;
  } catch (e) {
    return seedState();
  }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // Private mode or full storage: the page still works for the session.
  }
}

function route() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '') return 'dashboard';
  const m = hash.match(/^#\/([a-z]+)(?:\?(.*))?$/);
  const page = m ? m[1] : '';
  if (!['transactions', 'budgets', 'goals', 'reports', 'bills'].includes(page)) return 'missing';
  // A link like #/transactions?cat=groceries pre-filters the list — used
  // by the category drill-down on the Dashboard and Budgets pages.
  if (page === 'transactions' && m[2]) {
    const cat = new URLSearchParams(m[2]).get('cat');
    if (cat && (cat === 'all' || cat === 'income' || state.categories.some((c) => c.id === cat))) {
      filter.category = cat;
    }
  }
  return page;
}

function render() {
  window.__shotReady = false;
  const page = route();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  if (page === 'dashboard') {
    document.title = 'HomeLedger — Household Budget';
    app.innerHTML = dashboard(state);
  } else if (page === 'transactions') {
    document.title = 'Transactions | HomeLedger';
    app.innerHTML = transactionsPage(state, filter);
    refreshTxList();
  } else if (page === 'budgets') {
    document.title = 'Budgets | HomeLedger';
    app.innerHTML = budgetsPage(state);
  } else if (page === 'goals') {
    document.title = 'Savings Goals | HomeLedger';
    app.innerHTML = goalsPage(state);
  } else if (page === 'reports') {
    document.title = 'Reports | HomeLedger';
    app.innerHTML = reportsPage(state);
  } else if (page === 'bills') {
    document.title = 'Bills | HomeLedger';
    app.innerHTML = billsPage(state);
  } else {
    document.title = 'Not found | HomeLedger';
    app.innerHTML = missing();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshTxList() {
  const box = document.getElementById('tx-results');
  if (box) box.innerHTML = txListHtml(state, filter);
}

// --- events: one delegated listener for clicks, one for submits ---
app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  if (btn.dataset.action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.id);
    save();
    render();
  } else if (btn.dataset.action === 'pay-bill') {
    const bill = state.bills.find((b) => b.id === btn.dataset.id);
    if (bill) {
      bill.paid = true;
      save();
      render();
    }
  } else if (btn.dataset.action === 'unpay-bill') {
    const bill = state.bills.find((b) => b.id === btn.dataset.id);
    if (bill) {
      bill.paid = false;
      save();
      render();
    }
  } else if (btn.dataset.action === 'view-category') {
    // Clicks inside the budget form (Set budget) stay in the form.
    if (ev.target.closest('form, input, select, button, a')) return;
    filter.category = btn.dataset.id;
    location.hash = `#/transactions?cat=${encodeURIComponent(btn.dataset.id)}`;
  }
});

// Keyboard: Enter or Space on a drill-down row or card opens it.
app.addEventListener('keydown', (ev) => {
  if ((ev.key !== 'Enter' && ev.key !== ' ') || !ev.target.matches || !ev.target.matches('[data-action="view-category"]')) return;
  ev.preventDefault();
  filter.category = ev.target.dataset.id;
  location.hash = `#/transactions?cat=${encodeURIComponent(ev.target.dataset.id)}`;
});

app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;

  if (form.id === 'add-tx') {
    const data = new FormData(form);
    const type = data.get('type');
    let category = data.get('category');
    if (type === 'income') category = 'income';
    if (type === 'expense' && category === 'income') category = 'groceries';
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    if (!amount || amount <= 0) return;
    state.transactions.push({
      id: `u${Date.now()}`,
      date: data.get('date') || state.household.today,
      desc: String(data.get('desc') || '').trim().slice(0, 80) || 'Untitled',
      category,
      amount,
      type,
    });
    save();
    render();
    return;
  }

  if (form.id === 'new-goal') {
    const data = new FormData(form);
    const target = Math.round(Number(data.get('target')));
    if (!target || target <= 0) return;
    state.goals.push({
      id: `g${Date.now()}`,
      name: String(data.get('name') || '').trim().slice(0, 60) || 'New goal',
      target,
      saved: 0,
      note: 'A new goal, started this month.',
    });
    save();
    render();
    return;
  }

  if (form.id === 'add-bill') {
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    if (!amount || amount <= 0) return;
    state.bills.push({
      id: `b${Date.now()}`,
      name: String(data.get('name') || '').trim().slice(0, 80) || 'Untitled bill',
      amount,
      due: data.get('due') || state.household.today,
      paid: false,
    });
    save();
    render();
    return;
  }

  const budgetId = form.dataset.budgetForm;
  if (budgetId) {
    const input = form.querySelector('input');
    const value = Math.round(Number(input.value));
    const cat = state.categories.find((c) => c.id === budgetId);
    if (cat && Number.isFinite(value) && value >= 0) {
      cat.budget = value;
      save();
      render();
    }
    return;
  }

  const goalId = form.dataset.goalForm;
  if (goalId) {
    const input = form.querySelector('input');
    const add = Math.round(Number(input.value) * 100) / 100;
    const goal = state.goals.find((g) => g.id === goalId);
    if (goal && add > 0) {
      goal.saved = Math.min(goal.target, Math.round((goal.saved + add) * 100) / 100);
      save();
      render();
    }
  }
});

// Filters re-render only the results card, so typing keeps focus.
app.addEventListener('input', (ev) => {
  if (ev.target.id === 'f-cat') {
    filter.category = ev.target.value;
    refreshTxList();
  } else if (ev.target.id === 'f-q') {
    filter.q = ev.target.value;
    refreshTxList();
  } else if (ev.target.id === 'f-sort') {
    filter.sort = ev.target.value;
    refreshTxList();
  }
});

app.addEventListener('change', (ev) => {
  if (ev.target.id === 'f-cat') {
    filter.category = ev.target.value;
    refreshTxList();
  } else if (ev.target.id === 'f-sort') {
    filter.sort = ev.target.value;
    refreshTxList();
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset all HomeLedger data back to the November demo household? Your own entries will be removed.')) {
    localStorage.removeItem(STORE_KEY);
    state = seedState();
    filter.category = 'all';
    filter.q = '';
    filter.sort = 'newest';
    render();
  }
});

window.addEventListener('hashchange', render);
render();
