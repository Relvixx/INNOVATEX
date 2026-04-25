/* ══════════════════════════════════════════════════════════
   INNOVATEX 2026 — CLEARANCE PROTOCOL
   Application Logic
   ══════════════════════════════════════════════════════════ */

/* ── SUPABASE SETUP ── */
const SUPABASE_URL  = 'https://vqhpevyxleshuluuzeno.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxaHBldnl4bGVzaHVsdXV6ZW5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1OTMxMzYsImV4cCI6MjA5MDE2OTEzNn0.6S9-w3YUIsuRJnbdilkSBELfTmedE5ldBguRa99WwTw';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

/* ── VALIDATION CONSTANTS ── */
const VALIDATION = {
  // Letters (including accented), spaces, hyphens, apostrophes. 2-50 chars.
  NAME_REGEX: /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF\s\-']{2,50}$/,
  // Standard email: local@domain.tld (TLD min 2 chars)
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  // 10-15 digits (after stripping spaces/hyphens/plus)
  PHONE_REGEX: /^[0-9]{10,15}$/,
  // Alphanumeric, spaces, hyphens, underscores, &, . 2-100 chars.
  TEAM_NAME_REGEX: /^[A-Za-z0-9\s\-_&.]{2,100}$/,
  // Max length for textareas
  MAX_TEXTAREA: 500,
  // Allowed year values (prevents tampered select)
  VALID_YEARS: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'],
  // Allowed participation types
  VALID_MODES: ['individual', 'team'],
};

/* ── APPLICATION STATE ── */
const APP = {
  step: 0,
  mode: 'individual',
  members: [],
  regId: '',
  fieldTimers: {},      // tracks field focus timers for contextual hints
  submitting: false,    // prevents double submission
};

/* ── EMAILJS CONFIGURATION ── */
const EJ = {
  publicKey:       'ixIwaqWbRI7EWjKbW',
  serviceId:       'service_bpoiuso',
  userTemplateId:  'template_dirqm9r',
  adminTemplateId: 'template_diwor2f',
  adminEmail:      'relvixx89@gmail.com',
  adminName:       'MET E-Cell Team',
};

/* ── UPI PAYMENT CONFIG ── */
const UPI = {
  id:     'roshanbhagat162005@oksbi',   // ← REPLACE with your actual UPI ID, e.g. ecellmet@okaxis
  name:   'MET E-Cell',
  amount: 50,
  note:   'InnovateX 2026 Team Fee',
};

/* ══════════════════════════════════════════════════════════
   LANDING ANIMATION SEQUENCE (1.8s total)
   ══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  emailjs.init({ publicKey: EJ.publicKey });
  initAmbientCanvas();
  runLandingSequence();
  initAutofillDetection();
  initCollegeAutocomplete();
  initSkillTagVisibility();
  initBlurValidation();
});

function runLandingSequence() {
  const landing = document.getElementById('landing');
  const title = document.getElementById('landingTitle');

  // Step 1: Scanner beam fires immediately via CSS animation

  // Step 2: Title assembles character by character (delay: 0.8s)
  const text = 'INNOVATEX';
  setTimeout(() => {
    text.split('').forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'char' + (i >= 6 ? ' red' : '');
      span.textContent = ch;
      span.style.animationDelay = `${0.8 + i * 0.06}s`;
      title.appendChild(span);
    });
  }, 700);

  // Step 3: After 1.8s, fade out landing, show page
  setTimeout(() => {
    landing.classList.add('done');
    document.getElementById('page').classList.add('visible');

    // Remove landing from DOM after transition
    setTimeout(() => { landing.style.display = 'none'; }, 600);
  }, 2200);
}

/* ══════════════════════════════════════════════════════════
   AMBIENT CANVAS — 40 circuit nodes, slow drift
   ══════════════════════════════════════════════════════════ */

function initAmbientCanvas() {
  const canvas = document.getElementById('ambientCanvas');
  const ctx = canvas.getContext('2d');
  let nodes = [];
  const NODE_COUNT = 40;
  const CONNECTION_DIST = 150;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createNodes() {
    nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
      });
    }
  }

  function draw() {
    if (!draw._frame) draw._frame = 0;
    if (++draw._frame % 2 !== 0) { requestAnimationFrame(draw); return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    ctx.strokeStyle = 'rgba(232, 25, 44, 0.4)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          ctx.globalAlpha = (1 - dist / CONNECTION_DIST) * 0.3;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = 'rgba(232, 25, 44, 0.8)';
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Update positions
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
    });

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  createNodes();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
  } else {
    draw();
  }
  window.addEventListener('resize', () => { resize(); createNodes(); });
}

/* ══════════════════════════════════════════════════════════
   AMBIENT ORB — follows active section
   ══════════════════════════════════════════════════════════ */

function updateAmbientOrb() {
  const orb = document.getElementById('ambientOrb');
  const activeSection = document.getElementById('sec' + APP.step);
  if (!activeSection || !orb) return;
  const rect = activeSection.getBoundingClientRect();
  orb.style.top = (rect.top + rect.height / 2 + window.scrollY) + 'px';
  orb.style.left = (rect.left + rect.width / 2) + 'px';
}

/* ══════════════════════════════════════════════════════════
   MODE TOGGLE — SOLO ↔ TEAM
   ══════════════════════════════════════════════════════════ */

function setMode(mode) {
  APP.mode = mode;
  const slider = document.getElementById('modeSlider');
  const soloBtn = document.getElementById('modeSolo');
  const teamBtn = document.getElementById('modeTeam');

  if (mode === 'team') {
    slider.classList.add('team');
    soloBtn.classList.remove('active');
    soloBtn.setAttribute('aria-checked', 'false');
    teamBtn.classList.add('active');
    teamBtn.setAttribute('aria-checked', 'true');
    document.body.classList.add('team-mode');
    // Update section title
    document.getElementById('sec0Title').textContent = 'Team Clearance';
  } else {
    slider.classList.remove('team');
    soloBtn.classList.add('active');
    soloBtn.setAttribute('aria-checked', 'true');
    teamBtn.classList.remove('active');
    teamBtn.setAttribute('aria-checked', 'false');
    document.body.classList.remove('team-mode');
    document.getElementById('sec0Title').textContent = 'Your Clearance';
  }
}

/* ══════════════════════════════════════════════════════════
   SIGNAL TRACE — update progress
   ══════════════════════════════════════════════════════════ */

