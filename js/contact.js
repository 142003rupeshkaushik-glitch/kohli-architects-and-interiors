/* Enquiry form: validation and WhatsApp click to chat message */
(function () {
  'use strict';
  const KA = window.KA || {};
  const form = document.getElementById('enquiryForm');
  if (!form) return;

  const WA = KA.WA_NUMBER || '919910921894';
  const success = document.getElementById('formSuccess');
  const fallback = document.getElementById('waFallback');

  const fields = {
    name: document.getElementById('fName'),
    phone: document.getElementById('fPhone'),
    email: document.getElementById('fEmail'),
    type: document.getElementById('fType'),
    location: document.getElementById('fLocation'),
    budget: document.getElementById('fBudget'),
    details: document.getElementById('fDetails')
  };

  const rules = {
    name: v => v.trim().length < 2 ? 'Please enter your full name.' : (/[0-9]/.test(v) ? 'Names should not contain numbers.' : ''),
    phone: v => {
      const digits = v.replace(/[^\d]/g, '');
      if (!digits) return 'Please enter a phone number so we can reach you.';
      // Indian mobile: 10 digits starting 6 to 9, optionally prefixed with 91 or 0
      const local = digits.replace(/^(91|0)(?=\d{10}$)/, '');
      if (/^[6-9]\d{9}$/.test(local)) return '';
      // Allow international numbers written with a leading +
      if (/^\+/.test(v.trim()) && digits.length >= 8 && digits.length <= 15) return '';
      return 'Please enter a valid 10 digit mobile number.';
    },
    email: v => !v.trim() ? 'Please enter your email address.' :
      (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, e.g. name@example.com.'),
    type: v => v ? '' : 'Please choose the type of project.',
    location: v => v.trim().length < 2 ? 'Please tell us where the project is located.' : '',
    details: v => v.trim().length < 10 ? 'Please add a few words about your project (at least 10 characters).' : ''
  };

  function validate(key) {
    const el = fields[key];
    const msg = rules[key] ? rules[key](el.value) : '';
    const wrap = el.closest('.field');
    const err = document.getElementById(el.id + '-err');
    wrap.classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) {
      err.textContent = msg;
      if (msg) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
    }
    return !msg;
  }

  // Validate on blur, and live once a field has shown an error
  Object.keys(rules).forEach(key => {
    const el = fields[key];
    el.addEventListener('blur', () => { if (el.value) validate(key); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) validate(key); });
    el.addEventListener('change', () => { if (el.closest('.field').classList.contains('has-error')) validate(key); });
  });

  function buildMessage() {
    const v = k => fields[k].value.trim();
    const lines = [
      'Hello Kohli Architects and Interiors,',
      'I would like to discuss a project. My details are below.',
      '',
      '*Name:* ' + v('name'),
      '*Phone:* ' + v('phone'),
      '*Email:* ' + v('email'),
      '*Project Type:* ' + v('type'),
      '*Preferred Location:* ' + v('location'),
      '*Approximate Budget:* ' + (v('budget') || 'Not specified'),
      '',
      '*Project Details:*',
      v('details'),
      '',
      '(Sent from the website enquiry form)'
    ];
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let firstBad = null;
    Object.keys(rules).forEach(k => { if (!validate(k) && !firstBad) firstBad = fields[k]; });
    if (firstBad) {
      success.hidden = true;
      firstBad.focus();
      return;
    }
    const url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(buildMessage());
    fallback.href = url;
    success.hidden = false;
    // Open WhatsApp in a new tab (desktop) or the app (mobile)
    const win = window.open(url, '_blank');
    if (win) {
      try { win.opener = null; } catch (err) { /* ignore */ }
    } else {
      // Popup blocked: the success panel offers a direct link
      fallback.focus();
    }
  });
})();
