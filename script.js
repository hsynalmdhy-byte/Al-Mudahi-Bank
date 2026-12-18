let isReg = false, curUser = null;

const cardCatalog = {
    mada: {
        title: 'بطاقة مدى الكلاسيكية', brand: 'mada', pre: '4', fee: 'مجانية مدى الحياة (0 SAR)',
        feats: ['سحب نقدي مجاني من جميع أجهزة الصراف', 'دفع إلكتروني ومشتريات محلية ودولية', 'دعم Apple Pay ومدى Pay']
    },
    dig: {
        title: 'البطاقة الرقمية للتسوق', brand: 'Digital', pre: '5', fee: 'مجانية (0 SAR)',
        feats: ['تصدر فوراً داخل التطبيق للتسوق أونلاين', 'استرداد نقدي 1% على المشتريات الإلكترونية', 'تحكم كامل بإيقاف البطاقة وتغيير الحد']
    },
    sig: {
        title: 'بطاقة فيزا سيجنتشر', brand: 'VISA Signature', pre: '4', fee: '450 SAR سنوياً',
        feats: ['دخول مجاني لأكثر من 1000 صالة مطار حول العالم', 'استرداد نقدي يصل إلى 2.5% على المشتريات الدولية', 'تأمين سفر شامل وحماية للمشتريات']
    },
    fursan: {
        title: 'بطاقة الفرسان الائتمانية', brand: 'AlFursan VISA', pre: '4', fee: '350 SAR سنوياً',
        feats: ['كسب ميل واحد من الفرسان مقابل كل 3 ريال تنفقها', '10,000 ميل ترحيبي عند تفعيل البطاقة', 'أولوية إنهاء إجراءات السفر على الخطوط السعودية']
    },
    inf: {
        title: 'بطاقة إنفينيت الملكية', brand: 'VISA Infinite', pre: '4', fee: '950 SAR سنوياً',
        feats: ['دخول غير محدود لصالات كبار الشخصيات بالمطارات مع مرافق', 'خدمة الكونسيرج الشخصي على مدار الساعة', 'استرداد نقدي 3.5% وخصومات حصرية في الفنادق الفاخرة']
    }
};

function switchTab(tab, btn) {
    document.querySelectorAll('.tab-view').forEach(v => v.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + tab).style.display = 'block';
    btn.classList.add('active');
}

function toggleAuth() {
    isReg = !isReg;
    document.getElementById('reg-name').style.display = isReg ? 'block' : 'none';
    document.getElementById('auth-title').textContent = isReg ? '✨ فتح حساب جديد' : '🏦 مصرف آل مضحي';
    document.getElementById('auth-btn').textContent = isReg ? 'فتح الحساب والدخول' : 'تسجيل الدخول';
    document.getElementById('auth-toggle').textContent = isReg ? 'لديك حساب؟ سجّل الدخول' : 'عميل جديد؟ افتح حسابك الآن';
}

function genIBAN() {
    let r = 'SA' + Math.floor(10 + Math.random() * 89) + ' 8000 ';
    for (let i = 0; i < 4; i++) r += Math.floor(1000 + Math.random() * 9000) + ' ';
    return r.trim();
}

function genCardNum(pre) {
    let n = pre + Math.floor(100 + Math.random() * 899) + ' ';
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
            cards: [{ type: 'mada', title: 'بطاقة مدى الكلاسيكية', brand: 'mada', num: genCardNum('4'), exp: '08/29', cvv: '412', pin: '0000' }],
            txs: [{ title: 'رصيد افتتاحي ترحيبي', amount: 5000, type: 'in', date: new Date().toLocaleDateString('ar-SA') }]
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
    document.getElementById('bottom-nav').style.display = 'flex';
    const sel = document.getElementById('card-select');
    sel.innerHTML = Object.entries(cardCatalog).map(([k, v]) => `<option value="${k}">${v.title}</option>`).join('');
    renderBank();
}

function logout() { localStorage.removeItem('mudahi_session'); location.reload(); }
function copyIban() { navigator.clipboard.writeText(document.getElementById('acc-iban').textContent); alert('✅ تم نسخ رقم الآيبان'); }

function openIssueFlow() {
    const p = document.getElementById('issue-panel');
    p.style.display = p.style.display === 'none' ? 'block' : 'none';
    previewCard();
}