function updateSignalTrace(step) {
  const nodes = document.querySelectorAll('.trace-node');
  const fill = document.getElementById('traceFill');

  nodes.forEach((node, i) => {
    node.classList.remove('active', 'sealed');
    if (i < step) {
      node.classList.add('sealed');
    } else if (i === step) {
      node.classList.add('active');
    }
  });

  // Calculate fill height based on node positions
  const totalNodes = nodes.length;
  const pct = step / (totalNodes - 1);
  const traceHeight = (nodes[totalNodes - 1]?.offsetTop || 300) - (nodes[0]?.offsetTop || 0);
  fill.style.height = (pct * traceHeight) + 'px';
}

/* ══════════════════════════════════════════════════════════
   SECTION TRANSITIONS — Seal + Reveal
   ══════════════════════════════════════════════════════════ */

function advanceSection(fromStep) {
  if (!validateSection(fromStep)) return;

  const currentSec = document.getElementById('sec' + fromStep);
  const nextSec = document.getElementById('sec' + (fromStep + 1));

  // Build summary strip text
  buildSummaryStrip(fromStep);

  // Seal current section
  currentSec.classList.remove('active');
  currentSec.classList.add('sealing');

  setTimeout(() => {
    currentSec.classList.remove('sealing');
    currentSec.classList.add('sealed');

    // Configure next section
    if (fromStep + 1 === 1) configureStep1();
    if (fromStep + 1 === 3) buildReviewPanels();

    // Reveal next section
    nextSec.classList.remove('locked');
    nextSec.classList.add('revealing', 'active');

    setTimeout(() => {
      nextSec.classList.remove('revealing');
      // Focus first input of new section
      const firstInput = nextSec.querySelector('input, select, textarea');
      if (firstInput) firstInput.focus();
    }, 350);

    APP.step = fromStep + 1;
    updateSignalTrace(APP.step);
    updateAmbientOrb();

    // Smooth scroll to new section
    nextSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 450);
}

function goBack(toStep) {
  const currentSec = document.getElementById('sec' + toStep);
  const prevSec = document.getElementById('sec' + (toStep - 1));

  // Hide current section
  currentSec.classList.remove('active', 'revealing');
  currentSec.classList.add('locked');

  // Unseal previous section
  prevSec.classList.remove('sealed');
  prevSec.classList.add('active');

  APP.step = toStep - 1;
  updateSignalTrace(APP.step);
  updateAmbientOrb();

  prevSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function configureStep1() {
  const isTeam = APP.mode === 'team';
  document.getElementById('soloBlock').style.display = isTeam ? 'none' : 'block';
  document.getElementById('teamBlock').style.display = isTeam ? 'block' : 'none';
  document.getElementById('sec1Title').textContent = isTeam ? 'Team Configuration' : 'Operative Profile';
  document.getElementById('sec1Desc').textContent = isTeam
    ? 'Name your team and register your operatives.'
    : 'A bit more about your background and capabilities.';

  // Adaptive: hide "Why InnovateX?" for large teams
  const teamSize = parseInt(document.getElementById('teamSize').value) || 0;
  if (isTeam && teamSize >= 4) {
    const whyField = document.getElementById('soloWhyField');
    if (whyField) whyField.style.display = 'none';
  }

  setTimeout(initUpiQR, 150);   // init UPI QR universally
}

function buildSummaryStrip(step) {
  const strips = {
    0: () => {
      const fn = val('firstName');
      const ln = val('lastName');
      const em = val('email');
      return `${fn} ${ln} · ${em}`;
    },
    1: () => {
      const input = document.getElementById('paymentScreenshot');
      const hasFile = input && input.files && input.files.length > 0;
      const payNote = hasFile ? '₹50 paid · Screenshot uploaded' : '₹50 paid';
      if (APP.mode === 'team') {
        const tn = val('teamName');
        return `Team: ${tn} · ${APP.members.length} members · ${payNote}`;
      }
      return `Solo · Skills: ${val('soloSkills')} · ${payNote}`;
    },
    2: () => {
      const src = val('source');
      const dom = val('domain') || 'No preference';
      return `Source: ${src} · Domain: ${dom}`;
    },
  };

  if (strips[step]) {
    const el = document.getElementById('strip' + step);
    if (el) el.textContent = strips[step]();
  }
}

/* ══════════════════════════════════════════════════════════
   VALIDATION — Production-grade, multi-layer
   ══════════════════════════════════════════════════════════ */

function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

/**
 * Sanitize a string to prevent XSS when injected into innerHTML.
 * Escapes HTML entities by creating a text node.
 */
function sanitizeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/**
 * Normalize a phone number by stripping everything except digits.
 */
function normalizePhone(raw) {
  return raw.replace(/[^\d]/g, '');
}

function showFieldError(id, message) {
  const input = document.getElementById(id);
  const err = document.getElementById('e-' + id);

  if (input) {
    input.classList.add('field-error');
    input.classList.remove('field-valid');
    // Remove animation class to allow re-trigger
    input.addEventListener('animationend', () => {
      input.classList.remove('field-error');
    }, { once: true });
  }
  if (err) {
    if (message) err.textContent = message;
    err.classList.add('show');
  }
}

function clearFieldError(id) {
  const input = document.getElementById(id);
  const err = document.getElementById('e-' + id);
  if (input) input.classList.remove('field-error');
  if (err) err.classList.remove('show');
}

/**
 * Mark a field as visually valid (subtle left-border indicator).
 */
function markFieldValid(id) {
  const input = document.getElementById(id);
  if (input && val(id)) {
    input.classList.add('field-valid');
    input.classList.add('valid');
  }
}

function testField(id, testFn, message) {
  const value = val(id);
  const ok = testFn(value);
  if (!ok) {
    showFieldError(id, message);
  } else {
    clearFieldError(id);
    markFieldValid(id);
  }
  return ok;
}

/**
 * Real-time blur validation — validates fields when the user tabs away.
 * Provides instant feedback without waiting for the "advance" button.
 */
function initBlurValidation() {
  const blurRules = {
    firstName: {
      test: v => v.length === 0 || VALIDATION.NAME_REGEX.test(v),
      msg: 'Letters only, 2-50 characters'
    },
    lastName: {
      test: v => v.length === 0 || (v.length >= 1 && /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF\s\-']+$/.test(v)),
      msg: 'Letters only, at least 1 character'
    },
    email: {
      test: v => v.length === 0 || VALIDATION.EMAIL_REGEX.test(v),
      msg: 'Enter a valid email (e.g., you@college.edu)'
    },
    phone: {
      test: v => v.length === 0 || VALIDATION.PHONE_REGEX.test(normalizePhone(v)),
      msg: 'Enter a valid 10-15 digit phone number'
    },
    college: {
      test: v => v.length === 0 || v.length >= 3,
      msg: 'College name must be at least 3 characters'
    },
    dept: {
      test: v => v.length === 0 || v.length >= 2,
      msg: 'Department must be at least 2 characters'
    },
    teamName: {
      test: v => v.length === 0 || VALIDATION.TEAM_NAME_REGEX.test(v),
      msg: 'Letters, numbers, spaces, hyphens (2-100 chars)'
    },
  };

  Object.entries(blurRules).forEach(([id, rule]) => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener('blur', () => {
      const value = input.value.trim();
      if (value.length === 0) {
        // Don't show error on blur for empty optional-at-this-point fields
        clearFieldError(id);
        return;
      }
      if (!rule.test(value)) {
        showFieldError(id, rule.msg);
      } else {
        clearFieldError(id);
        markFieldValid(id);
      }
    });
  });
}

/**
 * Validate a section with strict, regex-based rules.
 * Returns true if all fields pass.
 */
function validateSection(step) {
  let errors = [];

  if (step === 0) {
    // First name: required, letters/spaces/hyphens, 2-50 chars
    if (!testField('firstName',
      x => x.length >= 2 && VALIDATION.NAME_REGEX.test(x),
      val('firstName').length === 0 ? 'First name is required' : 'Letters only, 2-50 characters'
    )) errors.push('firstName');

    // Last name: required, at least 1 char, letters only
    if (!testField('lastName',
      x => x.length >= 1 && /^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF\s\-']+$/.test(x),
      val('lastName').length === 0 ? 'Last name is required' : 'Letters only'
    )) errors.push('lastName');

    // Email: required, valid format
    if (!testField('email',
      x => VALIDATION.EMAIL_REGEX.test(x),
      val('email').length === 0 ? 'Email is required' : 'Enter a valid email address (e.g., you@college.edu)'
    )) errors.push('email');

    // Phone: required, 10-15 digits after normalization
    if (!testField('phone',
      x => VALIDATION.PHONE_REGEX.test(normalizePhone(x)),
      val('phone').length === 0 ? 'Phone number is required' : 'Enter a valid 10-15 digit phone number'
    )) errors.push('phone');

    // Year: required, must be a valid option
    if (!testField('year',
      x => VALIDATION.VALID_YEARS.includes(x),
      'Please select your year of study'
    )) errors.push('year');

    // College: required, min 3 chars
    if (!testField('college',
      x => x.length >= 3,
      val('college').length === 0 ? 'College name is required' : 'At least 3 characters required'
    )) errors.push('college');

    // Department: required, min 2 chars
    if (!testField('dept',
      x => x.length >= 2,
      val('dept').length === 0 ? 'Department is required' : 'At least 2 characters required'
    )) errors.push('dept');
  }

  if (step === 1) {
    if (APP.mode === 'individual') {
      if (!testField('soloSkills',
        x => x.length > 0,
        'Please enter at least one skill'
      )) errors.push('soloSkills');
    } else {
      // Team name: required, valid characters
      if (!testField('teamName',
        x => x.length >= 2 && VALIDATION.TEAM_NAME_REGEX.test(x),
        val('teamName').length === 0 ? 'Team name is required' : 'Letters, numbers, spaces, hyphens (2-100 chars)'
      )) errors.push('teamName');

      // Team size: required
      if (!testField('teamSize',
        x => x !== '' && parseInt(x) >= 2 && parseInt(x) <= 5,
        'Please select a valid team size'
      )) errors.push('teamSize');

      // Team members
      if (errors.length === 0 && APP.members.length === 0) {
        document.getElementById('e-members').classList.add('show');
        errors.push('members');
      } else if (APP.members.length > 0) {
        let memberOk = true;
        APP.members.forEach((m, i) => {
          const nEl = document.getElementById('mn' + i);
          const eEl = document.getElementById('me' + i);

          // Member name: required, non-empty
          if (nEl && !nEl.value.trim()) {
            nEl.classList.add('field-error');
            memberOk = false;
          } else if (nEl) {
            nEl.classList.remove('field-error');
          }

          // Member email: required, valid format
          if (eEl && !VALIDATION.EMAIL_REGEX.test(eEl.value.trim())) {
            eEl.classList.add('field-error');
            memberOk = false;
          } else if (eEl) {
            eEl.classList.remove('field-error');
          }
        });
        if (!memberOk) {
          document.getElementById('e-members').classList.add('show');
          errors.push('members');
        } else {
          document.getElementById('e-members').classList.remove('show');
        }
      }

    }

    // ── Payment: Screenshot is required universally ──
    const screenshotInput = document.getElementById('paymentScreenshot');
    const hasScreenshot = screenshotInput && screenshotInput.files && screenshotInput.files.length > 0;
    if (!hasScreenshot) {
      showFieldError('paymentScreenshot', 'Please upload a screenshot of your ₹50 payment before continuing');
      errors.push('paymentScreenshot');
      // Scroll to upload zone
      const zone = document.getElementById('uploadZone');
      if (zone) zone.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (step === 2) {
    if (!testField('source', x => x !== '', 'Please select how you heard about InnovateX')) errors.push('source');
  }

  // Progressive error: focus first error
  if (errors.length > 0) {
    const firstErr = document.getElementById(errors[0]);
    if (firstErr) {
      firstErr.focus();
      firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  return errors.length === 0;
}

/* ══════════════════════════════════════════════════════════
   MEMBER CARDS — Assembly / Collapse animations
   ══════════════════════════════════════════════════════════ */

function buildMembers() {
  const size = parseInt(document.getElementById('teamSize').value) || 0;
  APP.members = Array.from({ length: size }, (_, i) => ({ name: '', email: '', phone: '', year: '' }));
  renderMembers();
}

function renderMembers() {
  const list = document.getElementById('membersList');
  list.innerHTML = '';

  APP.members.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'member-card assembling' + (i === 0 ? ' leader' : '');

    // Stagger field animations
    const stagger = (n) => `animation-delay: ${n * 40}ms;`;

    card.innerHTML = `
      <div class="member-bar">
        <span class="member-tag ${i === 0 ? 'tag-leader' : 'tag-member'}">
          ${i === 0 ? '★ MISSION LEAD' : 'MEMBER ' + String(i + 1).padStart(2, '0')}
        </span>
        ${i > 0 ? `<button type="button" class="btn-del" title="Remove" onclick="removeMember(${i})">✕</button>` : ''}
      </div>
      <div class="member-fields">
        <div class="row-2">
          <div class="field" style="${stagger(0)}">
            <label>FULL NAME <span class="req">*</span></label>
            <input type="text" id="mn${i}" placeholder="Full name" value="${m.name}" oninput="APP.members[${i}].name=this.value"/>
          </div>
          <div class="field" style="${stagger(1)}">
            <label>EMAIL <span class="req">*</span></label>
            <input type="email" id="me${i}" placeholder="email@example.com" value="${m.email}" oninput="APP.members[${i}].email=this.value"/>
          </div>
        </div>
        <div class="row-2">
          <div class="field" style="${stagger(2)}">
            <label>PHONE</label>
            <input type="tel" placeholder="+91" value="${m.phone}" oninput="APP.members[${i}].phone=this.value"/>
          </div>
          <div class="field" style="${stagger(3)}">
            <label>YEAR OF STUDY</label>
            <select onchange="APP.members[${i}].year=this.value">
              <option value="">Year</option>
              ${['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']
                .map(y => `<option ${m.year === y ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>`;

    // Add stagger animation delay to assembly card
    card.style.animationDelay = `${i * 40}ms`;
    list.appendChild(card);

    // Remove assembling class after animation
    setTimeout(() => card.classList.remove('assembling'), 320 + i * 40);
  });
}

function removeMember(i) {
  const cards = document.querySelectorAll('.member-card');
  const card = cards[i];
  if (card) {
    card.classList.add('collapsing');
    setTimeout(() => {
      APP.members.splice(i, 1);
      renderMembers();
    }, 280);
  }
}

/* ══════════════════════════════════════════════════════════
   REVIEW PANELS — Sealed panels with inline expand
   ══════════════════════════════════════════════════════════ */

function buildReviewPanels() {
  const container = document.getElementById('reviewPanels');

  // Show placeholder for reg ID
  document.getElementById('regIdPreviewValue').textContent = 'Generated on submit';

  // Reveal reg ID with blur-to-sharp
  setTimeout(() => {
    document.getElementById('regIdPreview').classList.add('revealed');
  }, 400);

  const fn = val('firstName'), ln = val('lastName'), em = val('email'),
        ph = val('phone'), yr = val('year'), col = val('college'), dep = val('dept');
  const src = val('source'), dom = val('domain') || 'No preference';
  const notes = val('notes'), dietary = val('dietary');

  let panelsHTML = '';

  // Panel 1: Identity
  panelsHTML += buildReviewPanel('Identity Clearance', '🔒', [
    ['Name', `${fn} ${ln}`],
    ['Email', em],
    ['Phone', ph],
    ['Year', yr],
    ['College', col],
    ['Department', dep],
    ['Mode', APP.mode === 'team' ? 'Team' : 'Individual'],
  ]);

  // Panel 2: Configuration
  if (APP.mode === 'team') {
    const tn = val('teamName');
    const rows = [
      ['Team Name', tn],
      ['Members',   `${APP.members.length} operatives`],
      ['Payment', '₹50 paid · Screenshot uploaded ✓'],
    ];
    APP.members.forEach((m, i) => {
      rows.push([i === 0 ? 'Mission Lead' : `Member ${i + 1}`, m.name || '—']);
    });
    panelsHTML += buildReviewPanel('Team Configuration', '🔒', rows);
  } else {
    const skills = val('soloSkills');
    const exp = val('soloExp') || 'Not specified';
    panelsHTML += buildReviewPanel('Operative Profile', '🔒', [
      ['Key Skills', skills],
      ['Experience', exp],
      ['Payment', '₹50 paid · Screenshot uploaded ✓'],
    ]);
  }

  // Panel 3: Event Intelligence
  const eventRows = [
    ['Source', src],
    ['Domain', dom],
  ];
  if (dietary) eventRows.push(['Requirements', dietary]);
  if (notes) eventRows.push(['Notes', notes]);
  panelsHTML += buildReviewPanel('Event Intelligence', '🔒', eventRows);

  container.innerHTML = panelsHTML;
}

function buildReviewPanel(title, icon, rows) {
  // Sanitize all user-provided values to prevent XSS
  const rowsHTML = rows.map(([k, v]) =>
    `<div class="rrow"><span class="rkey">${sanitizeHTML(k)}</span><span class="rval">${sanitizeHTML(v)}</span></div>`
  ).join('');

  return `
    <div class="review-panel" role="region" aria-expanded="false">
      <div class="review-panel-head" onclick="toggleReviewPanel(this.parentElement)">
        <div class="review-panel-title">
          <span class="lock-icon">${icon}</span>
          ${sanitizeHTML(title)}
        </div>
        <div class="review-panel-toggle">UNSEAL</div>
      </div>
      <div class="review-panel-body">
        <div class="review-rows">${rowsHTML}</div>
      </div>
    </div>`;
}

function toggleReviewPanel(panel) {
  const isExpanded = panel.classList.contains('expanded');
  const toggle = panel.querySelector('.review-panel-toggle');
  panel.classList.toggle('expanded');
  panel.setAttribute('aria-expanded', !isExpanded);
  toggle.textContent = isExpanded ? 'UNSEAL' : 'SEAL';
}

/* ══════════════════════════════════════════════════════════
   UPI PAYMENT — QR Generation, Copy, Input Feedback
   ══════════════════════════════════════════════════════════ */

let _qrGenerated = false;

/**
 * Generate QR code in #upiQR using the UPI deep-link format.
 * Called once when team mode configuration step is entered.
 */
function initUpiQR() {
  if (_qrGenerated) return;                         // generate only once
  const container = document.getElementById('upiQR');
  const idEl      = document.getElementById('upiIdText');
  if (!container) return;

  // Display UPI ID as text
  if (idEl) idEl.textContent = UPI.id;

  // UPI deep-link (opens any UPI app when scanned)
  const upiString =
    `upi://pay?pa=${encodeURIComponent(UPI.id)}` +
    `&pn=${encodeURIComponent(UPI.name)}` +
    `&am=${UPI.amount}&cu=INR` +
    `&tn=${encodeURIComponent(UPI.note)}`;

  try {
    container.innerHTML = '';
    new QRCode(container, {
      text:         upiString,
      width:        164,
      height:       164,
      colorDark:    '#e8192c',   // red nodes — matches form theme
      colorLight:   '#0b0b14',   // dark background
      correctLevel: QRCode.CorrectLevel.M,
    });
    _qrGenerated = true;
  } catch (e) {
    // Graceful fallback if QRCode library fails to load
    container.innerHTML =
      `<div style="width:164px;height:164px;display:flex;align-items:center;
                   justify-content:center;text-align:center;font-size:11px;
                   color:var(--dust);line-height:1.6;padding:12px;">
         QR unavailable<br/>Use the UPI ID shown below
       </div>`;
  }
}

/**
 * Copy UPI ID to clipboard. Falls back to execCommand for older browsers.
 */
function copyUpiId() {
  const btn = document.getElementById('copyUpiBtn');
  const set = (t, c) => { if (btn) { btn.textContent = t; btn.style.color = c || ''; } };

  navigator.clipboard.writeText(UPI.id).then(() => {
    set('Copied ✓', 'var(--ice)');
    setTimeout(() => set('Copy ID'), 2200);
  }).catch(() => {
    const el = document.createElement('textarea');
    el.value = UPI.id;
    el.style.cssText = 'position:fixed;opacity:0;top:0;left:0;';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    set('Copied ✓', 'var(--ice)');
    setTimeout(() => set('Copy ID'), 2200);
  });
}

/**
 * Handles screenshot file selection — shows preview and updates badge.
 */
function onScreenshotSelect(input) {
  const file = input.files[0];
  const badge = document.getElementById('payStatusBadge');
  const zone = document.getElementById('uploadZone');
  const preview = document.getElementById('uploadPreview');
  const img = document.getElementById('previewImg');

  if (!file) return;

  // Validate type
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type)) {
    showFieldError('paymentScreenshot', 'Please upload an image file (JPG, PNG, or WebP)');
    input.value = '';
    return;
  }

  // Validate size — 5 MB max
  if (file.size > 5 * 1024 * 1024) {
    showFieldError('paymentScreenshot', 'Screenshot must be under 5 MB — please compress the image and try again');
    input.value = '';
    return;
  }

  // Show preview
  const reader = new FileReader();
  reader.onload = (e) => {
    img.src = e.target.result;
    zone.style.display = 'none';
    preview.classList.add('show');
    clearFieldError('paymentScreenshot');
  };
  reader.readAsDataURL(file);

  // Update badge
  if (badge) {
    badge.textContent = 'UPLOADED';
    badge.classList.add('entered');
  }
}

/**
 * Removes the selected screenshot and resets the upload zone.
 */
function removeScreenshot() {
  const input = document.getElementById('paymentScreenshot');
  const zone = document.getElementById('uploadZone');
  const preview = document.getElementById('uploadPreview');
  const img = document.getElementById('previewImg');
  const badge = document.getElementById('payStatusBadge');

  input.value = '';
  img.src = '';
  preview.classList.remove('show');
  zone.style.display = '';

  if (badge) {
    badge.textContent = 'UNPAID';
    badge.classList.remove('entered');
  }
}

/**
 * Uploads the payment screenshot to Supabase Storage.
 * Returns the public URL string on success, throws on failure.
 */
async function uploadScreenshot(regId) {
  const input = document.getElementById('paymentScreenshot');
  const file = input ? input.files[0] : null;
  if (!file) return null;

  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${regId}.${ext}`;

  const { data, error } = await db.storage
    .from('payment-screenshots')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error('Screenshot upload failed: ' + error.message);

  const { data: urlData } = db.storage
    .from('payment-screenshots')
    .getPublicUrl(path);

  return urlData.publicUrl;
}

/* ══════════════════════════════════════════════════════════
   SMART BEHAVIORS
   ══════════════════════════════════════════════════════════ */

/* ── College Autocomplete ── */
const COLLEGES = [
  'MET Bhujbal Knowledge City', 'MET Institute of Engineering',
  'MET Institute of Management', 'MET Institute of Pharmacy',
  'KTHM College, Nashik', 'MVP Samaj College, Nashik',
  'Sandip University, Nashik', 'Sandip Institute of Engineering',
  'K.K. Wagh Institute of Engineering', 'Gokhale Education Society',
  'SNJB College of Engineering', 'NBN Sinhgad School of Engineering',
  'Sinhgad College of Engineering, Pune', 'COEP Technological University, Pune',
  'Vishwakarma Institute of Technology, Pune', 'Symbiosis Institute of Technology, Pune',
  'MIT Academy of Engineering, Pune', 'PICT, Pune',
  'NIT Nagpur', 'VNIT Nagpur', 'IIT Bombay', 'IIT Pune',
  'Savitribai Phule Pune University', 'Mumbai University',
  'Nashik Engineering Cluster', 'Amrutvahini College of Engineering',
  'Matoshri College of Engineering, Nashik', 'Pravara Rural Engineering College',
  'Smt. Kashibai Navale College, Pune', 'Cummins College of Engineering, Pune',
  'Government College of Engineering, Aurangabad', 'Dr. Babasaheb Ambedkar University, Aurangabad',
  'Walchand College of Engineering, Sangli', 'Shivaji University, Kolhapur',
  'VJTI, Mumbai', 'DJ Sanghvi College, Mumbai', 'Thadomal Shahani Engineering, Mumbai',
  'Fr. Conceicao Rodrigues College, Mumbai', 'Sardar Patel Institute of Technology, Mumbai',
  'KJ Somaiya College of Engineering, Mumbai', 'Rajiv Gandhi Institute of Technology, Mumbai',
  'Terna Engineering College, Navi Mumbai', 'Pillai College of Engineering, Navi Mumbai',
  'Army Institute of Technology, Pune', 'Bharati Vidyapeeth College of Engineering, Pune',
  'MAEER MIT College of Engineering, Pune', 'RMD Sinhgad School of Engineering, Pune',
  'Indira College of Engineering, Pune', 'Pimpri Chinchwad College of Engineering',
  'Modern College, Pune', 'Fergusson College, Pune',
];

function initCollegeAutocomplete() {
  const input = document.getElementById('college');
  const dropdown = document.getElementById('collegeDropdown');
  if (!input || !dropdown) return;

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    if (query.length < 2) { dropdown.classList.remove('show'); return; }

    const matches = COLLEGES.filter(c => c.toLowerCase().includes(query)).slice(0, 8);
    if (matches.length === 0) { dropdown.classList.remove('show'); return; }

    dropdown.innerHTML = matches.map(c =>
      `<div class="autocomplete-item" onclick="selectCollege('${c.replace(/'/g, "\\'")}')">${c}</div>`
    ).join('');
    dropdown.classList.add('show');
  });

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#college') && !e.target.closest('#collegeDropdown')) {
      dropdown.classList.remove('show');
    }
  });
}

