'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'us-deposit-law.state.v1';
const SCHEMA_VERSION = 1;

let dialog = null;
let toast = null;
let toastText = null;
let toastUndo = null;
let toastTimer = 0;
let undoSnapshot = null;

function hideToast() {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  toastUndo.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, options = {}) {
  if (!toast) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  toastUndo.hidden = !options.onUndo;
  toastUndo.onclick = options.onUndo ? () => {
    const fn = options.onUndo;
    hideToast();
    fn();
  } : null;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

// Defensive global error escape hatch.
function installErrorEscape() {
  const recover = () => {
    showToast('Unexpected error occurred. Resetting form may help.', {
      durationMs: 6000,
      onUndo: () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        form = { ...DEFAULT_FORM, moveOutDate: localIsoDate() };
        writeFormToInputs();
        render();
        showToast('Form reset to defaults');
      }
    });
    if (toastUndo) toastUndo.textContent = 'Reset';
  };
  window.addEventListener('error', recover);
  window.addEventListener('unhandledrejection', recover);
}

function localIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str || ''))) return null;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function addStatutoryDays(startDate, count, dayType) {
  const dt = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  if (dayType === 'business') {
    let added = 0;
    while (added < count) {
      dt.setDate(dt.getDate() + 1);
      const day = dt.getDay();
      if (day !== 0 && day !== 6) added++;
    }
    return dt;
  }
  dt.setDate(dt.getDate() + count);
  return dt;
}

