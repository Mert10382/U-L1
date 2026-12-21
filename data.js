/* ============================================================
   BURAYI DÜZENLE. Siteyi değiştirmek için sadece bu dosya yeter.
   Kaydedip tarayıcıda Ctrl+F5 yap.
   (Bu dosya sitenin editöründeki "Download data.js" ile oluşturuldu.)

   Görsel yolları:
   img/maps/mirage-bg.webp   -> kartın arka plan fotoğrafı
   img/maps/mirage-logo.png  -> kartın ortasındaki map logosu
   radar/mirage.png          -> kuşbakışı radar görseli
   videos/mirage/xxx.mp4     -> lineup videoları

   Lineup alanları:
   side      : "CT" (yazılmazsa T)
   type      : "smoke" | "molly" | "flash" | "he"
   variant   : atış yeri ("T Base", "Apps" gibi)
   title     : başlık
   difficulty: 1-5
   desc      : açıklama
   throw     : "Jump + Left Click" gibi
   x, y      : iniş noktası (0-100)
   throwX/Y  : atış noktası (0-100)
   video     : video dosyası
   qvideo    : (isteğe bağlı) atış kamerası kapalı quiz videosu
   setpos    : (isteğe bağlı) konsol komutu (getpos çıktısı)
   qstop     : quiz'de videonun duracağı saniye
   caption   : (isteğe bağlı) videonun altında çıkan altyazı
   Map alanları: view:[solX,üstY,sağX,altY], callouts:[...] (isteğe bağlı)
   spawns    : (isteğe bağlı) {ct:[x,y], t:[x,y]} -> CT/T başlangıç ikonları
   spawnSize : (isteğe bağlı) spawn ikonu boyutu, radarın %'si (varsayılan 4.4)
   COMBOS: dosyanın sonunda, combo listesi
   ============================================================ */

const TYPES = {
  smoke: {name:{tr:"Smoke", en:"Smoke"}, emoji:"💨", color:"var(--accent)", img:"icons/smoke.png"},
  molly: {name:{tr:"Molotof", en:"Molotov"}, emoji:"🔥", color:"var(--accent)", img:"icons/molly.png"},
  flash: {name:{tr:"Flaş", en:"Flash"}, emoji:"⚡", color:"var(--accent)", img:"icons/flash.png"},
  he: {name:{tr:"HE", en:"HE"}, emoji:"💥", color:"var(--accent)", img:"icons/he.png"}
};

