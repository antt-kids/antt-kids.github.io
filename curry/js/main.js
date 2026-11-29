// ===== ゲームの流れ =====
(async () => {
  G.fit();
  Settings.load();   // 音量・文字の速さ・ふりがな（おぼえている設定）
  G.buildMenu();
  // 確かめやすいように：URLの末尾に ?scene=living／street1／street2／quiz／butcher／janken／nagano／spot／home／battle／badend1／badend2／goodend／staffroll を付けると、その場面から始まる
  const qs = new URLSearchParams(location.search);
  let start = qs.get('scene');
  // ?money=200 のように付けると、途中から始めたときの残金を指定できる（例：?scene=nagano&money=200）
  const moneyQ = qs.get('money');
  const moneyOv = (moneyQ !== null && moneyQ !== '' && !isNaN(+moneyQ)) ? +moneyQ : null;
  const hq = k => qs.get(k) === '1';
  const snap = () => JSON.parse(JSON.stringify(G.state));
  const restore = s => { G.state = JSON.parse(JSON.stringify(s)); };
  const toTitle = () => { location.href = location.pathname; };

  // ロードしたとき（Save._load が読みこみ直して、ここで受けとる）
  const resume = Save.takeResume();

  await Title.notice();
  // 確認用：?scene=staffroll でスタッフロール（ハッピーカレーエンドの終わりまで）だけを見る
  if (start === 'staffroll') { await G.fadeOut(300); await GoodEnd.staffroll(true); toTitle(); return; }
  if (resume) {
    start = resume.at; restore(resume.state);
    await G.fadeOut(300);
  } else if (!start) {
    await Title.run();
    await Title.nameInput();
  }

  // 場面の順番（ロードした場所より前の場面はとばす）
  const ORDER = ['living', 'street1', 'street2', 'quiz', 'butcher', 'janken', 'nagano', 'spot', 'home', 'battle'];
  const from = id => !start || (ORDER.includes(start) && ORDER.indexOf(start) <= ORDER.indexOf(id));

  if (from('living')) { Save.enter('living'); await Living.run(); }
  else if (!resume) { await G.fadeOut(300); G.state.money = 500; }   // 確認用に途中から始めるとき
  if (from('street1')) { Save.enter('street1'); await Street1.run(); }
  if (from('quiz')) {
    if (from('street2')) Save.enter('street2');
    await Street2.run({ from: start === 'quiz' ? 'quiz' : null });
  }

  // ---- 4. 肉屋と魚屋の通り（負けたら ざんねんエンド1） ----
  if (from('janken') || start === 'badend1') {
    if (!resume && ['butcher', 'janken', 'badend1'].includes(start)) {
      G.state.money = 400; G.state.flags.gotVeg = true; G.state.items = { vegetables: true };
      if (moneyOv !== null && start !== 'badend1') G.state.money = moneyOv;
    }
    let bFrom = start === 'janken' ? 'janken' : null;
    if (from('butcher') && bFrom === null) Save.enter('butcher');
    const save = snap();
    let first = true;
    while (true) {
      let butcherNext;
      if (start === 'badend1' && first) { G.state.money = 0; G.state.flags.gotPork = true; butcherNext = 'badend1'; }
      else butcherNext = await Butcher.run({ from: bFrom });
      first = false;
      if (butcherNext === 'next') break;
      if (await BadEnd.one() === 'title') return toTitle();
      // やりなおす：じゃんけんの直前の自動セーブから
      const cp = Save.cp('janken');
      if (cp) { restore(cp); bFrom = 'janken'; } else { restore(save); bFrom = null; }
    }
  }

  // ---- 5. ナガノ商店 → 6. 帰宅 → 7. カレーバトル → エンディング ----
  if (!resume && ['nagano', 'spot'].includes(start)) {
    G.state.money = 300; G.state.items = { vegetables: true, pork: true };
    G.state.flags.gotVeg = true; G.state.flags.gotPork = true; G.state.flags.porkWin = true;
    if (moneyOv !== null) G.state.money = moneyOv;
  }
  let nFrom = start === 'spot' ? 'spot' : null;
  if (from('nagano') && nFrom === null) Save.enter('nagano');
  const naganoSave = snap();
  let skipNagano = !from('spot');
  if (!resume && ['home', 'battle', 'badend2', 'goodend'].includes(start)) {
    // 確認用：?scene=home&money=100&apple=1&choco=1&love=1（battle・badend2・goodend も同じ）
    G.state.money = moneyOv !== null ? moneyOv : 0;
    const it = G.state.items = { vegetables: true, pork: true, roux: true };
    const f = G.state.flags; f.gotVeg = f.gotPork = true;
    for (const k of ['apple', 'choco', 'love']) if (hq(k)) { f[k] = true; it[k] = true; }
  }
  let firstRun = true;
  while (true) {
    if (!skipNagano) await Nagano.run({ from: nFrom });
    if (!(firstRun && ['battle', 'badend2', 'goodend'].includes(start))) { Save.enter('home'); await Home.run(); }
    const battleSave = snap();
    while (true) {
      let battleEnd;
      if (firstRun && start === 'badend2') battleEnd = 'badend2';
      else if (firstRun && start === 'goodend') battleEnd = 'good';
      else { Save.auto('battle'); battleEnd = await Battle.run(); }   // 自動セーブ：カレーバトルの直前
      firstRun = false;
      if (battleEnd !== 'badend2') break;
      if (await BadEnd.two() === 'title') return toTitle();
      // やりなおす：カレーバトルの直前の自動セーブから
      restore(Save.cp('battle') || battleSave);
    }
    const r = await GoodEnd.run();
    if (r === 'title') return toTitle();
    // カレーエンドのやりなおす：間違い探しの直前の自動セーブから
    const cp = Save.cp('spot');
    if (cp) { restore(cp); nFrom = 'spot'; } else { restore(naganoSave); nFrom = null; }
    skipNagano = false;
  }
})();