function formatLongDate(date) {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatMoney(amount) {
  return '$' + Math.max(0, Number(amount) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function diffCalendarDays(fromDate, toDate) {
  const a = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const b = Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((b - a) / 86400000);
}

function computeLawOutcome(law, form, today = new Date()) {
  const deposit = Math.max(0, Number(form.depositPaid) || 0);
  const returned = Math.min(deposit, Math.max(0, Number(form.amountReturned) || 0));
  const unreturned = Math.max(0, deposit - returned);

  let effectiveDays = law.days;
  if (law.code === 'FL' && form.statementStatus !== 'none') effectiveDays = law.altDays || 30;
  if (law.code === 'MT' && form.statementStatus !== 'none') effectiveDays = law.days;
  if (law.code === 'MT' && form.statementStatus === 'none') effectiveDays = law.altDays || 10;

  const moveDate = parseIsoDate(form.moveOutDate);
  const deadline = moveDate ? addStatutoryDays(moveDate, effectiveDays, law.dayType) : null;
  const daysDelta = deadline ? diffCalendarDays(today, deadline) : null;

  let maxClaim = unreturned;
  if (unreturned > 0) {
    if (law.extraMultiplier) {
      // States like CA/AZ/NY/KS where statutory penalty is on top of actual balance/deposit.
      const baseForPenalty = law.code === 'CA' || law.code === 'NY' ? deposit : unreturned;
      maxClaim = unreturned + baseForPenalty * law.extraMultiplier + (law.flatBonus || 0);
    } else {
      const multTotal = unreturned * (law.totalMultiplier || 1);
      if (law.code === 'LA') {
        maxClaim = unreturned + Math.max(300, unreturned * 2);
      } else {
        maxClaim = multTotal + (law.flatBonus || 0);
      }
    }
  }

  return {
    effectiveDays,
    moveDate,
    deadline,
    daysDelta,
    deposit,
    returned,
    unreturned,
    maxClaim
  };
}

function buildDemandLetter(law, form, outcome, today = new Date()) {
  const todayStr = formatLongDate(today);
  const tenant = form.tenantName.trim() || '[Your Full Name]';
  const landlord = form.landlordName.trim() || '[Landlord / Property Management Name]';
  const propAddr = form.propertyAddress.trim() || '[Rental Property Address]';
  const fwdAddr = form.forwardingAddress.trim() || '[Your Forwarding Mailing Address]';
  const moveStr = outcome.moveDate ? formatLongDate(outcome.moveDate) : '[Move-Out Date]';
  const deadlineStr = outcome.deadline ? formatLongDate(outcome.deadline) : '[Statutory Deadline Date]';
  const cureWindow = form.cureWindow || '10 business days';
  const disputeNote = form.disputeReason.trim();

  const statusLine = outcome.daysDelta !== null && outcome.daysDelta < 0
    ? `That ${outcome.effectiveDays}-${law.dayType}-day statutory deadline expired on ${deadlineStr} (${Math.abs(outcome.daysDelta)} day${Math.abs(outcome.daysDelta) === 1 ? '' : 's'} ago).`
    : `Under ${law.statute}, the statutory ${outcome.effectiveDays}-${law.dayType}-day return deadline is ${deadlineStr}.`;

  let statementParagraph = '';
  if (form.statementStatus === 'none') {
    statementParagraph = `To date, I have not received the remaining balance of ${formatMoney(outcome.unreturned)} nor a legally compliant itemized statement of deductions with supporting documentation.`;
  } else if (form.statementStatus === 'late') {
    statementParagraph = `The itemized statement was delivered after the statutory deadline of ${deadlineStr}. Under ${law.name} law (${law.statute}), failure to provide timely itemization forfeits the right to withhold deductions from the ${formatMoney(outcome.deposit)} deposit.`;
  } else {
    statementParagraph = `I dispute the deductions claimed against my ${formatMoney(outcome.deposit)} security deposit${disputeNote ? ` (${disputeNote})` : ''}. Normal wear and tear and unsubstantiated charges may not lawfully be withheld under ${law.statute}.`;
  }

  const fwdLine = form.forwardingStatus === 'yes'
    ? `My written forwarding address was previously provided. Please remit payment in full to:`
    : `Please treat this letter as formal written notice of my forwarding address. Please remit payment in full to:`;

  return [
    `${todayStr}`,
    ``,
    `VIA CERTIFIED MAIL (RETURN RECEIPT REQUESTED) & EMAIL`,
    ``,
    `To: ${landlord}`,
    `Re: Formal Demand for Return of Security Deposit — ${propAddr}`,
    `Statute: ${law.statute} (${law.name})`,
    ``,
    `Dear ${landlord}:`,
    ``,
    `I vacated the rental premises at ${propAddr} and surrendered possession on ${moveStr}. At the start of my tenancy, I paid a security deposit of ${formatMoney(outcome.deposit)}. To date, ${formatMoney(outcome.returned)} has been returned, leaving an unreturned balance of ${formatMoney(outcome.unreturned)}.`,
    ``,
    `Under ${law.name} law (${law.statute}), a landlord must return the security deposit or deliver a compliant itemized written accounting within ${law.deadlineRule}. ${statusLine}`,
    ``,
    statementParagraph,
    ``,
    `STATUTORY REMEDIES & PENALTIES: Please be advised that under ${law.statute}, wrongful or bad-faith retention of a security deposit exposes a landlord to statutory damages (${law.penaltyLabel})${outcome.unreturned > 0 ? ` — up to ${formatMoney(outcome.maxClaim)} in potential recovery` : ''} plus court costs and reasonable attorney fees where authorized by law.`,
    ``,
    `${fwdLine}`,
    `${tenant}`,
    `${fwdAddr}`,
    ``,
    `Please send a check or electronic transfer for ${formatMoney(outcome.unreturned)} within ${cureWindow} of your receipt of this notice. If full payment is not received by that date, I am prepared to pursue all available legal remedies in Small Claims Court without further notice.`,
    ``,
    `Sincerely,`,
    ``,
    `${tenant}`
  ].join('\n');
}

const DEFAULT_FORM = {
  stateCode: 'CA',
  moveOutDate: '',
  depositPaid: '2500',
  amountReturned: '0',
  statementStatus: 'none',
  forwardingStatus: 'yes',
  tenantName: '',
  landlordName: '',
  propertyAddress: '',
  forwardingAddress: '',
  cureWindow: '10 business days',
  disputeReason: ''
};

let form = { ...DEFAULT_FORM, moveOutDate: localIsoDate() };
let lastSavedSnapshot = null;

function readSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== SCHEMA_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSavedState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...form }));
  } catch {}
}

function hasUnsavedDraft() {
  return Boolean(form.tenantName.trim() || form.landlordName.trim() || form.propertyAddress.trim());
}

const stateMap = new Map(STATES_LAW.map(s => [s.code, s]));