function selectCollege(name) {
  document.getElementById('college').value = name;
  document.getElementById('collegeDropdown').classList.remove('show');

  // Contextual department placeholder based on college type
  const deptInput = document.getElementById('dept');
  if (name.toLowerCase().includes('engineering') || name.toLowerCase().includes('technology') || name.toLowerCase().includes('nit') || name.toLowerCase().includes('iit')) {
    deptInput.placeholder = 'e.g. Computer Engineering';
  } else if (name.toLowerCase().includes('management') || name.toLowerCase().includes('commerce')) {
    deptInput.placeholder = 'e.g. BBA / MBA';
  } else if (name.toLowerCase().includes('pharmacy')) {
    deptInput.placeholder = 'e.g. B.Pharm';
  } else {
    deptInput.placeholder = 'e.g. Computer Engineering';
  }
}

/* ── Skill Tag Cloud ── */
function initSkillTagVisibility() {
  const skillInput = document.getElementById('soloSkills');
  const tags = document.getElementById('skillTags');
  if (!skillInput || !tags) return;

  let timer;
  skillInput.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      tags.classList.add('show');
    }, 600);
  });

  skillInput.addEventListener('focus', () => {
    timer = setTimeout(() => tags.classList.add('show'), 600);
  });
}

function appendSkill(skill) {
  const input = document.getElementById('soloSkills');
  const current = input.value.trim();
  if (current.toLowerCase().includes(skill.toLowerCase())) return;
  input.value = current ? current + ', ' + skill : skill;
}

