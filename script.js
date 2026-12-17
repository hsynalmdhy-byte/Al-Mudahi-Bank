let balance = parseFloat(localStorage.getItem('almudahi_balance')) || 1000;
let transactions = JSON.parse(localStorage.getItem('almudahi_tx')) || [
  { title: 'رصيد افتتاحي ترحيبي', amount: 1000, type: 'in', date: new Date().toLocaleString('ar-SA') }
];
let isHidden = false;

function updateUI() {
  const balanceEl = document.getElementById('balance-display');
  balanceEl.textContent = isHidden ? '•••••• ريال' : balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ريال';
  const listEl = document.getElementById('transaction-list');
  listEl.innerHTML = '';
  transactions.forEach(tx => {
    const li = document.createElement('li');
    li.className = `transaction-item ${tx.type === 'in' ? 'tx-in' : 'tx-out'}`;
    const sign = tx.type === 'in' ? '+' : '-';
    const icon = tx.type === 'in' ? 'fa-arrow-down' : 'fa-arrow-up';
    li.innerHTML = `<div class="tx-info"><div class="tx-icon"><i class="fa-solid ${icon}"></i></div><div><div class="tx-title">${tx.title}</div><div class="tx-date">${tx.date}</div></div></div><div class="tx-amount">${sign}${tx.amount.toLocaleString('en-US')} ريال</div>`;
    listEl.appendChild(li);
  });
  localStorage.setItem('almudahi_balance', balance);
  localStorage.setItem('almudahi_tx', JSON.stringify(transactions));
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function handleTransaction(type) {
  const input = document.getElementById('amount-input');
  const amount = parseFloat(input.value);
  if (!amount || amount <= 0) return showToast('الرجاء إدخال مبلغ صحيح');
  if (type === 'withdraw' && amount > balance) return showToast('عذراً، الرصيد غير كافٍ');
  if (type === 'deposit') {
    balance += amount;
    transactions.unshift({ title: 'إيداع نقدي فوري', amount, type: 'in', date: new Date().toLocaleString('ar-SA') });
    showToast(`تم إيداع ${amount} ريال بنجاح`);
  } else {
    balance -= amount;
    transactions.unshift({ title: 'سحب نقدي', amount, type: 'out', date: new Date().toLocaleString('ar-SA') });
    showToast(`تم سحب ${amount} ريال بنجاح`);
  }
  input.value = '';
  updateUI();
}

function handleTransfer() {
  const name = document.getElementById('beneficiary-name').value.trim();
  const iban = document.getElementById('beneficiary-iban').value.trim();
  const amount = parseFloat(document.getElementById('transfer-amount').value);
  if (!name || !iban || !amount || amount <= 0) return showToast('الرجاء تعبئة جميع البيانات');
  if (amount > balance) return showToast('رصيدك الحالي لا يكفي لإتمام التحويل');
  balance -= amount;
  transactions.unshift({ title: `حوالة صادرة إلى: ${name}`, amount, type: 'out', date: new Date().toLocaleString('ar-SA') });
  document.getElementById('beneficiary-name').value = '';
  document.getElementById('beneficiary-iban').value = '';
  document.getElementById('transfer-amount').value = '';
  showToast(`تم تحويل ${amount} ريال إلى ${name}`);
  updateUI();
}

function payBill(billName, amount) {
  if (amount > balance) return showToast('الرصيد غير كافٍ لسداد الفاتورة');
  balance -= amount;
  transactions.unshift({ title: `سداد فاتورة: ${billName}`, amount, type: 'out', date: new Date().toLocaleString('ar-SA') });
  showToast(`تم سداد فاتورة ${billName} (${amount} ريال)`);
  updateUI();
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
}

function togglePrivacy() {
  isHidden = !isHidden;
  document.getElementById('eye-icon').className = isHidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  updateUI();
}

function toggleTheme() {
  const body = document.body;
  const icon = document.getElementById('theme-icon');
  if (body.getAttribute('data-theme') === 'dark') {
    body.removeAttribute('data-theme');
    icon.className = 'fa-solid fa-moon';
  } else {
    body.setAttribute('data-theme', 'dark');
    icon.className = 'fa-solid fa-sun';
  }
}

function resetAccount() {
  if (confirm('هل تريد إعادة ضبط الرصيد إلى 1000 ريال ومسح السجل؟')) {
    balance = 1000;
    transactions = [{ title: 'إعادة ضبط الحساب', amount: 1000, type: 'in', date: new Date().toLocaleString('ar-SA') }];
    updateUI();
    showToast('تمت إعادة ضبط الحساب');
  }
}

updateUI();
