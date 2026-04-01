# InnovateX 2026 — Animation & Motion Reference Guide

> CSS/JS patterns for every motion in the Clearance Protocol. Copy-paste ready.

---

## Motion Vocabulary

| Mode | When | Duration | Easing |
|---|---|---|---|
| **Seal** | Section completed | 400ms | ease |
| **Reveal** | Next section opening | 320ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| **Morph** | Solo ↔ Team switch | 340ms lateral, 600ms ambient | `cubic-bezier(0.22, 1, 0.36, 1)` |
| **Pulse** | System messages, hints | 600ms | ease-in-out |

### Global Rules
- **Max duration**: 400ms for state transitions, 160ms minimum for micro-interactions
- **Performance**: All motion via `transform` and `opacity` only
- **Never animate**: `height`, `margin`, `color` directly — use FLIP technique for layout changes

---

## 1. Section Seal

When a section is completed and the user advances:

```css
/* Section sealing — red pulse sweep */
@keyframes sealPulse {
  0%   { border-color: #e8192c; box-shadow: inset 0 0 30px rgba(232,25,44,0.15); }
  60%  { border-color: #e8192c; }
  100% { border-color: rgba(232,25,44,0.12); box-shadow: none; }
}

.form-section.sealing {
  animation: sealPulse 400ms ease forwards;
}

/* After seal: compress to summary strip */
.form-section.sealed {
  padding: 14px 48px;
}
.form-section.sealed .section-content,
.form-section.sealed .section-header,
.form-section.sealed .btn-row {
  display: none;
}
.form-section.sealed .summary-strip {
  display: flex;
}
```

**JS trigger:**
```javascript
// Seal current, then reveal next after 450ms
currentSection.classList.add('sealing');
setTimeout(() => {
  currentSection.classList.remove('sealing');
  currentSection.classList.add('sealed');
  revealNext();
}, 450);
```

---

## 2. Section Reveal

When a new section opens after the previous is sealed:

```css
@keyframes sectionReveal {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

.form-section.revealing {
  animation: sectionReveal 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
```

**JS trigger:**
```javascript
nextSection.classList.remove('locked');
nextSection.classList.add('revealing', 'active');
setTimeout(() => {
  nextSection.classList.remove('revealing');
  nextSection.querySelector('input')?.focus();
}, 350);
```

---

## 3. Mode Morph (Lateral Transition)

```css
/* Slider pill inside toggle */
.mode-toggle-slider {
  transition: transform 340ms cubic-bezier(0.22, 1, 0.36, 1),
              background 600ms ease;
}
.mode-toggle-slider.team {
  transform: translateX(100%);
  background: #ff6b35;
}

/* Ambient color shift via CSS custom properties */
body.team-mode {
  --ambient-color: rgba(255,107,53,0.05);
}
```

**JS trigger:**
```javascript
function setMode(mode) {
  slider.classList.toggle('team', mode === 'team');
  document.body.classList.toggle('team-mode', mode === 'team');
}
```

---

## 4. Field Focus Halo

```css
.field input:focus,
.field select:focus,
.field textarea:focus {
  border-color: rgba(232,25,44,0.4);
  background: #1c1c2e;
  box-shadow: 0 0 0 2px rgba(232,25,44,0.08),
              0 0 12px rgba(232,25,44,0.06);
}
```

---

## 5. Validation Error — Single Pulse

```css
@keyframes fieldErrorPulse {
  0%   { border-color: rgba(255,255,255,0.06); box-shadow: none; }
  30%  { border-color: #e8192c; box-shadow: 0 0 0 3px rgba(232,25,44,0.15); }
  100% { border-color: rgba(255,255,255,0.06); box-shadow: none; }
}

.field input.field-error {
  animation: fieldErrorPulse 600ms ease;
}

/* Error text: ice-colored, slides in */
.field-error-msg {
  color: #4af0ff;
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.field-error-msg.show {
  opacity: 1;
  transform: translateY(0);
}
```

---

## 6. Member Card Assembly

```css
/* Card height animates from 0 to full */
@keyframes cardAssemble {
  from { max-height: 0; opacity: 0; }
  to   { max-height: 400px; opacity: 1; }
}

.member-card.assembling {
  animation: cardAssemble 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* Each field staggers in (40ms delay per field) */
@keyframes fieldStagger {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.member-card.assembling .member-fields .field {
  opacity: 0;
  animation: fieldStagger 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
```