function populateStates(stateSelect) {
  const sorted = [...STATES_LAW].sort((a, b) => a.name.localeCompare(b.name, 'en-US'));
  for (const s of sorted) {
    stateSelect.add(new Option(`${s.name} (${s.code})`, s.code));
  }
}

function readInputsToForm() {
  const stateSelect = el('stateSelect');
  form.stateCode = stateMap.has(stateSelect.value) ? stateSelect.value : 'CA';
  form.moveOutDate = el('moveOutDate').value;
  form.depositPaid = el('depositPaid').value;
  form.amountReturned = el('amountReturned').value;
  form.statementStatus = el('statementStatus').value;
  form.forwardingStatus = el('forwardingStatus').value;
  form.tenantName = el('tenantName').value;
  form.landlordName = el('landlordName').value;
  form.propertyAddress = el('propertyAddress').value;
  form.forwardingAddress = el('forwardingAddress').value;
  form.cureWindow = el('cureWindow').value;
  form.disputeReason = el('disputeReason').value;
}

function writeFormToInputs() {
  el('stateSelect').value = stateMap.has(form.stateCode) ? form.stateCode : 'CA';
  el('moveOutDate').value = form.moveOutDate;
  el('depositPaid').value = form.depositPaid;
  el('amountReturned').value = form.amountReturned;
  el('statementStatus').value = form.statementStatus;
  el('forwardingStatus').value = form.forwardingStatus;
  el('tenantName').value = form.tenantName;
  el('landlordName').value = form.landlordName;
  el('propertyAddress').value = form.propertyAddress;
  el('forwardingAddress').value = form.forwardingAddress;
  el('cureWindow').value = form.cureWindow;
  el('disputeReason').value = form.disputeReason;
}

function render() {
  const law = stateMap.get(form.stateCode) || stateMap.get('CA');
  const today = new Date();
  const outcome = computeLawOutcome(law, form, today);

  const badge = el('statusBadge');
  badge.classList.remove('overdue', 'upcoming');
  if (outcome.daysDelta === null) {
    badge.textContent = 'ENTER MOVE-OUT DATE';
  } else if (outcome.daysDelta < 0) {
    const d = Math.abs(outcome.daysDelta);
    badge.textContent = `OVERDUE BY ${d} DAY${d === 1 ? '' : 'S'}`;
    badge.classList.add('overdue');
  } else if (outcome.daysDelta === 0) {
    badge.textContent = 'DEADLINE IS TODAY';
    badge.classList.add('overdue');
  } else {
    badge.textContent = `${outcome.daysDelta} DAY${outcome.daysDelta === 1 ? '' : 'S'} REMAINING`;
    badge.classList.add('upcoming');
  }

  el('statuteCite').textContent = law.statute;
  el('deadlineDate').textContent = outcome.deadline ? formatLongDate(outcome.deadline) : '—';
  el('deadlineWindow').textContent = `${outcome.effectiveDays} ${law.dayType} days`;
  el('unreturnedBalance').textContent = formatMoney(outcome.unreturned);
  el('balanceNote').textContent = `of ${formatMoney(outcome.deposit)} deposit`;
  el('maxClaim').textContent = formatMoney(outcome.maxClaim);
  el('penaltyRule').textContent = law.penaltyLabel;
  el('penaltyDetail').textContent = law.penaltySummary;
  el('stateNote').textContent = `Rule note: ${law.notes}`;

  const fwdAlert = el('forwardingAlert');
  if (law.forwardingRequired && form.forwardingStatus === 'no') {
    fwdAlert.hidden = false;
    fwdAlert.textContent = `${law.name} strictly requires a written forwarding address to trigger the return clock or statutory penalties. Send your address in writing immediately.`;
  } else {
    fwdAlert.hidden = true;
    fwdAlert.textContent = '';
  }

  el('letterPreview').textContent = buildDemandLetter(law, form, outcome, today);
}

