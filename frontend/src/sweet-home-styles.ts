import { css } from "lit";

// The layout and the theme of Sweet Home (https://github.com/mousawm/sweet-home). Colors, sizes and shapes come from its
// classic theme: MIT License, Copyright (c) 2026 Sweet Home contributors, see THIRD_PARTY_NOTICES.md.
// `data-layout` arranges the page and works with every theme; `data-skin` gives the colors.
export const sweetHomeStyles = css`
  .app { --pink:#be185d; --amber:#a16207; --violet:#6d28d9; --blue:#1d4ed8; }
  .app[data-theme=dark] { --pink:#f472b6; --amber:#fbbf24; --violet:#a78bfa; --blue:#60a5fa; }
  .house-button ha-icon { --mdc-icon-size:20px; }
  .layout-title { margin:4px 0 0; font-size:13px; }
  .layout-options { margin-top:10px; }

  /* Theme */
  .app[data-skin=classic][data-theme=dark] { --bg:#060a14; --surface:#0f172a; --panel:rgba(17,24,43,.62); --row:rgba(255,255,255,.04); --text:#e7ecf6; --muted:#a0abc2; --line:rgba(255,255,255,.1); --soft:#18213a; --orange:#2dd4bf; --orange-soft:#123640; --green:#34d399; --button-bg:rgba(45,212,191,.18); --button-text:#2dd4bf; --button-line:rgba(45,212,191,.45); --shadow:0 20px 50px -20px rgba(0,0,0,.6); background:#060a14; }
  .app[data-skin=classic][data-theme=light] { --bg:#eef2f7; --surface:#fff; --panel:rgba(255,255,255,.82); --row:rgba(15,23,42,.035); --text:#0f172a; --muted:#566074; --line:rgba(15,23,42,.12); --soft:#e6ebf2; --orange:#0f766e; --orange-soft:#d5f0ec; --green:#047857; --button-bg:#0f766e; --button-text:#fff; --button-line:#0f766e; --shadow:0 10px 30px -18px rgba(15,23,42,.35); background:#eef2f7; }
  .app[data-skin=classic]::before { z-index:0; background:radial-gradient(1200px 700px at 15% -10%,#17305e 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#3b1b52 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#0d3b44 0%,transparent 60%); }
  .app[data-skin=classic][data-theme=light]::before { background:radial-gradient(1200px 700px at 15% -10%,#dbeafe 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#ede9fe 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#ccfbf1 0%,transparent 60%); }
  .app[data-skin=classic] .workspace,.app[data-skin=classic] .sweet-header { z-index:1; }
  .app[data-skin=classic] .surface,.app[data-skin=classic] .calendar-surface,.app[data-skin=classic] .agenda,.app[data-skin=classic] .section-toolbar,.app[data-skin=classic] .list-view { background:var(--panel); }
  .app[data-skin=classic] button:not(.primary):not(.quick-add):not(.sweet-add):not(.danger-primary) { box-shadow:none; }
  .app[data-skin=classic] .primary,.app[data-skin=classic] .quick-add,.app[data-skin=classic] .sweet-add { background:var(--button-bg); color:var(--button-text); border-color:var(--button-line); box-shadow:none; }
  .app[data-skin=classic] .primary:hover:not(:disabled),.app[data-skin=classic] .quick-add:hover:not(:disabled) { background:color-mix(in srgb,var(--orange) 85%,#000); color:#fff; border-color:var(--button-line); }
  .app[data-skin=classic] .brand-symbol { background:linear-gradient(135deg,#6366f1,#14b8a6); box-shadow:none; }
  .app[data-skin=classic] .day-number.today,.app[data-skin=classic] .time-header .today { background:#0f766e; }
  .app[data-skin=classic] .book-page.book-cover { background:linear-gradient(150deg,#1e3a8a,#0f766e); border-color:#0f766e; }

  .app[data-skin=classic] .agenda-event,.app[data-skin=classic] .quick-menu button { border-radius:14px; background:var(--row); }
  .app[data-skin=classic] .calendar-header,.app[data-skin=classic] .list-hero { background:linear-gradient(135deg,#3b4fa8,#0f766e); }

  /* Fixed light colors of the chores and prizes that were hard to read on a dark background */
  .app[data-theme=dark] .group-title { color:var(--text); }
  .app[data-theme=dark] .person-task-card { border-color:var(--line); }
  .app[data-theme=dark] .manage-toggle,.app[data-theme=dark] .pause-toggle { background:var(--soft); border-color:var(--line); color:var(--text); }
  .app[data-theme=dark] .chores-manage-panel,.app[data-theme=dark] .manage-existing,.app[data-theme=dark] .manage-item,.app[data-theme=dark] .manage-item.routine { background:var(--soft); border-color:var(--line); }

  /* Layout: the clock and the tabs at the top instead of a menu at the side */
  .app[data-layout=sweethome] { display:block; }
  .app[data-layout=sweethome][data-theme=dark]:not([data-skin]) { background:var(--bg); }
  .app[data-layout=sweethome][data-theme=dark]:not([data-skin])::before { background:none; }
  .app[data-layout=sweethome] .workspace { width:100%; }
  .app[data-layout=sweethome] .topbar { padding:0 26px 14px; max-width:1600px; }
  .app[data-layout=sweethome] .topbar .eyebrow,.app[data-layout=sweethome] .topbar p { display:none; }
  .app[data-layout=sweethome] .topbar h1 { margin:0; font-size:24px; font-weight:700; letter-spacing:-.3px; }
  .app[data-layout=sweethome] main { padding:0 26px 40px; max-width:1600px; }
  .sweet-header { position:relative; max-width:1600px; margin:0 auto; padding:22px 26px 18px; }
  .sweet-top { display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:14px 20px; margin-bottom:18px; }
  .sweet-greeting { font-size:15px; font-weight:500; color:var(--muted); }
  .sweet-clock { display:flex; align-items:baseline; flex-wrap:wrap; gap:0 14px; }
  .sweet-clock time { font-size:52px; line-height:1.1; font-weight:700; letter-spacing:-2px; font-variant-numeric:tabular-nums; }
  .sweet-clock span { font-size:16px; font-weight:500; color:var(--muted); }
  .app[data-skin=classic] .sweet-clock time { color:transparent; background:linear-gradient(120deg,#fff 30%,#a5b4fc 70%,#5eead4); -webkit-background-clip:text; background-clip:text; }
  .app[data-skin=classic][data-theme=light] .sweet-clock time { background-image:linear-gradient(120deg,#0f172a 30%,#4f46e5 70%,#0d9488); }
  .sweet-chips { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .sweet-chip { min-height:44px; max-width:280px; padding:0 15px 0 8px; gap:8px; font-size:14px; font-weight:500; background:var(--panel,var(--surface)); }
  .sweet-chip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .sweet-chip ha-icon { --mdc-icon-size:17px; display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:50%; color:var(--c,currentColor); background:color-mix(in srgb,var(--c,currentColor) 18%,transparent); }
  .sweet-add { background:var(--orange-soft); color:var(--orange); border-color:color-mix(in srgb,var(--orange) 45%,transparent); font-weight:600; }
  .sweet-chips .ha-shell-menu { width:44px; min-height:44px; margin:0; padding:0; justify-content:center; border-radius:50%; background:var(--panel,var(--surface)); }
  .sweet-chips .ha-shell-menu>span:last-child { display:none; }
  .sweet-tabs { display:flex; gap:4px; padding:6px; overflow-x:auto; scrollbar-width:none; border:1px solid var(--line); border-radius:20px; background:var(--panel,var(--surface)); box-shadow:0 12px 30px -16px rgba(0,0,0,.35); }
  .sweet-tabs::-webkit-scrollbar { display:none; }
  .sweet-tabs button { flex:none; min-height:44px; gap:8px; padding:0 15px; border:0; border-radius:14px; background:transparent; color:var(--muted); font-size:14px; font-weight:600; white-space:nowrap; box-shadow:none; }
  .sweet-tabs button:hover:not(:disabled) { transform:none; background:var(--row,var(--soft)); }
  .sweet-tabs button.active { color:var(--orange); background:var(--orange-soft); }
  .app[data-skin=classic] .sweet-tabs button.active { color:var(--text); background:linear-gradient(135deg,rgba(99,102,241,.42),rgba(20,184,166,.3)); box-shadow:inset 0 0 0 1px rgba(255,255,255,.13); }
  .sweet-tabs ha-icon { --mdc-icon-size:20px; }

  /* Layout: lists */
  .app[data-layout=sweethome] .lists-toolbar { padding:0; border:0; background:none; box-shadow:none; }
  .app[data-layout=sweethome] .lists-toolbar .eyebrow { display:none; }
  .app[data-layout=sweethome] .lists-toolbar .toolbar-actions { gap:16px; }
  .app[data-layout=sweethome] .lists-toolbar label:not(.check) { flex-direction:row; align-items:center; gap:8px; white-space:nowrap; color:var(--muted); }
  .app[data-layout=sweethome] .lists-toolbar select { min-height:44px; background:var(--panel,var(--surface)); color:var(--text); }
  .app[data-layout=sweethome] .list-type-chips .chip { min-height:44px; font-size:14px; font-weight:600; color:var(--text); background:color-mix(in srgb,var(--list-color) 14%,transparent); border-color:color-mix(in srgb,var(--list-color) 45%,transparent); }
  .app[data-layout=sweethome] .lists-overview { grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr)); }
  .list-card-icon { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:12px; color:var(--list-color); background:color-mix(in srgb,var(--list-color) 16%,transparent); }
  .list-card-icon ha-icon { --mdc-icon-size:20px; }
  .list-card-count { flex:none; padding:3px 10px; border-radius:999px; font-size:13px; font-weight:600; color:var(--list-color); background:color-mix(in srgb,var(--list-color) 16%,transparent); border:1px solid color-mix(in srgb,var(--list-color) 35%,transparent); }
  .app[data-layout=sweethome] .list-card { container-type:inline-size; }
  @container (max-width:370px) { .list-card-count span { display:none; } }
  .app[data-layout=sweethome] .list-card-heading h3 { flex:1; min-width:0; overflow-wrap:anywhere; font-size:17px; font-weight:600; color:var(--text); }
  .app[data-layout=sweethome] .list-card-menu .icon-button { min-width:36px; min-height:36px; color:var(--muted); }
  .app[data-layout=sweethome] .list-card-items { gap:6px; }
  .app[data-layout=sweethome] .list-item-row { flex-wrap:nowrap; gap:6px; min-height:48px; padding:2px 6px 2px 12px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .list-item-row label.check { flex:1 1 auto; min-width:0; min-height:44px; gap:12px; font-size:15px; }
  .app[data-layout=sweethome] .list-item-row label.check span { min-width:0; overflow-wrap:anywhere; line-height:1.25; }
  .app[data-layout=sweethome] .list-item-row input[type=checkbox] { appearance:none; width:22px; height:22px; min-height:22px; margin:0; border:2px solid var(--list-color); border-radius:50%; background:none; box-shadow:none; cursor:pointer; }
  .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked { border-color:var(--green); background:var(--green) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round' d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/16px no-repeat; }
  .list-item-person { display:block; font-size:12px; font-weight:400; color:var(--muted); }
  .app[data-layout=sweethome] .qty-stepper { gap:0; padding:0; border:0; background:none; }
  .app[data-layout=sweethome] .qty-stepper span { font-size:15px; }
  .app[data-layout=sweethome] .qty-stepper .icon-button { min-width:34px; min-height:44px; font-size:19px; color:var(--muted); }
  .app[data-layout=sweethome] .qty-stepper .icon-button:last-child { color:var(--orange); }
  .app[data-layout=sweethome] .list-item-row>.icon-button { min-height:44px; color:var(--muted); }
  .app[data-layout=sweethome] .list-card>.text-button { min-height:44px; margin-top:6px; padding:0 14px; justify-content:center; font-size:14px; font-weight:600; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .list-card-items+.text-button { color:var(--orange); background:color-mix(in srgb,var(--orange) 16%,transparent); border-color:color-mix(in srgb,var(--orange) 45%,transparent); }

  /* Fingers: the touch area of 44 px stays, with the same round check mark in it */
  @media(max-width:700px),(pointer:coarse) {
    .app[data-skin=classic] input[type=checkbox]:checked:before { background:#0f766e; border-color:#0f766e; }
    .app[data-layout=sweethome] .list-item-row { padding-left:2px; }
    .app[data-layout=sweethome] .list-item-row label.check { gap:2px; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox],.app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked { width:44px; height:44px; min-height:44px; border:0; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:before { box-sizing:border-box; width:22px; height:22px; border:2px solid var(--list-color); border-radius:50%; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:before { border-color:#047857; background:#047857; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:after { font-size:13px; }
    .app[data-layout=sweethome] .sweet-tabs button { min-width:0; }
  }
  @media(max-width:1000px) { .sweet-tabs { justify-content:space-between; } .sweet-tabs button { padding:0 12px; } .sweet-tabs button>span { display:none; } }
  @media(max-width:700px) {
    .sweet-header { padding:20px 14px 14px; }
    .sweet-top { margin-bottom:14px; }
    .sweet-greeting,.sweet-clock span { font-size:14px; }
    .sweet-clock time { font-size:40px; letter-spacing:-1.5px; }
    .sweet-chips { flex-wrap:nowrap; width:calc(100% + 28px); margin:0 -14px; padding:0 14px; overflow-x:auto; scrollbar-width:none; }
    .sweet-chips::-webkit-scrollbar { display:none; }
    .sweet-chips>* { flex:none; }
    .sweet-chips .ha-shell-menu { order:-2; } .sweet-chips .sweet-add { order:-1; }
    .sweet-tabs button { padding:0; flex:1 1 0; }
    .app[data-layout=sweethome] .list-card { padding:14px; }
    .app[data-layout=sweethome] .list-card-menu { gap:0; }
    .app[data-layout=sweethome] .list-card-menu .icon-button { min-width:38px; }
    .app[data-layout=sweethome] .list-item-row>.icon-button { min-width:32px; }
    .app[data-layout=sweethome] .topbar { padding:0 14px 12px; }
    .app[data-layout=sweethome] main { padding:0 14px 32px; }
    .app[data-layout=sweethome] .calendar-header { grid-template-columns:minmax(0,1fr); }
    .app[data-layout=sweethome] .calendar-header-people { justify-content:flex-start; }
    .app[data-layout=sweethome] .calendar-header-actions { flex-direction:row; flex-wrap:wrap; justify-self:start; justify-content:flex-start; }
  }
`;
