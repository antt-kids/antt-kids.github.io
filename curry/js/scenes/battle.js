// ===== 7. カレーバトル =====
// 文はドラクエ風にぜんぶひらがな（カタカナ語はそのまま）。ユーザーの指示（2026-11-28）
// シナリオ第3稿「7. カレーバトル」。見本は 画像/バトル/battle_mock.html。声なし（文字と効果音だけ）
// 戻り値：'good'（勝ち）／'badend2'（負け）
const Battle = {
  HP_MAX: 160,
  CMDS: ['むく', 'きる', 'いためる', 'にる', 'あくをとる', 'まぜる'],
  STEM: ['むこう', 'きろう', 'いためよう', 'によう', 'あくを とろう', 'まぜよう'],
  SE: ['se_33_battle_peel', 'se_34_battle_cut', 'se_35_battle_fry', 'se_36_battle_boil', 'se_37_battle_mix', 'se_37_battle_mix'],
  // eatk：[メッセージ, ダメージ]
  STEPS: [
    { imgs: ['enemy_potato'], name: 'じゃがいも', hp: 20, ok: 0,
      appear: 'かわつきの じゃがいもが たちはだかった！', atk: ['やさいの かわを むいた。', 'のこりの かわも むいた。'],
      eatk: [['じゃがいもの こうげき！ つるっと すべって てから にげた！', 10]], clear: 'やさいの かわが ぜんぶ むけた！' },
    { imgs: ['enemy_onion', 'enemy_carrot'], name: 'たまねぎと にんじん', hp: 20, ok: 1,
      appear: 'かわを むかれた たまねぎと にんじんが たちはだかった！', atk: ['やさいを きった。', 'のこりの やさいも きった。'],
      eatk: [['たまねぎの こうげき！ 〈名前〉は なみだが とまらなくなった！', 10], ['にんじんの こうげき！ かたくて ほうちょうが すすまない！', 10]],
      clear: 'やさいが たべやすい おおきさになった！' },
    { imgs: ['enemy_pork'], name: 'ぶたこまにく', hp: 20, ok: 1, apple: true,
      appear: 'おおきいままの ぶたこまにくが たちはだかった！', atk: ['にくを たべやすく きった。', 'のこりの にくも きった。'],
      eatk: [['ぶたこまにくの こうげき！ 〈名前〉の てが べとべとになった！', 10]], clear: 'ぶたこまにくが たべやすい おおきさになった！' },
    { imgs: ['enemy_onion_chopped'], name: 'たまねぎ', hp: 20, ok: 2,
      appear: 'きった たまねぎが なべのなかで まちかまえている！ まだ しろいままだ！', atk: ['たまねぎを じっくり いためた。', 'じゃがいもと にんじんも いれて いためた。'],
      eatk: [['たまねぎの こうげき！ こげてしまった！', 30]], clear: 'たまねぎが あめいろに なった！ やさいに あぶらが まわった！' },
    { imgs: ['enemy_pot'], name: 'なべ', hp: 20, ok: 3,
      appear: 'やさいの はいった なべが しずかに たちはだかった！', atk: ['なべに みずを いれて にたたせた。', 'なべに ふたを して、やさいに ひを とおした。'],
      eatk: [['なべの こうげき！ にたった おゆが はねた！', 10]], clear: 'じゃがいもと にんじんが やわらかくなった！' },
    { imgs: ['enemy_pot'], name: 'なべ', hp: 20, ok: 4, apple: true,
      appear: 'やわらかく なった やさいの なべに、にくを いれた！ あくが うかんできた！', atk: ['あくを すくいとった。', 'うかんできた あくも ていねいに すくいとった。'],
      eatk: [['なべの こうげき！ あくが どんどん ういてくる！', 10]], clear: 'あくが きれいに なくなった！ にくに ひが とおった！' },
    { imgs: ['enemy_curry'], name: 'カレー', hp: 30, ok: 5, choco: true,
      appear: 'さいごの てじゅんだ！ ルーが でばんを まっている！', atk: ['カレールーを いれた。', 'ゆっくり まぜて とかした。', 'なべの そこから しっかり まぜた。'],
      eatk: [['カレーの こうげき！ なべの そこに こげついた！', 30]], clear: 'よわびで にこんで、とろーりと とろみが ついた！' },
  ],

  async run() {
    const st = G.state, it = st.items || {}, f = st.flags;
    const has = { apple: !!(f.apple || it.apple), choco: !!(f.choco || it.choco), love: !!(f.love || it.love) };
    const N = st.name;

    Sound.preload([['bgm', 'bgm_04_battle'], ...this.SE.map(s => ['se', s]),
      ...['se_38_battle_damage', 'se_39_battle_victory', 'se_40_collapse', 'se_10_incorrect', 'se_04_popup'].map(s => ['se', s])]);

    G.resetView(); G.setTalk('window');
    G.bg('bg_living_evening.webp');
    const sc = $('screen'); sc.className = 'on';
    sc.innerHTML = `<div id="battle">
      <div class="bw" id="bStatus"><div class="nm"></div><div class="hp"><span>HP</span><span id="bHpn"></span></div><div class="gauge"><div id="bHp"></div></div></div>
      <div class="bw" id="bHidden"><div class="ttl">かくしあじ</div><div class="icons"></div></div>
      <div class="bw" id="bEbox"><div class="nm" id="bEname"></div><div class="gauge"><div id="bEhp"></div></div></div>
      <div id="bEnemies"></div>
      <div id="bCmd"></div>
      <div class="bw" id="bMsg"><span id="bText"></span><i id="bNext"></i></div></div>`;
    // コマンドはメッセージ窓の上に大きなボタンで横一列（スマホで押しやすいように。選べるときだけ出す）
    sc.querySelector('#bStatus .nm').textContent = N;
    $('bHidden').classList.add('hide'); $('bEbox').classList.add('hide');

    let hp = this.HP_MAX, low = false, appleUsed = false, chocoUsed = false;
    const hpDraw = () => {
      $('bHpn').textContent = hp; $('bHp').style.width = (hp / this.HP_MAX * 100) + '%';
      $('bHp').classList.toggle('low', hp <= 50);
    };
    let s, ehp;
    const eDraw = () => { $('bEhp').style.width = Math.max(0, ehp / s.hp * 100) + '%'; };
    const say = async lines => {
      for (const l of [].concat(lines)) {
        $('bNext').classList.remove('on');
        await G._type($('bText'), G.fill(l));
        $('bNext').classList.add('on');
        await G.waitClick();
      }
      $('bNext').classList.remove('on');
    };
    const shake = () => { const b = $('battle'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); };
    const hitEnemy = () => document.querySelectorAll('#bEnemies img').forEach(e => { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); });
    const showEnemy = () => {
      $('bEname').textContent = s.name; $('bEbox').classList.remove('hide'); eDraw();
      $('bEnemies').innerHTML = s.imgs.map(n => `<img class="in" src="${IMG}${n}.webp" alt="">`).join('');
    };

    // コマンドを選ぶ（↑↓とEnter・スペース、クリック・タップ）
    let cur = 0;
    const cmdDraw = on => {
      $('bCmd').innerHTML = this.CMDS.map((c, i) => `<div class="cb${i === cur ? ' on' : ''}" data-i="${i}">${c}</div>`).join('');
      $('bCmd').classList.toggle('hide', !on);
    };
    const chooseCmd = () => new Promise(ok => {
      cmdDraw(true);
      const done = i => { document.removeEventListener('keydown', key, true); $('bCmd').onclick = null; Sound.se('se_01_decision'); cur = i; cmdDraw(false); ok(i); };
      const key = e => {
        const n = this.CMDS.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); cur = (cur + n - 1) % n; Sound.se('se_02_cursor'); cmdDraw(true); }
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); cur = (cur + 1) % n; Sound.se('se_02_cursor'); cmdDraw(true); }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); done(cur); }
      };
      document.addEventListener('keydown', key, true);
      $('bCmd').onmouseover = e => { const d = e.target.closest('[data-i]'); if (d && +d.dataset.i !== cur) { cur = +d.dataset.i; cmdDraw(true); } };
      $('bCmd').onclick = e => { const d = e.target.closest('[data-i]'); if (d) done(+d.dataset.i); };
    });

    cmdDraw(false); hpDraw();
    $('bText').textContent = '';
    Sound.stopBgm();
    Sound.bgm('bgm_04_battle', 1);   // 0.7倍は audio.js の BGM_TRIM で掛かる
    await G.fadeIn(600);

    // ---- バトル開始 ----
    await say(['〈名前〉は エプロンの ひもを きゅっと しめた！', 'カレーづくりが はじまった！']);
    // 持っている隠し味を並べる
    const icons = [['love', 'item_love.webp'], ['apple', 'item_apple.webp'], ['choco', 'item_chocolate.webp']].filter(([k]) => has[k]);
    if (icons.length) {
      $('bHidden').classList.remove('hide');
      const box = sc.querySelector('#bHidden .icons');
      for (const [, file] of icons) {
        const img = document.createElement('img'); img.src = IMG + file; img.className = 'pop';
        box.appendChild(img); Sound.se('se_04_popup'); await sleep(350);
      }
    }
    if (has.love) await say(['〈名前〉は はなうたまじりだ！', 'あいじょうが りょうりに そそがれた！', 'しょくざいたちの たいりょくが はんぶんに なった！']);

    // ---- 手順1〜7 ----
    for (let si = 0; si < this.STEPS.length; si++) {
      s = this.STEPS[si];
      ehp = has.love ? s.hp / 2 : s.hp;
      let hits = 0;   // この手順で何回目の攻撃か（攻撃の文を1回目・2回目…で変える）
      showEnemy();
      await say(s.appear);
      while (true) {
        const c = await chooseCmd();
        if (c === s.ok) {
          Sound.se(this.SE[c]); hitEnemy();
          ehp -= 10; eDraw();
          await say(['〈名前〉は ' + s.atk[Math.min(hits++, s.atk.length - 1)], s.name + 'に 10の ダメージ！']);
          if (s.apple && has.apple) {
            ehp -= 10; hitEnemy(); Sound.se('se_38_battle_damage'); eDraw();
            if (appleUsed) await say('かくしあじの りんごが きいている！ さらに 10の ダメージ！');
            else if (N === 'りんご') await say(['りんごは りんごを すりおろした！', '……なんだか ややこしい。', 'すりおろした りんごを にくに もみこんだ！', 'ぶたこまにくが やわらかく なった！ さらに 10の ダメージ！']);
            else await say(['〈名前〉は りんごを すりおろして にくに もみこんだ！', 'ぶたこまにくが やわらかく なった！ さらに 10の ダメージ！']);
            appleUsed = true;
          }
          if (s.choco && has.choco) {
            ehp -= 10; hitEnemy(); Sound.se('se_38_battle_damage'); eDraw();
            if (chocoUsed) await say('かくしあじの チョコが きいている！ さらに 10の ダメージ！');
            else await say(['〈名前〉は いたチョコを ひとかけ わりいれた！', 'ふかみと コクが うまれた！ さらに 10の ダメージ！']);
            chocoUsed = true;
          }
          if (ehp <= 0) {
            $('bEnemies').querySelectorAll('img').forEach(e => e.classList.add('out'));
            await sleep(400);
            await say(s.clear);
            break;
          }
        } else {
          Sound.se('se_10_incorrect');
          await say(['〈名前〉は ' + this.STEM[c] + 'とした！', 'しかし いまは その てじゅんじゃない！']);
        }
        // 敵の攻撃
        for (const [m, d] of s.eatk) {
          hp = Math.max(0, hp - d); Sound.se('se_38_battle_damage'); shake(); hpDraw();
          await say([m, `〈名前〉は ${d}の ダメージを うけた！`]);
          if (hp <= 0) break;
        }
        if (hp <= 0) {
          Sound.stopBgm(0.5); Sound.se('se_40_collapse');
          await say('〈名前〉は ちからが ぬけて その ばに へたりこんだ……');
          await G.fadeOut(800); sc.innerHTML = ''; sc.className = '';
          return 'badend2';
        }
        if (hp <= 50 && !low) { low = true; await say('〈名前〉は もう へとへとだ……'); }
      }
    }

    // ---- 勝ち ----
    $('bEbox').classList.add('hide');
    Sound.stopBgm(0.3); Sound.se('se_39_battle_victory');
    await say('カレーが かんせいした！');
    await G.fadeOut(800); sc.innerHTML = ''; sc.className = '';
    return 'good';
  },
};
