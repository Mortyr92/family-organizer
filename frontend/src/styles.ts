import { css } from "lit";

export const panelStyles = css`
  :host { display:block; min-height:var(--full,100vh); font:14px/1.5 Inter, "Segoe UI", system-ui, -apple-system, sans-serif; color:var(--primary-text-color,#2f2a24); }
  * { box-sizing:border-box; }
  .app { --bg:var(--primary-background-color,#f6f0e8); --surface:var(--card-background-color,#fffaf4); --text:var(--primary-text-color,#2f2a24); --muted:var(--secondary-text-color,#71665d); --line:var(--divider-color,#e8ddd1); --soft:var(--secondary-background-color,#f4e9dd); --orange:#c85a23; --orange-soft:color-mix(in srgb,var(--orange) 12%,var(--surface)); --green:#3f7654; --shadow:0 16px 48px rgba(45, 28, 12, .08); display:flex; position:relative; min-height:var(--full,100vh); background:radial-gradient(circle at top left, rgba(255,255,255,.72), transparent 34%), radial-gradient(circle at top right, rgba(232, 187, 146, .2), transparent 28%), var(--bg); color:var(--text); }
  /* Kinds of spending, in an order that stays apart for colour blind people too. */
  .app { --cat-1:#257de0; --cat-2:#f47230; --cat-3:#00b894; --cat-4:#f2a600; --cat-5:#ee7fac; --cat-6:#008a17; --cat-7:#6a4ce2; --cat-8:#ec4647; } .app[data-theme=dark] { --cat-1:#338ced; --cat-2:#e76624; --cat-3:#00a888; --cat-4:#d28e05; --cat-5:#e24d8b; --cat-6:#0aac23; --cat-7:#9887ef; --cat-8:#eb6263; }
  .app::before { content:""; position:fixed; inset:0; pointer-events:none; background:linear-gradient(180deg, rgba(255,255,255,.34), transparent 24%); }
  .app[data-theme=light] { --bg:#f6f0e8; --surface:#fffaf4; --text:#2f2a24; --muted:#74695f; --line:#e7dbcf; --soft:#f3e8da; }
  .app[data-theme=dark] { --bg:#161412; --surface:#201c18; --text:#f4eee7; --muted:#c5b8ab; --line:#42372f; --soft:#2c241e; --orange:#f0a15e; --orange-soft:#39271b; --green:#95d0ad; --shadow:0 16px 48px rgba(0, 0, 0, .28); }
  button,input,select,textarea { font:inherit; color:inherit; }
  button,a,input,select,textarea,summary { -webkit-tap-highlight-color:transparent; }
  button,.button-link { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:40px; padding:9px 14px; border:1px solid var(--line); border-radius:999px; background:var(--surface); color:var(--text); cursor:pointer; font-weight:650; text-decoration:none; transition:background .15s,border-color .15s,transform .15s,box-shadow .15s; box-shadow:0 1px 0 rgba(255,255,255,.45) inset; }
  button:hover:not(:disabled),.button-link:hover { background:var(--soft); border-color:color-mix(in srgb,var(--text) 20%,var(--line)); transform:translateY(-1px); }
  button:disabled { opacity:.5; cursor:not-allowed; }
  button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible { outline:3px solid var(--orange); outline-offset:3px; }
  input,select,textarea { width:100%; min-height:42px; padding:10px 12px; background:var(--surface); border:1px solid var(--line); border-radius:14px; box-shadow:0 1px 0 rgba(255,255,255,.45) inset; }
  input[type=checkbox] { width:19px; height:19px; min-height:19px; padding:0; accent-color:var(--orange); flex-shrink:0; }
  input[type=color] { padding:4px; }
  input[type=date] { min-width:140px; width:auto; color-scheme:light dark; }
  [data-theme=light] input { color-scheme:light; }
  [data-theme=dark] input { color-scheme:dark; }
  textarea { resize:vertical; }
  label { display:flex; flex-direction:column; gap:6px; font-weight:600; font-size:13px; }
  h1,h2,h3,p { margin:0; }
  h1 { font-size:34px; letter-spacing:-1.3px; font-weight:760; line-height:1.15; }
  h2 { font-size:24px; letter-spacing:-.55px; line-height:1.28; }
  h3 { font-size:18px; letter-spacing:-.25px; }
  p { margin:8px 0; }
  small { font-size:12px; }
  hr { border:0; border-top:1px solid var(--line); margin:28px 0; }
  .muted { color:var(--muted); font-weight:400; }
  .eyebrow { font-size:10px; letter-spacing:2.1px; color:var(--muted); font-weight:760; text-transform:uppercase; }
  .primary,.quick-add { background:linear-gradient(135deg,#c85a23,#a33b18); color:#fff; border-color:#a33b18; box-shadow:0 10px 24px rgba(200,90,35,.18); }
  .primary:hover:not(:disabled),.quick-add:hover:not(:disabled) { background:linear-gradient(135deg,#b84d1d,#922f11); border-color:#922f11; }
  .danger { color:var(--error-color,#bb342f); }
  [data-theme=dark] .danger { color:#ffb4ab; }
  .danger-primary { color:#fff; background:#af302c; border-color:#af302c; }
  .icon-button { min-width:40px; padding:5px 10px; font-size:21px; line-height:1; }
  .text-button { padding:0; min-height:28px; background:none; border:0; font-size:12px; justify-content:flex-start; box-shadow:none; }
  .subtle { border:0; background:none; color:var(--muted); box-shadow:none; }
  .wide { width:100%; }
  .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
  .skip-link { position:fixed; top:-80px; left:16px; background:var(--surface); color:var(--text); padding:12px 14px; z-index:100; border-radius:999px; border:1px solid var(--line); box-shadow:var(--shadow); }
  .skip-link:focus { top:12px; }
  .sidebar { width:280px; min-width:280px; padding:24px 18px 18px; background:color-mix(in srgb,var(--surface) 90%,transparent); border-right:1px solid var(--line); position:sticky; height:var(--full,100vh); top:0; display:flex; flex-direction:column; overflow-y:auto; backdrop-filter:blur(18px); box-shadow:12px 0 40px rgba(33, 23, 13, .05); }
  .sidebar nav button .nav-icon { font-size:20px; width:25px; text-align:center; }
  .brand { display:flex; align-items:center; gap:11px; text-decoration:none; color:var(--text); font-size:18px; line-height:1.15; letter-spacing:-.4px; padding:10px 12px; border-radius:22px; background:var(--surface); border:1px solid var(--line); box-shadow:var(--shadow); }
  .brand-symbol { width:46px; height:46px; border-radius:16px; background:linear-gradient(135deg,#d96f2d,#aa4217); color:#fff; display:grid; place-items:center; font-size:30px; box-shadow:0 8px 18px rgba(170,66,23,.22); }
  .sidebar>.eyebrow { margin:10px 12px 4px; font-size:9px; }
  .sidebar nav { display:flex; flex-direction:column; gap:8px; margin-top:8px; flex:0 0 auto; }
  .sidebar nav button { display:flex; width:100%; justify-content:flex-start; gap:11px; padding:13px 14px; border:1px solid transparent; background:transparent; border-radius:18px; font-size:13px; color:var(--muted); text-align:left; }
  .sidebar nav button.active { color:var(--orange); background:var(--orange-soft); border-color:color-mix(in srgb,var(--orange) 18%,var(--line)); box-shadow:0 10px 20px rgba(200,90,35,.08); }
  .sidebar nav button:hover:not(.active) { background:color-mix(in srgb,var(--surface) 80%,var(--soft)); color:var(--text); }
  .nav-icon { font-size:22px; width:25px; text-align:center; }
  .sidebar-family { margin-top:10px; padding:18px 14px; border:1px solid var(--line); border-radius:20px; background:var(--surface); box-shadow:var(--shadow); }
  .avatar-stack { display:flex; margin-top:15px; padding-left:3px; flex-wrap:wrap; }
  .avatar-stack .avatar { border:2px solid var(--surface); margin-left:-3px; width:33px; height:33px; }
  .sidebar-family p { font-size:11px; color:var(--muted); margin-top:10px; }
  .sidebar-feature-links { display:flex; flex-direction:column; gap:10px; margin-top:14px; }
  .sidebar-feature-links strong { display:block; }
  .sidebar-feature-links small { display:block; margin-top:4px; }
  .sidebar-note { color:var(--muted); padding:16px 12px 0; font-size:10px; }
  .sidebar-ha-menu { margin:12px 0 0; min-height:44px; justify-content:flex-start; font-size:12px; color:var(--muted); border:1px solid var(--line); background:var(--surface); border-radius:16px; box-shadow:var(--shadow); }
  .ha-menu-icon { display:inline-block; position:relative; width:20px; height:16px; border-top:2px solid currentColor; border-bottom:2px solid currentColor; }
  .ha-menu-icon:after { content:""; position:absolute; left:0; right:0; top:5px; height:2px; background:currentColor; }
  :host([babycam]) .workspace { padding-top:16px; }
  .workspace { width:calc(100% - 280px); min-width:0; overflow-x:hidden; position:relative; }
  .app[data-bottom-nav=true] .sidebar { display:none; }
  .app[data-bottom-nav=true] .workspace { width:100%; }
  .app[data-menu=right] .sidebar { order:2; border-right:0; border-left:1px solid var(--line); box-shadow:-12px 0 40px rgba(33, 23, 13, .05); }
  .topbar { padding:28px 32px 18px; display:flex; align-items:center; justify-content:space-between; gap:20px; max-width:1400px; margin:0 auto; }
  .topbar h1 { margin-top:4px; }
  .topbar p { color:var(--muted); margin-bottom:0; font-size:13px; }
  .quick-add { position:sticky; top:10px; left:auto; width:100%; z-index:3; flex-shrink:0; border-radius:999px; padding:10px 17px; margin:10px 8px 14px; }
  .quick-add>span { font-size:24px; font-weight:400; line-height:1; }
  main { padding:0 32px 40px; outline:none; max-width:1400px; margin:auto; }
  .app[data-bottom-nav=true] main { padding-bottom:132px; }
  .floating-nav { position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:50; display:flex; align-items:center; justify-content:center; gap:8px; padding:10px 14px; width:fit-content; max-width:min(calc(100vw - 32px), 920px); overflow-x:auto; scrollbar-width:none; border:1px solid color-mix(in srgb,var(--line) 75%,transparent); border-radius:999px; background:color-mix(in srgb,var(--surface) 92%,transparent); box-shadow:0 18px 42px rgba(33,23,13,.18); backdrop-filter:blur(18px); -webkit-overflow-scrolling:touch; }
  .floating-nav::-webkit-scrollbar { display:none; }
  .floating-nav button { border-radius:999px; min-height:54px; padding:10px 14px; gap:4px; flex-direction:column; font-size:11px; line-height:1.05; white-space:nowrap; background:transparent; border-color:transparent; box-shadow:none; }
  .floating-nav button>span:first-child { font-size:24px; line-height:1; }
  .app .floating-nav { justify-content:safe center; gap:4px; max-width:min(calc(100vw - 24px),1200px); }
  .app .floating-nav button { flex:none; padding:8px 11px; margin:0; }
  .floating-nav .floating-add { color:var(--orange); }
  .floating-nav button.active { color:var(--orange); background:var(--orange-soft); border-color:color-mix(in srgb,var(--orange) 18%,var(--line)); box-shadow:0 10px 20px rgba(200,90,35,.12); }
  .floating-nav .ha-shell-menu { gap:5px; }
  .floating-nav .ha-shell-menu>span:last-child { font-size:11px; line-height:1.05; }
  .mobile-nav { display:none; }
  .banner { display:flex; justify-content:space-between; align-items:center; gap:14px; padding:14px 18px; border-radius:18px; margin-bottom:18px; background:var(--surface); border:1px solid var(--line); box-shadow:var(--shadow); }
  .banner.error { color:var(--error-color,#bc302b); background:color-mix(in srgb,var(--error-color,#bc302b) 10%,var(--surface)); overflow-wrap:anywhere; }
  [data-theme=dark] .banner.error { color:#ffb4ab; }
  .banner.success { color:var(--green); }
  .saving { color:var(--muted); }
  .surface,.calendar-surface,.agenda { background:var(--surface); border:1px solid var(--line); border-radius:24px; box-shadow:var(--shadow); }
  .surface { padding:26px; }
  .surface-heading { display:flex; align-items:center; justify-content:space-between; gap:15px; margin-bottom:20px; }
  .surface-heading h2 { margin-top:5px; }
  .section-toolbar { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px; margin:0 0 20px; padding:18px 20px; border:1px solid var(--line); border-radius:24px; background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--soft) 52%,var(--surface))); box-shadow:var(--shadow); }
  .date-navigation,.toolbar-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .date-navigation h2 { margin-left:9px; font-size:21px; }
  .segmented { display:inline-flex; background:var(--soft); border:1px solid var(--line); border-radius:999px; padding:4px; }
  .segmented button { min-height:32px; border:0; background:transparent; color:var(--muted); padding:5px 13px; font-size:12px; box-shadow:none; }
  .segmented button.active { background:var(--surface); color:var(--text); box-shadow:0 4px 12px rgba(0,0,0,.05); }
  .family-filters { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:18px; }
  .chip { border-radius:999px; font-size:12px; min-height:36px; padding:4px 12px 4px 5px; font-weight:550; }
  .chip:first-child { padding-left:13px; }
  .chip.active { color:var(--orange); border-color:var(--orange); background:var(--orange-soft); }
  .avatar { display:inline-grid; place-items:center; width:29px; height:29px; min-width:29px; border-radius:50%; object-fit:cover; vertical-align:middle; box-shadow:0 0 0 2px var(--surface), 0 0 0 4px var(--person-color,#64748b); }
  .avatar-stack .avatar,.agenda-event .avatar,.chip .avatar { box-shadow:0 0 0 1.5px var(--surface), 0 0 0 3px var(--person-color,#64748b); }
  .calendar-header { display:grid; grid-template-columns:minmax(160px,1.2fr) minmax(0,1fr) auto; gap:12px; align-items:center; margin:0 0 16px; padding:16px 18px; border:0; border-radius:24px; color:#fff; background:linear-gradient(135deg,#5e7fc6 0%,#8ca5d6 100%); box-shadow:var(--shadow); }
  .calendar-header-day { display:flex; flex-direction:column; align-items:flex-start; gap:2px; border:0; background:none; padding:0; color:inherit; text-align:left; box-shadow:none; }
  .calendar-header-day strong { font-size:19px; line-height:1.2; }
  .calendar-header-day small { color:inherit; opacity:.85; font-size:12px; font-weight:500; }
  .calendar-header-kicker { font-size:10px; text-transform:uppercase; letter-spacing:1.9px; color:inherit; opacity:.75; font-weight:760; }
  .calendar-header-people { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
  .calendar-person { width:38px; height:38px; min-width:38px; padding:0; border-radius:50%; border:2px solid transparent; box-shadow:none; background:none; }
  .calendar-person.active { border-color:#fff; }
  .calendar-header-actions { display:flex; flex-direction:column; align-items:flex-end; gap:8px; justify-self:end; }
  .calendar-header-filter { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; }
  .calendar-header-add { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; }
  .calendar-header-add:disabled { opacity:.5; cursor:not-allowed; }
  .calendar-header-nav { display:flex; align-items:center; gap:8px; justify-self:end; }
  .calendar-header-nav button { background:rgba(255,255,255,.18); color:#fff; border:1px solid rgba(255,255,255,.4); }
  .calendar-header-nav button.icon-button { background:rgba(255,255,255,.18); }
  .calendar-popup-backdrop { position:fixed; inset:0; z-index:120; display:grid; place-items:center; padding:18px; background:rgba(23,18,14,.32); backdrop-filter:blur(5px); }
  .calendar-popup { width:min(920px,100%); max-height:min(88vh,920px); overflow:auto; background:var(--surface); border:1px solid var(--line); border-radius:28px; box-shadow:var(--shadow); padding:18px; }
  .calendar-popup-header { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px; }
  .calendar-popup-header p { margin-top:4px; color:var(--muted); }
  .popup-tabs { width:100%; margin-bottom:14px; }
  .popup-section { display:flex; flex-direction:column; gap:16px; }
  .popup-section .full-search input { margin-top:6px; }
  .popup-columns { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
  .popup-columns section { display:flex; flex-direction:column; gap:10px; }
  .popup-columns h4 { margin:0 0 2px; font-size:13px; }
  .toggle-row { width:100%; justify-content:space-between; gap:10px; border-radius:18px; padding:10px 12px; text-align:left; box-shadow:none; }
  .toggle-row.hidden { opacity:.55; }
  .toggle-row span:first-child { display:flex; flex-direction:column; gap:2px; min-width:0; text-align:left; }
  .toggle-row strong { display:flex; align-items:center; gap:8px; }
  .toggle-row small { color:var(--muted); font-size:11px; }
  .calendar-search { display:flex; align-items:center; gap:8px; }
  .calendar-search input { min-width:180px; border-radius:999px; padding:8px 14px; }
  .list-view { display:flex; flex-direction:column; gap:0; padding:0; border:1px solid var(--line); border-radius:24px; overflow:hidden; background:var(--surface); }
  .list-hero { display:grid; grid-template-columns:auto 1fr auto; grid-template-areas:"date people actions" "weather weather weather"; gap:12px 20px; align-items:center; padding:22px 22px 18px; color:#fff; background:linear-gradient(135deg,#5e7fc6 0%,#8ca5d6 100%); }
  .list-hero-date { grid-area:date; display:flex; flex-direction:column; align-items:flex-start; gap:2px; border:0; background:none; padding:0; color:inherit; text-align:left; cursor:pointer; box-shadow:none; }
  .list-hero-date.compact { flex-direction:row; align-items:center; gap:8px; padding:9px 16px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); font-size:18px; font-weight:700; }
  .top-bar { display:block; max-width:1400px; margin:18px auto 0; padding:0 32px; } .sweet-header>.top-bar { max-width:none; margin:0 0 14px; padding:0; }
  .list-hero-date p { margin:0; font-size:18px; opacity:.95; text-transform:capitalize; }
  .list-hero-date strong { display:block; font-size:48px; line-height:1; font-weight:700; margin-top:2px; }
  .list-hero-date span { font-size:28px; text-transform:capitalize; }
  .list-hero-date:hover strong { text-decoration:underline; }
  .list-hero-people { grid-area:people; display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
  .list-hero-person { display:inline-flex; padding:0; border:2px solid transparent; border-radius:50%; background:none; cursor:pointer; box-shadow:none; }
  .list-hero-person .avatar { width:44px; height:44px; min-width:44px; font-size:15px; }
  .list-hero-person.active { border-color:#fff; }
  .list-hero-actions { grid-area:actions; justify-self:end; display:flex; flex-direction:column; align-items:flex-end; gap:8px; }
  .list-hero-filter,.list-hero-add { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; width:100%; justify-content:center; }
  .list-hero-add:disabled { opacity:.5; cursor:not-allowed; }
  .list-hero-weather { grid-area:weather; display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 12px; margin-top:4px; }
  .list-hero-weather strong { font-size:44px; line-height:1; margin:0; }
  .list-hero-weather span { font-size:22px; }
  .list-hero-weather small { font-size:16px; opacity:.9; }
  .list-day { background:var(--surface); }
  .list-day h3 { display:grid; grid-template-columns:1fr auto auto; align-items:center; gap:12px; margin:0; padding:12px 16px; background:color-mix(in srgb,var(--soft) 70%,var(--surface)); border-top:1px solid var(--line); font-size:28px; font-weight:650; text-transform:lowercase; }
  .list-day h3 small { font-size:22px; font-weight:550; color:var(--text); }
  .list-day-icon { color:#88a1cf; font-size:20px; }
  .list-day .muted.empty-day { font-size:16px; padding:10px 14px; }
  .list-event { display:grid; grid-template-columns:190px 48px minmax(0,1fr) auto; gap:14px; align-items:center; width:100%; text-align:left; border:0; border-top:1px solid var(--line); border-radius:0; padding:14px 14px; margin:0; background:var(--surface); font-size:34px; color:var(--text); }
  .list-event:hover:not(:disabled) { background:var(--soft); }
  .list-event .event-time { font-size:34px; color:var(--text); letter-spacing:.1px; }
  .list-event .event-type { display:inline-grid; place-items:center; width:38px; height:38px; border-radius:10px; background:var(--event-color); font-size:22px; }
  .list-event .event-category-icon,.event-chip-icon { display:inline-grid; place-items:center; }
  .event-chip-icon { font-size:11px; width:16px; height:16px; border-radius:50%; background:rgba(255,255,255,.34); }
  .list-event .event-copy strong { display:block; font-weight:650; line-height:1.15; }
  .list-event .event-copy .muted { display:block; font-size:24px; margin-top:2px; color:var(--muted); }
  .list-event .event-people { display:flex; justify-content:flex-end; gap:6px; }
  .list-event .event-people .avatar { width:34px; height:34px; min-width:34px; box-shadow:0 0 0 2px #fff, 0 0 0 4px var(--person-color,#64748b); }
  .fallback { background:var(--person-color,#64748b); color:#fff; font-size:10px; font-weight:750; text-shadow:0 1px 2px #0007; box-shadow:inset 0 0 0 1px #0001; }
  .calendar-shell { display:grid; grid-template-columns:minmax(0,1fr) 250px; gap:20px; align-items:start; }
  .calendar-shell.overview-left { grid-template-columns:250px minmax(0,1fr); }
  .calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); }
  .overview-left .agenda { order:-1; }
  .overview-bottom .agenda { order:2; }
  .calendar-shell.overview-closed,.calendar-shell.overview-left.overview-closed,.calendar-shell.overview-bottom.overview-closed { grid-template-columns:minmax(0,1fr); }
  .overview-closed .agenda { order:2; padding:5px 14px; }
  .calendar-surface { overflow:hidden; }
  .weekday-row { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); background:var(--soft); border-bottom:1px solid var(--line); }  .weekday-row span { padding:13px 7px; text-align:center; font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.7px; font-weight:700; }
  .month-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); }
  .month-cell { position:relative; min-height:120px; padding:6px 6px 8px; border-right:1px solid var(--line); border-bottom:1px solid var(--line); background:var(--surface); }
  .month-cell:nth-child(7n) { border-right:0; }
  .month-cell:nth-last-child(-n+7) { border-bottom:0; }
  .month-cell.outside { background:color-mix(in srgb,var(--soft) 70%,var(--surface)); }
  .outside .day-number { color:var(--muted); }
  .month-cell.selected { box-shadow:inset 0 0 0 2px var(--orange); background:color-mix(in srgb,var(--orange) 3%,var(--surface)); }
  .cell-heading { display:flex; justify-content:space-between; align-items:center; position:relative; z-index:2; pointer-events:none; margin-bottom:6px; }
  .cell-heading button { pointer-events:auto; }
  .day-number { border:0; background:none; border-radius:50%; width:27px; min-height:27px; padding:0; font-size:11px; }
  .day-number.today,.time-header .today { background:#c45013; color:#fff; border-radius:50%; }
  .date-add { padding:0 5px; min-height:27px; font-size:16px; border:0; background:transparent; color:var(--muted); opacity:0; }
  .month-cell:hover .date-add,.date-add:focus-visible { opacity:1; }
  .cell-create { position:absolute; inset:0; border:0; border-radius:0; background:none; width:100%; opacity:1!important; }
  .cell-create:hover:not(:disabled) { background:color-mix(in srgb,var(--orange) 3%,transparent); }
  .cell-events { position:relative; z-index:2; pointer-events:none; }
  .cell-events>* { pointer-events:auto; }
  .event-chip { display:flex; justify-content:flex-start; align-items:flex-start; gap:4px; width:100%; min-height:22px; padding:3px 5px; margin:2px 0; font-size:10px; line-height:1.35; border:0; border-left:3px solid var(--event-color); border-radius:4px; background:color-mix(in srgb,var(--event-color) 12%,var(--surface)); overflow:hidden; text-align:left; font-weight:400; }
  .event-chip>span:nth-child(2) { overflow:hidden; text-overflow:ellipsis; }
  .event-chip strong { font-weight:600; }
  .event-chip:hover:not(:disabled) { background:color-mix(in srgb,var(--event-color) 22%,var(--surface)); }
  .event-dot { display:inline-block; background:var(--event-color,var(--orange)); height:6px; width:6px; min-width:6px; border-radius:50%; margin-top:4px; }
  .event-chip .event-dot { display:none; }
  .all-day-event { border-left:0; background:color-mix(in srgb,var(--event-color) 20%,var(--surface)); }
  .more-events { min-height:22px; padding:2px 5px; border:0; color:var(--muted); background:none; font-size:10px; }
  .agenda { padding:17px; }
  .agenda-toggle { border:0; padding:0 0 13px; margin-bottom:13px; border-bottom:1px solid var(--line); border-radius:0; justify-content:space-between; background:none; width:100%; color:var(--muted); font-size:11px; }
  .overview-closed .agenda-toggle { border:0; padding:5px 0; margin:0; }
  .agenda h2 { font-size:22px; margin-top:7px; }
  .agenda .muted { font-size:11px; }
  .agenda-events { margin:20px 0; }
  .agenda-event { width:100%; padding:10px 11px; margin:10px 0; align-items:flex-start; display:flex; flex-direction:column; gap:5px; border:1px solid var(--line); border-left:3px solid var(--event-color); text-align:left; font-size:12px; }
  .event-time { color:var(--muted); font-size:12px; font-weight:600; }
  .event-start { font-size:11px; font-weight:700; white-space:nowrap; }
  .event-people { display:flex; gap:5px; flex-wrap:wrap; }
  .agenda-event .avatar { width:23px; height:23px; min-width:23px; }
  .agenda>.primary { width:100%; font-size:12px; }
  .calendar-hint { color:var(--muted); font-size:11px; margin-top:16px; }
  .recurrence-warning { display:block; font-size:12px; }
  .recurrence-warning code { overflow-wrap:anywhere; white-space:normal; }
  .recurrence-warning ul { margin:10px 0 0; padding-left:20px; }
  .time-scroll { overflow:auto; max-height:calc(var(--full,100vh) - 190px); min-height:480px; }
  .time-calendar { min-width:calc(56px + var(--days) * 110px); }
  .time-header,.all-day-row { display:grid; grid-template-columns:56px repeat(var(--days),minmax(0,1fr)); }
  .time-header { background:var(--surface); position:sticky; top:0; z-index:30; border-bottom:1px solid var(--line); }
  .time-header button { border:0; border-right:1px solid var(--line); border-radius:0; flex-direction:column; padding:8px; font-weight:400; }
  .time-header button.active { background:var(--orange-soft); }
  .time-header button strong { font-size:18px; min-width:30px; }
  .all-day-row { min-height:45px; border-bottom:1px solid var(--line); background:var(--soft); }
  .all-day-row>span { font-size:9px; color:var(--muted); padding:9px 4px; }
  .all-day-row>div { padding:5px; border-left:1px solid var(--line); }
  .all-day-row .subtle { padding:0 6px; min-height:24px; }
  .time-body { display:grid; grid-template-columns:56px repeat(var(--days),minmax(0,1fr)); }
  .time-labels { position:sticky; left:0; z-index:20; background:var(--surface); }
  .time-labels span { display:block; height:60px; padding:0 8px 0 0; text-align:right; font-size:11px; color:var(--muted); transform:translateY(-7px); }
  .time-labels span:first-child { visibility:hidden; }
  .time-column { position:relative; border-left:1px solid var(--line); }
  .hour-slot { display:block; width:100%; height:60px; min-height:60px; border:0; border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent); border-radius:0; background:none; padding:0; }
  .hour-slot:hover:not(:disabled) { background:color-mix(in srgb,var(--orange) 8%,transparent); }
  .positioned-events { position:absolute; inset:0; pointer-events:none; }
  .positioned-events .event-chip { position:absolute; display:block; box-sizing:border-box; margin:0; padding:2px 6px; pointer-events:auto; font-size:12px; line-height:1.25; border:0; border-radius:5px; box-shadow:0 0 0 1px var(--surface); background:var(--event-color); color:#fff; overflow:hidden; }
  .positioned-events .event-chip:hover:not(:disabled) { filter:brightness(.92); background:var(--event-color); }
  .positioned-events .event-chip>span { display:block; overflow:hidden; text-overflow:ellipsis; }
  .positioned-events .event-chip .event-chip-icon { display:none; }
  .positioned-events .event-chip strong { display:block; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .positioned-events .event-chip .event-start { display:block; font-size:11px; font-weight:400; opacity:.9; }
  .time-header button strong.today { display:inline-grid; place-items:center; width:32px; height:32px; border-radius:50%; background:var(--orange); color:#fff; }
  .now-line { position:absolute; left:0; right:0; height:1px; background:#d64238; z-index:25; pointer-events:none; }
  .now-line:before { content:""; position:absolute; left:-3px; top:-3px; width:7px; height:7px; border-radius:50%; background:#d64238; }
  .empty { padding:35px 20px; text-align:center; color:var(--muted); }
  .empty h3,.empty h2 { color:var(--text); margin:7px 0; }
  .empty p { max-width:420px; margin:8px auto 18px; font-size:13px; }
  .empty-icon { display:inline-grid; place-items:center; width:46px; height:46px; font-size:27px; color:var(--orange); border-radius:50%; background:var(--orange-soft); }
  .agenda .empty { padding:16px 0; }
  .agenda .empty h3 { font-size:14px; }
  .agenda .empty p { font-size:11px; }
  .loading { padding:100px 20px; }
  .spinner { display:inline-block; width:32px; height:32px; border:3px solid var(--line); border-top-color:var(--orange); border-radius:50%; animation:spin 1s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .shopping-layout { display:grid; grid-template-columns:minmax(0,1fr) 260px; gap:22px; }
  .shopping-aside { display:flex; flex-direction:column; align-items:stretch; align-self:start; gap:10px; }
  .shopping-aside h3 { margin-top:6px; }
  .shopping-aside p { font-size:12px; }
  .list-tabs { display:flex; gap:6px; flex-wrap:wrap; border-bottom:1px solid var(--line); padding-bottom:15px; margin-bottom:16px; }
  .list-tabs button { font-size:12px; border:0; background:var(--soft); }
  .list-tabs button.active { color:var(--orange); background:var(--orange-soft); }
  .list-tools { display:flex; flex-wrap:wrap; gap:15px; align-items:center; margin-bottom:15px; }
  .list-tools label:not(.check) { min-width:140px; }
  .list-tools>button { margin-left:auto; font-size:11px; }
  .check { display:flex; flex-direction:row; align-items:center; gap:8px; font-weight:450; }
  .grocery-row { display:flex; gap:13px; align-items:center; padding:15px 0; border-bottom:1px solid var(--line); }
  .grocery-row:last-child { border-bottom:0; }
  .row-copy { min-width:0; flex:1; display:flex; flex-direction:column; gap:4px; overflow-wrap:anywhere; }
  .row-copy>.muted { font-size:12px; }
  .grocery-row.checked .row-copy strong { text-decoration:line-through; color:var(--muted); }
  .grocery-row>.icon-button { border:0; background:transparent; }
  .store-heading { background:var(--soft); padding:9px 12px; margin:12px -7px 0; border-radius:7px; font-size:12px; }
  .meal-heading { margin:32px 0 20px; }
  .meal-heading h2 { margin-top:5px; }
  .meal-heading .date-navigation>span { color:var(--muted); font-size:12px; margin-left:5px; }
  .meal-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:10px; }
  .lists-toolbar { margin-bottom:14px; }
  .list-type-chips { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; }
  .list-type-chips .chip { font-size:12px; padding:7px 14px; border-radius:999px; background:var(--soft); border:1px solid var(--line); color:var(--orange); }
  .lists-overview { display:grid; grid-template-columns:repeat(auto-fill,minmax(360px,1fr)); gap:18px; align-items:start; }
  .list-card { padding:18px; display:flex; flex-direction:column; gap:4px; }
  .list-card-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
  .list-card-heading h3 { color:var(--orange); font-size:16px; }
  .list-card-menu { display:flex; gap:2px; }
  .list-card-menu .icon-button { min-width:30px; min-height:30px; padding:2px; font-size:15px; border:0; background:transparent; }
  .list-card-items { display:flex; flex-direction:column; }
  .list-card-empty { padding:8px 0; font-size:12px; }
  .list-item-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; padding:9px 0; border-bottom:1px solid var(--line); }
  .list-item-row:last-child { border-bottom:0; }
  .list-item-row label.check { flex:1 1 140px; min-width:140px; font-weight:500; }
  .list-item-row label.check span { display:inline-block; white-space:normal; word-break:normal; overflow-wrap:break-word; }
  .list-item-row.checked label.check span { text-decoration:line-through; color:var(--muted); }
  .list-item-row.with-offers { flex-wrap:wrap; }
  .back-lists { margin-bottom:16px; }
  .restock { margin-bottom:18px; } .restock ul,.restock-never { list-style:none; margin:8px 0 0; padding:0; } .restock li { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 16px; padding:10px 0; border-top:1px solid var(--line); } .restock li:first-child { border-top:0; } .restock li>div:first-child { flex:1 1 240px; min-width:0; } .restock small { display:block; font-size:13px; line-height:1.45; }
  .restock-acts { display:flex; flex-wrap:wrap; gap:6px; } .restock-acts button { min-height:40px; } .restock-never li { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:6px 0; }
  .item-offers { flex:1 0 100%; min-width:0; font-size:12px; }
  .item-offers summary { display:flex; align-items:center; gap:8px; min-height:32px; padding:5px 10px; border-radius:10px; cursor:pointer; list-style:none; color:var(--text); background:color-mix(in srgb,var(--green) 13%,transparent); }
  .item-offers summary::-webkit-details-marker { display:none; }
  .item-offers summary ha-icon { flex:none; color:var(--green); --mdc-icon-size:18px; }
  .offer-best { flex:1; min-width:0; overflow-wrap:anywhere; line-height:1.35; }
  .offer-best small { display:block; font-size:inherit; color:var(--muted); }
  .offer-more { flex:none; font-weight:650; }
  .item-offers ul { list-style:none; margin:4px 0 0; padding:0 10px; }
  .item-offers li { padding:8px 0; border-bottom:1px solid var(--line); line-height:1.4; overflow-wrap:anywhere; }
  .item-offers li:last-child { border-bottom:0; }
  .item-offers li>span:not(.muted),.item-offers li>span.muted:not(strong+.muted) { display:block; }
  .item-offers li a { color:inherit; }
  .offer-suggestion { display:flex; flex-wrap:wrap; align-items:center; gap:6px 8px; margin:0 0 4px; padding:0 10px; }
  .offer-suggestion button { min-height:32px; padding:2px 14px; font-size:12px; }
  .offer-wait { display:flex; gap:8px; margin:0 0 4px; padding:5px 10px; border-radius:10px; line-height:1.35; background:color-mix(in srgb,var(--gold,#d99a2b) 16%,transparent); }
  .offer-wait ha-icon { flex:none; --mdc-icon-size:18px; }
  .offer-wait span { min-width:0; overflow-wrap:anywhere; }
  .offer-wait small { display:block; font-size:inherit; color:var(--muted); }
  .offer-status { margin:0 0 4px; font-size:12px; }
  .list-item-row>.icon-button { flex:0 0 auto; min-width:30px; min-height:30px; padding:2px; font-size:15px; border:0; background:transparent; }
  .qty-stepper { flex:0 0 auto; display:flex; align-items:center; gap:4px; border:1px solid var(--line); border-radius:999px; padding:2px; background:var(--surface); }
  .qty-stepper span { min-width:22px; text-align:center; font-size:12px; font-weight:650; }
  .qty-stepper .icon-button { min-width:26px; min-height:26px; padding:0; font-size:15px; border:0; background:transparent; line-height:1; }
  .list-card-done { margin-top:8px; font-size:12px; color:var(--muted); }
  .list-card-done summary { cursor:pointer; color:var(--orange); }
  .lists-footer { margin-top:22px; }
  .meal-day { background:var(--surface); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
  .meal-day>header { background:var(--soft); padding:13px; display:flex; flex-direction:column; border-bottom:1px solid var(--line); }
  .meal-day>header>span { font-size:11px; text-transform:uppercase; color:var(--muted); }
  .meal-day>header>strong { font-size:21px; }
  .meal-today { border-color:var(--orange); }
  .meal-today>header { background:var(--orange-soft); color:var(--orange); }
  .meal-slot { min-height:128px; padding:12px 9px; border-bottom:1px solid var(--line); display:flex; flex-direction:column; align-items:flex-start; gap:6px; }
  .meal-slot:last-child { border-bottom:0; }
  .meal-slot>.eyebrow { font-size:8px; letter-spacing:1px; }
  .meal-title { display:flex; flex-direction:column; align-items:flex-start; text-align:left; border:0; background:none; padding:0; border-radius:4px; font-size:12px; overflow-wrap:anywhere; }
  .meal-title small { font-size:10px; font-weight:400; color:var(--muted); }
  .meal-empty { margin-top:10px; padding:4px 7px; border:1px dashed var(--line); color:var(--muted); font-size:11px; font-weight:400; }
  .meal-slot .text-button { min-height:20px; font-size:10px; }
  .chore-layout { display:grid; grid-template-columns:minmax(0,1fr) 330px; gap:22px; }
  .chore-card { display:flex; flex-wrap:wrap; gap:12px; align-items:center; padding:17px 0; border-bottom:1px solid var(--line); }
  .chore-card>.row-copy { min-width:150px; }
  .chore-symbol { width:40px; height:40px; border-radius:12px; background:var(--orange-soft); color:var(--orange); display:grid; place-items:center; font-size:22px; }
  .chore-symbol ha-icon { --mdc-icon-size:22px; width:22px; height:22px; }
  .chore-symbol ha-icon:not(:defined) { display:none; }
  .chore-symbol ha-icon:defined+.chore-icon-fallback,.task-icon ha-icon:defined+.chore-icon-fallback { display:none; }
  .chore-card.done .chore-symbol { background:color-mix(in srgb,var(--green) 15%,var(--surface)); color:var(--green); }
  .chore-card.overdue .chore-symbol { color:var(--error-color,#b33930); }
  .assignee { display:flex; align-items:center; gap:7px; color:var(--muted); font-size:11px; margin-top:4px; }
  .assignee .avatar { width:22px; height:22px; min-width:22px; font-size:8px; }
  .points-badge { color:var(--orange); background:var(--orange-soft); padding:4px 8px; border-radius:7px; font-size:11px; font-weight:650; }
  .chore-card button { font-size:11px; }
  .chore-card .icon-button { font-size:19px; padding:4px; min-width:25px; border:0; }
  .leaderboard { align-self:start; }
  .leaderboard h2 { margin:9px 0 20px; }
  .leaderboard>.segmented { display:flex; }
  .leaderboard>.segmented button { flex:1; }
  .leaderboard>.muted { font-size:11px; margin:14px 0; }
  .score-row { display:flex; align-items:center; gap:12px; margin:23px 0; }
  .score-row .avatar { flex:0 0 auto; }
  .rank { width:15px; flex:0 0 auto; color:var(--orange); }
  .score-row .row-copy { font-size:12px; }
  .score-row progress { width:100%; height:6px; accent-color:var(--orange); border:0; overflow:hidden; border-radius:5px; }
  .tasks-toolbar { margin-bottom:12px; }
  .tasks-routines .toolbar-actions { display:flex; gap:10px; align-items:center; }
  .manage-toggle { min-width:88px; font-size:13px; font-weight:700; border-radius:10px; background:#f4efe8; border:1px solid #e4d7c8; color:#5b4a38; }
  .pause-toggle { font-size:16px; width:38px; height:38px; border-radius:10px; background:#fff3e8; border:1px solid #f3d3b8; color:#c26a2e; }
  .paused-banner { background:#fff3e8; color:#c26a2e; border:1px solid #f3d3b8; border-radius:10px; padding:10px 16px; margin:10px 0 18px; font-weight:700; text-align:center; }
  .person-task-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(450px,1fr)); gap:20px; margin:16px 0 24px; }
  .person-task-card { display:flex; flex-direction:column; gap:14px; padding:16px; min-height:520px; background:var(--surface); border:1px solid #f1e7dc; border-radius:14px; box-shadow:0 4px 14px rgba(62, 37, 14, .06); }
  .free-task-card { border:1px solid #d9d0eb; background:var(--surface); }
  .person-task-header { display:flex; align-items:center; gap:10px; padding-bottom:4px; }
  .person-task-header .avatar { width:30px; height:30px; min-width:30px; }
  .person-task-header .row-copy strong { font-size:16px; font-weight:800; letter-spacing:-.2px; }
  .person-task-header .points-badge { background:transparent; border:none; box-shadow:none; padding:0; font-size:14px; color:#b08a4d; }
  .person-task-header .points-stack { margin-left:auto; display:flex; align-items:center; gap:10px; }
  .person-task-header .coin-badge { background:transparent; border:none; box-shadow:none; padding:0; font-size:14px; color:#b08a4d; font-weight:700; }
  .free-icon { width:30px; height:30px; min-width:30px; border-radius:50%; background:#f4eefc; display:grid; place-items:center; font-size:16px; color:#7b5ea8; }
  .task-group { display:flex; flex-direction:column; gap:8px; }
  .group-title { font-size:22px; line-height:1; letter-spacing:-.4px; font-weight:800; color:#1f2a32; }
  .task-list { display:flex; flex-direction:column; gap:6px; min-height:180px; }
  .task-empty { padding:8px 0; font-size:11px; }
  .task-tile { display:flex; align-items:stretch; gap:10px; min-height:56px; padding:0 9px 0 0; border-radius:10px; background:#fff8f1; border:1px solid #f5dfc9; transition:background .2s,border-color .2s,box-shadow .2s; }
  .task-tile.tile-routine { background:#eaf9fc; border-color:#d3edf3; }
  .task-tile.is-available.tile-task { background:#f5b782; border-color:#db8a4d; box-shadow:0 0 0 1px #db8a4d inset; }
  .task-tile.is-available.tile-routine { background:#66bde2; border-color:#2f88b4; box-shadow:0 0 0 1px #2f88b4 inset; }
  .task-tile .task-icon { align-self:stretch; width:56px; min-width:56px; border-radius:9px 0 0 9px; background:color-mix(in srgb,var(--surface) 88%,#fff); color:#ce8447; display:grid; place-items:center; font-size:18px; border-right:1px solid #f0decf; overflow:hidden; }
  .task-tile .task-icon ha-icon { --mdc-icon-size:32px; width:32px; height:32px; }
  .task-tile .task-icon .chore-image { width:100%; height:100%; object-fit:cover; display:block; }
  .task-tile.tile-routine .task-icon { color:#4d8aa0; border-color:#d1e8ee; }
  .chore-image-preview { display:flex; align-items:center; gap:10px; }
  .chore-image-preview img { width:42px; height:42px; border-radius:10px; object-fit:cover; border:1px solid var(--line); background:var(--surface); }
  .chore-image-preview .subtle { padding:4px 0; }
  .recipe-image-preview { flex-wrap:wrap; }
  .recipe-image-preview img { width:84px; height:60px; }
  .recipe-image-preview .muted { font-size:12px; }
  .completion-sound-preview { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  .completion-sound-preview audio { flex:1; min-width:200px; max-width:100%; }
  .completion-sound-preview .subtle { padding:4px 0; }
  .treasury { display:flex; flex-direction:column; gap:16px; }
  .treasury-people { display:flex; flex-direction:column; gap:6px; }
  .treasury-balance { margin:0; font-size:15px; }
  .treasury-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:16px; }
  .reward-tile { display:flex; flex-direction:column; gap:10px; background:var(--surface); border:1px solid var(--line); border-radius:18px; padding:16px; text-align:center; }
  .reward-tile.affordable { border-color:#d9a43a; box-shadow:0 0 0 2px rgba(217,164,58,.25); }
  .reward-name { margin:0; font-size:18px; font-weight:800; }
  .reward-image { aspect-ratio:1 / 1; border-radius:14px; overflow:hidden; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; background:var(--surface-2, #f6f3ee); }
  .reward-image img { width:100%; height:100%; object-fit:cover; display:block; }
  .reward-placeholder { font-size:64px; }
  .reward-coins { display:flex; flex-wrap:wrap; justify-content:center; gap:2px; font-size:20px; line-height:1; }
  .reward-coin.missing { filter:grayscale(1); opacity:.35; }
  .reward-coin.owned { filter:none; opacity:1; text-shadow:0 0 6px rgba(217,164,58,.6); }
  .reward-buy { margin-top:auto; }
  .task-tile .task-main { min-width:0; flex:1; display:flex; justify-content:center; flex-direction:column; gap:1px; }
  .task-tile .task-title { display:block; min-width:0; font-size:20px; line-height:1.05; font-weight:800; color:#1f2a32; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; letter-spacing:-.3px; }
  .task-tile.is-available .task-title { color:#11222b; }
  .task-tile .task-meta { font-size:11px; color:#8d98a3; line-height:1.1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .task-tile.is-available .task-meta { color:#213745; font-weight:600; }
  .task-action { align-self:stretch; width:56px; min-width:56px; padding:0; border-radius:999px; border:1px solid #f1d9bf; background:color-mix(in srgb,var(--surface) 90%,#fff); color:#d38a52; font-size:20px; box-shadow:none; margin:0; }
  .task-tile.is-available .task-action { border-color:#1f6f98; color:#1f6f98; }
  .status-active .status-pill, .status-pill.status-active { background:color-mix(in srgb,var(--green) 16%,var(--surface)); color:var(--green); }
  .status-upcoming .status-pill, .status-pill.status-upcoming { background:color-mix(in srgb,#64748b 16%,var(--surface)); color:#64748b; }
  .status-late .status-pill, .status-pill.status-late, .status-expired .status-pill, .status-pill.status-expired { background:color-mix(in srgb,#b33930 14%,var(--surface)); color:#b33930; }
  .status-retry .status-pill, .status-pill.status-retry { background:color-mix(in srgb,var(--orange) 16%,var(--surface)); color:var(--orange); }
  .status-done .status-pill, .status-pill.status-done { background:color-mix(in srgb,var(--green) 22%,var(--surface)); color:var(--green); }
  .task-tile.status-done { opacity:.78; }
  .task-tile.status-late,.task-tile.status-expired { border-color:#f0c5c5; background:#fff2f2; }
  .task-tile.status-retry { border-color:#f0d5ba; background:#fff6ef; }
  .chores-manage-panel { margin:0 0 14px; padding:14px; border:1px solid #e8dccf; background:#fff9f2; display:grid; gap:12px; }
  .manage-actions { display:flex; gap:10px; flex-wrap:wrap; }
  .manage-existing { background:#fff; border:1px solid #ebdfd2; border-radius:12px; padding:12px; }
  .manage-existing h3 { margin:0 0 10px; font-size:15px; }
  .manage-list { display:grid; gap:8px; }
  .manage-item { display:flex; align-items:center; justify-content:space-between; gap:10px; background:#fff8f1; border:1px solid #f0decb; border-radius:10px; padding:8px 10px; }
  .manage-item.routine { background:#eef9fc; border-color:#d4ebf2; }
  .manage-item .row-copy { min-width:0; }
  .manage-item .row-copy strong { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .manage-item .row-copy small { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .manage-item-actions { display:flex; gap:6px; }
  .manage-pin-form { display:grid; gap:10px; grid-template-columns:1fr 1fr auto; align-items:end; }
  .manage-pin-form > button { align-self:end; }
  .confetti-overlay { position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden; }
  .confetti-piece { position:absolute; top:-10vh; font-size:30px; animation:confetti-fall 2s linear infinite; will-change:transform; }
  .streamer-piece { position:absolute; top:-14vh; width:8px; height:46px; border-radius:4px; animation:streamer-fall 2.2s linear infinite; will-change:transform; }
  @keyframes confetti-fall { 0% { transform:translateY(0) rotate(0deg); opacity:0; } 8% { opacity:1; } 100% { transform:translateY(125vh) rotate(340deg); opacity:1; } }
  @keyframes streamer-fall { 0% { transform:translateY(0) rotate(-14deg); opacity:0; } 8% { opacity:1; } 50% { transform:translateY(62vh) rotate(16deg); } 100% { transform:translateY(130vh) rotate(-12deg); opacity:1; } }
  .coin-overlay { position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden; display:grid; place-items:center; }
  .coin-rain-piece { position:absolute; top:-10vh; font-size:26px; animation:coin-rain-fall 1.8s linear infinite; will-change:transform; }
  @keyframes coin-rain-fall { 0% { transform:translateY(0) rotate(0deg); opacity:0; } 10% { opacity:1; } 100% { transform:translateY(125vh) rotate(260deg); opacity:1; } }
  .coin-hero { font-size:48px; animation:coin-hero-spin 2.6s ease-out forwards; will-change:transform; filter:drop-shadow(0 10px 24px rgba(24,18,12,.35)); }
  @keyframes coin-hero-spin { 0% { transform:scale(.05) rotateY(0deg); opacity:0; } 15% { opacity:1; } 55% { transform:scale(4.2) rotateY(1080deg); } 85% { transform:scale(4.2) rotateY(1080deg); opacity:1; } 100% { transform:scale(4.6) rotateY(1080deg); opacity:0; } }
  .points-runup { position:fixed; left:50%; bottom:22px; transform:translateX(-50%); z-index:1000; width:min(92vw,560px); background:#fff; border:1px solid #e6d9ca; border-radius:14px; box-shadow:0 12px 28px rgba(24, 18, 12, .18); padding:10px 12px; display:grid; gap:8px; }
  .points-runup-person { display:flex; align-items:center; gap:8px; }
  .points-runup-person .avatar { width:26px; height:26px; min-width:26px; }
  .points-runup-track { width:100%; height:11px; background:#f4ebdf; border-radius:999px; overflow:hidden; }
  .points-runup-fill { height:100%; background:linear-gradient(90deg,#f3ab66,#ce7238); transition:width .08s linear; }
  .points-runup-values { display:flex; align-items:baseline; justify-content:space-between; }
  .points-runup-values span { font-size:24px; font-weight:800; color:#2d2a27; line-height:1; }
  .points-runup-values small { color:#86796e; font-size:11px; }
  .picker-dialog { max-width:560px; }
  .face-picker { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px; }
  .face-option { display:flex; flex-direction:column; align-items:center; gap:8px; min-height:120px; border-radius:14px; }
  .face-option .avatar { width:72px; height:72px; min-width:72px; font-size:24px; }
  @media(max-width:950px) { .person-task-grid { grid-template-columns:minmax(0,1fr); } .manage-pin-form { grid-template-columns:1fr; } .manage-item { flex-direction:column; align-items:flex-start; } .manage-item-actions { align-self:flex-end; } .points-runup { bottom:max(14px,env(safe-area-inset-bottom)); } }
  progress::-webkit-progress-bar { background:var(--soft); }
  progress::-webkit-progress-value { background:var(--orange); border-radius:5px; }
  progress::-moz-progress-bar { background:var(--orange); }
  .score-row>strong { font-size:15px; }
  .score-row>strong>small { display:block; font-size:10px; color:var(--muted); font-weight:400; }
  .prior-winner { display:flex; align-items:center; gap:12px; padding:16px; border-radius:9px; background:var(--orange-soft); margin-top:24px; font-size:12px; }
  .prior-winner>span { font-size:25px; color:var(--orange); }
  .prior-winner p { margin:4px 0 0; color:var(--muted); font-size:11px; }
  .history { margin-top:23px; }
  .compact-row { display:flex; align-items:center; gap:12px; padding:13px 0; border-bottom:1px solid var(--line); }
  .compact-row:last-child { border-bottom:0; }
  .compact-row>time { font-size:11px; color:var(--muted); }
  .compact-row>strong { font-size:12px; }
  .compact-row button { font-size:11px; }
  .all-chores { margin-top:20px; }
  summary { cursor:pointer; font-weight:600; }
  .recipe-toolbar { display:flex; gap:15px; align-items:flex-end; margin:22px 0; }
  .search-label { flex:1; max-width:430px; }
  .recipe-toolbar>label:not(.search-label) { min-width:180px; }
  .recipe-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:22px; }
  .recipe-grid>.empty { grid-column:1/-1; }
  .recipe-card { display:block; padding:0; overflow:hidden; text-align:left; border-radius:14px; box-shadow:var(--shadow); }
  .recipe-card>img,.recipe-placeholder { width:100%; height:175px; object-fit:cover; background:var(--soft); }
  .recipe-placeholder { display:flex; align-items:center; justify-content:center; flex-direction:column; color:var(--green); font-size:62px; font-weight:400; }
  .recipe-placeholder span { font-size:9px; letter-spacing:2px; margin-top:4px; }
  .recipe-card:nth-child(3n+2) .recipe-placeholder { background:var(--orange-soft); color:var(--orange); }
  .recipe-card-copy { padding:20px; }
  .recipe-card h3 { margin:8px 0 7px; font-size:20px; }
  .recipe-card .muted { font-size:12px; }
  .tags { display:flex; flex-wrap:wrap; gap:6px; margin:10px 0 0; }
  .tags>span { background:var(--soft); color:var(--muted); padding:4px 8px; border-radius:5px; font-size:10px; font-weight:450; }
  .recipe-hero { display:grid; grid-template-columns:330px 1fr; align-items:center; gap:36px; margin:26px 0; }
  .recipe-hero>img,.recipe-hero-art { width:100%; height:250px; object-fit:cover; border-radius:15px; }
  .recipe-hero-art { display:grid; place-items:center; background:var(--orange-soft); color:var(--orange); font-size:100px; }
  .recipe-hero h2 { margin:10px 0; font-size:34px; letter-spacing:-1px; }
  .recipe-hero .primary { margin-top:15px; }
  .recipe-detail-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:25px; align-items:start; }
  .book-button { color:var(--orange); border-color:color-mix(in srgb,var(--orange) 45%,var(--line)); }
  .recipe-list-heading { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:6px 14px; margin:0 0 14px; }
  .recipe-list-heading .muted { font-size:12px; }
  .recipe-book-teaser { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px; margin-top:22px; }
  .recipe-book-teaser p { margin:4px 0 0; font-size:13px; }
  .recipe-book { scroll-margin-top:12px; }
  .book-nav { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px; }
  .book-nav.bottom { margin-top:18px; }
  .book-position { min-width:128px; text-align:center; font-size:12px; color:var(--muted); font-variant-numeric:tabular-nums; }
  .book { perspective:2400px; border-radius:20px; touch-action:pan-y; }
  .book:focus-visible { outline:3px solid var(--orange); outline-offset:4px; }
  .book-spread { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); min-height:580px; border-radius:20px; box-shadow:var(--shadow); }
  .book-spread::after { content:""; position:absolute; top:0; bottom:0; left:50%; width:56px; transform:translateX(-50%); background:linear-gradient(90deg,transparent,rgba(60,40,20,.06) 40%,rgba(60,40,20,.17) 50%,rgba(60,40,20,.06) 60%,transparent); pointer-events:none; }
  .book.single .book-spread { grid-template-columns:minmax(0,1fr); min-height:460px; }
  .book.single .book-spread::after { display:none; }
  .book-page { display:flex; flex-direction:column; min-width:0; padding:36px 40px 18px; background:var(--surface); border:1px solid var(--line); overflow-wrap:anywhere; }
  .book-page.left { border-right:0; border-radius:20px 0 0 20px; transform-origin:right center; }
  .book-page.right { border-left:0; border-radius:0 20px 20px 0; transform-origin:left center; }
  .book.single .book-page { border:1px solid var(--line); border-radius:20px; }
  .book-page-body { flex:1; min-width:0; }
  .book-page-number { margin-top:22px; text-align:center; font-size:11px; letter-spacing:1px; color:var(--muted); }
  .book-page h2 { margin:8px 0 6px; font-size:28px; letter-spacing:-.8px; }
  .book-page h3 { margin:24px 0 10px; }
  .book-page .eyebrow+h3 { margin-top:8px; }
  .book-photo { display:block; width:100%; height:210px; margin-bottom:20px; object-fit:cover; border-radius:14px; background:var(--soft); }
  .book-ingredients { list-style:none; margin:0; padding:0; }
  .book-ingredients li { padding:9px 0; border-bottom:1px solid var(--line); font-size:13px; }
  .book-cover .book-page-body,.book-chapter .book-page-body { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
  .book-page.book-cover { background:linear-gradient(150deg,#c85a23,#8f3414); border-color:#8f3414; color:#fff; }
  .book-cover .eyebrow,.book-cover p { color:rgba(255,255,255,.84); }
  .book-cover h2 { margin:14px 0 8px; font-size:42px; letter-spacing:-1.4px; }
  .book-cover-symbol { margin-bottom:22px; font-size:88px; line-height:1; }
  .book-chapter h2 { margin:12px 0 8px; font-size:36px; letter-spacing:-1.1px; }
  .book-index { list-style:none; margin:14px 0 0; padding:0; }
  .book-index-entry { width:100%; min-height:46px; padding:10px 6px; justify-content:flex-start; align-items:baseline; gap:10px; border:0; border-bottom:1px solid var(--line); border-radius:0; background:none; box-shadow:none; text-align:left; }
  .book-index-entry:hover:not(:disabled) { transform:none; }
  .book-index-title { display:flex; flex-direction:column; min-width:0; }
  .book-index-title small { font-size:11px; }
  .book-index-dots { flex:1; min-width:16px; border-bottom:2px dotted var(--line); transform:translateY(-4px); }
  .book-index-entry>.muted { font-size:12px; font-variant-numeric:tabular-nums; }
  .book-open { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin-top:24px; }
  .book-open .muted { font-size:12px; }
  .book-spread.turn-next .book-page.left { animation:book-turn-next .5s cubic-bezier(.3,.6,.3,1); }
  .book-spread.turn-prev .book-page.right { animation:book-turn-prev .5s cubic-bezier(.3,.6,.3,1); }
  .book-spread.turn-next .book-page.right,.book-spread.turn-prev .book-page.left { animation:book-reveal .5s ease; }
  .book.single .book-spread.turn-next .book-page { animation:book-slide-next .3s ease; }
  .book.single .book-spread.turn-prev .book-page { animation:book-slide-prev .3s ease; }
  @keyframes book-turn-next { from { transform:rotateY(-88deg); filter:brightness(.82); } to { transform:none; filter:none; } }
  @keyframes book-turn-prev { from { transform:rotateY(88deg); filter:brightness(.82); } to { transform:none; filter:none; } }
  @keyframes book-reveal { from { opacity:.3; } to { opacity:1; } }
  @keyframes book-slide-next { from { opacity:0; transform:translateX(18px); } to { opacity:1; transform:none; } }
  @keyframes book-slide-prev { from { opacity:0; transform:translateX(-18px); } to { opacity:1; transform:none; } }
  @media(max-width:700px) { .book-page { padding:26px 22px 14px; } .book-page h2 { font-size:24px; } .book-cover h2 { font-size:34px; } .book-chapter h2 { font-size:29px; } .book-photo { height:190px; } .book-nav button { font-size:12px; } .book-position { min-width:104px; } }
  .ingredient-panel>.muted { font-size:12px; }
  .ingredient-editor { display:flex; flex-direction:column; gap:10px; min-width:0; }
  .ingredient-edit-row { display:grid; grid-template-columns:minmax(65px,1fr) minmax(75px,1fr) minmax(100px,2fr) auto; gap:8px; align-items:end; }
  .ingredient-edit-row label, .ingredient-edit-row input { min-width:0; width:100%; }
  .ingredient-parts { display:grid; grid-template-columns:minmax(38px,auto) minmax(42px,auto) minmax(0,1fr); gap:8px; align-items:baseline; }
  .ingredient-parts span { overflow-wrap:anywhere; }
  .serving-control { display:flex; align-items:center; gap:4px; }
  .serving-control input { width:65px; text-align:center; padding:7px 4px; }
  .serving-control button { padding:5px 10px; }
  .ingredient-row { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:15px 0; border-bottom:1px solid var(--line); font-size:12px; }
  .ingredient-row>.check { flex:1; }
  .ingredient-row select { width:120px; font-size:11px; padding:6px; }
  .ingredient-panel>.primary { margin-top:20px; }
  .method-panel h3 { margin:8px 0 20px; }
  .method-panel ol,.book-steps { counter-reset:steps; list-style:none; padding:0; margin:0; }
  .method-panel li,.book-steps li { counter-increment:steps; display:flex; gap:15px; padding:17px 0; border-bottom:1px solid var(--line); white-space:pre-line; }
  .method-panel li:before,.book-steps li:before { content:counter(steps); display:inline-grid; place-items:center; width:29px; height:29px; min-width:29px; border-radius:50%; background:var(--orange-soft); color:var(--orange); font-weight:700; font-size:12px; }
  .book-steps li { padding:13px 0; font-size:13px; }
  .settings-intro { margin-bottom:26px; }
  .settings-intro h2 { margin:8px 0; }
  .people-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:15px; }
  .people-grid>.empty { grid-column:1/-1; }
  .person-card { display:flex; align-items:center; gap:13px; padding:18px; }
  .person-card>.avatar { width:43px; height:43px; min-width:43px; font-size:14px; }
  .person-card h3 { font-size:16px; }
  .person-card p { font-size:10px; margin:0; }
  .person-card small { font-size:10px; }
  .person-card button { font-size:11px; }
  .settings-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:23px; margin-top:28px; align-items:start; }
  .settings-grid h3 { margin:9px 0; }
  dl { margin:19px 0; }
  dl>div { display:flex; gap:15px; padding:10px 0; border-bottom:1px solid var(--line); font-size:12px; }
  dt { min-width:110px; font-weight:600; }
  dd { margin:0; color:var(--muted); overflow-wrap:anywhere; }
  .theme-options { display:flex; gap:10px; margin:20px 0; }
  .theme-options>button { flex:1; display:flex; flex-direction:column; padding:15px 8px; }
  .theme-options>button>span { font-size:25px; font-weight:400; }
  .theme-options>button.active { color:var(--orange); border-color:var(--orange); background:var(--orange-soft); }
  .editor-dialog { color:var(--text); background:var(--surface); border:1px solid var(--line); border-radius:18px; box-shadow:0 25px 100px #0004; width:620px; max-width:calc(100vw - 32px); max-height:calc(var(--full,100dvh) - 40px); padding:0; overflow:auto; }
  .editor-dialog::backdrop { background:#11231c80; backdrop-filter:blur(3px); }
  .dialog-heading { padding:23px 25px; display:flex; align-items:center; gap:20px; justify-content:space-between; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--surface); z-index:2; }
  .dialog-heading h2 { margin-top:5px; font-size:23px; overflow-wrap:anywhere; }
  .dialog-heading>.icon-button { border:0; color:var(--muted); font-size:28px; }
  .editor-dialog>.banner { margin:15px 24px 0; }
  .dialog-content { padding:24px; }
  .app [hidden] { display:none !important; }
  .notify-box { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
  .notify-box>.full { grid-column:1 / -1; }
  .form-fields details>summary { cursor:pointer; font-weight:600; padding:6px 0; }
  .aisle { margin:12px 0 0; font-size:11px; font-weight:650; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
  .meal-choices { display:grid; gap:12px; }
  .frame-users { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:4px 14px; } .frame-users .check { min-height:40px; } .idle-choice+.toolbar-actions { margin-top:12px; }
  .idle-choice { display:grid; gap:6px; margin-top:16px; }
  .device-row .check { flex:1; }
  .folder-path { display:flex; align-items:center; flex-wrap:wrap; gap:6px; }
  .folder-list { display:grid; gap:8px; max-height:40vh; overflow:auto; }
  .folder-list button { text-align:left; justify-content:flex-start; border-radius:12px; }
  dialog.photo-frame { width:100vw; height:var(--full,100vh); max-width:none; max-height:none; margin:0; padding:0; border:0; border-radius:0; background:#111; color:#fff; overflow:hidden; cursor:pointer; animation:none; }
  .photo-frame img { position:absolute; inset:0; width:100%; height:100%; }
  .frame-back { object-fit:cover; filter:blur(30px) brightness(.5); transform:scale(1.1); }
  .frame-photo { object-fit:contain; }
  .frame-info { position:absolute; inset:auto 0 0; display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px 40px; padding:80px 32px 28px; background:linear-gradient(transparent,#000c); font-size:20px; text-shadow:0 1px 4px #000; }
  .frame-info>div { display:grid; gap:4px; }
  .frame-clock { font-size:clamp(48px,9vw,96px); line-height:1; font-weight:600; font-variant-numeric:tabular-nums; }
  .frame-info ul { list-style:none; margin:0; padding:0; display:grid; gap:8px; }
  .frame-info li { display:flex; align-items:center; gap:10px; }
  .device-row { grid-column:1 / -1; display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .device-row strong { flex:1 1 110px; min-width:0; }
  .device-row select { flex:2 1 190px; min-width:0; }
  .form-fields { padding:24px; border:0; margin:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; min-width:0; }
  .form-fields fieldset { border:1px solid var(--line); border-radius:10px; padding:15px; min-width:0; }
  .form-fields legend { font-size:12px; font-weight:600; padding:0 5px; }
  .form-field { display:flex; flex-direction:column; gap:6px; }
  .full { grid-column:1/-1; }
  .meal-title-field { position:relative; }
  .meal-title-suggestions { position:absolute; top:100%; left:0; right:0; z-index:5; margin:4px 0 0; padding:4px; list-style:none; background:var(--surface); border:1px solid var(--line); border-radius:10px; box-shadow:0 8px 20px rgba(0,0,0,.15); max-height:200px; overflow-y:auto; }
  .meal-title-suggestions li { margin:0; }
  .meal-title-suggestions button { width:100%; text-align:left; padding:8px 10px; border:0; background:none; border-radius:7px; font-size:13px; }
  .meal-title-suggestions button:hover, .meal-title-suggestions button:focus { background:var(--orange-soft); }
  .checkbox-group { display:flex; flex-wrap:wrap; gap:13px 20px; }
  .checkbox-group .check { font-size:12px; }
  .permissions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
  .permissions label { text-transform:capitalize; font-size:11px; }
  .dialog-footer { padding:17px 24px; border-top:1px solid var(--line); display:flex; align-items:center; gap:10px; position:sticky; bottom:0; background:var(--surface); z-index:2; }
  .dialog-footer>.muted { margin-right:auto; font-size:11px; }
  .quick-menu { display:flex; flex-direction:column; gap:10px; }
  .quick-menu button { justify-content:flex-start; border:1px solid var(--line); padding:16px; text-align:left; border-radius:12px; }
  .quick-menu button>span:nth-child(2) { flex:1; }
  .quick-menu strong { display:block; font-size:14px; }
  .quick-menu small { display:block; color:var(--muted); font-weight:400; font-size:11px; margin-top:3px; }
  .quick-icon { width:40px; height:40px; display:grid; place-items:center; color:var(--orange); background:var(--orange-soft); border-radius:11px; font-size:23px; }
  .event-detail { display:flex; align-items:center; gap:18px; }
  .detail-date { border:1px solid var(--event-color); background:color-mix(in srgb,var(--event-color) 12%,var(--surface)); border-radius:10px; display:flex; align-items:center; flex-direction:column; padding:8px 18px; }
  .detail-date>span { font-size:12px; text-transform:uppercase; color:var(--muted); }
  .detail-date>strong { font-size:29px; }
  .event-description { white-space:pre-wrap; margin:25px 0; }
  .detail-actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:24px; }
  .detail-actions .danger { margin-left:auto; }
  .category-list { margin-top:20px; }
  .today-page.person-day-page { display:flex; flex-direction:column; gap:18px; }
  .today-member-strip.person-day-strip { display:flex; flex-direction:column; gap:12px; padding:16px 18px; border-radius:18px; border:1px solid var(--line); background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--soft) 55%,var(--surface))); box-shadow:var(--shadow); }
  .person-day-head h3 { margin-top:4px; }
  .person-day-nav { display:flex; align-items:center; gap:10px; }
  .person-day-strip-avatars { display:flex; align-items:center; gap:8px; overflow:auto; padding:2px 2px 2px 0; scrollbar-width:none; }
  .person-day-strip-avatars::-webkit-scrollbar { display:none; }
  .person-day-strip-avatars .person-pick { min-width:auto; opacity:.65; flex:0 0 auto; }
  .person-day-strip-avatars .person-pick.active { opacity:1; }
  .person-day-strip-avatars .avatar { width:42px; height:42px; min-width:42px; }
  .person-day-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:18px; }
  .person-day-grid .surface { display:flex; flex-direction:column; gap:4px; }
  .person-day-grid .surface>.primary { margin-top:auto; align-self:flex-start; }
  .person-day-grid .agenda-event { width:100%; }
  .person-day-grid .compact-row { padding:9px 0; }
  .person-day-grid .compact-row.done { opacity:.55; text-decoration:line-through; }
  .person-day-grid .eyebrow { margin-top:12px; }
  .journal-excerpt { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
  .journal-feed { display:flex; flex-direction:column; gap:16px; margin-top:22px; }
  .journal-entry { display:flex; gap:20px; align-items:flex-start; --event-color:var(--orange); }
  .journal-body { flex:1; min-width:0; }
  .journal-body p { white-space:pre-wrap; }
  .journal-photos { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:8px; margin:12px 0; }
  .journal-photos img { width:100%; height:140px; object-fit:cover; border-radius:10px; }
  .journal-actions { display:flex; gap:6px; }
  .import-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin:12px 0; }
  .import-row input { flex:1; min-width:220px; }
  .birthday-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; }
  .birthday-card { display:flex; align-items:center; gap:14px; border-left:5px solid var(--person-color); }
  .birthday-card .avatar { width:46px; height:46px; min-width:46px; font-size:15px; }
  .birthday-card.today { background:var(--orange-soft); }
  .countdown { white-space:nowrap; color:var(--orange); }
  .list-tools .check { flex-direction:row; align-items:center; }
  @media(min-width:1600px) { .month-cell { min-height:145px; } .calendar-shell { grid-template-columns:minmax(0,1fr) 280px; } .calendar-shell.overview-left { grid-template-columns:280px minmax(0,1fr); } .calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); } }
  @media(max-width:1200px) { .sidebar { width:190px; min-width:190px; padding:25px 12px 15px; } .quick-add { width:100%; font-size:12px; margin:8px 4px 12px; } .workspace { width:calc(100% - 190px); } .topbar { padding:24px; } main { padding:0 24px 30px; } .calendar-shell,.calendar-shell.overview-left,.calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); } .calendar-shell .agenda { order:2; } .agenda-events { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px; margin:15px 0; } .agenda-event { margin:0; } .agenda>.primary { width:auto; } .agenda .empty { grid-column:1/-1; } .month-cell { min-height:118px; } .shopping-layout { grid-template-columns:minmax(0,1fr) 220px; } .chore-layout { grid-template-columns:minmax(0,1fr) 285px; } .meal-grid { overflow-x:auto; grid-template-columns:repeat(7,minmax(140px,1fr)); padding-bottom:8px; } }
  @media(max-width:950px) { .sidebar { width:170px; min-width:170px; } .quick-add { width:100%; margin:8px 2px 12px; } .workspace { width:calc(100% - 170px); } .brand { font-size:15px; gap:7px; } .brand-symbol { width:34px; height:38px; font-size:26px; } .sidebar nav button { font-size:11px; gap:7px; } .sidebar>.eyebrow { font-size:8px; } .shopping-layout,.chore-layout,.settings-grid { grid-template-columns:minmax(0,1fr); } .shopping-list { padding:20px; } .chore-layout .leaderboard { order:2; } .leaderboard .score-row { margin:16px 0; } .recipe-detail-grid { grid-template-columns:minmax(0,1fr); } .recipe-hero { grid-template-columns:230px 1fr; gap:22px; } .recipe-hero>img,.recipe-hero-art { height:210px; } .recipe-hero h2 { font-size:28px; } .date-navigation h2 { font-size:19px; } .section-toolbar { gap:12px; } .recipe-toolbar { flex-wrap:wrap; } .search-label { min-width:220px; } }
  @media(max-width:700px) {
    .sidebar { display:none; } .quick-add { position:fixed; top:43px; left:auto; right:16px; width:auto; margin:0; z-index:45; } .app { max-width:100vw; overflow-x:hidden; } .workspace { width:100%; } .topbar { padding:23px 130px 21px 16px; align-items:flex-start; gap:10px; }
    .event-start { font-size:9px; }
    .mobile-nav { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(62px,1fr); overflow-x:auto; scrollbar-width:none; position:fixed; bottom:0; left:0; right:0; padding:6px 4px max(6px,env(safe-area-inset-bottom)); background:var(--surface); border-top:1px solid var(--line); z-index:40; box-shadow:0 -3px 15px #00000014; -webkit-overflow-scrolling:touch; }
    .mobile-nav::-webkit-scrollbar { display:none; }
    .mobile-nav button { background:none; border:0; border-radius:8px; padding:4px 2px; flex-direction:column; gap:1px; color:var(--muted); font-size:9px; font-weight:500; min-height:50px; white-space:nowrap; } .mobile-nav button>span { font-size:21px; line-height:1.2; } .mobile-nav button.active { color:var(--orange); background:var(--orange-soft); }
    main { padding:0 14px calc(132px + env(safe-area-inset-bottom)); }
    .today-grid,.person-day-grid,.recipe-grid,.people-grid,.settings-grid { grid-template-columns:minmax(0,1fr); }
    .lock-screen { margin:0; }
    .surface,.section-toolbar,.toolbar-actions,.recipe-toolbar,.list-tools,.compact-row,.chore-card,.grocery-row { min-width:0; max-width:100%; }
    .section-toolbar,.toolbar-actions { flex-wrap:wrap; }
    .topbar h1,.topbar p,.surface h2,.surface h3,.row-copy,.row-copy * { overflow-wrap:anywhere; }
    img { max-width:100%; }
    .mobile-nav .ha-shell-menu { gap:6px; } .mobile-nav .ha-shell-menu>span:last-child { font-size:9px; line-height:1.2; }
    .time-scroll { max-height:calc(var(--full,100dvh) - 240px); } .time-calendar { min-width:calc(50px + var(--days) * 95px); }
    .surface { padding:18px; border-radius:12px; } .surface-heading { flex-wrap:wrap; margin-bottom:17px; } .surface-heading .primary { font-size:12px; } .surface-heading h2 { font-size:21px; } .list-tabs { gap:5px; } .list-tabs button { padding:7px 10px; font-size:11px; } .grocery-row { gap:8px; } .grocery-row .avatar { width:23px; height:23px; min-width:23px; font-size:8px; } .grocery-row .row-copy strong { font-size:13px; } .grocery-row .row-copy>.muted { font-size:10px; } .grocery-row .icon-button { min-width:28px; padding:4px; font-size:18px; } .list-tools { gap:12px; } .list-tools>.check { font-size:11px; } .list-tools>button { margin-left:0; } .meal-heading h2 { font-size:22px; } .meal-grid { gap:8px; grid-template-columns:repeat(7,145px); } .meal-slot { min-height:120px; }
    .chore-card { gap:9px; } .chore-card>.row-copy { min-width:140px; } .chore-symbol { width:34px; height:34px; } .chore-card>.primary { margin-left:43px; } .chore-card>.points-badge { margin-left:auto; } .compact-row { flex-wrap:wrap; } .compact-row>time { font-size:10px; } .history .compact-row>.row-copy { min-width:170px; } .recipe-grid { grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px; } .recipe-card>img,.recipe-placeholder { height:130px; } .recipe-placeholder { font-size:45px; } .recipe-placeholder>span { font-size:7px; letter-spacing:1px; } .recipe-card-copy { padding:14px; } .recipe-card h3 { font-size:17px; } .recipe-card .eyebrow { font-size:8px; letter-spacing:1px; } .recipe-card .muted { font-size:10px; } .recipe-card .tags>span { font-size:9px; } .recipe-toolbar { gap:10px; } .recipe-toolbar>label:not(.search-label) { min-width:150px; } .recipe-toolbar>button { font-size:11px; } .search-label { width:100%; max-width:none; min-width:100%; } .recipe-hero { grid-template-columns:1fr; gap:18px; } .recipe-hero>img,.recipe-hero-art { height:230px; } .recipe-hero h2 { font-size:29px; } .ingredient-row { gap:10px; } .ingredient-row select { width:110px; } .people-grid { grid-template-columns:minmax(0,1fr); } .person-card { padding:15px; gap:10px; } .person-card>.avatar { width:37px; height:37px; min-width:37px; } .person-card>.icon-button { padding:2px; min-width:25px; } .settings-grid { gap:16px; } .theme-options { gap:8px; } dl>div { font-size:11px; } dt { min-width:90px; }
    .editor-dialog { max-width:100%; width:100%; max-height:min(92dvh,var(--full,100dvh)); margin:auto 0 0; border-radius:20px 20px 0 0; border-bottom:0; } .dialog-heading { padding:21px 20px; } .dialog-heading h2 { font-size:21px; } .form-fields { padding:20px; grid-template-columns:1fr; gap:15px; } .form-fields .full { grid-column:auto; } .permissions,.notify-box { grid-template-columns:minmax(0,1fr); } .dialog-footer { padding:15px 20px max(15px,env(safe-area-inset-bottom)); flex-wrap:wrap; } .dialog-footer>.muted { max-width:170px; font-size:10px; } .dialog-content { padding:20px; } .event-detail h3 { font-size:15px; } .event-metadata dt { min-width:70px; } .quick-menu button { padding:15px 12px; } .quick-menu small { font-size:10px; } .detail-actions .danger { margin-left:0; }
  }
  @media(max-width:700px),(pointer:coarse) {
    .app button,.app input:not([type=checkbox]),.app select,.app textarea { min-height:44px; min-width:44px; }
    .app .event-chip { min-height:22px; min-width:0; }
    .app .mobile-nav button { min-height:50px; }
    .app .day-number { width:44px; min-width:44px; min-height:44px; position:relative; z-index:3; }
    .app .month-cell { padding-bottom:44px; }
    .app .cell-heading { position:static; justify-content:flex-start; }
    .app .date-add { display:inline-flex; position:absolute; right:0; bottom:0; width:44px; height:44px; opacity:1; z-index:3; padding:0; align-items:center; justify-content:center; font-size:20px; }
    .app .cell-events { z-index:4; }
    .app .month-grid,.app .weekday-row { min-width:322px; }
    .app .calendar-surface { overflow:auto; }
    .app .icon-button { min-width:44px; }
    .app .qty-stepper .icon-button { min-width:36px; min-height:36px; }
    .app .check { min-height:44px; }
    .app input[type=checkbox] { appearance:none; position:relative; display:grid; place-items:center; width:44px; min-width:44px; height:44px; min-height:44px; border:0; padding:0; background:transparent; border-radius:6px; }
    .app input[type=checkbox]:before { content:""; width:20px; height:20px; border:1px solid var(--muted); border-radius:4px; background:var(--surface); }
    .app input[type=checkbox]:checked:before { background:#c45013; border-color:#c45013; }
    .app input[type=checkbox]:checked:after { content:"✓"; position:absolute; color:white; font-size:17px; font-weight:700; }
    .app input[type=checkbox]:disabled { opacity:.5; }
  }
  @media(max-width:700px) {
    .qudoo-list .list-hero { padding:14px; grid-template-columns:1fr auto; grid-template-areas:"date actions" "people people" "weather weather"; }
    .qudoo-list .list-hero-date p { font-size:14px; }
    .qudoo-list .list-hero-date strong { font-size:34px; }
    .qudoo-list .list-hero-date span { font-size:20px; }
    .qudoo-list .list-hero-people { justify-content:flex-start; }
    .qudoo-list .list-hero-person .avatar { width:38px; height:38px; min-width:38px; }
    .qudoo-list .list-hero-weather strong { font-size:30px; }
    .qudoo-list .list-hero-weather span { font-size:16px; }
    .qudoo-list .list-day h3 { font-size:22px; padding:8px 10px; }
    .qudoo-list .list-day h3 small { font-size:16px; }
    .qudoo-list .list-event { grid-template-columns:120px 32px minmax(0,1fr) auto; font-size:18px; padding:10px; }
    .qudoo-list .list-event .event-time { font-size:18px; }
    .qudoo-list .list-event .event-type { width:28px; height:28px; font-size:16px; }
    .qudoo-list .list-event .event-copy .muted { font-size:14px; }
  }
  @media(hover:none) { .date-add { opacity:1; } }
  @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation:none!important; transition:none!important; scroll-behavior:auto!important; } }
`;
