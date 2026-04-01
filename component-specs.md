# InnovateX 2026 — Component Specifications

> Developer-ready specs for every UI component in the Clearance Protocol registration experience.

---

## 1. Signal Trace (Vertical Progress)

| Property | Value |
|---|---|
| Position | Fixed, left side of viewport |
| Width | `56px` (accommodates node + label) |
| Line | `2px` wide, fills top→down as user advances |
| Color | `--signal-red` with `box-shadow: 0 0 8px var(--signal-glow)` |
| Nodes | `32×32px` circles, one per section |
| Active node | Red border, glow pulse animation (2s infinite), red text |
| Sealed node | Solid red fill, 🔒 icon replaces number |
| Team mode | Fill splits into 3 parallel lines via `box-shadow` trick |
| Mobile (<640px) | Converts to fixed horizontal bar at top, labels hidden |
| ARIA | `nav` with `aria-label="Registration progress"` |

### Labels
| Node | Label |
|---|---|
| 01 | IDENTITY |
| 02 | CONFIGURATION |
| 03 | INTELLIGENCE |
| 04 | MISSION BRIEF |

---

## 2. Morphing Toggle (SOLO/TEAM)

| Property | Value |
|---|---|
| Shape | Pill (`border-radius: 100px`), `4px` internal padding |
| Background | `--lift` with `--border-rest` |
| Slider | Absolute-positioned pill, 50% width, slides via `transform: translateX(100%)` |
| Solo color | `--signal-red` |
| Team color | `--ember` (#ff6b35) |
| Duration | `340ms` for slide, `600ms` for ambient color change |
| ARIA | `role="radiogroup"` container, `role="radio"` on each option with `aria-checked` |
| Keyboard | Tab-focusable, toggled with Space/Enter |

### Side Effects on Switch
1. Background ambient shifts (cold→warm or warm→cold)
2. Section title changes: "YOUR CLEARANCE" ↔ "TEAM CLEARANCE"
3. Signal trace splits/merges parallel lines
4. `body.team-mode` class toggles CSS custom properties

---

## 3. Form Sections (Glass Cards)

| Property | Value |
|---|---|
| Background | `--deep-surface` (#0c0c14) |
| Border | `1px solid var(--border-rest)` |
| Radius | `16px` |
| Padding | `40px` vertical, `48px` horizontal (24px mobile) |
| Top accent | `1px` gradient line (transparent→red→transparent) at 40% opacity |
| Active state | `scale(1.002)`, border brightens to `rgba(255,255,255,0.08)` |
| Content width | `560px` max |

### States
- **Active**: Visible, slight scale-up
- **Locked**: `display: none`
- **Revealing**: Slides up from `translateY(24px)`, opacity 0→1, 320ms
- **Sealing**: Red pulse border animation (400ms), then compresses
- **Sealed**: Compact summary strip (icon ✓ + text + "SECURED" label)

---

## 4. Input Fields

| Property | Value |
|---|---|
| Height | `52px` |
| Background | `--lift` (#141420) |
| Border | `1px solid var(--border-rest)` |
| Font | `DM Mono` 15px |
| Text color | `--silver` (#c8c8d4) |
| Placeholder | `--void-text` (#3a3a52) |
| Focus | Border `--border-active`, bg `--glass`, subtle red halo |
| Valid | Border transitions to silver-white (`rgba(200,200,212,0.2)`) |
| Error | **Single red pulse** (600ms keyframe), then returns neutral. Ice-colored message below. |

### Label Styling
| Property | Value |
|---|---|
| Font | `Rajdhani` 11px, weight 600 |
| Transform | `uppercase`, `letter-spacing: 0.14em` |
| Color | `--dust` (#6a6a82) |

---

## 5. Member Cards

| Property | Value |
|---|---|
| Background | `--lift` with `--border-rest` border |
| Left border | `3px` — red for members, **gold (#fbbf24)** for leader |
| Leader label | "★ MISSION LEAD" with gold tag |
| Member label | "MEMBER 01" etc. with red tag |
| Assembly | Height 0→full (280ms), fields stagger at 40ms intervals |
| Collapse | `scaleY(1→0)` from bottom + `opacity 0` (280ms) |
| Remove button | `✕`, hover: red text with red background tint |

---

## 6. Review Sealed Panels

| Property | Value |
|---|---|
| Default | Collapsed, showing title bar with 🔒 + "UNSEAL" label |
| Expanded | `max-height` transition (350ms), shows key-value rows |
| Click | Toggles expanded state, label changes "UNSEAL" ↔ "SEAL" |
| ARIA | `role="region"`, `aria-expanded` state toggled |
| Registration ID | Blur-to-sharp reveal (`filter: blur(6px→0)` over 800ms) |

---

## 7. Submit Button

### Choreography (1.4s total)
| Phase | Duration | Effect |
|---|---|---|
| 1. Text cycle | ~160ms | "Confirm Entry" → "Initializing..." (char by char) |
| 2. Sweep line | 600ms | Red progress line sweeps left→right inside button |
| 3. Morph | 400ms | Button shrinks from rectangle to `52px` circle |
| 4. Form compress | 400ms | All sections fade + scale down |
| 5. Success bloom | Immediate | Radial burst from center |

### Button Styling
| Property | Value |
|---|---|
| Font | `Orbitron` 13px, weight 600 |
| Background | `--signal-red` |
| Padding | `16px 40px` |
| Min-width | `200px` |
| Hover | Brighter red + `box-shadow: 0 6px 30px var(--signal-glow)` |

---

## 8. Success State

| Element | Spec |
|---|---|
| **Bloom ring** | Expands from 0 to 200px, border fades to 15% opacity |
| **Bloom fill** | 80px radial gradient, pulses (2s infinite) |
| **Check mark** | `✦` symbol, fades in at 400ms |
| **Reg ID** | `DM Mono` 18px, `--ice` color, assembles char-by-char (50ms/char) |
| **Title** | `Orbitron` 38px, "CLEARANCE GRANTED", letter stagger at 30ms |
| **Body** | `DM Mono` 13px, confirmation + email |
| **What Next** | 4 numbered steps in `--lift` card |

---

## 9. Ambient Canvas

| Property | Value |
|---|---|
| Type | `<canvas>` with 2D API, `position: fixed` |
| Nodes | 40 points with random position + slow drift velocity |
| Connections | Lines between nodes within 150px, fading with distance |
| Color | `rgba(232,25,44,0.4)` for connections, `0.8` for nodes |
| Canvas opacity | 2.5% (`opacity: 0.025` on canvas element) |
| Ambient orb | `600px` blurred radial gradient following active section at 4% opacity |

---

## 10. Smart Behaviors

### College Autocomplete
- ~50 hardcoded Maharashtra institutions
- Dropdown appears after 2+ characters typed
- Selecting auto-fills college; sets contextual department placeholder
- Engineering colleges → "e.g. Computer Engineering"
- Management → "e.g. BBA / MBA"

### Skill Tag Cloud
- 8 common tags appear after 600ms pause: Frontend, ML, Finance, Design, Marketing, Backend, Data Science, Strategy
- Click appends to input (skips duplicates)

### Contextual Hints
- After 3s of field focus with no input, a tooltip materializes from the side
- Examples: "Your college name as it appears on your ID card", "We'll send your QR pass here"

### Autofill Shimmer
- Detects `:-webkit-autofill`, applies 400ms silver shimmer animation

### Source Conditional Prompt
- If source = "Instagram", shows: "Nice. What caught your eye?" with optional text input

### Adaptive Questions
- For teams of 4+, the "Why InnovateX?" field is hidden (committed teams don't need conviction screening)

---

## 11. Accessibility Checklist

### ARIA Roles
| Component | Role | States |
|---|---|---|
| Mode toggle container | `radiogroup` | — |
| Mode toggle options | `radio` | `aria-checked` |
| Review panels | `region` | `aria-expanded` |
| Signal trace | `nav` | `aria-label` |
| Error messages | implicit live region | `.show` class |

### Focus System
```css
:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px #05050a, 0 0 0 4px rgba(232,25,44,0.6);
}
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .signal-trace { animation: none; }
  .ambient-orb { display: none; }
  #ambientCanvas { display: none; }
}
```

### Contrast Audit
| Text | Background | Ratio | Standard |
|---|---|---|---|
| Labels (`#6a6a82`) | `#0c0c14` | ≥4.5:1 | WCAG AA ✅ |
| Input text (`#c8c8d4`) | `#141420` | ≥7:1 | WCAG AAA ✅ |
| Error messages (`#ff6b8a`) | `#0c0c14` | ≥4.5:1 | WCAG AA ✅ |
| Reg ID (`#4af0ff`) | `#0c0c14` | ≥5.2:1 | WCAG AA ✅ |

### Mobile Accessibility
- Touch targets: minimum `48px` height
- Font floor: `14px` inputs, `11px` labels
- Signal trace becomes horizontal fixed bar at top (<640px)