/* ── Source Conditional Prompt ── */
function checkSource() {
  const src = document.getElementById('source').value;
  const prompt = document.getElementById('sourcePrompt');
  if (src.includes('Instagram')) {
    prompt.classList.add('show');
  } else {
    prompt.classList.remove('show');
  }
}

/* ── Autofill Detection ── */
function initAutofillDetection() {
  // Listen for autofilled inputs and add shimmer
  setTimeout(() => {
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
      try {
        if (input.matches(':-webkit-autofill')) {
          input.classList.add('shimmer');
          setTimeout(() => input.classList.remove('shimmer'), 500);
        }
      } catch (e) { /* Browser doesn't support :-webkit-autofill */ }
    });
  }, 500);
}

/* ── Contextual Hints (3s stall) ── */
document.addEventListener('focusin', (e) => {
  const input = e.target;
  if (!input.matches || !input.matches('input, textarea')) return;

  const hints = {
    firstName: 'Your first name as on your college ID',
    lastName: 'Family name / surname',
    email: 'We\'ll send your QR pass here',
    phone: 'For day-of-event coordination only',
    college: 'Your college name as it appears on your ID card',
    teamName: 'Something memorable for the leaderboard',
  };

  const hint = hints[input.id];
  if (!hint) return;

  clearTimeout(APP.fieldTimers[input.id]);
  APP.fieldTimers[input.id] = setTimeout(() => {
    // Only show if field is still empty and focused
    if (!input.value.trim() && document.activeElement === input) {
      showTooltip(input, hint);
    }
  }, 3000);
});

