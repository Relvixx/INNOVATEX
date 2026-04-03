# Input Validation: Frontend & Backend

## The Problem

Every form field is a potential attack vector. Without proper validation, applications are exposed to:

- **Empty or malformed submissions** — incomplete records pollute the database and break downstream logic.
- **Injection attacks** — unsanitized input enables SQL injection, XSS, and command injection.
- **Spam and abuse** — bots can flood endpoints with garbage data, degrading service for real users.
- **Data integrity failures** — duplicate entries, type mismatches, and constraint violations corrupt the data layer.

Validation is not optional. It is a **core requirement** at every layer of the stack.

---

## Frontend Validation

### Purpose

Frontend validation provides **immediate feedback** before a request ever leaves the browser. It improves user experience, reduces unnecessary network traffic, and catches obvious errors early.

### Common Techniques

| Technique | Example | Use Case |
|---|---|---|
| **HTML5 attributes** | `required`, `type="email"`, `minlength`, `pattern` | Basic constraint enforcement with zero JavaScript |
| **JavaScript checks** | Regex matching, field length, conditional logic | Complex rules (e.g., password strength, cross-field validation) |
| **Real-time feedback** | Inline error messages on `input` or `blur` events | Guiding users as they type |
| **Debounced async checks** | `fetch()` to verify username availability | Server-dependent validation without full form submission |

### Example: Email Field

```javascript
const emailInput = document.getElementById('email');

emailInput.addEventListener('blur', () => {
  const value = emailInput.value.trim();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (!value) {
    showError(emailInput, 'Email is required.');
  } else if (!isValid) {
    showError(emailInput, 'Enter a valid email address.');
  } else {
    clearError(emailInput);
  }
});
```

### Impact

- **UX**: Users get instant, contextual guidance — no waiting for a round-trip to the server.
- **Performance**: Invalid requests are blocked client-side, reducing server load.
- **Limitation**: Frontend validation runs in the user's browser. It can be **bypassed entirely** (DevTools, cURL, Postman). It is a convenience layer, never a security boundary.

---

## Backend Validation

### Purpose

Backend validation is the **authoritative enforcement layer**. Every input must be re-validated on the server, regardless of what the client claims to have checked. The server is the only environment you control.

### Key Mechanisms

#### 1. Schema & Type Enforcement

Validate structure and types before processing:

```javascript
// Express.js route with manual validation
app.post('/api/register', (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  // Proceed with sanitized data...
});
```

#### 2. Database Constraints

The database is the last line of defense. Use constraints to enforce rules at the storage level:

```sql
CREATE TABLE registrations (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(255)  NOT NULL UNIQUE,
  phone      VARCHAR(15),
  created_at TIMESTAMPTZ   DEFAULT NOW()
);
```

| Constraint | Purpose |
|---|---|
| `NOT NULL` | Prevents empty values for required fields |
| `UNIQUE` | Rejects duplicate entries (e.g., one registration per email) |
| `CHECK` | Enforces value ranges or format rules (e.g., `CHECK (age >= 18)`) |
| `FOREIGN KEY` | Maintains referential integrity across related tables |

#### 3. Data Sanitization

Strip or escape dangerous content before storage or rendering:

- **Trim whitespace** — prevent `"  admin  "` from differing from `"admin"`.
- **Escape HTML** — convert `<script>` to `&lt;script&gt;` to prevent stored XSS.
- **Parameterized queries** — never interpolate user input into SQL strings.

```javascript
// Parameterized query (safe)
const { rows } = await pool.query(
  'INSERT INTO registrations (name, email) VALUES ($1, $2) RETURNING *',
  [name.trim(), email.toLowerCase().trim()]
);
```

### Role in Security & Integrity

| Concern | Backend's Role |
|---|---|
| **SQL Injection** | Parameterized queries neutralize injected SQL |
| **XSS** | Server-side escaping prevents malicious script storage |
| **Data Integrity** | DB constraints guarantee consistency regardless of client |
| **Business Rules** | Server enforces logic that clients cannot be trusted with |

---

## Why Both Layers Are Essential

Frontend and backend validation serve **different purposes** and are **not interchangeable**.

```
┌─────────────────────────────────────────────────────┐
│                    User Input                       │
└──────────────────────┬──────────────────────────────┘
                       │
              ┌────────▼────────┐
              │   Frontend      │  ← Fast feedback, UX improvement
              │   Validation    │  ← Can be bypassed
              └────────┬────────┘
                       │
              ┌────────▼────────┐
              │   Backend       │  ← Authoritative enforcement
              │   Validation    │  ← Cannot be bypassed
              └────────┬────────┘
                       │
              ┌────────▼────────┐
              │   Database      │  ← Final constraint layer
              │   Constraints   │  ← Guarantees integrity at rest
              └─────────────────┘
```

| Layer | Strength | Weakness |
|---|---|---|
| **Frontend** | Instant feedback, better UX | Bypassable, runs in untrusted env |
| **Backend** | Authoritative, secure | Requires a round-trip, slower feedback |
| **Database** | Absolute enforcement | Limited expressiveness, late in pipeline |

**Relying on only one layer creates gaps.** Frontend-only validation is a suggestion. Backend-only validation frustrates users with slow error feedback. Database-only constraints produce cryptic errors that are hard to surface cleanly.

The correct approach: **validate early for UX, validate again for security, constrain at storage for integrity.**

---

## Real-World Example: Registration Form

Consider a registration form for an event platform:

1. **Frontend**: As the user types, JavaScript checks that the name is non-empty, the email matches a valid pattern, and the phone number contains only digits. Errors appear inline immediately.

2. **Backend**: The server receives the POST request and re-validates every field. It trims whitespace, lowercases the email, checks for duplicates against the database, and rejects any submission that fails.

3. **Database**: The `registrations` table enforces `NOT NULL` on `name` and `email`, and a `UNIQUE` constraint on `email`. Even if a race condition sends two identical requests simultaneously, the database rejects the duplicate.

**Result**: The user gets a smooth, guided experience. The server rejects anything the client missed or forged. The database guarantees no corrupt data is ever persisted.

---

*Validation is not a feature — it is a responsibility. Build it into every layer from day one.*