**JS: Set stagger delays:**
```javascript
fields.forEach((field, n) => {
  field.style.animationDelay = `${n * 40}ms`;
});
```

---

## 7. Member Card Collapse

```css
@keyframes cardCollapse {
  from { max-height: 400px; opacity: 1; transform: scaleY(1); }
  to   { max-height: 0; opacity: 0; transform: scaleY(0); }
}

.member-card.collapsing {
  animation: cardCollapse 280ms ease forwards;
  transform-origin: top center;
}
```

---

## 8. Signal Trace Pulse

```css
@keyframes tracePulse {
  0%, 100% { box-shadow: 0 0 0 4px rgba(232,25,44,0.08), 0 0 20px rgba(232,25,44,0.15); }
  50%      { box-shadow: 0 0 0 6px rgba(232,25,44,0.12), 0 0 30px rgba(232,25,44,0.2); }
}

.trace-node.active {
  animation: tracePulse 2s ease-in-out infinite;
}
```

---

## 9. Submit Button Choreography

```javascript
async function submitSequence() {
  // Phase 1: Text cycle (160ms total)
  const text = 'Initializing...';
  btnText.textContent = '';
  for (let ch of text) {
    await wait(12);
    btnText.textContent += ch;
  }

  // Phase 2: Sweep line (600ms)
  btn.classList.add('sweeping');
  await wait(650);

  // Phase 3: Morph to circle (400ms)
  btn.classList.add('morphing');
  await wait(400);

  // Phase 4: Compress form (400ms)
  sections.forEach(s => {
    s.style.opacity = '0';
    s.style.transform = 'scale(0.95) translateY(-20px)';
  });
  await wait(500);

  // Phase 5: Show success
  showSuccess();
}
```

```css
/* Sweep line */
.btn-submit .sweep-line {
  position: absolute;
  top: 0; left: 0;
  width: 0; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
  transition: width 600ms linear;
}
.btn-submit.sweeping .sweep-line { width: 100%; }

/* Morph to circle */
.btn-submit.morphing {
  width: 52px !important;
  height: 52px;
  min-width: 52px;
  padding: 0;
  border-radius: 50%;
  transition: all 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
```

---

## 10. Success Bloom

```css
/* Expanding ring */
@keyframes bloomExpand {
  0%   { width: 0; height: 0; opacity: 1; }
  60%  { width: 160px; height: 160px; opacity: 0.8; }
  100% { width: 200px; height: 200px; opacity: 0.15; }
}

/* Pulsing fill */
@keyframes bloomPulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
  50%      { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
}
```

---

## 11. Character-by-Character Assembly

```javascript
// "CLEARANCE GRANTED" letter stagger
const text = 'CLEARANCE GRANTED';
text.split('').forEach((ch, i) => {
  const span = document.createElement('span');
  span.className = 'char';
  span.textContent = ch === ' ' ? '\u00A0' : ch;
  container.appendChild(span);
  setTimeout(() => span.classList.add('visible'), 400 + i * 30);
});
```

```css
.success-title .char {
  display: inline-block;
  opacity: 0;
}
.success-title .char.visible { opacity: 1; }
```

---

## 12. Autofill Shimmer

```css
@keyframes autofillShimmer {
  0%   { background: #141420; }
  50%  { background: linear-gradient(90deg, #141420, rgba(200,200,212,0.08), #141420); }
  100% { background: #141420; }
}

.field input.shimmer {
  animation: autofillShimmer 400ms ease;
}
```

---

## 13. Landing Sequence

```css
/* Scanner beam */
@keyframes scanBeam {
  0%   { width: 0; left: 0; }
  50%  { width: 100%; left: 0; }
  100% { width: 0; left: 100%; }
}

/* Character reveal */
@keyframes charReveal {
  to { opacity: 1; transform: translateY(0); }
}

/* Logo materialize */
@keyframes materialize {
  to { opacity: 1; transform: translateX(0); }
}
```

**Timeline:**
| Time | Event |
|---|---|
| 0ms | Scanner beam fires (800ms CSS animation) |
| 700ms | Title chars begin assembly (60ms stagger each) |
| 1400ms | Tagline fades in |
| 2200ms | Landing overlay fades out, page becomes visible |