function applyHashState() {
  const hash = location.hash.replace(/^#/, '');
  if (!hash) return false;
  const params = new URLSearchParams(hash);
  const st = (params.get('state') || '').toUpperCase();
  if (stateMap.has(st)) {
    form.stateCode = st;
    return true;
  }
  return false;
}

function init() {
  dialog = document.querySelector('dialog');
  toast = el('toast');
  toastText = el('toastText');
  toastUndo = el('toastUndo');
  installErrorEscape();
  el('version').textContent = RELEASE;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';

  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'us-deposit-law', v: RELEASE, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  populateStates(el('stateSelect'));
  const saved = readSavedState();
  if (saved) {
    for (const key of Object.keys(DEFAULT_FORM)) {
      if (typeof saved[key] === 'string') form[key] = saved[key];
    }
  }
  if (!form.moveOutDate) form.moveOutDate = localIsoDate();
  applyHashState();
  writeFormToInputs();
  render();

  const inputs = [
    'stateSelect', 'moveOutDate', 'depositPaid', 'amountReturned',
    'statementStatus', 'forwardingStatus', 'tenantName', 'landlordName',
    'propertyAddress', 'forwardingAddress', 'cureWindow', 'disputeReason'
  ];
  for (const id of inputs) {
    const node = el(id);
    const onUpdate = () => {
      readInputsToForm();
      writeSavedState();
      render();
    };
    node.addEventListener('input', onUpdate);
    node.addEventListener('change', onUpdate);
  }

  el('help').onclick = () => dialog.showModal();
  window.addEventListener('keydown', e => {
    if (e.key === '?' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      if (!dialog.open) dialog.showModal();
    }
  });
  window.addEventListener('hashchange', () => {
    if (applyHashState()) {
      writeFormToInputs();
      render();
    }
  });

  el('loadSample').onclick = () => {
    const sampleDate = new Date();
    sampleDate.setDate(sampleDate.getDate() - 32);
    form = {
      stateCode: 'CA',
      moveOutDate: localIsoDate(sampleDate),
      depositPaid: '2800',
      amountReturned: '0',
      statementStatus: 'none',
      forwardingStatus: 'yes',
      tenantName: 'Jordan Taylor',
      landlordName: 'Oakridge Property Management',
      propertyAddress: '1420 Maple Ave, Apt 4B, Sacramento, CA 95814',
      forwardingAddress: '890 Pine St, Apt 2A, Sacramento, CA 95811',
      cureWindow: '10 business days',
      disputeReason: ''
    };
    writeFormToInputs();
    writeSavedState();
    render();
    showToast('Sample CA overdue dispute loaded');
  };

  el('resetForm').onclick = () => {
    undoSnapshot = { ...form };
    form = { ...DEFAULT_FORM, moveOutDate: localIsoDate() };
    writeFormToInputs();
    writeSavedState();
    render();
    toastUndo.textContent = 'Undo';
    showToast('Form cleared', {
      durationMs: 4500,
      onUndo: () => {
        if (!undoSnapshot) return;
        form = { ...undoSnapshot };
        undoSnapshot = null;
        writeFormToInputs();
        writeSavedState();
        render();
        showToast('Previous draft restored');
      }
    });
  };

  el('copyLetter').onclick = async () => {
    const text = el('letterPreview').textContent || '';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('Demand letter copied');
        return;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Demand letter copied');
    } catch {
      showToast('Select and copy the letter text manually');
    }
  };

  el('printLetter').onclick = () => {
    try {
      window.print();
    } catch {
      showToast('Use your browser Print menu (Ctrl+P / ⌘P)');
    }
  };

  el('downloadLetter').onclick = () => {
    const text = el('letterPreview').textContent || '';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `demand-letter-${form.stateCode.toLowerCase()}.txt`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Saved demand-letter-${form.stateCode.toLowerCase()}.txt`);
  };

  el('shareResult').onclick = async () => {
    const law = stateMap.get(form.stateCode) || stateMap.get('CA');
    const baseUrl = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/us-deposit-law/'
      : `${location.origin}${location.pathname}#state=${law.code}`;
    const summary = `${law.name} Security Deposit Law (${law.statute}): ${law.deadlineRule}. Penalty: ${law.penaltyLabel}.`;
    const shareText = `${summary}\n${baseUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${law.name} Deposit Return Law`,
          text: summary,
          url: baseUrl
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast('State law summary & link copied');
        return;
      }
    } catch {}
    showToast(`${law.code} summary ready (${law.statute})`);
  };
}

if (typeof document !== 'undefined') {
  init();
}

if (typeof module !== 'undefined') {
  module.exports = { computeLawOutcome, buildDemandLetter, addStatutoryDays, parseIsoDate };
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