function previewCard() {
    const t = document.getElementById('card-select').value;
    const c = cardCatalog[t];
    const acc = JSON.parse(localStorage.getItem('mudahi_bank_db'))[curUser];
    document.getElementById('card-preview-box').innerHTML = buildCardHTML({ type: t, title: c.title, brand: c.brand, num: '4589 •••• •••• 9012', exp: '12/30', cvv: '***' }, acc.name);
    document.getElementById('card-fee-text').textContent = c.fee;
    document.getElementById('card-feats-list').innerHTML = c.feats.map(f => `<li>✅ ${f}</li>`).join('');
}

function confirmIssueCard() {
    const t = document.getElementById('card-select').value;
    const pin = document.getElementById('card-pin').value.trim();
    if (!/^\d{4}$/.test(pin)) return alert('⚠️ الرجاء إدخال رمز سري مكون من 4 أرقام فقط');
    const c = cardCatalog[t];
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    db[curUser].cards.push({
        type: t, title: c.title, brand: c.brand, num: genCardNum(c.pre),
        exp: '12/30', cvv: Math.floor(100 + Math.random() * 899), pin: pin
    });
    localStorage.setItem('mudahi_bank_db', JSON.stringify(db));
    document.getElementById('card-pin').value = '';
    document.getElementById('issue-panel').style.display = 'none';
    alert(`🎉 تم إصدار ${c.title} وتعيين الرقم السري بنجاح!`);
    renderBank();
}

function buildCardHTML(c, holder) {
    return `<div class="bank-card card-${c.type}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-weight:800;">🏦 مصرف آل مضحي</span>
            <span style="font-size:0.85rem;">${c.title}</span>
        </div>
        <div class="chip-row" style="display:flex;justify-content:space-between;align-items:center;">
            <div class="emv-chip"></div><span style="font-size:1.2rem;">)))</span>
        </div>
        <div class="card-num">${c.num}</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:0.85rem;">
            <div><div style="font-size:0.65rem;opacity:0.75;">CARD HOLDER</div><strong>${holder}</strong></div>
            <div dir="ltr">${c.exp} • CVV: ${c.cvv}</div>
            <strong style="font-style:italic;font-size:1.1rem;">${c.brand}</strong>
        </div>
    </div>`;
}

function processTx(type) {
    const amt = parseFloat(document.getElementById('tx-amount').value);
    const note = document.getElementById('tx-note').value.trim() || (type === 'in' ? 'إيداع نقدي' : 'حوالة صادرة');
    if (!amt || amt <= 0) return alert('أدخل مبلغاً صحيحاً');
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    let acc = db[curUser];
    if (type === 'out' && amt > acc.balance) return alert('الرصيد غير كافٍ');
    acc.balance = type === 'in' ? +(acc.balance + amt).toFixed(2) : +(acc.balance - amt).toFixed(2);
    acc.txs.unshift({ title: note, amount: amt, type: type, date: new Date().toLocaleDateString('ar-SA') });
    localStorage.setItem('mudahi_bank_db', JSON.stringify(db));
    document.getElementById('tx-amount').value = '';
    document.getElementById('tx-note').value = '';
    alert('✅ تمت العملية بنجاح');
    renderBank();
}

function renderBank() {
    let db = JSON.parse(localStorage.getItem('mudahi_bank_db'));
    let acc = db[curUser];
    document.getElementById('user-greeting').textContent = 'أهلاً، ' + acc.name;
    document.getElementById('acc-balance').textContent = acc.balance.toLocaleString() + ' SAR';
    document.getElementById('acc-iban').textContent = acc.iban;
    document.getElementById('cards-list').innerHTML = acc.cards.map(c => buildCardHTML(c, acc.name)).join('');
    document.getElementById('tx-list').innerHTML = acc.txs.map(t => `<div class="tx-item"><div><strong>${t.title}</strong><br><small style="color:#64748b">${t.date}</small></div><div style="color:${t.type==='in'?'#10b981':'#ef4444'};font-weight:bold;direction:ltr;">${t.type==='in'?'+':'-'}${t.amount.toLocaleString()} SAR</div></div>`).join('');
}

const saved = localStorage.getItem('mudahi_session');
if (saved && JSON.parse(localStorage.getItem('mudahi_bank_db') || '{}')[saved]) loginUser(saved);
