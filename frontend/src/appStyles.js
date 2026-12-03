export const APP_CSS = `
  :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  * { box-sizing: border-box; }
  html, body, #root { width: 100%; min-width: 0; min-height: 100%; margin: 0; }
  button, input { font: inherit; }
  button { color: inherit; }
  button:focus-visible, input:focus-visible { outline: 2px solid #e8b66a; outline-offset: 2px; }

  .entry-page { min-height: 100vh; width: 100vw; overflow: hidden; position: relative; display: grid; grid-template-columns: minmax(360px, .92fr) minmax(380px, 1.08fr); background: #11110f; color: #fcfaf3; }
  .entry-page::before { content: ""; position: absolute; inset: 0; opacity: .24; pointer-events: none; background-image: linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.014) 1px, transparent 1px); background-size: 36px 36px; }
  .ambient { position: absolute; border-radius: 50%; filter: blur(18px); pointer-events: none; }
  .ambient-one { height: 460px; width: 460px; left: -180px; top: -160px; background: radial-gradient(circle, rgba(230,147,80,.25), transparent 69%); }
  .ambient-two { height: 520px; width: 520px; right: -160px; bottom: -250px; background: radial-gradient(circle, rgba(90,158,138,.22), transparent 67%); }
  .auth-card, .lobby-card { align-self: center; justify-self: center; width: min(430px, calc(100% - 48px)); position: relative; z-index: 1; }
  .brand-lockup { display: inline-flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 800; letter-spacing: -.04em; }
  .brand-mark { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; color: #171613; background: #e8b66a; font-size: 21px; line-height: 1; box-shadow: 0 8px 22px rgba(232,182,106,.25); }
  .auth-card .brand-lockup { margin-bottom: 73px; }
  .kicker { margin: 0 0 11px; color: #e8b66a; font-size: 10px; letter-spacing: .17em; font-weight: 800; }
  .auth-card h1, .lobby-card h1 { margin: 0; font-size: clamp(35px, 4.2vw, 54px); letter-spacing: -.065em; line-height: .98; }
  .entry-copy { color: #a8a59c; line-height: 1.65; margin: 19px 0 30px; font-size: 14px; max-width: 390px; }
  .auth-tabs { height: 43px; padding: 4px; display: grid; grid-template-columns: 1fr 1fr; border-radius: 10px; background: #20201c; margin-bottom: 23px; }
  .auth-tabs button { border: 0; border-radius: 7px; cursor: pointer; background: transparent; color: #98958c; font-weight: 700; font-size: 13px; }
  .auth-tabs button.active { background: #34332d; color: #fffdf8; box-shadow: 0 2px 6px rgba(0,0,0,.15); }
  .field-label { display: grid; gap: 8px; margin: 14px 0; color: #cfcbc0; font-size: 11px; letter-spacing: .05em; font-weight: 700; }
  .field-label input, .join-row input { height: 49px; width: 100%; border: 1px solid #35342d; border-radius: 9px; padding: 0 14px; background: #1a1a17; color: #fffdf7; font-size: 14px; outline: none; }
  .field-label input::placeholder, .join-row input::placeholder { color: #69675f; }
  .field-label input:focus, .join-row input:focus { border-color: #e8b66a; box-shadow: 0 0 0 3px rgba(232,182,106,.09); }
  .primary-cta { height: 50px; width: 100%; border: 0; border-radius: 9px; padding: 0 16px; display: flex; align-items: center; justify-content: center; gap: 13px; cursor: pointer; background: #e8b66a; color: #1c1914; font-size: 13px; font-weight: 850; transition: transform .18s, background .18s; }
  .primary-cta:hover { transform: translateY(-1px); background: #f1c47f; }
  .primary-cta span:last-child { font-size: 19px; font-weight: 400; }
  .preview-button, .text-button { margin: 15px auto 0; display: flex; gap: 8px; border: 0; background: none; color: #9f9b91; cursor: pointer; font-size: 12px; }
  .preview-button:hover, .text-button:hover { color: #f4f0e7; }
  .form-message { margin: 14px 0; padding: 10px 12px; border-radius: 8px; font-size: 12px; line-height: 1.4; }
  .form-message.error { color: #ffbbb7; background: rgba(176,61,55,.16); border: 1px solid rgba(234,107,101,.25); }
  .form-message.success { color: #b9e2c6; background: rgba(59,125,83,.16); border: 1px solid rgba(112,193,138,.22); }
  .entry-art { position: relative; z-index: 1; display: grid; place-items: center; overflow: hidden; background: linear-gradient(128deg, #1c2020 0%, #31453f 100%); }
  .entry-art::before { content: ""; position: absolute; width: 88%; aspect-ratio: 1; border-radius: 50%; border: 1px solid rgba(232,214,168,.08); box-shadow: 0 0 0 55px rgba(232,214,168,.035), 0 0 0 113px rgba(232,214,168,.025), 0 0 0 180px rgba(232,214,168,.02); }
  .entry-record { width: min(42vw, 390px); aspect-ratio: 1; display: grid; place-items: center; position: relative; border-radius: 50%; background: repeating-radial-gradient(circle at center, #151918 0 2px, #29302c 3px 5px, #151918 6px 8px); box-shadow: 0 27px 45px rgba(0,0,0,.43), inset 0 0 25px rgba(0,0,0,.65); transform: rotate(-12deg); }
  .record-groove { position: absolute; border: 1px solid rgba(255,255,255,.06); border-radius: 50%; }
  .groove-a { inset: 16%; } .groove-b { inset: 31%; }
  .record-label { width: 35%; aspect-ratio: 1; border: 8px solid rgba(231,185,106,.28); border-radius: 50%; display: grid; place-items: center; background: #e8b66a; color: #1e322d; font-size: 62px; font-family: Georgia, serif; }
  .entry-quote { position: absolute; left: 11%; bottom: 11%; color: #eae5d9; font-family: Georgia, serif; font-size: clamp(18px, 2vw, 27px); line-height: 1.35; }
  .entry-quote span { color: #e8b66a; font-size: 54px; vertical-align: -20px; margin-right: 5px; }
  .lobby-page { grid-template-columns: 1fr; }
  .lobby-card { max-width: 510px; }
  .top-line { display: flex; align-items: center; justify-content: space-between; margin-bottom: 82px; }
  .text-button { margin: 0; }
  .lobby-actions { margin-top: 33px; }
  .round-plus { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%; color: #e8b66a; background: #24221c; font-size: 17px; }
  .divider { display: flex; align-items: center; gap: 10px; margin: 24px 0; color: #77746c; font-size: 9px; font-weight: 800; letter-spacing: .14em; }
  .divider::before, .divider::after { content: ""; height: 1px; flex: 1; background: #36342e; }
  .join-row { display: flex; gap: 9px; }
  .join-row input { text-transform: uppercase; letter-spacing: .09em; }
  .join-button { flex: 0 0 auto; height: 49px; padding: 0 18px; border: 1px solid #4b483e; border-radius: 9px; cursor: pointer; background: #26251f; color: #f5f0e4; font-size: 12px; font-weight: 750; }
  .join-button:hover { border-color: #e8b66a; }

  .music-app { --bg: #11110f; --surface: #191916; --surface-hi: #22221e; --line: #2c2c27; --muted: #96948c; --cream: #f8f5ed; --accent: #e8b66a; min-height: 100vh; width: 100vw; overflow: hidden; color: var(--cream); background: var(--bg); padding-bottom: 90px; }
  .app-header { height: 69px; display: flex; align-items: center; gap: 22px; padding: 0 22px; border-bottom: 1px solid var(--line); background: rgba(17,17,15,.97); position: relative; z-index: 10; }
  .header-start { display: flex; align-items: center; gap: 27px; flex: 0 0 246px; }
  .app-brand { font-size: 19px; } .app-brand .brand-mark { width: 29px; height: 29px; border-radius: 9px; font-size: 17px; }
  .header-arrows { display: flex; gap: 6px; }
  .header-arrows button, .round-control, .more-button, .mini-controls button, .bottom-buttons button, .bottom-tools button { border: 0; cursor: pointer; background: transparent; }
  .header-arrows button { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; color: #b6b2a8; background: #23231f; font-size: 22px; line-height: 1; }
  .header-search { position: relative; height: 37px; min-width: 160px; max-width: 505px; flex: 1; display: flex; align-items: center; gap: 9px; padding: 0 12px; border: 1px solid #36352f; border-radius: 7px; background: #20201c; color: #86837a; }
  .header-search span { font-size: 22px; transform: rotate(-18deg); }
  .header-search input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: #f8f5ed; font-size: 12px; }
  .header-search input::placeholder { color: #77746c; } .header-search button { border: 0; cursor: pointer; color: #aaa69a; background: transparent; font-size: 20px; }
  .header-end { margin-left: auto; display: flex; align-items: center; gap: 14px; }
  .sync-chip, .live-indicator, .tiny-sync, .sync-note { display: inline-flex; align-items: center; gap: 6px; color: #b8d8bd; font-size: 10px; font-weight: 750; }
  .sync-chip { padding: 7px 9px; border-radius: 7px; border: 1px solid rgba(107,183,129,.17); background: rgba(44,91,55,.19); }
  .sync-chip i, .live-indicator i, .tiny-sync i, .sync-note i, .online-dot { height: 6px; width: 6px; flex: 0 0 6px; border-radius: 50%; display: inline-block; background: #74d28d; box-shadow: 0 0 0 3px rgba(116,210,141,.09); }
  .profile-button { display: grid; grid-template-columns: 27px max-content; column-gap: 7px; align-items: center; padding: 0; border: 0; cursor: pointer; background: transparent; text-align: left; }
  .profile-button > span { width: 27px; height: 27px; grid-row: span 2; display: grid; place-items: center; border-radius: 50%; background: #ba8064; color: #251b16; font-size: 11px; font-weight: 900; }
  .profile-button b { font-size: 11px; } .profile-button small { color: #a69977; font-size: 8px; font-weight: 800; letter-spacing: .09em; }
  .leave-room-button { border: 1px solid #51473c; border-radius: 6px; padding: 7px 9px; cursor: pointer; background: transparent; color: #d2c4ae; font-size: 10px; font-weight: 750; }
  .leave-room-button:hover { border-color: #d4877e; color: #f0aca1; }
  .mobile-tabs { display: none; }
  .workspace { min-height: calc(100vh - 159px); display: grid; grid-template-columns: 247px minmax(390px, 1fr) 337px; }
  .left-rail { display: flex; min-height: 0; flex-direction: column; padding: 23px 15px 14px; border-right: 1px solid var(--line); background: #151512; }
  .room-summary { display: grid; grid-template-columns: 39px 1fr; gap: 10px; align-items: center; margin: 0 5px 25px; }
  .room-orb { height: 39px; width: 39px; display: grid; place-items: center; border-radius: 12px; background: linear-gradient(145deg, #1a4d47, #74a986); color: #edf5ce; font-size: 19px; box-shadow: inset 0 1px rgba(255,255,255,.18); }
  .rail-eyebrow { display: block; margin-bottom: 3px; color: #8a877d; font-size: 8px; font-weight: 800; letter-spacing: .1em; }
  .room-summary strong { display: block; overflow: hidden; color: #e9e5da; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
  .room-code { display: flex; gap: 4px; margin: 5px 0 0; padding: 0; border: 0; cursor: pointer; background: transparent; color: #9d998e; font-size: 9px; letter-spacing: .05em; }
  .room-code span { color: #e8b66a; } .room-code em { font-size: 11px; font-style: normal; }
  .side-nav { display: grid; gap: 3px; }
  .nav-item { height: 36px; width: 100%; display: flex; align-items: center; gap: 11px; padding: 0 9px; border: 0; border-radius: 6px; cursor: pointer; background: transparent; color: #98958b; text-align: left; font-size: 12px; font-weight: 650; }
  .nav-item > span { width: 15px; color: #aaa79c; font-size: 17px; text-align: center; } .nav-item b { margin-left: auto; color: #aca89c; font-size: 10px; }
  .nav-item:hover { background: #21211d; color: #eeeadf; } .nav-item.active { background: #26251f; color: #f4eee2; }
  .nav-item.active span { color: #e8b66a; }
  .side-heading { display: flex; justify-content: space-between; align-items: center; margin: 27px 9px 8px; color: #807d74; font-size: 9px; font-weight: 800; letter-spacing: .12em; }
  .side-heading button { border: 0; cursor: pointer; background: none; color: #a8a396; font-size: 18px; } .room-nav .nav-item { height: 35px; }
  .rail-divider { height: 1px; margin: 22px 8px 14px; background: var(--line); }
  .playlist-label { margin: 0 9px 8px; color: #807d74; font-size: 9px; font-weight: 800; letter-spacing: .12em; }
  .collection-item { height: 37px; display: flex; align-items: center; gap: 10px; padding: 0 9px; border: 0; cursor: pointer; background: transparent; color: #a09d93; text-align: left; font-size: 11px; }
  .collection-item:hover { color: #f4f1e9; } .liked-icon { color: #e8b66a; font-size: 16px; }
  .collection-cover { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 4px; color: #fff; font-size: 11px; }
  .cover-a { background: linear-gradient(135deg,#4865a2,#dca6ce); } .cover-b { background: linear-gradient(135deg,#b77942,#f1d66f); }
  .rail-footer { margin-top: auto; padding: 16px 8px 1px; } .tiny-sync { color: #919f86; font-size: 9px; }
  .tiny-sync i { width: 5px; height: 5px; flex-basis: 5px; box-shadow: none; }
  .admin-switch { display: flex; justify-content: space-between; width: 100%; margin-top: 13px; padding: 0; border: 0; cursor: pointer; background: transparent; color: #b1aa98; font-size: 9px; }
  .admin-switch span { color: var(--accent); }
  .music-main { min-width: 0; overflow-y: auto; background: #181815; }
  .hero-section { min-height: 307px; position: relative; overflow: hidden; padding: 25px clamp(24px, 4vw, 52px) 30px; border-bottom: 1px solid var(--line); }
  .hero-backdrop { position: absolute; inset: 0; opacity: .17; filter: saturate(.8); }
  .hero-backdrop::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #181815 0%, rgba(24,24,21,.55) 55%, #181815 100%), linear-gradient(0deg, #181815 0%, transparent 50%); }
  .hero-content { position: relative; } .hero-topline { display: flex; justify-content: space-between; align-items: center; color: #aaa69a; font-size: 10px; }
  .live-indicator { padding: 5px 7px; border-radius: 5px; background: rgba(57,111,68,.21); color: #b8d8bd; font-size: 9px; letter-spacing: .08em; }
  .hero-details { display: flex; align-items: end; gap: clamp(18px, 3vw, 30px); margin-top: 30px; }
  .cover-art { position: relative; flex: 0 0 auto; display: grid; place-items: center; overflow: hidden; color: rgba(255,255,255,.83); border-radius: 7px; box-shadow: 0 12px 25px rgba(0,0,0,.25); isolation: isolate; }
  .cover-art::before { content: ""; position: absolute; width: 87%; height: 87%; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; opacity: .6; }
  .cover-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.19), transparent 42%, rgba(0,0,0,.22)); mix-blend-mode: overlay; }
  .cover-art i { position: relative; z-index: 1; font-style: normal; font-family: Georgia, serif; font-size: 34%; } .cover-art b { position: absolute; height: 9%; aspect-ratio: 1; border-radius: 50%; background: #ede7da; }
  .hero-cover { width: clamp(118px, 13vw, 155px); border-radius: 10px; aspect-ratio: 1; } .hero-cover i { font-size: 59px; }
  .hero-copy { min-width: 0; padding-bottom: 1px; } .hero-copy p { margin: 0 0 7px; color: #d8d0bf; font-size: 9px; font-weight: 800; letter-spacing: .13em; }
  .hero-copy h1 { overflow: hidden; margin: 0; color: #fffdf5; text-overflow: ellipsis; white-space: nowrap; font-size: clamp(31px, 4vw, 52px); letter-spacing: -.065em; line-height: .97; }
  .artist-line { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px; color: #cac6bb; font-size: 12px; } .artist-line span:nth-child(even) { color: #e8b66a; }
  .hero-actions { display: flex; align-items: center; gap: 10px; margin-top: 20px; }
  .round-control { width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid #514d43; border-radius: 50%; color: #d9d3c7; font-size: 15px; }
  .round-control:hover, .more-button:hover { border-color: #e8b66a; color: #fff; } .round-control.primary { width: 38px; height: 38px; border: 0; background: var(--accent); color: #211b14; font-size: 14px; } .round-control.liked, .heart-button.liked, .bottom-like.liked { color: #e8b66a; }
  .more-button { width: 30px; color: #c4bdaf; font-size: 16px; letter-spacing: 1px; }
  .library-section { padding: 29px clamp(24px, 4vw, 52px) 0; } .song-library { padding-bottom: 43px; }
  .section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-bottom: 17px; } .section-heading .kicker { margin-bottom: 5px; color: #9b978d; font-size: 8px; }
  .section-heading h2 { margin: 0; color: #f5f1e8; font-size: 20px; letter-spacing: -.04em; }
  .see-all-button { border: 0; cursor: pointer; background: transparent; color: #c7a875; font-size: 10px; font-weight: 750; } .see-all-button span { margin-left: 5px; font-size: 15px; }
  .recommendation-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 11px; }
  .recommendation-card { min-width: 0; position: relative; padding: 10px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; background: #22221e; text-align: left; transition: background .18s, transform .18s; }
  .recommendation-card:hover { transform: translateY(-2px); background: #2a2a25; border-color: #3b392f; }
  .recommendation-card .cover-art { width: 100%; aspect-ratio: 1.05; } .recommendation-card strong, .recommendation-card > span { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .recommendation-card strong { margin-top: 10px; color: #eeeae0; font-size: 11px; } .recommendation-card > span { margin-top: 3px; color: #99968b; font-size: 9px; }
  .quick-play { height: 29px; width: 29px; display: grid; place-items: center; position: absolute; right: 16px; bottom: 35px; border-radius: 50%; opacity: 0; transform: translateY(4px); background: var(--accent); color: #2a2116; font-size: 11px; font-style: normal; transition: opacity .15s, transform .15s; }
  .recommendation-card:hover .quick-play { opacity: 1; transform: translateY(0); }
  .song-total { color: #99958a; font-size: 10px; }
  .library-table { min-width: 0; overflow: hidden; border-top: 1px solid var(--line); }
  .song-row { min-height: 57px; display: grid; grid-template-columns: 30px minmax(155px,1.7fr) minmax(88px,.8fr) 39px 71px; align-items: center; gap: 8px; padding: 0 5px; border-bottom: 1px solid rgba(54,53,47,.7); }
  .song-row:not(.table-header):hover, .song-row.selected { background: #24241f; } .song-row.selected { box-shadow: inset 2px 0 var(--accent); }
  .table-header { min-height: 31px; color: #77746b; font-size: 8px; font-weight: 800; letter-spacing: .11em; } .table-header span:first-child { text-align: center; }
  .song-index { height: 30px; border: 0; cursor: pointer; background: transparent; color: #878379; font-size: 10px; } .selected .song-index { color: var(--accent); }
  .song-title-cell { min-width: 0; display: flex; align-items: center; gap: 10px; padding: 0; border: 0; cursor: pointer; background: transparent; color: inherit; text-align: left; }
  .row-cover { width: 33px; aspect-ratio: 1; border-radius: 5px; } .row-cover i { font-size: 12px; }
  .song-title-cell > span { min-width: 0; } .song-title-cell strong, .song-title-cell small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .song-title-cell strong { color: #e7e2d7; font-size: 11px; } .selected .song-title-cell strong { color: #efc67f; } .song-title-cell small { margin-top: 3px; color: #939086; font-size: 9px; }
  .album-cell, .time-cell { overflow: hidden; color: #929086; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; } .time-cell { text-align: right; }
  .queue-action { justify-self: end; height: 25px; border: 1px solid #504d43; border-radius: 4px; cursor: pointer; background: transparent; color: #c4beaf; font-size: 9px; font-weight: 750; }
  .queue-action:hover { border-color: var(--accent); color: var(--accent); } .queue-action.queued { border-color: rgba(101,186,126,.44); color: #9dd3a8; }
  .empty-library { padding: 35px 10px; color: #969186; font-size: 12px; text-align: center; }

  .right-panel { min-height: 0; overflow-y: auto; padding: 17px 15px 20px; border-left: 1px solid var(--line); background: #151512; }
  .side-panel { border-bottom: 1px solid var(--line); padding: 0 0 18px; margin-bottom: 17px; } .chat-panel { border: 0; margin-bottom: 0; }
  .panel-header { height: 21px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 13px; color: #aaa69a; font-size: 9px; font-weight: 850; letter-spacing: .12em; }
  .panel-header button { border: 0; cursor: pointer; background: transparent; color: #b8b2a4; } .panel-count { min-width: 19px; height: 19px; border-radius: 50%; background: #292923 !important; font-size: 9px; }
  .now-cover { width: 100%; aspect-ratio: 1.22; border-radius: 8px; } .now-cover i { font-size: 58px; }
  .now-cover.spinning::before { animation: subtlePulse 2.2s ease-in-out infinite; }
  @keyframes subtlePulse { 50% { transform: scale(.88); opacity: .35; } }
  .now-track-info { display: flex; align-items: center; justify-content: space-between; gap: 9px; margin-top: 12px; } .now-track-info h3 { margin: 0; color: #f3eee3; font-size: 13px; letter-spacing: -.02em; } .now-track-info p { margin: 3px 0 0; color: #a19d92; font-size: 10px; }
  .heart-button { border: 0; cursor: pointer; background: transparent; color: #918d81; font-size: 17px; }
  .mini-progress { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; margin-top: 14px; color: #89857a; font-size: 8px; } .mini-progress input { grid-column: 1 / -1; width: 100%; } .mini-progress span:last-child { text-align: right; }
  input[type="range"] { height: 3px; appearance: none; cursor: pointer; border-radius: 2px; background: linear-gradient(90deg, var(--accent) 0%, var(--accent) var(--range-progress, 36%), #514e45 var(--range-progress, 36%), #514e45 100%); accent-color: var(--accent); }
  input[type="range"]::-webkit-slider-thumb { width: 9px; height: 9px; appearance: none; border-radius: 50%; background: #f4e6cb; } input[type="range"]::-moz-range-thumb { width: 9px; height: 9px; border: 0; border-radius: 50%; background: #f4e6cb; }
  .mini-controls { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 13px; } .mini-controls button { color: #d7d0c3; font-size: 18px; } .mini-controls .mini-play { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: #261f17; font-size: 13px; }
  .sync-note { justify-content: center; margin-top: 13px; color: #94af98; font-size: 8px; } .sync-note i { width: 4px; height: 4px; flex-basis: 4px; box-shadow: none; }
  .people-list { display: grid; gap: 10px; }.person-row { min-width: 0; display: grid; grid-template-columns: 26px minmax(0,1fr) 6px auto; gap: 8px; align-items: center; }
  .avatar, .chat-avatar { width: 26px; aspect-ratio: 1; display: grid; place-items: center; border-radius: 50%; color: #1a1a17; font-size: 10px; font-weight: 900; }
  .person-row strong, .person-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .person-row strong { color: #dfdbd0; font-size: 10px; } .person-row small { margin-top: 2px; color: #87847b; font-size: 8px; } .online-dot { height: 5px; width: 5px; box-shadow: none; }
  .member-more { padding: 2px; border: 0; cursor: pointer; background: transparent; color: #89857a; font-size: 11px; letter-spacing: 1px; }
  .queue-list { display: grid; gap: 9px; } .queue-row { display: grid; grid-template-columns: 16px 29px minmax(0,1fr) 18px; gap: 8px; align-items: center; }
  .queue-row > span { color: #77746a; font-size: 9px; } .queue-cover { width: 29px; aspect-ratio: 1; border-radius: 4px; } .queue-cover i { font-size: 11px; }
  .queue-row strong, .queue-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.queue-row strong { color: #dad5ca; font-size: 10px; }.queue-row small { margin-top: 2px; color: #88847a; font-size: 8px; }
  .queue-row button { border: 0; cursor: pointer; background: transparent; color: #a39e92; font-size: 16px; }.queue-row button:hover { color: #ed9a8e; }.empty-queue { margin: 0; color: #89867c; font-size: 10px; line-height: 1.5; }
  .chat-panel { display: flex; flex-direction: column; min-height: 190px; } .chat-list { display: grid; gap: 10px; max-height: 160px; overflow-y: auto; padding-right: 2px; }
  .chat-message { display: grid; grid-template-columns: 23px minmax(0,1fr); gap: 7px; }.chat-message.mine { grid-template-columns: 1fr; text-align: right; }.chat-avatar { width: 23px; background: #92b2ba; font-size: 8px; }
  .chat-message strong { display: block; color: #b9b4a9; font-size: 8px; }.chat-message p { display: inline-block; max-width: 100%; margin: 3px 0 2px; padding: 6px 8px; border-radius: 2px 7px 7px 7px; background: #282823; color: #e3ddd1; font-size: 10px; line-height: 1.35; text-align: left; }.chat-message.mine p { border-radius: 7px 2px 7px 7px; background: #3d3427; }.chat-message small { color: #77736b; font-size: 7px; }
  .chat-compose { display: flex; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(54,53,47,.72); }.chat-compose input { min-width: 0; flex: 1; height: 30px; border: 1px solid #3a3932; border-radius: 5px; padding: 0 8px; outline: 0; background: #20201b; color: #eee9de; font-size: 10px; }.chat-compose button { width: 30px; border: 0; border-radius: 5px; cursor: pointer; background: var(--accent); color: #302516; font-size: 16px; }.chat-compose button:disabled { cursor: default; opacity: .38; }

  .bottom-player { height: 90px; position: fixed; right: 0; bottom: 0; left: 0; z-index: 20; display: grid; grid-template-columns: minmax(225px,1fr) minmax(280px,1.3fr) minmax(190px,1fr); align-items: center; gap: 20px; padding: 10px 20px; border-top: 1px solid #35342e; background: #1b1b17; box-shadow: 0 -8px 21px rgba(0,0,0,.14); }
  .bottom-song { min-width: 0; display: flex; align-items: center; gap: 10px; }.bottom-cover { width: 51px; aspect-ratio: 1; border-radius: 5px; }.bottom-cover i { font-size: 18px; }.bottom-song > div { min-width: 0; }.bottom-song strong, .bottom-song span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.bottom-song strong { color: #eae4d8; font-size: 11px; }.bottom-song span { margin-top: 4px; color: #8f8b80; font-size: 9px; }.bottom-like { margin-left: 1px; border: 0; cursor: pointer; background: transparent; color: #7f7c72; font-size: 15px; }
  .bottom-controls { display: grid; justify-items: center; gap: 7px; }.bottom-buttons { display: flex; align-items: center; gap: 17px; }.bottom-buttons button { color: #c5bfb2; font-size: 16px; }.bottom-buttons button:hover { color: var(--accent); }.bottom-buttons .bottom-play { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: #2d2317; font-size: 12px; }
  .bottom-progress { width: min(100%, 440px); display: grid; grid-template-columns: 28px 1fr 28px; gap: 6px; align-items: center; color: #88847a; font-size: 8px; }.bottom-progress input { width: 100%; }.bottom-progress span:last-child { text-align: right; }
  .bottom-tools { justify-self: end; display: flex; align-items: center; gap: 10px; color: #b0aa9d; }.bottom-tools button { color: #b0aa9d; font-size: 15px; }.bottom-tools > span { color: #9b978d; font-size: 13px; }.bottom-tools input { width: 65px; }  .profile-wrap { position: relative; }
  .profile-menu { position: absolute; right: 0; top: calc(100% + 9px); z-index: 80; min-width: 170px; padding: 10px; border: 1px solid #3a3933; border-radius: 10px; background: #22221e; box-shadow: 0 16px 35px rgba(0,0,0,.45); }
  .profile-menu strong, .profile-menu small { display: block; }
  .profile-menu strong { color: #f5f0e7; font-size: 12px; }
  .profile-menu small { margin: 3px 0 8px; color: #8f8b80; font-size: 9px; }
  .profile-menu button, .more-menu button { width: 100%; border: 0; border-radius: 6px; padding: 8px 9px; background: transparent; color: #ded9ce; text-align: left; cursor: pointer; font-size: 10px; }
  .profile-menu button:hover, .more-menu button:hover { background: #302f29; }
  .profile-menu .danger, .more-menu .danger { color: #efaaa0; }
  .more-wrap { position: relative; }
  .more-menu { position: absolute; left: 0; top: calc(100% + 6px); z-index: 70; min-width: 170px; padding: 6px; border: 1px solid #3a3933; border-radius: 9px; background: #22221e; box-shadow: 0 15px 30px rgba(0,0,0,.42); }
  .search-results { position: absolute; left: 0; right: 0; top: calc(100% + 7px); z-index: 100; padding: 6px; border: 1px solid #3a3933; border-radius: 9px; background: #22221e; box-shadow: 0 18px 35px rgba(0,0,0,.45); }
  .search-results > button { width: 100%; display: flex; align-items: center; gap: 9px; border: 0; border-radius: 6px; padding: 7px; background: transparent; color: #eee9df; cursor: pointer; text-align: left; }
  .search-results > button:hover { background: #302f29; }
.search-result-cover {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  min-height: 48px !important;
  flex: 0 0 48px !important;

  border-radius: 5px !important;
  overflow: hidden !important;

  transform: none !important;
  rotate: none !important;
  scale: 1 !important;

  background-color: #2a2925;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;

  position: relative !important;
}


/* FIX SEARCH RESULT SLANT */
.search-results,
.search-results > button,
.search-results > button > *,
.search-results .search-result-cover,
.search-results .search-result-cover > *,
.search-results span,
.search-results strong,
.search-results small,
.search-results em {
  transform: none !important;
  rotate: none !important;
  scale: 1 !important;
  skew: none !important;
}

.search-results {
  transform-origin: top center !important;
}

.search-results > button {
  position: relative !important;
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  width: 100% !important;
  min-height: 54px !important;
  padding: 7px !important;
  gap: 10px !important;
}

.search-results .search-result-cover {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  min-height: 48px !important;
  flex: 0 0 48px !important;
  border-radius: 6px !important;
  overflow: hidden !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

.search-results button > span {
  flex: 1 !important;
  min-width: 0 !important;
  transform: none !important;
}

.search-results strong,
.search-results small {
  transform: none !important;
  writing-mode: horizontal-tb !important;
  white-space: nowrap !important;
}

.search-results em {
  flex: 0 0 auto !important;
  transform: none !important;
}

    .search-results button > span { min-width: 0; flex: 1; }
  .search-results strong, .search-results small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .search-results strong { font-size: 10px; }
  .search-results small { margin-top: 2px; color: #8e8a80; font-size: 8px; }
  .search-results em { font-style: normal; color: #e8b66a; font-size: 10px; }
  .search-results .search-see-all { justify-content: center; color: #e8b66a; font-weight: 750; font-size: 9px; }
  .search-empty { padding: 12px 9px; color: #9b978d; font-size: 10px; }
  .active-control { color: #e8b66a !important; }
  .now-panel.collapsed .panel-header { margin-bottom: 0; }
  .modal-backdrop { position: fixed; inset: 0; z-index: 120; display: grid; place-items: center; padding: 20px; background: rgba(0,0,0,.58); backdrop-filter: blur(4px); }
  .playlist-modal { width: min(390px, 100%); padding: 18px; border: 1px solid #45433b; border-radius: 13px; background: #1c1c18; box-shadow: 0 25px 70px rgba(0,0,0,.55); }
  .playlist-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; }
  .playlist-modal-head h3 { margin: 0 0 15px; color: #f5f0e7; font-size: 20px; letter-spacing: -.03em; }
  .playlist-modal-head button { border: 0; background: transparent; color: #aaa59a; cursor: pointer; font-size: 20px; }
  .playlist-modal > input { width: 100%; height: 43px; border: 1px solid #393831; border-radius: 8px; padding: 0 11px; background: #131310; color: #f4efe5; outline: none; }
  .playlist-modal > input:focus { border-color: #e8b66a; }
  .playlist-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
  .playlist-modal-actions button { border: 1px solid #444239; border-radius: 7px; padding: 8px 13px; background: #27261f; color: #ddd7cb; cursor: pointer; font-size: 10px; }
  .playlist-modal-actions .primary { border-color: #e8b66a; background: #e8b66a; color: #211b14; font-weight: 800; }
.toast { position: fixed; right: 22px; bottom: 107px; z-index: 30; max-width: min(360px, calc(100vw - 44px)); padding: 10px 13px; border: 1px solid #605641; border-radius: 7px; background: #2a281f; color: #ede2cb; box-shadow: 0 12px 30px rgba(0,0,0,.33); font-size: 11px; }

  @media (max-width: 1150px) {
    .workspace { grid-template-columns: 218px minmax(370px,1fr); }
    .right-panel { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0,1.15fr) minmax(0,1fr) minmax(0,.9fr) minmax(0,1.15fr); gap: 15px; overflow: visible; padding: 16px 18px 20px; border-top: 1px solid var(--line); border-left: 0; }
    .right-panel .side-panel { min-width: 0; margin: 0; padding: 0; border: 0; }.now-cover { aspect-ratio: 1.65; }.chat-list { max-height: 120px; }
    .workspace { min-height: auto; }.music-main { overflow: visible; }.bottom-player { grid-template-columns: minmax(200px,1fr) minmax(270px,1.2fr) minmax(165px,.7fr); }
  }
  @media (max-width: 780px) {
    .entry-page { grid-template-columns: 1fr; }.entry-art { display: none; }.auth-card .brand-lockup { margin-bottom: 50px; }.entry-page { padding: 35px 0; }.lobby-card { align-self: start; margin-top: 18px; }.top-line { margin-bottom: 56px; }
    .music-app { padding-bottom: 75px; }.app-header { height: 60px; gap: 10px; padding: 0 13px; }.header-start { flex: 0 0 auto; gap: 0; }.header-arrows, .profile-button b, .profile-button small, .leave-room-button { display: none; }.header-search { height: 33px; }.header-end { gap: 8px; }.sync-chip { padding: 6px; font-size: 0; }.sync-chip i { margin: 1px; }
    .mobile-tabs { height: 41px; display: grid; grid-template-columns: repeat(3,1fr); border-bottom: 1px solid var(--line); background: #151512; }.mobile-tabs button { border: 0; border-bottom: 2px solid transparent; cursor: pointer; background: transparent; color: #8e8a7f; font-size: 10px; font-weight: 800; }.mobile-tabs button.active { border-bottom-color: var(--accent); color: #f2ecdf; }
    .workspace { display: block; min-height: calc(100vh - 176px); }.left-rail, .right-panel, .music-main { display: none; }.workspace.show-library .left-rail { display: flex; min-height: calc(100vh - 176px); border-right: 0; }.workspace.show-music .music-main { display: block; }.workspace.show-room .right-panel { display: block; min-height: calc(100vh - 176px); border-left: 0; }.workspace.show-room .right-panel .side-panel { margin-bottom: 18px; padding-bottom: 17px; border-bottom: 1px solid var(--line); }.workspace.show-room .right-panel .chat-panel { border-bottom: 0; }.right-panel { padding: 18px 14px; }.now-cover { aspect-ratio: 1.5; }.chat-list { max-height: 190px; }
    .hero-section { min-height: 265px; padding: 21px 18px 25px; }.hero-details { margin-top: 23px; }.hero-topline > span:last-child { display: none; }.hero-cover { width: 106px; }.hero-copy h1 { font-size: 33px; }.artist-line { font-size: 10px; }.library-section { padding: 25px 18px 0; }.song-library { padding-bottom: 25px; }.recommendation-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }.recommendation-card:nth-child(n+3) { display: none; }.song-row { grid-template-columns: 28px minmax(130px,1fr) 55px; gap: 6px; }.song-row .album-cell, .song-row .time-cell, .table-header span:nth-child(3), .table-header span:nth-child(4) { display: none; }.queue-action { font-size: 0; width: 28px; }.queue-action::first-letter { font-size: 14px; }.queue-action.queued { font-size: 0; }.queue-action.queued::first-letter { font-size: 13px; }
    .bottom-player { height: 75px; grid-template-columns: minmax(0,1fr) auto; gap: 8px; padding: 8px 12px; }.bottom-controls { display: contents; }.bottom-song { min-width: 0; }.bottom-cover { width: 43px; }.bottom-buttons { grid-column: 2; gap: 8px; }.bottom-buttons button:not(.bottom-play) { display: none; }.bottom-progress, .bottom-tools { display: none; }
  }
  @media (max-width: 390px) { .app-brand > span { display: none; }.header-search { min-width: 0; }.hero-cover { width: 92px; }.hero-copy h1 { font-size: 29px; }.hero-actions { gap: 6px; }.round-control { width: 29px; height: 29px; } }

  .member-row-wrap { position: relative; }
  .person-row { position: relative; }
  .member-menu { position: absolute; right: 0; top: 30px; z-index: 40; display: grid; min-width: 110px; padding: 5px; border: 1px solid var(--line); border-radius: 7px; background: #22221e; box-shadow: 0 12px 25px rgba(0,0,0,.35); }
  .member-menu button { border: 0; padding: 7px 9px; cursor: pointer; border-radius: 5px; background: transparent; color: #ddd7ca; text-align: left; font-size: 10px; }
  .member-menu button:hover { background: #302f29; }
  .member-menu .danger { color: #efaaa0; }
  .sync-recovery { position: fixed; right: 20px; bottom: 104px; z-index: 31; border: 1px solid #605641; border-radius: 7px; padding: 9px 12px; cursor: pointer; background: var(--accent); color: #2a2116; font-size: 11px; font-weight: 800; }

  /* Musync UI refresh: visual styles only. */
  html { background: #11110f; }
  #root { border: 0; text-align: left; max-width: none; }
  .entry-page, .music-app { width: 100%; }
  .entry-page { min-height: 100svh; }
  .field-label { font-size: 13px; }
  .entry-copy { font-size: 15px; }
  .primary-cta, .join-button { font-size: 14px; }
  .header-search input, .nav-item, .collection-item { font-size: 13px; }
  .header-search { border-radius: 12px; }
  .nav-item { min-height: 40px; border-radius: 9px; }
  .nav-item.active { box-shadow: inset 3px 0 var(--accent); }
  .side-heading, .playlist-label, .rail-eyebrow { font-size: 10px; color: #aaa69b; }
  .room-summary strong, .song-title-cell strong, .bottom-song strong { font-size: 13px; }
  .song-title-cell small, .album-cell, .time-cell, .bottom-song span { font-size: 12px; color: #b6b1a5; }
  .section-heading h2 { font-size: 23px; }
  .recommendation-card { border-radius: 12px; border-color: var(--line); padding: 11px; }
  .recommendation-card strong { font-size: 13px; }
  .recommendation-card > span { font-size: 11px; color: #b6b1a5; }
  .recommendation-card:focus-visible .quick-play { opacity: 1; transform: none; }
  .song-row { min-height: 64px; }
  .table-header { min-height: 36px; font-size: 10px; color: #b0aba0; }
  .queue-action { min-height: 32px; border-radius: 7px; }
  .panel-header { font-size: 11px; color: #d0cabe; }
  .now-track-info h3 { font-size: 15px; }
  .now-track-info p, .person-row small, .queue-row small, .empty-queue { font-size: 11px; color: #b6b1a5; }
  .person-row strong, .queue-row strong, .chat-message strong { font-size: 12px; }
  .chat-message p { font-size: 13px; overflow-wrap: anywhere; padding: 8px 10px; }
  .chat-message small { font-size: 10px; color: #b6b1a5; }
  .chat-compose input { height: 40px; font-size: 13px; }
  .chat-compose button { width: 40px; }
  .bottom-buttons .bottom-play, .mini-controls .mini-play { width: 40px; height: 40px; }
  .bottom-progress, .mini-progress { font-size: 10px; color: #b6b1a5; }
  input[type="range"] { height: 5px; }
  input[type="range"]::-webkit-slider-thumb { width: 14px; height: 14px; }
  input[type="range"]::-moz-range-thumb { width: 14px; height: 14px; }
  .toast { font-size: 13px; }
  button:focus-visible, input:focus-visible { outline: 2px solid #f4ce90; outline-offset: 3px; }
  @media (min-width: 781px) and (max-width: 1150px) {
    .right-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 780px) {
    .music-app { padding-bottom: 108px; }
    .mobile-tabs button { font-size: 12px; }
    .header-search { min-width: 0; }
    .bottom-player { height: 108px; grid-template-columns: minmax(0,1fr) auto; grid-template-rows: 55px 25px; gap: 4px 8px; padding: 8px 12px; }
    .bottom-progress { display: grid; grid-column: 1 / -1; grid-row: 2; width: 100%; }
    .bottom-buttons { grid-row: 1; }
    .bottom-song { grid-row: 1; }
    .song-row { grid-template-columns: 28px minmax(0,1fr) 42px; }
    .hero-actions .round-control { min-width: 36px; min-height: 36px; }
    .queue-action { width: 32px; }
    .chat-compose input, .header-search input { font-size: 16px; }
    .toast, .sync-recovery { bottom: 120px; }
    .workspace, .workspace.show-library .left-rail, .workspace.show-room .right-panel { min-height: calc(100svh - 209px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .music-app *, .entry-page * { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }

`;

