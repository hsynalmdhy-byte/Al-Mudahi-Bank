let balance = parseFloat(localStorage.getItem('almudahi_balance')) || 1000;
let digitalBal = parseFloat(localStorage.getItem('almudahi_digital')) || 250;
let transactions = JSON.parse(localStorage.getItem('almudahi_tx')) || [
  { title: 'رصيد افتتاحي - مصرف آل مضحي', amount: 1000, type: 'in', date: new Date().toLocaleString('ar-SA') }
];
let isHidden = false;

function updateUI() {
  const balEl = document.getElementById('balance-display');
  const digEl = document.getElementById('digital-balance');
  if (balEl) balEl.textContent = isHidden ? '•••••• SAR' : balance.toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' SAR';
  if (digEl) digEl.textContent = isHidden ? '•••••• SAR' : digitalBal.toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' SAR';

  const listEl = document.getElementById('transaction-list');
  if (listEl) {
    listEl.innerHTML = '';
    transactions.forEach(tx => {
      const li = document.createElement('li');
      li.className = 'tx-item';
      const isIn = tx.type === 'in';
      li.innerHTML = `
        <div>
          <div class="tx-title">${tx.title}</div>
          <div class="tx-date">${tx.date}</div>
        </div>
        <div class="${isIn ? 'tx-plus' : 'tx-minus'}">${isIn ? '+' : '-'}${tx.amount.toLocaleString('en-US')} SAR</div>
      `;
      listEl.appendChild(li);
    });
  }
  localStorage.setItem('almudahi_balance', balance);
  localStorage.setItem('almudahi_digital', digitalBal);
  localStorage.setItem('almudahi_tx', JSON.stringify(transactions));
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

function openSection(secId, btn) {
  document.querySelectorAll('.action-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.q-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(secId).classList.add('active');
  btn.classList.add('active');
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
  if (!name || !iban || !amount || amount <= 0) return showToast('يرجى تعبئة جميع بيانات المستفيد والمبلغ');
  if (amount > balance) return showToast('الرصيد الحالي لا يكفي لإتمام التحويل');

  balance -= amount;
  transactions.unshift({ title: `حوالة صادرة: ${name}`, amount, type: 'out', date: new Date().toLocaleString('ar-SA') });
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
  showToast(`تم سداد فاتورة ${billName} بنجاح`);
  updateUI();
}

function topUpDigital() {
  if (balance < 100) return showToast('الرصيد الجاري غير كافٍ للشحن');
  balance -= 100;
  digitalBal += 100;
  transactions.unshift({ title: 'شحن البطاقة الرقمية', amount: 100, type: 'out', date: new Date().toLocaleString('ar-SA') });
  showToast('تم شحن البطاقة الرقمية بـ 100 ريال');
  updateUI();
}

function togglePrivacy() {
  isHidden = !isHidden;
  updateUI();
}

function toggleTheme() {
  if (document.body.getAttribute('data-theme') === 'dark') {
    document.body.removeAttribute('data-theme');
  } else {
    document.body.setAttribute('data-theme', 'dark');
  }
}

function resetAccount() {
  balance = 1000;
  digitalBal = 250;
  transactions = [{ title: 'إعادة ضبط الحساب', amount: 1000, type: 'in', date: new Date().toLocaleString('ar-SA') }];
  updateUI();
  showToast('تمت إعادة ضبط الحساب');
}

updateUI();
