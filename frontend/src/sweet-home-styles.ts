import { css } from "lit";

// The layout and the theme of Sweet Home (https://github.com/mousawm/sweet-home). Colors, sizes and shapes come from its
// classic theme: MIT License, Copyright (c) 2026 Sweet Home contributors, see THIRD_PARTY_NOTICES.md.
// `data-layout` arranges the page and works with every theme; `data-skin` gives the colors.
export const sweetHomeStyles = css`
  .app { --pink:#be185d; --amber:#a16207; --violet:#6d28d9; --blue:#1d4ed8; }
  .app[data-theme=dark] { --pink:#f472b6; --amber:#fbbf24; --violet:#a78bfa; --blue:#60a5fa; }
  .app main a:not([class]) { color:var(--orange); }
  .house-button ha-icon { --mdc-icon-size:20px; }
  .layout-title { margin:4px 0 0; font-size:13px; }
  .layout-options { margin-top:10px; }
  .palette-options { display:grid; grid-template-columns:repeat(auto-fit,minmax(104px,1fr)); }
  .theme-options>button>.palette-colors { display:flex; padding:3px; border:1px solid var(--line); border-radius:999px; background:var(--surface); font-size:0; }
  .palette-colors i { width:16px; height:16px; border-radius:50%; } .palette-colors i+i { margin-left:-4px; }

  /* Themes: the colors of each theme of Sweet Home; its drawings (frost, flowers, gold frames, paper) are left out */
  .app[data-skin=classic][data-theme=dark] { --bg:#060a14; --surface:#0f172a; --panel:rgba(17,24,43,.62); --row:rgba(255,255,255,.04); --text:#e7ecf6; --muted:#a0abc2; --line:rgba(255,255,255,.1); --soft:#18213a; --orange:#2dd4bf; --orange-soft:#123640; --green:#34d399; --pink:#f472b6; --amber:#fbbf24; --violet:#a78bfa; --blue:#60a5fa; --button-bg:color-mix(in srgb,#2dd4bf 18%,transparent); --button-text:#2dd4bf; --button-line:color-mix(in srgb,#2dd4bf 45%,transparent); --today:#0f766e; --sky:radial-gradient(1200px 700px at 15% -10%,#17305e 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#3b1b52 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#0d3b44 0%,transparent 60%); --clock:linear-gradient(120deg,#fff 30%,#a5b4fc 70%,#5eead4); --radius:24px; --shadow:0 20px 50px -20px rgba(0,0,0,.6); }
  .app[data-skin=classic][data-theme=light] { --bg:#eef2f7; --surface:#fff; --panel:rgba(255,255,255,.82); --row:rgba(15,23,42,.035); --text:#0f172a; --muted:#566074; --line:rgba(15,23,42,.12); --soft:#e6ebf2; --orange:#0f766e; --orange-soft:#d5f0ec; --green:#047857; --pink:#be185d; --amber:#a16207; --violet:#6d28d9; --blue:#1d4ed8; --button-bg:#0f766e; --button-text:#fff; --button-line:#0f766e; --today:#0f766e; --sky:radial-gradient(1200px 700px at 15% -10%,#dbeafe 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#ede9fe 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#ccfbf1 0%,transparent 60%); --clock:linear-gradient(120deg,#0f172a 30%,#4f46e5 70%,#0d9488); --radius:24px; --shadow:0 10px 30px -18px rgba(15,23,42,.35); }
  .app[data-skin=terracotta][data-theme=dark] { --bg:#19212d; --surface:#222c3a; --panel:#222c3a; --row:rgba(255,240,222,.045); --text:#f1e7d8; --muted:#b3ab9f; --line:rgba(255,236,214,.12); --soft:#2b3646; --orange:#93c19d; --orange-soft:#2f4440; --green:#93c19d; --pink:#e97a5c; --amber:#e6a94d; --violet:#c99bb9; --blue:#92b2cf; --button-bg:color-mix(in srgb,#93c19d 18%,transparent); --button-text:#93c19d; --button-line:color-mix(in srgb,#93c19d 45%,transparent); --today:#4c7657; --sky:radial-gradient(900px 600px at 0% -10%,rgba(201,87,62,.14),transparent 60%),radial-gradient(800px 600px at 100% 100%,rgba(95,138,105,.12),transparent 60%); --clock:linear-gradient(#fbf3e7,#fbf3e7); --radius:22px; --shadow:0 14px 30px -18px rgba(0,0,0,.75); }
  .app[data-skin=terracotta][data-theme=light] { --bg:#efe4d3; --surface:#f8f0e4; --panel:#f8f0e4; --row:rgba(92,62,40,.05); --text:#3a2d25; --muted:#6a5c51; --line:rgba(92,62,40,.16); --soft:#eee1cf; --orange:#33633f; --orange-soft:#d5e5d2; --green:#33633f; --pink:#b04330; --amber:#8f5714; --violet:#7d4d6e; --blue:#3b648a; --button-bg:#33633f; --button-text:#fff; --button-line:#33633f; --today:#33633f; --sky:radial-gradient(900px 600px at 0% -10%,rgba(201,87,62,.12),transparent 60%),radial-gradient(800px 600px at 100% 100%,rgba(95,138,105,.12),transparent 60%); --clock:linear-gradient(#2e231c,#2e231c); --radius:22px; --shadow:0 12px 26px -18px rgba(92,62,40,.45); }
  .app[data-skin=carbon][data-theme=dark] { --bg:#131418; --surface:#1c1d22; --panel:#1c1d22; --row:#232429; --text:#f4f5f7; --muted:#a0a4ad; --line:rgba(255,255,255,.075); --soft:#26282d; --orange:#45bf6c; --orange-soft:#1f3a2a; --green:#45bf6c; --pink:#f0776a; --amber:#f7a43b; --violet:#8c95f5; --blue:#4fa3d9; --button-bg:color-mix(in srgb,#45bf6c 18%,transparent); --button-text:#45bf6c; --button-line:color-mix(in srgb,#45bf6c 45%,transparent); --today:#1f7f42; --sky:linear-gradient(transparent,transparent); --clock:linear-gradient(#fff,#fff); --radius:20px; --shadow:inset 0 1px 0 rgba(255,255,255,.07),0 12px 24px -12px rgba(0,0,0,.85); }
  .app[data-skin=carbon][data-theme=light] { --bg:#e9eaed; --surface:#f6f7f9; --panel:#f6f7f9; --row:#eeeff2; --text:#1b1d22; --muted:#5f636d; --line:rgba(20,22,28,.1); --soft:#e6e8ec; --orange:#126a31; --orange-soft:#d3eadb; --green:#126a31; --pink:#b93526; --amber:#935a0b; --violet:#4f55db; --blue:#1f6296; --button-bg:#126a31; --button-text:#fff; --button-line:#126a31; --today:#126a31; --sky:linear-gradient(transparent,transparent); --clock:linear-gradient(#0e0f12,#0e0f12); --radius:20px; --shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 22px -14px rgba(20,22,28,.4); }
  .app[data-skin=winter][data-theme=dark] { --bg:#08182a; --surface:#0f2639; --panel:rgba(22,46,70,.6); --row:rgba(190,225,255,.05); --text:#e8f2fb; --muted:#a3b9ce; --line:rgba(190,225,255,.16); --soft:#16324a; --orange:#5fd8ee; --orange-soft:#133f54; --green:#5eead4; --pink:#fb7185; --amber:#fbbf24; --violet:#b4b4fb; --blue:#7cc4fa; --button-bg:color-mix(in srgb,#5fd8ee 18%,transparent); --button-text:#5fd8ee; --button-line:color-mix(in srgb,#5fd8ee 45%,transparent); --today:#0e7490; --sky:radial-gradient(900px 520px at 50% -12%,rgba(56,189,248,.2),transparent 62%),radial-gradient(700px 520px at 100% 35%,rgba(45,212,191,.1),transparent 60%),radial-gradient(800px 620px at 0% 100%,rgba(37,78,140,.34),transparent 62%); --clock:linear-gradient(#fff,#fff); --radius:22px; --shadow:0 20px 50px -20px rgba(0,0,0,.6); }
  .app[data-skin=winter-light][data-theme=dark] { --bg:#3d5a73; --surface:#3e5b74; --panel:rgba(28,52,74,.42); --row:rgba(255,255,255,.07); --text:#fff; --muted:#dbe7f1; --line:rgba(255,255,255,.24); --soft:#486882; --orange:#a4f5f8; --orange-soft:#2f566c; --green:#7ef0b0; --pink:#ffb3be; --amber:#fde047; --violet:#dcd2ff; --blue:#cfe3ff; --button-bg:rgba(16,42,62,.42); --button-text:#a4f5f8; --button-line:color-mix(in srgb,#a4f5f8 45%,transparent); --today:#155e75; --sky:radial-gradient(520px 360px at 100% 0%,rgba(190,222,242,.2),transparent 70%),radial-gradient(700px 520px at 0% 40%,rgba(18,40,62,.35),transparent 65%),linear-gradient(180deg,#44627c 0%,#3b5870 45%,#4a6983 100%); --clock:linear-gradient(#fff,#fff); --radius:22px; --shadow:0 14px 30px -18px rgba(10,25,40,.6); }
  .app[data-skin=frieren][data-theme=dark] { --bg:#0b1429; --surface:#151e37; --panel:#151e37; --row:#1b2543; --text:#efe6d2; --muted:#b3ac9a; --line:rgba(201,170,110,.32); --soft:#1f2947; --orange:#4fd1b5; --orange-soft:#18403f; --green:#45c486; --pink:#ec8494; --amber:#e3b443; --violet:#aba4f2; --blue:#86a9e0; --button-bg:color-mix(in srgb,#4fd1b5 18%,transparent); --button-text:#4fd1b5; --button-line:color-mix(in srgb,#4fd1b5 45%,transparent); --today:#1f7a6a; --sky:radial-gradient(900px 520px at 70% -10%,rgba(74,98,160,.35),transparent 65%),radial-gradient(800px 600px at 0% 100%,rgba(30,60,90,.4),transparent 62%); --clock:linear-gradient(#f6ecd6,#f6ecd6); --radius:12px; --shadow:0 14px 24px -12px rgba(3,8,20,.75); }
  .app[data-skin=frieren][data-theme=light] { --bg:#4a6b7c; --surface:#f4ecda; --panel:#f2e8d3; --row:#f8f2e3; --text:#3a2e22; --muted:#6b5c48; --line:rgba(150,118,70,.38); --soft:#e9dcc0; --orange:#20695e; --orange-soft:#d3e2d3; --green:#2c6f49; --pink:#943343; --amber:#7f590f; --violet:#564cab; --blue:#3b5f97; --button-bg:#20695e; --button-text:#fff; --button-line:#20695e; --today:#20695e; --sky:radial-gradient(700px 420px at 95% 80%,rgba(220,235,225,.12),transparent 65%),linear-gradient(180deg,#4d7079 0,#486b77 45%,#3f6171 75%,#395b6b 100%); --clock:linear-gradient(#fffaf0,#fffaf0); --radius:12px; --shadow:0 14px 24px -12px rgba(10,22,35,.7); }
  .app[data-skin] { background:var(--bg); }
  .app[data-skin]::before { z-index:0; background:var(--sky); }
  .app[data-skin] :is(input,select,textarea) { box-shadow:none; }
  .app[data-skin] .workspace,.app[data-skin] .sweet-header { z-index:1; }
  .app[data-skin] :is(.surface,.calendar-surface,.agenda,.section-toolbar,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip) { background:var(--panel); }
  .app[data-skin] button:not(.primary):not(.quick-add):not(.sweet-add):not(.danger-primary) { box-shadow:none; }
  .app[data-skin] :is(.primary,.quick-add,.sweet-add) { background:var(--button-bg); color:var(--button-text); border-color:var(--button-line); box-shadow:none; }
  .app[data-skin] :is(.primary,.quick-add,.sweet-add):hover:not(:disabled) { background:color-mix(in srgb,var(--today) 88%,#000); color:#fff; border-color:var(--button-line); }
  .app[data-skin] .brand-symbol { background:var(--today); box-shadow:none; }
  .app[data-skin] :is(.day-number.today,.time-header .today) { background:var(--today); color:#fff; }
  .app[data-skin] .now-line { border-color:var(--pink); }
  .app[data-skin] .book-page.book-cover { background:linear-gradient(150deg,color-mix(in srgb,var(--today) 80%,#1e3a8a),var(--today)); border-color:var(--today); }
  .app[data-skin] :is(.agenda-event,.quick-menu button) { border-radius:14px; background:var(--row); }
  .app[data-skin] :is(.calendar-header,.list-hero) { background:color-mix(in srgb,var(--today) 88%,#1e3a8a); }
  .app[data-skin] .reward-image { background:var(--row); }
  .app[data-skin=classic] .calendar-header,.app[data-skin=classic] .list-hero { background:linear-gradient(135deg,#3b4fa8,#0f766e); }
  .app[data-skin=frieren] :is(h1,h2,h3,.sweet-clock time) { font-family:'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif; font-weight:600; letter-spacing:0; }
  /* Frieren, light: cream words on the painted sky, brown ones on the parchment cards */
  .app[data-skin=frieren][data-theme=light] :is(.sweet-top,.topbar,main) { --text:#fffaf0; --muted:#e6ebe6; --green:#a5ebbf; --blue:#cfe0fa; --amber:#ffe08a; --pink:#ffc2ca; --violet:#dcd7ff; color:var(--text); }
  .app[data-skin=frieren][data-theme=light] main :is(.surface,.calendar-surface,.calendar-header,.agenda,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip,.book-page,.calendar-popup,.banner,button,input,select,textarea) { --text:#3a2e22; --muted:#6b5c48; --green:#2c6f49; --blue:#3b5f97; --amber:#7f590f; --pink:#943343; --violet:#564cab; }
  .app[data-skin=frieren][data-theme=light] main :is(.surface,.calendar-surface,.calendar-header,.agenda,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip,.book-page:not(.book-cover),.calendar-popup,.banner) { color:var(--text); }
  .app[data-skin=frieren][data-theme=light][data-layout=classic] main .section-toolbar { --text:#3a2e22; --muted:#6b5c48; color:var(--text); }
  .app[data-skin] .person-task-header :is(.points-badge,.coin-badge) { color:var(--amber); }
  .app[data-skin][data-layout=classic] .recipe-placeholder span { color:var(--text); }
  .app[data-skin][data-layout=classic] main .calendar-header { --text:#fff; --muted:#fff; color:#fff; }
  .app[data-skin][data-layout=classic] :is(.calendar-header-filter,.calendar-header-add,.calendar-header-nav button,.calendar-header-nav button.icon-button,.list-hero-filter,.list-hero-add) { background:rgba(0,0,0,.16); color:#fff; }
  .app[data-skin=frieren][data-theme=light] main :is(input,select,textarea) { color:var(--text); }
  .app[data-skin=frieren][data-theme=light] main .list-type-chips .chip { color:#fffaf0; background:rgba(20,35,55,.45); }
  .app[data-skin=frieren][data-theme=light] .sweet-top :is(.sweet-chip:not(.sweet-add),.ha-shell-menu) { background:rgba(20,35,55,.45); color:var(--text); }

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
  .app[data-layout=sweethome] main { padding:0 26px 40px; max-width:1600px; }
  .sweet-header { position:relative; max-width:1600px; margin:0 auto; padding:22px 26px 18px; }
  .sweet-top { display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:14px 20px; margin-bottom:18px; }
  .sweet-greeting { font-size:15px; font-weight:500; color:var(--muted); }
  .sweet-clock { display:flex; align-items:baseline; flex-wrap:wrap; gap:0 14px; }
  .sweet-clock time { font-size:52px; line-height:1.1; font-weight:700; letter-spacing:-2px; font-variant-numeric:tabular-nums; }
  .sweet-clock span { font-size:16px; font-weight:500; color:var(--muted); }
  .app[data-skin] .sweet-clock time { color:transparent; background:var(--clock); -webkit-background-clip:text; background-clip:text; }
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

  /* Layout: every page. Titles stand on the page with an icon, cards hold the content */
  .app[data-layout=sweethome] main { font-size:14px; }
  .app[data-layout=sweethome] :is(.surface,.calendar-surface,.agenda,.list-view,.today-member-strip.person-day-strip) { border-radius:var(--radius,24px); }
  .app[data-layout=sweethome] :is(.section-toolbar,.settings-intro) { padding:0; margin:0 0 16px; border:0; border-radius:0; background:none; box-shadow:none; }
  .app[data-layout=sweethome] :is(.section-toolbar,.settings-intro,.surface,.agenda,.recipe-hero) .eyebrow { display:none; }
  .app[data-layout=sweethome] :is(.section-toolbar h2,.settings-intro h2) { display:flex; align-items:center; gap:10px; margin:0; font-size:24px; font-weight:700; letter-spacing:-.3px; }
  .app[data-layout=sweethome] .settings-intro p { margin:8px 0 0; }
  .app[data-layout=sweethome] .section-toolbar button,.app[data-layout=sweethome] .surface-heading>button { min-height:44px; padding:0 15px; border-radius:14px; font-size:14px; font-weight:600; }
  .app[data-layout=sweethome] .section-toolbar .icon-button { min-width:44px; padding:0; }
  .app[data-layout=sweethome] .section-toolbar .manage-toggle { padding:0 16px; background:var(--panel,var(--surface)); border-color:var(--line); color:var(--text); }
  .app[data-layout=sweethome] .section-toolbar .pause-toggle { background:var(--panel,var(--surface)); border-color:var(--line); color:var(--text); }
  .app[data-layout=sweethome] .surface-heading>button { flex:none; white-space:nowrap; padding:0 12px; }
  .app[data-layout=sweethome] .surface-heading { margin-bottom:12px; }
  .app[data-layout=sweethome] .surface-heading>div { display:flex; align-items:center; min-width:0; }
  .app[data-layout=sweethome] :is(.surface-heading h2,.surface-heading h3,.settings-grid h3) { display:flex; align-items:center; gap:10px; margin:0; font-size:17px; font-weight:600; }
  .title-row { gap:10px; }
  .app[data-layout=sweethome] .list-card-count { color:color-mix(in srgb,var(--list-color) 68%,var(--text)); }
  .app[data-layout=sweethome] .list-card>.text-button { color:color-mix(in srgb,var(--list-color,var(--orange)) 72%,var(--text)); }
  .app[data-layout=sweethome] .compact-row { min-height:48px; padding:6px 12px; margin:0 0 6px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:15px; }
  .app[data-layout=sweethome] .compact-row strong { font-size:15px; font-weight:500; }
  .app[data-layout=sweethome] .empty { padding:28px 16px; }
  .app[data-layout=sweethome] hr { border:0; border-top:1px solid var(--line); margin:26px 0; }

  /* Today */
  .app[data-layout=sweethome] .today-member-strip.person-day-strip { flex-direction:row; flex-wrap:wrap; align-items:center; justify-content:space-between; padding:12px 18px; }
  .app[data-layout=sweethome] .person-day-head { display:flex; align-items:baseline; gap:8px; }
  .app[data-layout=sweethome] .person-day-head .eyebrow { margin:0; font-size:14px; font-weight:500; letter-spacing:0; text-transform:none; color:var(--muted); }
  .app[data-layout=sweethome] .person-day-head h3 { margin:0; font-size:17px; }
  .app[data-layout=sweethome] .person-day-grid .agenda-event,.app[data-layout=sweethome] .agenda .agenda-event { gap:3px; margin:0 0 6px; padding:10px 12px; border-radius:12px; font-size:15px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .agenda-event strong { font-weight:600; }
  .app[data-layout=sweethome] .agenda-event .event-time { font-size:13px; }
  .app[data-layout=sweethome] .person-day-grid .surface>.primary { align-self:stretch; min-height:44px; border-radius:12px; font-size:14px; }

  /* Calendar */
  .app[data-layout=sweethome] :is(.calendar-header,.list-hero) { border:1px solid var(--line); background:var(--panel,var(--surface)); color:var(--text); }
  .app[data-layout=sweethome] .calendar-header { border-radius:var(--radius,24px); padding:14px 18px; box-shadow:var(--shadow); }
  .app[data-layout=sweethome] :is(.calendar-header-actions,.list-hero-actions) { flex-direction:row; flex-wrap:wrap; justify-content:flex-end; align-items:center; }
  .app[data-layout=sweethome] :is(.calendar-header-filter,.calendar-header-nav button,.calendar-header-nav button.icon-button,.list-hero-filter) { min-height:44px; width:auto; border:1px solid var(--line); border-radius:14px; background:var(--row,var(--soft)); color:var(--text); font-size:14px; }
  .app[data-layout=sweethome] :is(.calendar-header-add,.list-hero-add) { min-height:44px; width:auto; border:1px solid var(--button-line,var(--orange)); border-radius:14px; background:var(--button-bg,var(--orange-soft)); color:var(--button-text,var(--orange)); font-size:14px; }
  .app[data-layout=sweethome] .calendar-header-people { flex-wrap:nowrap; }
  .app[data-layout=sweethome] .list-hero { border-width:0 0 1px; border-radius:0; padding:18px 20px; }
  .app[data-layout=sweethome] .list-hero-date p { font-size:15px; } .app[data-layout=sweethome] .list-hero-date strong { font-size:40px; } .app[data-layout=sweethome] .list-hero-date span { font-size:20px; }
  .app[data-layout=sweethome] .list-hero-weather strong { font-size:32px; } .app[data-layout=sweethome] .list-hero-weather span { font-size:17px; } .app[data-layout=sweethome] .list-hero-weather small { font-size:14px; }
  .app[data-layout=sweethome] .list-day { padding:0 14px 8px; background:none; }
  .app[data-layout=sweethome] .list-day h3 { padding:14px 4px 8px; border:0; background:none; font-size:18px; font-weight:600; text-transform:none; }
  .app[data-layout=sweethome] .list-day h3 span:first-child::first-letter { text-transform:uppercase; }
  .app[data-layout=sweethome] .list-day.is-today h3 span:first-child { color:var(--orange); }
  .app[data-layout=sweethome] .list-day h3 small { font-size:14px; font-weight:500; color:var(--muted); }
  .app[data-layout=sweethome] .list-day-icon { display:none; }
  .app[data-layout=sweethome] .list-day .muted.empty-day { margin:0; padding:4px; font-size:14px; }
  .app[data-layout=sweethome] .list-event { grid-template-columns:128px 36px minmax(0,1fr) auto; gap:12px; min-height:52px; margin:0 0 6px; padding:8px 14px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:17px; }
  .app[data-layout=sweethome] .list-event .event-time { font-size:15px; color:var(--muted); font-variant-numeric:tabular-nums; }
  .app[data-layout=sweethome] .list-event .event-type { color:#fff; width:32px; height:32px; font-size:17px; }
  .app[data-layout=sweethome] .list-event .event-copy .muted { font-size:13px; }
  .app[data-layout=sweethome] .list-event .event-people .avatar { box-shadow:none; }
  .app[data-layout=sweethome] :is(.month-cell,.weekday-row,.time-labels) { background:transparent; }
  .app[data-layout=sweethome] .weekday-row { border-bottom:1px solid var(--line); }
  .app[data-layout=sweethome] .month-cell.outside { background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .month-cell .event-chip { border-radius:7px; font-size:12px; }
  .app[data-layout=sweethome] .time-labels { background:var(--surface); }
  .app[data-layout=sweethome] .agenda h2 { margin-top:0; }
  .app[data-layout=sweethome] .agenda .muted,.app[data-layout=sweethome] .agenda-toggle { font-size:13px; }
  .app[data-layout=sweethome] .agenda>.primary { min-height:44px; border-radius:12px; font-size:14px; }

  /* Meals and recipes */
  .app[data-layout=sweethome] .meal-day { border-radius:18px; background:var(--panel,var(--surface)); }
  .app[data-layout=sweethome] .meal-day>header { background:none; } .app[data-layout=sweethome] .meal-today>header { background:var(--orange-soft); }
  .app[data-layout=sweethome] .meal-day>header>span { font-size:12px; }
  .app[data-layout=sweethome] .meal-slot { min-height:112px; }
  .app[data-layout=sweethome] .meal-slot>.eyebrow { font-size:11px; letter-spacing:.06em; }
  .app[data-layout=sweethome] .meal-title { font-size:14px; } .app[data-layout=sweethome] .meal-title small { font-size:12px; }
  .app[data-layout=sweethome] .meal-slot .text-button { font-size:12px; }
  .app[data-layout=sweethome] .meal-empty { margin-top:0; width:100%; min-height:40px; border-radius:10px; font-size:12px; }
  .app[data-layout=sweethome] :is(.recipe-card,.reward-tile) { border-radius:18px; background:var(--panel,var(--surface)); }
  .app[data-layout=sweethome] .recipe-card h3 { font-size:17px; } .app[data-layout=sweethome] .recipe-card .eyebrow { font-size:11px; }
  .app[data-layout=sweethome] .recipe-placeholder,.app[data-layout=sweethome] .recipe-card:nth-child(3n+2) .recipe-placeholder { background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] :is(.recipe-placeholder,.recipe-card>img) { height:140px; }
  .app[data-layout=sweethome] .recipe-placeholder span { display:none; }
  .app[data-layout=sweethome] .recipe-toolbar :is(input,select,button) { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .ingredient-row { font-size:15px; }

  /* Chores and prizes */
  .app[data-layout=sweethome] .person-task-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr)); gap:18px; margin-top:0; }
  .app[data-layout=sweethome] .person-task-card { min-height:0; padding:18px; border-color:var(--line); border-radius:var(--radius,24px); background:var(--panel,var(--surface)); box-shadow:var(--shadow); }
  .app[data-layout=sweethome] .person-task-header .avatar,.app[data-layout=sweethome] .free-icon { width:36px; height:36px; min-width:36px; }
  .app[data-layout=sweethome] .free-icon { border-radius:12px; background:color-mix(in srgb,var(--violet) 16%,transparent); }
  .app[data-layout=sweethome] .person-task-header .row-copy strong { font-size:17px; font-weight:600; }
  .app[data-layout=sweethome] .person-task-header :is(.points-badge,.coin-badge) { padding:3px 10px; border-radius:999px; font-size:13px; font-weight:600; color:color-mix(in srgb,var(--amber) 68%,var(--text)); background:color-mix(in srgb,var(--amber) 14%,transparent); }
  .app[data-layout=sweethome] .person-task-header .points-stack { gap:6px; }
  .app[data-layout=sweethome] .group-title { font-size:12px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
  .app[data-layout=sweethome] .task-list { min-height:0; }
  .app[data-layout=sweethome] .task-empty { margin:0; padding:4px 0; font-size:14px; }
  .app[data-layout=sweethome] .task-tile { --tile:var(--amber); align-items:center; min-height:56px; padding:4px 6px; border-radius:12px; border:1px solid var(--line); background:var(--row,var(--soft)); box-shadow:none; color:var(--text); }
  .app[data-layout=sweethome] .task-tile.tile-routine { --tile:var(--blue); }
  .app[data-layout=sweethome] .task-tile.is-available,.app[data-layout=sweethome] .task-tile.is-available.tile-task,.app[data-layout=sweethome] .task-tile.is-available.tile-routine { border-color:color-mix(in srgb,var(--tile) 45%,transparent); background:color-mix(in srgb,var(--tile) 12%,transparent); box-shadow:none; }
  .app[data-layout=sweethome] .task-tile .task-icon { align-self:center; width:42px; min-width:42px; height:42px; border:0; border-radius:12px; color:var(--tile); background:color-mix(in srgb,var(--tile) 16%,transparent); }
  .app[data-layout=sweethome] .task-tile .task-icon ha-icon { --mdc-icon-size:24px; width:24px; height:24px; }
  .app[data-layout=sweethome] .task-tile .task-title { font-size:15px; font-weight:600; color:var(--text); }
  .app[data-layout=sweethome] .task-tile .task-meta { font-size:13px; color:var(--muted); }
  .app[data-layout=sweethome] .task-tile .task-action { min-width:44px; min-height:44px; border:0; background:none; color:var(--tile); font-size:24px; }
  .app[data-layout=sweethome] :is(.chores-manage-panel,.manage-existing,.manage-item,.manage-item.routine) { border-color:var(--line); background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .manage-item strong { font-size:15px; }
  .app[data-layout=sweethome] .reward-name { font-size:17px; font-weight:600; }
  .app[data-layout=sweethome] .reward-buy { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .treasury-people { margin-bottom:4px; }

  /* Contacts and settings */
  .app[data-layout=sweethome] .birthday-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr)); }
  .app[data-layout=sweethome] .birthday-card { padding:16px 18px; }
  .app[data-layout=sweethome] .birthday-card .icon-button+.icon-button { margin-left:-6px; }
  .app[data-layout=sweethome] .birthday-card { border-left:1px solid var(--line); }
  .app[data-layout=sweethome] .birthday-card :is(h3,.countdown) { font-size:16px; } .app[data-layout=sweethome] .birthday-card p { font-size:14px; margin:3px 0 0; }
  .app[data-layout=sweethome] .person-card :is(p,small) { font-size:13px; }
  .app[data-layout=sweethome] .person-card button { min-height:40px; border-radius:12px; font-size:13px; }
  .app[data-layout=sweethome] .settings-grid { margin-top:18px; gap:18px; }
  @media(min-width:951px) { .app[data-layout=sweethome] .settings-grid { grid-template-rows:auto 1fr; } .app[data-layout=sweethome] .settings-grid>article:nth-child(3) { grid-column:2; grid-row:1 / span 2; } }
  .app[data-layout=sweethome] .settings-grid button { border-radius:12px; min-height:44px; }
  .app[data-layout=sweethome] .settings-grid .toolbar-actions { margin-top:12px; }
  .app[data-layout=sweethome] .settings-grid dl>div { align-items:center; min-height:44px; margin:0 0 6px; padding:8px 12px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:14px; }
  .app[data-layout=sweethome] .settings-grid :is(dt,dd,p,label) { font-size:14px; }
  .app[data-layout=sweethome] .settings-grid .primary { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .theme-options button { border-radius:16px; }

  /* Fingers: the touch area of 44 px stays, with the same round check mark in it */
  @media(max-width:700px),(pointer:coarse) {
    .app[data-skin] input[type=checkbox]:checked:before { background:var(--today); border-color:var(--today); }
    .app[data-layout=sweethome] .list-item-row { padding-left:2px; }
    .app[data-layout=sweethome] .list-item-row label.check { gap:2px; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox],.app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked { width:44px; height:44px; min-height:44px; border:0; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:before { box-sizing:border-box; width:22px; height:22px; border:2px solid var(--list-color); border-radius:50%; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:before { border-color:#047857; background:#047857; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:after { font-size:13px; }
    .app[data-layout=sweethome] .sweet-tabs button { min-width:0; }
  }
  @media(max-width:1000px) and (min-width:701px) { .app[data-layout=sweethome] .calendar-header { grid-template-columns:minmax(0,1fr) auto; } .app[data-layout=sweethome] .calendar-header-actions { grid-column:1 / -1; justify-content:flex-start; justify-self:start; } }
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
      .app[data-layout=sweethome] main { padding:0 14px 32px; }
    .app[data-layout=sweethome] .calendar-header { grid-template-columns:minmax(0,1fr); }
    .app[data-layout=sweethome] .list-event { grid-template-columns:auto 32px minmax(0,1fr); font-size:16px; }
    .app[data-layout=sweethome] .list-event .event-people { grid-column:3; justify-content:flex-start; }
    .app[data-layout=sweethome] .list-event .event-time { font-size:13px; }
    .app[data-layout=sweethome] .list-hero { grid-template-areas:"date people" "actions actions" "weather weather"; padding:16px; }
    .app[data-layout=sweethome] .list-hero-people { justify-content:flex-end; }
    .app[data-layout=sweethome] .list-hero-actions { justify-self:start; justify-content:flex-start; }
    .app[data-layout=sweethome] .treasury-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
    .app[data-layout=sweethome] .reward-tile { padding:12px; }
    .app[data-layout=sweethome] .meal-heading .date-navigation { flex-wrap:wrap; }
    .app[data-layout=sweethome] .person-day-nav { width:100%; gap:6px; }
    .app[data-layout=sweethome] .person-day-strip-avatars { flex:1; min-width:0; }
    .app[data-layout=sweethome] .recipe-grid { grid-template-columns:minmax(0,1fr); }
    .app[data-layout=sweethome] .calendar-header-people { justify-content:flex-start; }
    .app[data-layout=sweethome] .calendar-header-actions { flex-direction:row; flex-wrap:wrap; justify-self:start; justify-content:flex-start; }
  }
`;
