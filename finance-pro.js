/* Finance Pro Module (v26 — Roadmap Batch 2) for Step to Grow (Qadam / قَدَم):
 * #61 Multi-Wallets / Accounts (Cash, Bank, Vodafone Cash / InstaPay, Credit, Gold)
 * #62 Account-to-Account Transfer (doesn't count as an expense!)
 * #64 Cost in Work Hours Calculator
 * #65 72-Hour Cooling-Off Wishlist (+15 Gold when you skip an impulse buy!)
 * #71 Installments / BNPL Tracker
 */
window.STG_FINPRO = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  function ensureFinState(state) {
    state.finPro = state.finPro || {};
    const fp = state.finPro;
    if (!Array.isArray(fp.wallets)) {
      fp.wallets = [
        { id: 'wl_cash', emoji: '💵', name: 'كاش / Cash', balance: 0 },
        { id: 'wl_bank', emoji: '🏦', name: 'البنك / Bank', balance: 0 },
        { id: 'wl_ewallet', emoji: '📱', name: 'فودافون كاش / InstaPay', balance: 0 },
      ];
    }
    if (!Array.isArray(fp.transfers)) fp.transfers = [];
    if (!Array.isArray(fp.installments)) fp.installments = [];
    if (!Array.isArray(fp.wishlist)) fp.wishlist = [];
    if (typeof fp.workHoursPerMonth !== 'number') fp.workHoursPerMonth = 160;
    return fp;
  }

  function renderPanel(ctx) {
    const el = document.getElementById('finpro-panel');
    if (!el) return;
    const { state, money, ar } = ctx;
    const fp = ensureFinState(state);
    const totalWallets = fp.wallets.reduce((s, w) => s + (Number(w.balance) || 0), 0);
    const walletOpts = fp.wallets.map((w) => `<option value="${esc(w.id)}">${esc(w.emoji)} ${esc(w.name)} (${money(w.balance)})</option>`).join('');
    const inc = Number(state.monthlyPlan && state.monthlyPlan.income) || 0;
    const hourlyRate = inc > 0 && fp.workHoursPerMonth > 0 ? inc / fp.workHoursPerMonth : 0;

    el.innerHTML = `
      <div class="grid-2" style="margin-top:0">
        <!-- #61 Multi-Wallets & #62 Transfer -->
        <div class="card">
          <div class="card-header">
            <h3>👛 ${ar ? 'محافظي وحساباتي المالية' : 'My Wallets & Accounts'}</h3>
            <span class="tag-emerald">${money(totalWallets)}</span>
          </div>
          <div class="list-stack" style="margin-bottom:10px">${fp.wallets.map((w) => `
            <div class="bill-row">
              <span>${esc(w.emoji)} <strong>${esc(w.name)}</strong></span>
              <span style="display:flex;gap:6px;align-items:center">
                <input type="number" step="any" value="${w.balance}" data-fp-wbal="${esc(w.id)}" style="width:96px;padding:4px 7px;font-size:0.82rem" />
                <button type="button" class="row-del" data-fp-wdel="${esc(w.id)}">🗑</button>
              </span>
            </div>`).join('')}
          </div>
          <form id="fp-wallet-form" class="inline-form" style="grid-template-columns:56px 1fr 90px auto;margin-bottom:10px">
            <input type="text" id="fp-wl-emoji" value="💳" maxlength="4" />
            <input type="text" id="fp-wl-name" placeholder="${ar ? 'حساب جديد (ذهب/فيزا...)' : 'New wallet...'}" required />
            <input type="number" id="fp-wl-bal" step="any" value="0" />
            <button type="submit" class="btn btn-soft btn-sm">+</button>
          </form>
          ${fp.wallets.length >= 2 ? `
          <form id="fp-transfer-form" class="fp-transfer-box">
            <small class="subtitle" style="display:block;margin-bottom:6px">⇄ ${ar ? 'تحويل بين الحسابات (لا يُحسب كمصروف)' : 'Transfer (not counted as expense)'}</small>
            <div class="form-row-3">
              <select id="fp-tr-from">${walletOpts}</select>
              <select id="fp-tr-to">${walletOpts}</select>
              <input type="number" id="fp-tr-amt" min="0.01" step="any" placeholder="${ar ? 'المبلغ' : 'Amount'}" required />
            </div>
            <button type="submit" class="btn btn-primary btn-sm" style="margin-top:6px">${ar ? 'تنفيذ التحويل' : 'Transfer'}</button>
          </form>` : ''}
        </div>

        <!-- #71 Installments / BNPL Tracker -->
        <div class="card">
          <div class="card-header">
            <h3>📆 ${ar ? 'سجل الأقساط (Installments)' : 'Installments Tracker'}</h3>
            <span class="tag-emerald">${fp.installments.filter((i) => i.paidCount < i.totalMonths).length}</span>
          </div>
          <form id="fp-inst-form" class="expense-form" style="margin-bottom:10px">
            <div class="form-row-2"><input type="text" id="fp-in-name" placeholder="${ar ? 'المنتج / القسط' : 'Item name'}" required /><input type="number" id="fp-in-monthly" min="1" step="any" placeholder="${ar ? 'القسط الشهري' : 'Monthly amt'}" required /></div>
            <div class="form-row-3"><input type="number" id="fp-in-paid" min="0" value="0" placeholder="${ar ? 'مدفوع' : 'Paid'}" /><input type="number" id="fp-in-total" min="1" value="12" placeholder="${ar ? 'إجمالي شهور' : 'Months'}" required /><button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'أضف' : 'Add'}</button></div>
          </form>
          <div class="list-stack">${fp.installments.map((it) => {
            const rem = Math.max(0, it.totalMonths - it.paidCount);
            const pct = Math.min(100, Math.round((it.paidCount / Math.max(1, it.totalMonths)) * 100));
            return `<div class="okr-card">
              <div class="cat-bar-head"><strong>${esc(it.name)}</strong><span>${it.paidCount}/${it.totalMonths} • ${money(rem * it.monthly)} ${ar ? 'متبقي' : 'left'} <button type="button" class="row-del" data-fp-idel="${esc(it.id)}">🗑</button></span></div>
              <div class="progress-bar" style="margin:6px 0"><div class="progress-fill ${rem === 0 ? 'fill-emerald' : 'fill-amber'}" style="width:${pct}%"></div></div>
              ${rem > 0 ? `<button type="button" class="btn btn-soft btn-sm" data-fp-ipay="${esc(it.id)}">✓ ${ar ? `دفع قسط (${money(it.monthly)})` : `Pay (${money(it.monthly)})`}</button>` : `<span class="tag-emerald">${ar ? 'تم السداد بالكامل ✅' : 'Paid off ✅'}</span>`}
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>
      </div>

      <div class="grid-2">
        <!-- #65 72-Hour Cooling-Off Wishlist -->
        <div class="card">
          <div class="card-header">
            <h3>⏳ ${ar ? 'قائمة انتظار 72 ساعة (ضد الشراء العاطفي)' : '72-Hour Impulse Wishlist'}</h3>
            <span class="tag-emerald">+15 🪙</span>
          </div>
          <form id="fp-wish-form" class="inline-form" style="grid-template-columns:1.4fr 100px auto;margin-bottom:10px">
            <input type="text" id="fp-wi-name" placeholder="${ar ? 'حاجة نفسك تشتريها...' : 'Item you want...'}" required />
            <input type="number" id="fp-wi-price" min="1" step="any" placeholder="${ar ? 'السعر' : 'Price'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${fp.wishlist.map((w) => {
            const hrsLeft = Math.max(0, Math.ceil((w.createdAt + 72 * 3600000 - Date.now()) / 3600000));
            return `<div class="bill-row">
              <span><strong>${esc(w.name)}</strong> (${money(w.price)})<div class="subtitle" style="font-size:0.74rem">${hrsLeft > 0 ? (ar ? `انتظر ${hrsLeft} ساعة قبل القرار` : `Wait ${hrsLeft}h`) : (ar ? 'جاهز للقرار ✅' : 'Ready to decide ✅')}</div></span>
              <span style="display:flex;gap:5px">
                <button type="button" class="btn btn-soft btn-sm" data-fp-wskip="${esc(w.id)}" title="${ar ? 'وفّرت الفلوس!' : 'Skipped & saved!'}">💚 ${ar ? 'وفّرتها' : 'Saved'}</button>
                <button type="button" class="row-del" data-fp-wrm="${esc(w.id)}">🗑</button>
              </span>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>

        <!-- #64 Cost in Work Hours Calculator -->
        <div class="card">
          <h3>⏱️ ${ar ? 'تكلفتها كام من وقت شغلك؟' : 'Cost in Work Hours Calculator'}</h3>
          <div class="form-row-2" style="margin:8px 0">
            <label class="field"><span>${ar ? 'ساعات شغلك/شهر' : 'Work hrs/month'}</span><input type="number" id="fp-work-hrs" min="1" value="${fp.workHoursPerMonth}" /></label>
            <label class="field"><span>${ar ? 'سعر الحاجة' : 'Item price'}</span><input type="number" id="fp-calc-price" min="0" step="any" placeholder="1500" /></label>
          </div>
          <div class="leak-summary" id="fp-work-result">
            ${hourlyRate > 0 ? (ar ? `ساعتك تساوي <strong>${money(hourlyRate)}</strong>` : `Your hour = <strong>${money(hourlyRate)}</strong>`) : (ar ? 'حدّد الدخل الشهري في خطة الميزانية بالأعلى أولاً.' : 'Set monthly income above first.')}
          </div>
        </div>
      </div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, renderExpenses, toast, ar, getMoney, onAwardGold } = ctx;
    const rerender = () => renderPanel({ state: getState(), money: getMoney(), ar: ar() });

    document.addEventListener('submit', (e) => {
      const f = e.target; if (!f) return;
      const st = getState(), fp = ensureFinState(st);

      if (f.id === 'fp-wallet-form') {
        e.preventDefault();
        fp.wallets.push({ id: 'wl_' + uid(), emoji: document.getElementById('fp-wl-emoji').value.trim() || '💳', name: document.getElementById('fp-wl-name').value.trim(), balance: Number(document.getElementById('fp-wl-bal').value) || 0 });
        save(); rerender(); toast(ar() ? '👛 تمت إضافة المحفظة' : 'Wallet added');
      } else if (f.id === 'fp-transfer-form') {
        e.preventDefault();
        const fromId = document.getElementById('fp-tr-from').value, toId = document.getElementById('fp-tr-to').value;
        const amt = Number(document.getElementById('fp-tr-amt').value) || 0;
        if (fromId === toId || amt <= 0) { toast(ar() ? 'اختَر حسابين مختلفين ومبلغاً صحيحاً' : 'Pick two different wallets'); return; }
        const w1 = fp.wallets.find((x) => x.id === fromId), w2 = fp.wallets.find((x) => x.id === toId);
        if (w1 && w2) {
          w1.balance = Number(w1.balance || 0) - amt;
          w2.balance = Number(w2.balance || 0) + amt;
          fp.transfers.unshift({ id: uid(), from: w1.name, to: w2.name, amount: amt, date: todayISO() });
          save(); rerender(); toast(ar() ? '⇄ تم التحويل بنجاح!' : 'Transfer done!');
        }
      } else if (f.id === 'fp-inst-form') {
        e.preventDefault();
        fp.installments.push({ id: uid(), name: document.getElementById('fp-in-name').value.trim(), monthly: Number(document.getElementById('fp-in-monthly').value) || 0, paidCount: Number(document.getElementById('fp-in-paid').value) || 0, totalMonths: Math.max(1, Number(document.getElementById('fp-in-total').value) || 12) });
        save(); rerender();
      } else if (f.id === 'fp-wish-form') {
        e.preventDefault();
        fp.wishlist.unshift({ id: uid(), name: document.getElementById('fp-wi-name').value.trim(), price: Number(document.getElementById('fp-wi-price').value) || 0, createdAt: Date.now() });
        save(); rerender(); toast(ar() ? '⏳ بدأ عدّاد الـ 72 ساعة!' : '⏳ 72h timer started!');
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = getState(), fp = ensureFinState(st);
      if (t.dataset && t.dataset.fpWbal) {
        const w = fp.wallets.find((x) => x.id === t.dataset.fpWbal);
        if (w) { w.balance = Number(t.value) || 0; save(); rerender(); }
      } else if (t.id === 'fp-work-hrs') {
        fp.workHoursPerMonth = Math.max(1, Number(t.value) || 160); save();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && (e.target.id === 'fp-calc-price' || e.target.id === 'fp-work-hrs')) {
        const st = getState(), fp = ensureFinState(st);
        const hrs = Math.max(1, Number(document.getElementById('fp-work-hrs')?.value) || fp.workHoursPerMonth || 160);
        const price = Number(document.getElementById('fp-calc-price')?.value) || 0;
        const inc = Number(st.monthlyPlan && st.monthlyPlan.income) || 0;
        const out = document.getElementById('fp-work-result');
        if (!out) return;
        if (inc <= 0) { out.textContent = ar() ? 'حدّد الدخل الشهري أولاً.' : 'Set monthly income first.'; return; }
        const rate = inc / hrs;
        const needed = price / rate;
        out.innerHTML = ar()
          ? `تكلفتها = <strong>${needed.toFixed(1)} ساعة شغل</strong> (${(needed / 8).toFixed(1)} يوم عمل) • ساعتك = ${getMoney()(rate)}`
          : `Cost = <strong>${needed.toFixed(1)} work hrs</strong> (${(needed / 8).toFixed(1)} days)`;
      }
    });

    document.addEventListener('click', (e) => {
      const st = getState(), fp = ensureFinState(st);
      const wd = e.target.closest('[data-fp-wdel]');
      if (wd) { fp.wallets = fp.wallets.filter((x) => x.id !== wd.dataset.fpWdel); save(); rerender(); return; }
      const id = e.target.closest('[data-fp-idel]');
      if (id) { fp.installments = fp.installments.filter((x) => x.id !== id.dataset.fpIdel); save(); rerender(); return; }
      const ip = e.target.closest('[data-fp-ipay]');
      if (ip) {
        const it = fp.installments.find((x) => x.id === ip.dataset.fpIpay);
        if (it && it.paidCount < it.totalMonths) {
          it.paidCount++;
          st.expenses.push({ id: uid(), amount: it.monthly, category: 'bills', note: `${ar() ? 'قسط' : 'Installment'}: ${it.name} (${it.paidCount}/${it.totalMonths})`, date: todayISO() });
          save(); renderExpenses(); toast(`✓ ${it.paidCount}/${it.totalMonths}`);
        }
        return;
      }
      const ws = e.target.closest('[data-fp-wskip]');
      if (ws) {
        fp.wishlist = fp.wishlist.filter((x) => x.id !== ws.dataset.fpWskip);
        if (onAwardGold) onAwardGold(15);
        save(); rerender(); toast(ar() ? '💚 قرار ذكي! وفّرت فلوسك (+15 🪙)' : '💚 Impulse skipped! (+15 🪙)');
        return;
      }
      const wr = e.target.closest('[data-fp-wrm]');
      if (wr) { fp.wishlist = fp.wishlist.filter((x) => x.id !== wr.dataset.fpWrm); save(); rerender(); }
    });
  }

  return { ensureFinState, renderPanel, bindEvents };
})();
