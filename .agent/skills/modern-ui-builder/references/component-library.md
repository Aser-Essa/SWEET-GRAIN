# Component Library Reference

> **Design Rule of Thumb:** Every component must pass the 7 fundamentals — visual hierarchy, contrast, color, alignment, whitespace, grouping, typography. See SKILL.md for the full checklist.

---

## Buttons

### Primary Gradient Button

```html
<button class="btn-primary">Get Started</button>
<style>
  .btn-primary {
    padding: 12px 28px;
    background: linear-gradient(
      135deg,
      var(--accent),
      color-mix(in srgb, var(--accent) 70%, #a855f7)
    );
    color: #fff;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 15px;
    cursor: pointer;
    transition:
      box-shadow 0.2s ease,
      transform 0.1s ease;
    letter-spacing: -0.01em;
  }
  .btn-primary:hover {
    box-shadow: 0 0 28px var(--accent-glow);
    transform: translateY(-1px);
  }
  .btn-primary:active {
    transform: scale(0.97);
  }
</style>
```

### Ghost Button

```html
<button class="btn-ghost">Learn More</button>
<style>
  .btn-ghost {
    padding: 11px 28px;
    background: transparent;
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition:
      background 0.2s ease,
      border-color 0.2s ease;
  }
  .btn-ghost:hover {
    background: var(--bg-elevated);
    border-color: rgba(255, 255, 255, 0.2);
  }
</style>
```

---

## Cards

### Glass Card

```html
<div class="glass-card">...</div>
<style>
  .glass-card {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
    transition:
      background 0.2s ease,
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }
  .glass-card:hover {
    background: rgba(255, 255, 255, 0.08);
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  }
</style>
```

### Stat Card

```html
<div class="stat-card">
  <div class="stat-label">Total Revenue</div>
  <div class="stat-value">$48,291</div>
  <div class="stat-trend up">↑ 12.4% vs last month</div>
</div>
<style>
  .stat-card {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px 24px;
  }
  .stat-label {
    font-size: 13px;
    color: var(--text-muted);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .stat-value {
    font-size: 32px;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.03em;
  }
  .stat-trend {
    font-size: 13px;
    margin-top: 6px;
  }
  .stat-trend.up {
    color: #10b981;
  }
  .stat-trend.down {
    color: #ef4444;
  }
</style>
```

---

## Badges

```html
<span class="badge badge-success">Active</span>
<span class="badge badge-warning">Pending</span>
<span class="badge badge-error">Failed</span>
<style>
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }
  .badge::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .badge-success {
    background: rgba(16, 185, 129, 0.12);
    color: #10b981;
  }
  .badge-success::before {
    background: #10b981;
  }
  .badge-warning {
    background: rgba(245, 158, 11, 0.12);
    color: #f59e0b;
  }
  .badge-warning::before {
    background: #f59e0b;
  }
  .badge-error {
    background: rgba(239, 68, 68, 0.12);
    color: #ef4444;
  }
  .badge-error::before {
    background: #ef4444;
  }
</style>
```

---

## Inputs

### Modern Text Input

```html
<div class="field">
  <input type="text" id="email" placeholder=" " />
  <label for="email">Email address</label>
</div>
<style>
  .field {
    position: relative;
  }
  .field input {
    width: 100%;
    padding: 20px 16px 8px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--text-primary);
    font-size: 15px;
    outline: none;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  .field input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-glow, rgba(99, 102, 241, 0.2));
  }
  .field label {
    position: absolute;
    left: 16px;
    top: 14px;
    font-size: 14px;
    color: var(--text-muted);
    transition: all 0.2s ease;
    pointer-events: none;
  }
  .field input:focus + label,
  .field input:not(:placeholder-shown) + label {
    top: 6px;
    font-size: 11px;
    color: var(--accent);
    letter-spacing: 0.04em;
  }
</style>
```

---

## Navigation

### Top Nav Bar

```html
<nav class="navbar">
  <div class="nav-brand">Brand</div>
  <div class="nav-links">
    <a class="nav-link active" href="#">Home</a>
    <a class="nav-link" href="#">Features</a>
    <a class="nav-link" href="#">Pricing</a>
  </div>
  <button class="btn-primary">Sign Up</button>
</nav>
<style>
  .navbar {
    display: flex;
    align-items: center;
    gap: 32px;
    padding: 16px 32px;
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(10, 10, 15, 0.8);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
  }
  .nav-brand {
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.03em;
    color: var(--text-primary);
  }
  .nav-links {
    display: flex;
    gap: 4px;
    margin-left: auto;
  }
  .nav-link {
    padding: 7px 14px;
    border-radius: 7px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-muted);
    text-decoration: none;
    transition:
      background 0.15s ease,
      color 0.15s ease;
  }
  .nav-link:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
  }
  .nav-link.active {
    color: var(--text-primary);
  }
</style>
```

---

## Modal

```html
<div class="modal-backdrop">
  <div class="modal">
    <div class="modal-header">
      <h2>Confirm Action</h2>
      <button class="modal-close">✕</button>
    </div>
    <div class="modal-body">...</div>
    <div class="modal-footer">
      <button class="btn-ghost">Cancel</button>
      <button class="btn-primary">Confirm</button>
    </div>
  </div>
</div>
<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.2s ease;
  }
  .modal {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    width: 100%;
    max-width: 480px;
    padding: 28px;
    animation: fadeInScale 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .modal-header h2 {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .modal-close {
    background: none;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 16px;
    padding: 4px 8px;
    border-radius: 6px;
  }
  .modal-close:hover {
    background: var(--bg-elevated);
  }
  .modal-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    margin-top: 24px;
  }
</style>
```

---

## Toast Notification

```html
<div class="toast toast-success">
  <span class="toast-icon">✓</span>
  <span>Changes saved successfully</span>
</div>
<style>
  .toast {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 12px 18px;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .toast-success {
    border-left: 3px solid #10b981;
  }
  .toast-success .toast-icon {
    color: #10b981;
    font-weight: 700;
  }
</style>
```