const MAPS = [
  {id:"mirage", name:"Mirage", color:"#8a6a3b", new:false, bg:"img/maps/mirage-bg.webp", logo:"img/maps/mirage-logo.png", radar:"radar/mirage.png", spawns:{ct:[26, 72], t:[92, 33]},
   lineups:[
    {type:"smoke", variant:"T Base", title:"Connector Smoke", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", throwX:96, throwY:28, x:49, y:50, video:"videos/mirage/t-base-connector-smoke.mp4", qstop:7.4},
    {type:"smoke", variant:"T Base", title:"CT Smoke", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", throwX:88, throwY:53, x:43, y:84, video:"videos/mirage/t-base-ct-smoke.mp4", qstop:7.5},
    {type:"smoke", variant:"T Base", title:"Jungle Smoke", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", throwX:88, throwY:53, x:48, y:68, video:"videos/mirage/t-base-jungle-smoke.mp4", qstop:8.3},
    {type:"smoke", variant:"T Base", title:"Stairs Smoke", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", x:53, y:66, throwX:84, throwY:54, video:"videos/mirage/t-base-stairs-smoke.mp4", qstop:7.3},
    {type:"smoke", variant:"T Base", title:"Window Smoke", difficulty:3, desc:"Thrown from T Base.", throw:"Hold D + Jump + Left Click", x:37, y:44, throwX:95, throwY:29, video:"videos/mirage/t-base-window-smoke.mp4", qstop:7.8},
    {type:"smoke", variant:"Apps", title:"Kitchen Smoke", difficulty:2, desc:"Thrown from Apps Back Street.", throw:"Jump + Left Click", x:11, y:37, throwX:60, throwY:10, video:"videos/mirage/apps-kitchen-smoke.mp4", qstop:7.5},
    {type:"smoke", variant:"T Base", title:"Top Mid Smoke", difficulty:1, desc:"Thrown from T Base.", throw:"Left Click", x:60, y:39, throwX:96, throwY:29, video:"videos/mirage/t-base-top-mid-smoke.mp4", qstop:6.6},
    {type:"smoke", variant:"Apps", title:"B Site Bench Smoke", difficulty:3, desc:"Thrown from Apps Back Street.", throw:"Jump + Left Click", x:10, y:23, throwX:60, throwY:10, video:"videos/mirage/apps-bench-smoke.mp4", qstop:9.2},
    {type:"smoke", variant:"Apps", title:"Kitchen Window Smoke", difficulty:2, desc:"Thrown from Apps.", throw:"Jump + Left Click", x:20.4, y:36.7, throwX:60.2, throwY:10.1, video:"videos/mirage/apps-kitchen-window-smoke.mp4", qstop:7.9},
    {type:"smoke", variant:"Apps", title:"Short Left Arch Smoke", difficulty:1, desc:"Thrown from Apps.", throw:"Left Click", x:30.6, y:19.9, throwX:50, throwY:16, video:"videos/mirage/apps-short-left-arch-smoke.mp4", qstop:6.9},
    {type:"smoke", variant:"Apps", title:"Short Right Arch Smoke", difficulty:2, desc:"Thrown from Apps.", throw:"Jump + Left Click", x:30.8, y:26.1, throwX:47.1, throwY:18.6, video:"videos/mirage/apps-short-right-arch-smoke.mp4", qstop:7.6},
    {type:"smoke", variant:"T Base", title:"Window Smoke", difficulty:2, desc:"Thrown from T Base Garbage.", throw:"Jump + Left Click", x:36.8, y:43.6, throwX:95.9, throwY:31.9, video:"videos/mirage/t-base-garbage-window-smoke.mp4", qstop:7.2},
    {type:"smoke", variant:"T Base", title:"Catwalk/Short Smoke", difficulty:2, desc:"Thrown from T Base Garbage.", throw:"Jump + Left Click", x:45.2, y:33.6, throwX:95.8, throwY:29.7, video:"videos/mirage/t-base-g-catwalk-short-smoke.mp4", qstop:7.3},
    {type:"smoke", variant:"T Base", title:"Top Mid Smoke", difficulty:1, desc:"Thrown from T Base Garbage.", throw:"Left Click", x:60.1, y:39, throwX:96, throwY:31, video:"videos/mirage/t-base-top-mid-smoke2.mp4", qstop:5.2},
    {type:"smoke", variant:"Top Mid", title:"Window Smoke", difficulty:2, desc:"Thrown from Top Mid.", throw:"Crouch + Left Click", x:36.9, y:43.7, throwX:71.6, throwY:44.2, video:"videos/mirage/top-mid-window-smoke.mp4", qstop:4.8},
    {type:"smoke", variant:"Apps", title:"Short Smoke", difficulty:1, desc:"Thrown from Apps.", throw:"Left Click", x:34.7, y:24.3, throwX:60.4, throwY:10.3, video:"videos/mirage/apps-short-smoke.mp4", qstop:8},
    {type:"smoke", variant:"T Base", title:"Jungle Smoke", difficulty:1, desc:"Thrown from T Base.", throw:"Left Click", x:47.8, y:67.9, throwX:81.6, throwY:64.6, video:"videos/mirage/t-base-jungle-smoke2.mp4", qstop:6.9},
    {type:"flash", variant:"T Base", title:"A Site Entry Flash", difficulty:1, desc:"Thrown from T Base.", throw:"Left Click", x:53.5, y:71.9, throwX:83.8, throwY:53.4, video:"videos/mirage/t-base-a-site-entry-flash.mp4", qstop:5.9},
    {side:"CT", type:"smoke", variant:"CT Spawn", title:"Ramp Smoke", difficulty:2, desc:"Thrown from CT Spawn.", throw:"Jump + Left Click", x:69.4, y:64.5, throwX:18, throwY:76, video:"videos/mirage/ct-spawn-ramp-smoke.mp4", qstop:8.5},
    {side:"CT", type:"smoke", variant:"CT Spawn", title:"Palace Smoke", difficulty:2, desc:"Thrown from CT Spawn.", throw:"Jump + Left Click", x:65, y:79.6, throwX:18.3, throwY:70.5, video:"videos/mirage/ct-spawn-palace-smoke.mp4", qstop:7.6},
    {side:"CT", type:"smoke", variant:"CT Spawn", title:"Palace Smoke", difficulty:2, desc:"Thrown from CT Spawn.", throw:"Jump + Left Click", x:65.1, y:79.3, throwX:25.2, throwY:47.7, video:"videos/mirage/ct-spawn-palace-smoke2.mp4", qstop:7.8},
    {side:"CT", type:"smoke", variant:"Short", title:"Catwalk Smoke", difficulty:1, desc:"Thrown from Short.", throw:"Left Click", x:50.6, y:39.6, throwX:40.1, throwY:23.8, video:"videos/mirage/short-catwalk-smoke.mp4", qstop:7.5},
    {side:"CT", type:"smoke", variant:"Kitchen", title:"Apps Smoke", difficulty:3, desc:"Thrown from Kitchen.", throw:"Run + Jump + Left Click", x:24.4, y:13.1, throwX:19, throwY:45, video:"videos/mirage/kitchen-apps-smoke.mp4", qstop:7.6},
    {side:"CT", type:"flash", variant:"Connector", title:"Under Self Flash", difficulty:2, desc:"Thrown from Connector.", throw:"Left Click + Right Click", x:40.9, y:37.1, throwX:49.8, throwY:51.6, video:"videos/mirage/connector-under-self-flash.mp4", qstop:7},
    {side:"CT", type:"flash", variant:"Jungle", title:"A Site Anti-Peek Flash", difficulty:1, desc:"Thrown from Jungle.", throw:"Left Click", x:47, y:63.7, throwX:41, throwY:59.9, video:"videos/mirage/jungle-a-site-anti-peek-flash.mp4", qstop:6.3},
    {type:"smoke", variant:"Under", title:"Short Smoke", difficulty:2, desc:"Thrown from Under.", throw:"Run + Left Click", x:45.7, y:38.9, throwX:40.6, throwY:37.4, video:"videos/mirage/under-short-smoke.mp4", qstop:3.9},
    {side:"CT", type:"flash", variant:"Apps Plat", title:"Apps Pop Flash", difficulty:1, desc:"Thrown from Apps Plat.", throw:"Right Click", x:28.6, y:13.2, throwX:19.3, throwY:11.1, video:"videos/mirage/apps-plat-apps-pop-flash-smoke.mp4", qstop:5.4},
    {side:"CT", type:"flash", variant:"Van", title:"Apps Flash from Van", difficulty:1, desc:"Thrown from Van.", throw:"Left Click", x:28, y:13.9, throwX:15.1, throwY:13.4, video:"videos/mirage/van-apps-flash-from-van-flash.mp4", qstop:7},
    {type:"flash", variant:"CT Trash", title:"A Site Silent Pop Flash", difficulty:2, desc:"Thrown from CT Trash.", throw:"Left Click + Right Click", x:52.7, y:80.9, video:"videos/mirage/ct-trash-a-site-silent-pop-flash.mp4", qstop:6.2, side:"CT", throwX:40.6, throwY:81.2},
    {type:"flash", variant:"Top Mid Side Alley", title:"Window Peek Flash", difficulty:2, desc:"Thrown from Top Mid Side Alley.", throw:"Jump + Left Click", x:36.8, y:44.4, throwX:72, throwY:29.9, video:"videos/mirage/top-mid-side-alley-window-peek-flash.mp4", qstop:5.1},
    {side:"CT", type:"flash", variant:"Window", title:"Top Mid Pop Flash from Window", difficulty:1, desc:"Thrown from Window.", throw:"Left Click", x:69.4, y:37.6, throwX:38.2, throwY:40.9, video:"videos/mirage/window-top-mid-pop-flash-from-window-flash.mp4", qstop:4.1},
    {side:"CT", type:"flash", variant:"Under Palace", title:"Ramp Pop Flash from Under Palace", difficulty:2, desc:"Thrown from Under Palace.", throw:"Jump + Left Click", x:66.7, y:64.8, throwX:66.8, throwY:74.2, video:"videos/mirage/under-palace-ramp-pop-flash-from-under-palace-flash.mp4", qstop:5.7},
    {type:"molly", variant:"Top Mid", title:"Window Molly from Top Mid", difficulty:3, desc:"Thrown from Top Mid Side Alley.", throw:"Run + Jump + Left Click", x:36.9, y:44.3, throwX:74.9, throwY:32.8, video:"videos/mirage/top-mid-side-alley-window-molly.mp4", qstop:6.3},
    {type:"molly", variant:"Palace", title:"Under Balcony Molly from Palace", difficulty:2, desc:"Thrown from Palace.", throw:"Run + Left Click", x:64.6, y:75.6, throwX:76.3, throwY:80.3, video:"videos/mirage/palace-pillars-under-balcony-molly.mp4", qstop:7},
    {type:"molly", variant:"Tetris", title:"Ticket Molly from Tetris", difficulty:2, desc:"Thrown from Tetris.", throw:"Jump + Left Click", x:43.6, y:84.4, throwX:62.9, throwY:62.4, video:"videos/mirage/tetris-ticket-molly.mp4", qstop:4.3},
    {side:"CT", type:"molly", variant:"Short", title:"Under Molly from Short", difficulty:2, desc:"Thrown from Short.", throw:"Run + Left Click", x:40.9, y:40.7, throwX:46.7, throwY:23.7, video:"videos/mirage/short-under-molly.mp4", qstop:6.5},
    {side:"CT", type:"molly", variant:"Window", title:"Under Molly from Window", difficulty:1, desc:"Thrown from Window.", throw:"Left Click", x:40.9, y:40.7, throwX:34.1, throwY:54.7, video:"videos/mirage/window-under-molly.mp4", qstop:8.2},
    {type:"molly", variant:"B Site", title:"Kitchen Molly from B Site", difficulty:3, desc:"Thrown from B Site.", throw:"Jump + Right Click + Left Click", x:20.4, y:39.4, throwX:19, throwY:20, video:"videos/mirage/b-site-kitchen-molly.mp4", qstop:8.8},
    {side:"CT", type:"molly", variant:"Jungle", title:"Tetris Molly from Jungle", difficulty:2, desc:"Thrown from Jungle.", throw:"Crouch + Left Click", x:61.4, y:63.4, throwX:38.8, throwY:64.6, video:"videos/mirage/jungle-tetris-molly.mp4", qstop:3},
    {side:"CT", type:"molly", variant:"B Site", title:"Apps Molly from B Site", difficulty:2, desc:"Thrown from B Site.", throw:"Jump + Left Click", x:33.4, y:13.1, throwX:14.1, throwY:28.1, video:"videos/mirage/b-site-apps-molly.mp4", qstop:6.3},
    {type:"molly", variant:"Apps", title:"Bench Molly from Apps", difficulty:2, desc:"Thrown from Apps.", throw:"Run + Left Click", x:5.2, y:24.8, throwX:36.9, throwY:11.9, video:"videos/mirage/apps-bench-molly.mp4", qstop:3},
    {type:"molly", variant:"Mid", title:"Ladder Room Molly from Mid", difficulty:4, desc:"Thrown from Mid.", throw:"Run + Jump + Left Click", x:40.3, y:33, throwX:54.8, throwY:48.3, video:"videos/mirage/mid-ladder-room-molly.mp4", qstop:8.9},
    {side:"CT", type:"molly", variant:"Window", title:"Mid Boxes Molly from Window", difficulty:2, desc:"Thrown from Window.", throw:"Run + Left Click", x:73.4, y:45.3, throwX:36, throwY:46.3, video:"videos/mirage/window-mid-boxes-molly.mp4", qstop:8.3},
    {type:"molly", variant:"Palace", title:"Under Balcony Molly from Palace", difficulty:1, desc:"Thrown from Palace.", throw:"Left Click", x:64.3, y:75.6, throwX:64.3, throwY:83.9, video:"videos/mirage/palace-under-balcony-molly.mp4", qstop:5.5},
    {type:"molly", variant:"Tetris", title:"Under Balcony Molly from Tetris", difficulty:2, desc:"Thrown from Tetris.", throw:"Crouch + Left Click", x:64.4, y:75.7, throwX:63, throwY:62, video:"videos/mirage/tetris-under-balcony-molly.mp4", qstop:8.3},
    {side:"CT", type:"molly", variant:"Connector", title:"A Site Molly from Connector", difficulty:1, desc:"Thrown from Connector.", throw:"Left Click", x:56.7, y:80.1, throwX:49.5, throwY:58.9, video:"videos/mirage/connector-a-site-molly.mp4", qstop:5.1},
    {side:"CT", type:"molly", variant:"Stairs", title:"Firebox Molly from Stairs", difficulty:1, desc:"Thrown from Stairs.", throw:"Left Click", x:59.4, y:84, throwX:51.9, throwY:59.9, video:"videos/mirage/stairs-firebox-molly.mp4", qstop:7.6},
    {side:"CT", type:"molly", variant:"Behind Triple", title:"Tetris Molly from Behind Triple", difficulty:1, desc:"Thrown from Behind Triple.", throw:"Left Click", x:61.4, y:63.4, throwX:43.7, throwY:82, video:"videos/mirage/behind-triple-tetris-molly.mp4", qstop:8.4},
    {side:"CT", type:"molly", variant:"Triple Box", title:"Ramp Molly from Triple Box", difficulty:2, desc:"Thrown from Triple Box.", throw:"Run + Left Click", x:71.6, y:65.2, throwX:43.7, throwY:82, video:"videos/mirage/triple-box-ramp-molly.mp4", qstop:7.1},
    {side:"CT", type:"molly", variant:"Short", title:"Chair Molly from Short", difficulty:2, desc:"Thrown from Short.", throw:"Walk + Left Click", x:56.7, y:49.9, throwX:42.1, throwY:24.3, video:"videos/mirage/short-chair-molly.mp4", qstop:8},
    {side:"CT", type:"he", variant:"Jungle", title:"Ramp Grenade from Jungle", difficulty:2, desc:"Thrown from Jungle.", throw:"Run + Left Click", x:73.8, y:67, throwX:43.1, throwY:64.4, video:"videos/mirage/jungle-ramp-he.mp4", qstop:6},
    {side:"CT", type:"he", variant:"Jungle", title:"Tetris Grenade from Jungle", difficulty:1, desc:"Thrown from Jungle.", throw:"Left Click", x:60.9, y:64.1, video:"videos/mirage/jungle-tetris-he.mp4", qstop:6.7, throwX:39.2, throwY:64.4},
    {side:"CT", type:"he", variant:"Connector", title:"A Site Grenade from Connector", difficulty:1, desc:"Thrown from Connector.", throw:"Left Click", x:56.6, y:80, throwX:49.6, throwY:59, video:"videos/mirage/connector-a-site-he.mp4", qstop:4.7},
    {type:"he", variant:"Underpass", title:"Jungle Grenade from Underpass", difficulty:3, desc:"Thrown from Underpass.", throw:"Jump + Left Click", x:35.5, y:63.5, throwX:39.7, throwY:39.3, video:"videos/mirage/under-jungle-he.mp4", qstop:6.2},
    {type:"he", variant:"Top Mid", title:"Window Grenade from Top Mid", difficulty:3, desc:"Thrown from Top Mid.", throw:"Run + Left Click", x:36.9, y:44.3, video:"videos/mirage/top-mid-window-he.mp4", qstop:6.2, throwX:72.1, throwY:44.4},
    {type:"smoke", variant:"T Base", title:"Window Insta Smoke: T Spawn 2", difficulty:2, desc:"Thrown from T Base.", throw:"Hold W + Jump + Left Click", x:37, y:44, throwX:93, throwY:38.1, video:"videos/mirage/t-base-window-insta-smoke.mp4", setpos:"setpos 1296.000000 -352.000000 -103.968750;setang -42.455078 -173.246902 0.000000", qstop:7.8},
    {type:"smoke", variant:"T Base", title:"Window Insta Smoke: T Spawn 6", difficulty:2, desc:"Thrown from T Base.", throw:"Hold D + Jump + Left Click", x:36.9, y:43.8, throwX:91.3, throwY:36.5, video:"videos/mirage/t-base-window-insta-smoke-t-spawn-6-smoke.mp4", setpos:"setpos 1216.000122 -307.000244 -100.814453;setang -46.432678 -170.927353 0.000000", qstop:10.8}
   ]},
  {id:"dust2", name:"Dust 2", color:"#9a7b4f", new:false, bg:"img/maps/dust2-bg.webp", logo:"img/maps/dust2-logo.png", radar:"radar/dust2.png", spawns:{ct:[60, 21], t:[38, 89]},
   lineups:[
    {type:"smoke", variant:"CT", title:"Long Doubledoor Smoke", difficulty:2, desc:"Thrown from CT.", throw:"Jump + Left Click", x:68.5, y:55.3, video:"videos/dust2/ct-long-doubledoor-smoke.mp4", qstop:7.2, throwX:71.3, throwY:20.2, side:"CT"},
    {side:"CT", type:"smoke", variant:"CT Elevator", title:"Long Doubledoor Smoke", difficulty:2, desc:"Thrown from CT Elevator.", throw:"Jump + Left Click", x:68.5, y:55.3, throwX:76.6, throwY:20.1, video:"videos/dust2/ct-elevator-long-doubledoor-smoke.mp4", qstop:7.4},
    {type:"smoke", variant:"T Spawn", title:"Xbox Smoke", difficulty:2, desc:"Thrown from T Spawn.", throw:"Jump + Left Click", x:48.1, y:40.6, throwX:48.7, throwY:97, video:"videos/dust2/t-spawn-xbox-smoke.mp4", qstop:5.9},
    {type:"smoke", variant:"Suicide", title:"Mid Doors Smoke", difficulty:1, desc:"Thrown from Suicide.", throw:"Left Click", x:45.6, y:36.2, throwX:44.1, throwY:76.8, video:"videos/dust2/suicide-mid-door-smoke.mp4", qstop:4.5},
    {type:"smoke", variant:"T Spawn", title:"Xbox Smoke", difficulty:2, desc:"Thrown from T Spawn.", throw:"Jump + Left Click", x:48.1, y:40.6, throwX:46.6, throwY:93.9, video:"videos/dust2/t-spawn-xbox-smoke-2.mp4", qstop:7.5},
    {type:"smoke", variant:"Outside Tunnels", title:"B Window Smoke", difficulty:2, desc:"Thrown from Outside Tunnels.", throw:"Jump + Left Click", x:26, y:13, throwX:26, throwY:61, video:"videos/dust2/outside-tunnels-b-window-smoke.mp4", qstop:6.3},
    {type:"smoke", variant:"Outside Tunnels", title:"B Doors Smoke", difficulty:2, desc:"Thrown from Outside Tunnels.", throw:"Jump + Left Click", x:26, y:23, throwX:26, throwY:61, video:"videos/dust2/outside-tunnels-b-door-smoke.mp4", qstop:6},
    {type:"smoke", variant:"Short", title:"A Site Entry Smoke", difficulty:1, desc:"Thrown from Short (Cat). Smoke for the A Site entry.", throw:"Left Click", x:65, y:24, throwX:65, throwY:40, video:"videos/dust2/short-cat-smoke(a-site-entry).mp4", qstop:5.6},
    {type:"smoke", variant:"Short", title:"A Site Entry Smoke", difficulty:1, desc:"Thrown from Short (Cat). Smoke for the A Site entry.", throw:"Left Click", x:65, y:24, throwX:65, throwY:37, video:"videos/dust2/short-cat-smoke2(a-site-entry).mp4", qstop:7},
    {type:"smoke", variant:"Short", title:"A Site Entry Smoke (Part 2)", difficulty:1, desc:"Thrown from Short (Cat). Second smoke for the A Site entry.", throw:"Left Click", x:66, y:19, throwX:60, throwY:42, video:"videos/dust2/short-cat-smoke-part-2(a-site-entry).mp4", qstop:6.7},
    {type:"smoke", variant:"T Spawn", title:"Long Corner Smoke", difficulty:2, desc:"Thrown from T Spawn.", throw:"Jump + Left Click", x:83, y:46, throwX:55, throwY:86, video:"videos/dust2/t-spawn-long-corner-smoke.mp4", qstop:9.1},
    {type:"smoke", variant:"Side Pit", title:"Long Cross  (CT) Smoke", difficulty:3, desc:"Thrown from Side Pit. Blocks the cross from CT.", throw:"Run + Jump + Left Click", x:80, y:24, throwX:80, throwY:49, video:"videos/dust2/side-pit-long-cross(ct)-smoke.mp4", caption:"Throw with Jump + Left Click once the shadow at the bottom of the screen is no longer visible.", qstop:6.7}
   ]},
  {id:"nuke", name:"Nuke", color:"#3f6f9a", new:false, bg:"img/maps/nuke-bg.webp", logo:"img/maps/nuke-logo.png", radar:"radar/nuke.png", spawns:{ct:[82, 46], t:[19, 54]}, spawnSize:3.2,
   lineups:[]},
  {id:"inferno", name:"Inferno", color:"#a2553a", new:false, bg:"img/maps/inferno-bg.webp", logo:"img/maps/inferno-logo.png", radar:"radar/inferno.png", spawns:{ct:[94, 34], t:[6, 69]},
   lineups:[]},
  {id:"ancient", name:"Ancient", color:"#4f7a6c", new:false, bg:"img/maps/ancient-bg.webp", logo:"img/maps/ancient-logo.png", radar:"radar/ancient.png", spawns:{ct:[52, 14], t:[49, 88]},
   lineups:[]},
  {id:"anubis", name:"Anubis", color:"#a88652", new:false, bg:"img/maps/anubis-bg.webp", logo:"img/maps/anubis-logo.png", radar:"radar/anubis.png", spawns:{ct:[42, 22], t:[47, 91]},
   lineups:[]},
  {id:"cache", name:"Cache", color:"#6a7480", new:true, bg:"img/maps/cache-bg.webp", logo:"img/maps/cache-logo.png", radar:"radar/cache.png", spawns:{ct:[9, 45], t:[88, 58]},
   lineups:[]},
  {id:"cobblestone", name:"Cobblestone", color:"#7a6a86", new:true, bg:"img/maps/cobblestone-bg.webp", logo:"img/maps/cobblestone-logo.png", radar:"radar/cobblestone.png", spawns:{ct:[19, 90], t:[57, 8]},
   lineups:[]}
];

const COMBOS = [
  {map:"mirage", title:"Window + Connector Smoke Combo", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", throwX:96, throwY:30.3, video:"videos/mirage/t-base-window-connector-smoke-combo.mp4", points:[{type:"smoke", x:36.9, y:44, label:"Window"}, {type:"smoke", x:48.8, y:49.6, label:"Connector"}]},
  {map:"mirage", title:"CT + Stairs + Jungle Smoke Combo", difficulty:2, desc:"Thrown from T Base.", throw:"Jump + Left Click", throwX:87.7, throwY:53.2, video:"videos/mirage/t-base-ct-stairs-jungle-smoke-combo.mp4", points:[{type:"smoke", x:43.4, y:84.3, label:"CT Smoke"}, {type:"smoke", x:53.9, y:65.7, label:"Stairs Smoke"}, {type:"smoke", x:48.5, y:67.9, label:"Jungle Smoke"}]},
  {map:"mirage", title:"Kitchen + Kitchen Window + Short Smoke Combo", difficulty:2, desc:"Thrown from T Apps.", throw:"Jump + Left Click", throwX:60, throwY:10, video:"videos/mirage/t-base-kitchen-kitchen-window-short-smoke-combo.mp4", points:[{type:"smoke", x:10.9, y:36.7, label:"Kitchen Smoke"}, {type:"smoke", x:20.5, y:36.9, label:"Market Window Smoke"}, {type:"smoke", x:34.2, y:25.2, label:"Short Smoke"}]}
];