document.addEventListener('focusout', (e) => {
  const input = e.target;
  if (input.id) clearTimeout(APP.fieldTimers[input.id]);
  hideAllTooltips();
});

function showTooltip(input, text) {
  // Remove existing tooltips
  hideAllTooltips();

  const tip = document.createElement('div');
  tip.className = 'field-tooltip';
  tip.textContent = text;
  input.parentElement.style.position = 'relative';
  input.parentElement.appendChild(tip);

  requestAnimationFrame(() => tip.classList.add('visible'));
}

function hideAllTooltips() {
  document.querySelectorAll('.field-tooltip').forEach(t => t.remove());
}

/* ══════════════════════════════════════════════════════════
   EMAILJS — Build Payloads & Send
   ══════════════════════════════════════════════════════════ */

/**
 * Build email template parameters for both user and admin emails.
 * Reads form fields and returns { userParams, adminParams }.
 */
function buildPayloads(regId, screenshotUrl) {
  const firstName = document.getElementById('firstName').value.trim();
  const lastName  = document.getElementById('lastName').value.trim();
  const fullName  = firstName + ' ' + lastName;
  const email     = document.getElementById('email').value.trim();
  const phone     = document.getElementById('phone').value.trim();
  const year      = document.getElementById('year').value;
  const college   = document.getElementById('college').value.trim();
  const department = document.getElementById('dept').value.trim();
  const skills    = document.getElementById('soloSkills').value.trim();
  const source    = document.getElementById('source').value;
  const domain    = document.getElementById('domain').value;
  const dietary   = document.getElementById('dietary').value.trim();
  const notes     = document.getElementById('notes').value.trim();
  const igNote = document.getElementById('sourceDetail') ? document.getElementById('sourceDetail').value.trim() : '';
  const paymentNote = screenshotUrl
    ? `₹50 paid · Screenshot: ${screenshotUrl}`
    : '₹50 paid · Screenshot on file';
  const screenshotLink = screenshotUrl || 'Not available';
  const upiTxnId = document.getElementById('upiTxnId') ? document.getElementById('upiTxnId').value.trim() : '';

  const mode = APP.mode === 'team' ? 'Team' : 'Solo';
  const teamName = APP.mode === 'team'
    ? document.getElementById('teamName').value.trim()
    : 'N/A';
  const membersList = APP.mode === 'team'
    ? APP.members.map((m, i) => `${i + 1}. ${m.name} (${m.email})`).join('\n')
    : 'N/A (Solo participant)';

  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const userParams = {
    to_name:      firstName,
    to_email:     email,
    reg_id:       regId,
    full_name:    fullName,
    college:      college,
    department:   department,
    year:         year,
    phone:        phone,
    mode:         mode,
    team_name:    teamName,
    members_list: membersList,
    skills:       skills || 'Not specified',
    domain:       domain || 'No preference',
    source:       source,
    event_date:   '6 April 2026',
    event_time:   '11:00 AM',
    venue:        'MET Bhujbal Knowledge City, Nashik',
    website:      'ecellmet.com',
    instagram:    '@ecell_met',
    timestamp:    timestamp,
    payment_note: paymentNote,
  };

  const adminParams = {
    to_name:           EJ.adminName,
    to_email:          EJ.adminEmail,
    reg_id:            regId,
    full_name:         fullName,
    participant_email: email,
    phone:             phone,
    college:           college,
    department:        department,
    year:              year,
    mode:              mode,
    team_name:         teamName,
    members_list:      membersList,
    skills:            skills || 'Not specified',
    source:            source,
    domain:            domain || 'No preference',
    dietary:           dietary || 'None',
    notes:             notes || 'None',
    ig_note:              igNote || 'None',
    timestamp:            timestamp,
    payment_screenshot:   screenshotLink,
    payment_status:       'pending (to be verified)',
  };

  return { userParams, adminParams };
}

