let isReg = false, curUser = null;

function toggleAuth() {
    isReg = !isReg;
    document.getElementById('reg-name').style.display = isReg ? 'block' : 'none';
    document.getElementById('auth-title').textContent = isReg ? '✨ فتح حساب جديد' : '🏦 مصرف آل مضحي';
    document.getElementById('auth-btn').textContent = isReg ? 'فتح الحساب والدخول' : 'تسجيل الدخول';
    document.getElementById('auth-toggle').textContent = isReg ? 'لديك حساب؟ سجّل الدخول' : 'عميل جديد؟ افتح حسابك الآن';
    document.getElementById('auth-err').textContent = '';
}

function genIBAN() {
    let r = 'SA' + Math.floor(10 + Math.random() * 89) + ' 8000 ';
    for (let i = 0; i < 4; i++) r += Math.floor(1000 + Math.random() * 9000) + ' ';
    return r.trim();
}

function genCardNum(prefix) {
    let n = prefix + Math.floor(100 + Math.random() * 899) + ' ';
    for (let i = 0; i < 3; i++) n += Math.floor(1000 + Math.random() * 9000) + ' ';
    return n.trim();
}

function handleAuth() {
    const u = document.getElementById('auth-user').value.trim();
    const p = document.getElementById('auth-pass').value.trim();
    const n = document.getElementById('reg-name').value.trim();
    const err = document.getElementById('auth-err');
    if (!u || !p || (isReg && !n)) { err.textContent = 'الرجاء إكمال جميع الحقول'; return; }

    let db = JSON.parse(localStorage.getItem('mudahi_bank_db') || '{}');
    if (isReg) {
        if (db[u]) { err.textContent = 'هذا الحساب مسجل مسبقاً'; return; }
        db[u] = {
            name: n, pass: p, balance: 5000, iban: genIBAN(),
            cards: [{ type: 'mada', title: 'مدى الكلاسيكية', num: genCardNum('4'), exp: '08/29', cvv: '412' }],
            txs: [{ title: 'هدية ترحيبية لفتح الحساب', amount: 5000, type: 'in', date: new Date().toLocaleDateString('ar-SA') }]
        };
        localStorage.setItem('mudahi_bank_db', JSON.stringify(db));
        loginUser(u);
    } else {
        if (db[u] && db[u].pass === p) loginUser(u);
        else err.textContent = 'بيانات الدخول غير صحيحة';
    }
}

function loginUser(u) {
    curUser = u;
    localStorage.setItem('mudahi_session', u);
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    renderBank();
}

function logout() { localStorage.removeItem('mudahi_session'); location.reload(); }

function copyIban() {
    navigator.clipboard.writeText(document.getElementById('acc-iban').textContent);
    alert('✅ تم نسخ رقم الآيبان بنجاح');
}

function processTx(type) {
    const amt = parseFloat(document.getElementById('tx-amount').value);
    const note = document.getElementById('tx-note').value.trim() || (type === 'in' ? 'إيداع نقدي' : 'حوالة صادرة');
    if (!amt || amt <= 0) return alert('أدخل مبلغاً صحيحاً');
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    let acc = db[curUser];
    if (type === 'out' && amt > acc.balance) return alert('الرصيد غير كافٍ لإتمام العملية');
    acc.balance = type === 'in' ? +(acc.balance + amt).toFixed(2) : +(acc.balance - amt).toFixed(2);
    acc.txs.unshift({ title: note, amount: amt, type: type, date: new Date().toLocaleDateString('ar-SA') });
    localStorage.setItem('mudahi_bank_db', JSON.stringify(db));
    document.getElementById('tx-amount').value = '';
    document.getElementById('tx-note').value = '';
    renderBank();
}

function issueCard() {
    const t = document.getElementById('card-type').value;
    const map = {
        mada: { title: 'مدى الكلاسيكية', pre: '4' },
        sig: { title: 'فيزا سيجنتشر', pre: '4' },
        inf: { title: 'فيزا إنفينيت', pre: '4' },
        dig: { title: 'البطاقة الرقمية', pre: '5' }
    };
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    db[curUser].cards.push({
        type: t, title: map[t].title, num: genCardNum(map[t].pre),
        exp: '12/30', cvv: Math.floor(100 + Math.random() * 899)
    });
    localStorage.setItem('mudahi_bank_db', JSON.stringify(db));
    renderBank();
}

function renderBank() {
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    let acc = db[curUser];
    document.getElementById('user-greeting').textContent = 'أهلاً، ' + acc.name;
    document.getElementById('acc-balance').textContent = acc.balance.toLocaleString() + ' SAR';
    document.getElementById('acc-iban').textContent = acc.iban;

    document.getElementById('cards-grid').innerHTML = acc.cards.map(c => `
        <div class="bank-card card-${c.type}">
            <div style="display:flex;justify-content:space-between;font-weight:bold;">
                <span>مصرف آل مضحي</span><span>${c.title}</span>
            </div>
            <div class="card-num">${c.num}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.85rem;">
                <span>${acc.name}</span><span>EXP: ${c.exp} | CVV: ${c.cvv}</span>
            </div>
        </div>
    `).join('');

    document.getElementById('tx-list').innerHTML = acc.txs.map(t => `
        <div class="tx-item">
            <div><strong>${t.title}</strong><br><small style="color:#94a3b8">${t.date}</small></div>
            <div style="color:${t.type==='in'?'#10b981':'#ef4444'};font-weight:bold;direction:ltr;">
                ${t.type==='in'?'+':'-'}${t.amount.toLocaleString()} SAR
            </div>
        </div>
    `).join('');
}

const saved = localStorage.getItem('mudahi_session');
if (saved && JSON.parse(localStorage.getItem('mudahi_bank_db') || '{}')[saved]) loginUser(saved);