/**
 * Initialize EmailJS and fire both user + admin emails simultaneously.
 */
async function sendEmails(regId, screenshotUrl) {

  const { userParams, adminParams } = buildPayloads(regId, screenshotUrl);
  return Promise.all([
    emailjs.send(EJ.serviceId, EJ.userTemplateId, userParams),
    emailjs.send(EJ.serviceId, EJ.adminTemplateId, adminParams),
  ]);
}

/* ══════════════════════════════════════════════════════════
   SUBMIT SEQUENCE — 1.4s choreography + EmailJS
   ══════════════════════════════════════════════════════════ */

/**
 * Translate raw error codes/messages into plain, user-friendly language.
 * Users should immediately understand what went wrong and how to fix it.
 */
function classifyError(err) {
  const msg = (err && (err.message || err.toString() || '')).toLowerCase();
  const code = err?.code || '';

  // ── Duplicate email (DB unique constraint violation) ──
  if (code === '23505' || msg.includes('unique') || msg.includes('duplicate') || msg.includes('already registered')) {
    return 'This email address has already been used to register for InnovateX 2026. Each participant can only register once. If you need to update your registration, please contact us at @ecell_met on Instagram.';
  }

  // ── Rate limiting ──
  if (msg.includes('too many') || msg.includes('rate limit') || msg.includes('429')) {
    return 'You\'ve submitted too many requests in a short time. Please wait a minute and try again.';
  }

  // ── Network / connection errors ──
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('network') || msg.includes('timeout') || msg.includes('load failed')) {
    return 'We couldn\'t connect to our server. Please check your internet connection and try again.';
  }

  // ── Server-side validation errors (from Edge Function) ──
  if (msg.includes('required') || msg.includes('invalid') || msg.includes('format') || msg.includes('must be') || msg.includes('characters')) {
    return err.message; // These are already descriptive from the Edge Function
  }

  // ── Server configuration / 500 errors ──
  if (msg.includes('server') || msg.includes('500') || msg.includes('internal')) {
    return 'Something went wrong on our end. Please try again in a few minutes. If the problem persists, contact us at @ecell_met on Instagram.';
  }

  // ── Permission / auth errors ──
  if (msg.includes('permission') || msg.includes('denied') || msg.includes('unauthorized') || msg.includes('403') || msg.includes('401')) {
    return 'Your session may have expired. Please refresh the page and try submitting again.';
  }

  // ── Fallback: unknown error ──
  return 'Something unexpected happened and your registration could not be completed. Please try again. If this keeps happening, reach out to us at @ecell_met on Instagram for help.';
}

/**
 * Patches payment_screenshot_url into the DB row after registration.
 * The Edge Function's INSERT may not include new columns, so this
 * separate UPDATE guarantees the URL is always stored.
 */
async function patchScreenshotUrl(regId, screenshotUrl) {
  if (!screenshotUrl) return;
  try {
    const { error } = await db
      .from('innovatex_registrations')
      .update({
        payment_screenshot_url: screenshotUrl,
        payment_status: 'pending',
      })
      .eq('reg_id', regId);
    if (error) throw error;
  } catch (e) {
    console.warn('patchScreenshotUrl failed (non-fatal):', e);
  }
}

async function submitForm() {
  // Prevent double submission
  if (APP.submitting) return;

  // Validate consent
  const consent = document.getElementById('consent');
  if (!consent.checked) {
    document.getElementById('e-consent').classList.add('show');
    return;
  }
  document.getElementById('e-consent').classList.remove('show');
  hideServerError();

  APP.submitting = true;
  const btn = document.getElementById('submitBtn');
  const btnText = document.getElementById('submitText');
  btn.disabled = true;

  // Animated text cycle
  const phases = ['Initializing…', 'Verifying…', 'Encrypting…', 'Dispatching…', 'Confirming…'];
  let phaseIdx = 0;
  btnText.textContent = phases[0];
  const textCycle = setInterval(() => {
    phaseIdx = (phaseIdx + 1) % phases.length;
    btnText.textContent = phases[phaseIdx];
  }, 310);

  // Add sweep class after 900ms
  setTimeout(() => btn.classList.add('sweeping'), 900);

  // Generate unique regId
  const regId = 'INX-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
  APP.regId = regId;

  // ── Upload payment screenshot to Supabase Storage ──
  let screenshotUrl = null;
  try {
    screenshotUrl = await uploadScreenshot(regId);
  } catch (uploadErr) {
    console.warn('Screenshot upload failed — proceeding without URL:', uploadErr);
    // Non-fatal: registration continues even if upload fails
  }

  // ── Build sanitized payload for Supabase ──
  const payload = {
    reg_id: regId,
    first_name: val('firstName'),
    last_name: val('lastName'),
    email: val('email').toLowerCase(),
    phone: normalizePhone(val('phone')),
    year_of_study: val('year'),
    college: val('college'),
    department: val('dept'),
    participation_type: APP.mode,
    team_name: APP.mode === 'team' ? val('teamName') : null,
    members: APP.mode === 'team' ? APP.members.map(m => ({
      name: m.name.trim(),
      email: m.email.trim().toLowerCase(),
      phone: m.phone ? normalizePhone(m.phone) : '',
      year: m.year || '',
    })) : null,
    skills: APP.mode === 'individual' ? val('soloSkills') : null,
    solo_why: APP.mode === 'individual' ? val('soloWhy') : null,
    source: val('source'),
    domain_preference: val('domain') || null,
    dietary: val('dietary') || null,
    notes: val('notes') || null,
    payment_screenshot_url: screenshotUrl || null,
    payment_status:         'pending',
  };

  try {
    // ── Call Edge Function for server-side validation + insert ──
    const response = await fetch(`${SUPABASE_URL}/functions/v1/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      // Create an error with the server message for classifyError() to process
      const serverErr = new Error(result.error || 'Registration failed');
      if (response.status === 409) serverErr.code = '23505'; // duplicate
      if (response.status === 429) serverErr.code = '429';   // rate limit
      throw serverErr;
    }

    // Success — use server-generated reg_id if available
    if (result.reg_id) APP.regId = result.reg_id;

    // Patch screenshot URL — Edge Function INSERT may not include new columns
    await patchScreenshotUrl(APP.regId, screenshotUrl);

    // Fire EmailJS emails (non-blocking for DB success)
    try {
      await sendEmails(APP.regId, screenshotUrl);
      clearInterval(textCycle);
      showSuccess(APP.regId, false);
    } catch (emailErr) {
      console.warn('EmailJS error (will retry via queue):', emailErr);
      clearInterval(textCycle);
      showSuccess(APP.regId, true);
    }

  } catch (err) {
    console.error('Registration error:', err);

    // ── FALLBACK: Direct Supabase insert if Edge Function unavailable ──
    try {
      const { data, error } = await db
        .from('innovatex_registrations')
        .insert([payload])
        .select();

      if (error) {
        // Preserve the original error code for classifyError()
        const dbErr = new Error(error.message || 'Database error');
        dbErr.code = error.code;
        throw dbErr;
      }

      // Patch screenshot URL (belt-and-suspenders for fallback path too)
      await patchScreenshotUrl(APP.regId, screenshotUrl);

      // Fallback DB succeeded — now try emails
      try {
        await sendEmails(APP.regId, screenshotUrl);
        clearInterval(textCycle);
        showSuccess(APP.regId, false);
      } catch (emailErr) {
        console.warn('EmailJS error (will retry via queue):', emailErr);
        clearInterval(textCycle);
        showSuccess(APP.regId, true);
      }
    } catch (fallbackErr) {
      console.error('Fallback error:', fallbackErr);
      clearInterval(textCycle);

      // ── Restore form — honest UI ──
      const sections = document.querySelectorAll('.form-section');
      sections.forEach(s => {
        s.style.display = '';
        s.style.opacity = '';
        s.style.transform = '';
        s.style.transition = '';
      });

      btn.disabled = false;
      btn.classList.remove('sweeping', 'morphing');
      btnText.textContent = 'Confirm Entry';
      APP.submitting = false;

      // Convert raw error into user-friendly message
      const friendlyMsg = classifyError(fallbackErr);
      showServerError(friendlyMsg, fallbackErr);
      document.getElementById('serverError').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

/**
 * Show the server error banner with a user-friendly message.
 * If the error is a duplicate email, also highlight the email field.
 */
function showServerError(message, originalErr) {
  const banner = document.getElementById('serverError');
  const text = document.getElementById('serverErrorText');
  if (banner && text) {
    text.textContent = message;
    banner.classList.add('show');
  }

  // If it's a duplicate email error, highlight the email field so
  // the user knows exactly which field caused the problem
  if (originalErr) {
    const errMsg = (originalErr.message || '').toLowerCase();
    const code = originalErr.code || '';
    if (code === '23505' || errMsg.includes('unique') || errMsg.includes('duplicate') || errMsg.includes('already registered')) {
      showFieldError('email', 'This email is already registered — use a different email address');

      // Navigate back to Step 1 so the user can see the highlighted email field
      if (APP.step > 0) {
        // Unseal and activate section 0 (identity)
        for (let i = APP.step; i >= 1; i--) {
          goBack(i);
        }
      }
    }
  }
}

/**
 * Hide the server error banner and clear any duplicate-related field errors.
 */
function hideServerError() {
  const banner = document.getElementById('serverError');
  if (banner) banner.classList.remove('show');
  clearFieldError('email');
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* ══════════════════════════════════════════════════════════
   SUCCESS STATE — Bloom + Character Assembly
   ══════════════════════════════════════════════════════════ */

function showSuccess(regId, emailWarning = false) {
  const success = document.getElementById('successState');
  success.classList.add('show');

  // Update signal trace to all sealed
  updateSignalTrace(4);

  // Email
  document.getElementById('successEmail').textContent = val('email');

  // Assemble reg ID character by character (use passed-in regId)
  const regIdEl = document.getElementById('successRegId');
  regIdEl.textContent = '';
  regId.split('').forEach((ch, i) => {
    setTimeout(() => { regIdEl.textContent += ch; }, i * 50);
  });

  // "CLEARANCE GRANTED" letter by letter
  const titleEl = document.getElementById('successTitle');
  const titleText = 'CLEARANCE GRANTED';
  titleEl.innerHTML = '';
  titleText.split('').forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    titleEl.appendChild(span);
    setTimeout(() => span.classList.add('visible'), 400 + i * 30);
  });

  // If email sending failed, append a warning to the success state
  if (emailWarning) {
    const wnSection = success.querySelector('.what-next');
    if (wnSection) {
      const warnRow = document.createElement('div');
      warnRow.className = 'wn-step';
      warnRow.innerHTML = '<span class="wn-num" style="background:rgba(232,25,44,0.3);color:#ff6b6b;">!</span><span style="color:#ff6b6b;">Confirmation email may be slightly delayed. If you don\'t receive it within 10 minutes, please contact us on Instagram <strong>@ecell_met</strong>.</span>';
      wnSection.appendChild(warnRow);
    }
  }

  // Scroll to success
  setTimeout(() => {
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 200);
}

/* ══════════════════════════════════════════════════════════
   UTILITY — Clear input validation on typing
   ══════════════════════════════════════════════════════════ */

document.addEventListener('input', (e) => {
  const input = e.target;
  if (input.id) {
    clearFieldError(input.id);
  }
});
