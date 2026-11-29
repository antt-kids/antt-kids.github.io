// ===== グッドエンド（ハッピーカレーエンド／カレーエンド）とスタッフロール =====
// シナリオ第3稿「グッドエンド」。声：vo_08_goodend_001〜049（「…………」だけの行は声なし）
// 戻り値：'title'（タイトルへ）／'retry'（カレーエンドの「やりなおす」）
const GoodEnd = {
  MOM: { type: 'D', cx: 640, bottom: 200 },   // お母さん（声だけ）の吹き出し：画面の上のまん中

  async run() {
    const R = 'rinngo', K = 'kou', O = 'ou', N = '〈名前〉', M = 'お母さん';
    const st = G.state, f = st.flags, it = st.items || {};
    const has = k => !!(f[k] || it[k]);
    const all3 = has('apple') && has('choco') && has('love');
    const happy = has('love');
    const v = n => 'vo_08_goodend_' + n;
    const rf = x => G.face(R, 'rinngo_nobag_' + x + '.webp');

    Sound.preload([['bgm', 'bgm_05_goodend'], ['se', 'se_32_pot_lid'], ['se', 'se_26_door_open'],
      ...['001', '002_inner', '003', '004', '005', '006', '007', '008', '009', '010'].map(n => ['voice', v(n)])]);

    // ---- コンロの上の鍋 ----
    G.resetView();
    $('screen').className = ''; $('screen').innerHTML = '';
    G.setTalk('bubble', Object.assign({}, BadEnd.BUBBLE, { mom: this.MOM }));
    G.bg('bg_living_evening.webp');
    G.show(R, 'rinngo_nobag_smile.webp', BadEnd.POS.rinngo);
    G.focus(null);
    Sound.stopBgm();
    Sound.bgm('bgm_05_goodend', 0.3);
    await G.fadeIn(800);
    await G.item(`<img class="beStill" src="${IMG}still_pot_lid.webp">`);
    await sleep(800);
    Sound.se('se_32_pot_lid');
    G.itemSwap(`<img class="beStill" src="${IMG}still_pot_open.webp"><div class="steam"><i></i><i></i><i></i></div>`);
    await sleep(700);
    await G.say(R, N, 'できた……！', v('001'), { at: 'rinngoLow' });
    await G.say(R, N, '（つやつやで、とろっとろ。\nいいにおい……！）', v('002_inner'), { at: 'rinngoLow' });
    await G.itemHide();

    Sound.preload(['011', '012', '013', '014', '015_inner', '016_inner', '017', '018', '019', '020', '021_inner', '022_inner',
      '024', '025', '026', '027', '028', '029', '030', '031_inner', '032', '033_inner', '034_inner'].map(n => ['voice', v(n)]));
    Sound.se('se_26_door_open'); await sleep(600);
    BadEnd.twins();
    await sleep(300);
    await G.say(K, 'こう', 'ただいまー！\n<ruby>腹<rt>はら</rt></ruby>へったー！', v('003'));
    await G.say(O, 'おう', 'カレーのにおいだぁ〜！', v('004'));
    await G.say(K, 'こう', 'マジでカレーじゃん！\nやったー！', v('005'));
    await G.say(R, N, '<ruby>手<rt>て</rt></ruby>、<ruby>洗<rt>あら</rt></ruby>ってきなさいよー', v('006'));
    await G.say([K, O], 'こう・おう', 'はーい！', v('007'));

    // 【暗転。少し時間がたつ】→ 家族5人の晩ごはん
    await G.fadeOut(700);
    $('bubble').classList.add('hide');
    const cap = document.createElement('div'); cap.id = 'geCaption';
    cap.innerHTML = 'お<ruby>父<rt>とう</rt></ruby>さんとお<ruby>母<rt>かあ</rt></ruby>さんも<ruby>帰<rt>かえ</rt></ruby>ってきて、<ruby>家族<rt>かぞく</rt></ruby>5<ruby>人<rt>にん</rt></ruby>の<ruby>晩<rt>ばん</rt></ruby>ごはん。';
    $('stage').appendChild(cap);
    await sleep(300); cap.classList.add('on');
    await G.waitClick();
    cap.remove();
    // 家族5人の食卓スチルを全画面表示し、会話はメッセージ窓で進める
    G.clearCharas();
    G.setTalk('window');
    G.bg('still_family_table.webp');
    await G.fadeIn(600);
    await sleep(400);
    await G.say(K, 'こう', 'うまっ！ ねえちゃん、\nこれうまい！', v('008'));
    await G.say(O, 'おう', 'おかわり〜！', v('009'));
    await G.say(R, N, 'はいはい、\nまだたくさんあるからね', v('010'));

    if (all3) {
      await G.say(K, 'こう', 'ねえちゃん、<ruby>今日<rt>きょう</rt></ruby>のカレー\nなんか<ruby>甘<rt>あま</rt></ruby>くない？', v('011'));
      await G.say(R, N, 'ねえちゃんの<ruby>愛情<rt>あいじょう</rt></ruby>が\n<ruby>入<rt>はい</rt></ruby>ってるからね！', v('012'));
      G.face(K, 'kou_unimpressed.webp');
      await G.say(K, 'こう', '……なんだそれ', v('013'));
      await G.say(O, 'おう', 'あまくておいしい〜', v('014'));
      await G.say(R, N, '（うそは<ruby>言<rt>い</rt></ruby>ってない。\nほんとに<ruby>入<rt>はい</rt></ruby>ってるもん、<ruby>愛情<rt>あいじょう</rt></ruby>）', v('015_inner'));
      await G.say(R, N, '（……<ruby>誰<rt>だれ</rt></ruby>への<ruby>愛情<rt>あいじょう</rt></ruby>かは、\nないしょだけど）', v('016_inner'));
      G.face(K, 'kou_base.webp');
    } else {
      await G.say(K, 'こう', 'ねえちゃん、また<ruby>作<rt>つく</rt></ruby>って！', v('017'));
      await G.say(O, 'おう', '<ruby>明日<rt>あした</rt></ruby>もカレーがいいなぁ〜', v('018'));
      rf('panic');
      await G.say(R, N, '<ruby>明日<rt>あした</rt></ruby>も！？', v('019'));
      rf('smile');
    }

    await G.say(null, M, '<ruby>食費<rt>しょくひ</rt></ruby>の<ruby>最後<rt>さいご</rt></ruby>の<ruby>日<rt>ひ</rt></ruby>なのに、カレーまで<ruby>作<rt>つく</rt></ruby>れたの？ よくやりくりしたわねえ', v('020'), { at: 'mom', focus: false });
    rf('panic');
    await G.say(R, N, '（ぎくっ）', v('021_inner'));
    rf('sad');
    await G.say(R, N, '（ほめられると、\n<ruby>胸<rt>むね</rt></ruby>が<ruby>痛<rt>いた</rt></ruby>い……）', v('022_inner'));
    await G.say(R, N, '…………', null);
    rf('base');
    await G.say(R, N, '……あのね、お<ruby>母<rt>かあ</rt></ruby>さん', v('024'));
    await G.say(R, N, '<ruby>実<rt>じつ</rt></ruby>は、<ruby>先週<rt>せんしゅう</rt></ruby>、<ruby>食費<rt>しょくひ</rt></ruby>から\n<ruby>少<rt>すこ</rt></ruby>しお<ruby>金<rt>かね</rt></ruby><ruby>借<rt>か</rt></ruby>りちゃったの', v('025'));
    await G.say(R, N, '<ruby>勝手<rt>かって</rt></ruby>にごめんね', v('026'));
    await G.say(null, M, '……そうだったの', v('027'), { at: 'mom', focus: false });
    await G.say(null, M, '<ruby>言<rt>い</rt></ruby>ってくれてありがとう。<ruby>次<rt>つぎ</rt></ruby>からは、<ruby>使<rt>つか</rt></ruby>う<ruby>前<rt>まえ</rt></ruby>に<ruby>相談<rt>そうだん</rt></ruby>してね', v('028'), { at: 'mom', focus: false });
    rf('sad');
    await G.say(R, N, 'うん。\nほんとにごめんなさい', v('029'));
    await G.say(null, M, 'でも、500<ruby>円<rt>えん</rt></ruby>で5<ruby>人分<rt>にんぶん</rt></ruby>のカレーなんて、\nたいしたものよ', v('030'), { at: 'mom', focus: false });
    rf('smile');
    await G.say(R, N, '（……<ruby>言<rt>い</rt></ruby>えてよかった）', v('031_inner'));
    if (st.money === 100) await G.say(R, N, 'これ、<ruby>残<rt>のこ</rt></ruby>った100<ruby>円<rt>えん</rt></ruby>。\nお<ruby>財布<rt>さいふ</rt></ruby>に<ruby>戻<rt>もど</rt></ruby>しておくね', v('032'));
    await G.say(R, N, '（500<ruby>円<rt>えん</rt></ruby>で、<ruby>家族<rt>かぞく</rt></ruby>5<ruby>人分<rt>にんぶん</rt></ruby>のカレー。\n……やりとげた）', v('033_inner'));
    await G.say(R, N, '（<ruby>明日<rt>あした</rt></ruby><ruby>食費<rt>しょくひ</rt></ruby>をもらったら、<ruby>今度<rt>こんど</rt></ruby>こそちゃんと<ruby>管理<rt>かんり</rt></ruby>しよう。ほんとに）', v('034_inner'));
    Sound.stopBgm(1.2);
    await G.fadeOut(1000);
    G.resetView(); $('walkMenu').classList.add('hide');

    // ---- 主人公の部屋（夜） ----
    return happy ? this.happyEnd() : this.curryEnd();
  },

  // ---------- スタッフロール（見本 staffroll_mock2.html のつくり。動画に曲が入っている） ----------
  SR: 'assets/video/',
  CREDITS: [
    ['ディレクター', 'のってぃ隊長<small>（AIなんでもつくり隊）</small>'],
    ['シナリオ', 'のってぃ隊長<span class="sep"></span>Claude'],
    ['キャラクターデザイン（<ruby>顔<rt>かお</rt></ruby>）', 'PixAI'],
    ['<ruby>立<rt>た</rt></ruby>ち<ruby>絵<rt>え</rt></ruby>', 'ChatGPT', '表情差分：Google Flow　／　八百屋のおじさん：Gemini'],
    ['<ruby>背景<rt>はいけい</rt></ruby>イラスト', 'Google Flow'],
    ['ドット<ruby>絵<rt>え</rt></ruby>', 'Gemini', 'キャラ・通り・カレーバトルの敵・アイテム'],
    ['<ruby>間違<rt>まちが</rt></ruby>い<ruby>探<rt>さが</rt></ruby>しの<ruby>絵<rt>え</rt></ruby>', 'Gemini'],
    ['スチル', 'ChatGPT<span class="sep"></span>Google Flow'],
    ['タイトル<ruby>画面<rt>がめん</rt></ruby>・ロゴ', 'ChatGPT'],
    ['じゃんけんの<ruby>手<rt>て</rt></ruby>', 'Google Flow'],
    ['スタッフロールのアニメーション', 'ChatGPT<span class="sep"></span>Google Flow'],
    ['UI・プログラミング', 'Claude'],
    ['ボイスディレクター', 'Antigravity'],
    ['ボイス', 'ElevenLabs'],
    ['<ruby>男<rt>おとこ</rt></ruby>の<ruby>子<rt>こ</rt></ruby>の<ruby>声<rt>こえ</rt></ruby>', 'おうのすけ隊員<small>（AIなんでもつくり隊）</small>', '※ElevenLabsのボイスクローンで作成'],
    ['エンディング<ruby>曲<rt>きょく</rt></ruby>『ハッピーカレーワルツ』', '<small><ruby>作詞<rt>さくし</rt></ruby></small> のってぃ隊長<span class="sep"></span><small><ruby>作曲<rt>さっきょく</rt></ruby></small> Google Flow'],
    ['BGM', 'Google Flow'],
    ['<ruby>写真<rt>しゃしん</rt></ruby>', '食品画像のそざい屋さん'],
    ['<ruby>効果音<rt>こうかおん</rt></ruby>', '効果音ラボ<span class="sep"></span>OtoLogic<small>（CC BY 4.0）</small>', 'https://otologic.jp/'],
    ['<ruby>効果音<rt>こうかおん</rt></ruby>', 'ポケットサウンド', 'https://pocket-se.info/'],
    ['<ruby>効果音<rt>こうかおん</rt></ruby>', 'On-Jin ～音人～', 'https://on-jin.com/　※音源の二次配布・無断利用禁止'],
    ['<ruby>効果音<rt>こうかおん</rt></ruby>', '無料効果音で遊ぼう！<small>（小森平）</small><span class="sep"></span>魔王魂'],
    ['<ruby>効果音<rt>こうかおん</rt></ruby>', "Springin' Sound Stock<span class=\"sep\"></span>みんなの創作支援サイト Ｔスタ"],
    ['フォント', 'Zen Old Mincho<span class="sep"></span>Dela Gothic One', 'Mochiy Pop One　／　DotGothic16'],
  ],
  staffroll(happy) {
    const FADE_START = 87.5, CREDIT_START = 9.0, CREDIT_END = 79.0, PROMO_END = 84.0;
    return new Promise(done => {
      const sc = $('screen');
      sc.className = 'on';
      sc.innerHTML = `<div id="sr"><video id="srV" src="${this.SR}staffroll_full.mp4" playsinline></video><div id="srCredits"></div>
        <div id="srWhite"></div>${happy ? `<div id="srEnd"><img src="${this.SR}happy_curry_end.png" alt="ハッピーカレーエンド"></div>` : ''}
        <div id="srPause">⏸ もういちどタップでつづき</div></div>`;
      const box = $('srCredits');
      const cards = this.CREDITS.map(([h, n, note]) => {
        const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = `<div class="head">${h}</div><div class="name">${n}</div>` + (note ? `<div class="note">${note}</div>` : '');
        box.appendChild(c); return c;
      });
      const promo = document.createElement('div'); promo.className = 'card';
      promo.innerHTML = `<div class="promo"><img src="${this.SR}antt_logo.png" alt="AIなんでもつくり隊"><div><div class="name">AIなんでもつくり隊</div><div class="note">https://antt-kids.github.io</div></div></div>`;
      box.appendChild(promo); cards.push(promo);
      const per = (CREDIT_END - CREDIT_START) / (cards.length - 1);
      const vd = $('srV');
      vd.volume = 1;
      let faded = false, shown = -1, finished = false;
      const show = i => { if (i === shown) return; if (shown >= 0) cards[shown].classList.remove('on'); if (i >= 0) cards[i].classList.add('on'); shown = i; };
      const finish = async () => {
        if (finished) return; finished = true;
        G._advance = null;
        if (happy) { await sleep(800); await G.waitClick(); }
        else await sleep(1500);
        await G.fadeOut(800);
        vd.pause(); sc.className = ''; sc.innerHTML = '';
        done();
      };
      // タップ（クリック）で一時停止／つづき。白いフェードが始まったあとは止めない
      const tapLoop = () => {
        G.waitClick().then(() => {
          if (finished) return;
          if (!faded && !vd.ended) {
            if (vd.paused) { vd.play(); $('srPause').classList.remove('on'); }
            else { vd.pause(); $('srPause').classList.add('on'); }
          }
          tapLoop();
        });
      };
      vd.addEventListener('timeupdate', () => {
        const t = vd.currentTime;
        const i = Math.floor((t - CREDIT_START) / per);
        if (t >= CREDIT_END && t < PROMO_END) show(cards.length - 1);
        else show(t >= CREDIT_START && t < CREDIT_END ? Math.min(i, cards.length - 2) : -1);
        if (!faded && t >= FADE_START) {
          faded = true; $('srWhite').classList.add('on');
          if (happy) setTimeout(() => $('srEnd') && $('srEnd').classList.add('on'), 2000);
        }
      });
      vd.addEventListener('ended', finish);
      vd.addEventListener('error', () => { G.toast('スタッフロールの動画が読めませんでした'); finish(); });
      G.fadeIn(600);
      vd.play().catch(() => {});
      tapLoop();
    });
  },

  // ---------- 主人公の部屋（夜）の共通の入り ----------
  async room(bgm) {
    G.resetView();
    $('screen').className = ''; $('screen').innerHTML = '';
    G.setTalk('window');
    $('walkMenu').classList.add('hide');
    G.bg('bg_bedroom_night.webp');
    Sound.bgm(bgm, 0.3);
    await G.fadeIn(800);
  },

  // スマホ（LINE）の画面。msgs に1つずつ足していく
  phone() {
    const p = document.createElement('div'); p.id = 'gePhone';
    p.innerHTML = `<div class="bezel"><div class="scr"><div class="notch"></div>
      <div class="st"><span>21:08</span><span>▮▮▮ 62%</span></div>
      <div class="bar">Jonathan</div><div class="log"></div></div></div>`;
    $('stage').appendChild(p);
    return {
      el: p,
      add(html) {
        const m = document.createElement('div'); m.className = 'm'; m.innerHTML = html;
        p.querySelector('.log').appendChild(m);
      },
    };
  },

  async happyEnd() {
    const R = 'rinngo', N = '〈名前〉', J = 'ジョナ';
    const v = n => 'vo_08_goodend_' + n;
    Sound.preload([['bgm', 'bgm_10_epilogue'], ['se', 'se_06_phone_notice'], ['se', 'se_07_phone_msg'], ['se', 'se_31_bed_bofu'],
      ...['035', '036', '037_inner', '038_echo', '039_inner', '041_inner', '042_inner', '043_inner', '044_echo', '046_inner'].map(n => ['voice', v(n)])]);
    await this.room('bgm_10_epilogue');
    await G.say(R, N, 'はあ〜……<ruby>今日<rt>きょう</rt></ruby>はいろいろあったなぁ', v('035'));
    Sound.se('se_06_phone_notice'); await sleep(700);
    await G.say(R, N, '……ん？', v('036'));
    const ph = this.phone();
    $('dim').classList.add('on');
    ph.add('約束の写真です。ご査収ください。');
    await sleep(300);
    await G.say(R, N, '（Jonathan……ジョナ！？）', v('037_inner'));
    await G.say(J, J, '<ruby>約束<rt>やくそく</rt></ruby>の<ruby>写真<rt>しゃしん</rt></ruby>です。ご<ruby>査収<rt>さしゅう</rt></ruby>ください。', v('038_echo'));
    await G.say(R, N, '（ご<ruby>査収<rt>さしゅう</rt></ruby>……！？ <ruby>仕事<rt>しごと</rt></ruby>のメールみたい）', v('039_inner'));
    Sound.se('se_07_phone_msg');
    ph.add(`<img src="${IMG}still_prince_photo.webp">`);
    await sleep(600);
    // 写真を大きく出す
    G.showMsg(false);
    const big = document.createElement('div'); big.id = 'gePhoto';
    big.innerHTML = `<img src="${IMG}still_prince_photo.webp">`;
    $('stage').appendChild(big);
    await sleep(50); big.classList.add('on');
    await G.waitClick();
    await G.say(R, N, '…………', null);
    await G.say(R, N, '（だ……<ruby>誰<rt>だれ</rt></ruby>……！？）', v('041_inner'));
    await G.say(R, N, '（いつもの<ruby>眼鏡<rt>めがね</rt></ruby>も、エプロンもない。<ruby>髪<rt>かみ</rt></ruby>も<ruby>下<rt>お</rt></ruby>ろしてる）', v('042_inner'));
    await G.say(R, N, '（<ruby>王子様<rt>おうじさま</rt></ruby>だ……<ruby>本物<rt>ほんもの</rt></ruby>の<ruby>王子様<rt>おうじさま</rt></ruby>が、カレー<ruby>持<rt>も</rt></ruby>ってる……！）', v('043_inner'));
    big.classList.remove('on'); await sleep(300); big.remove();
    Sound.se('se_07_phone_msg');
    ph.add('あまり、じっくり見ないでください');
    await sleep(300);
    await G.say(J, J, 'あまり、じっくり<ruby>見<rt>み</rt></ruby>ないでください', v('044_echo'));
    await G.say(R, N, '…………', null);
    await G.say(R, N, '（……<ruby>無理<rt>むり</rt></ruby>です）', v('046_inner'));
    // 【スマホを抱えてベッドに倒れこむ】→ スタッフロール → ハッピーカレーエンド → クリックでタイトルへ
    G.showMsg(false);
    ph.el.classList.add('fall');
    Sound.se('se_31_bed_bofu');
    const s = $('stage'); s.classList.remove('beShake'); void s.offsetWidth; s.classList.add('beShake');
    await sleep(1200);
    ph.el.remove(); $('dim').classList.remove('on');
    try { localStorage.setItem('curry_jona_title', '1'); } catch (e) {}
    Sound.stopBgm(1.2);
    await G.fadeOut(1000);
    G.resetView();
    await this.staffroll(true);
    return 'title';
  },

  async curryEnd() {
    const R = 'rinngo', N = '〈名前〉';
    const v = n => 'vo_08_goodend_' + n;
    Sound.preload([['bgm', 'bgm_12_currynight'], ...['047', '048_inner', '049_inner'].map(n => ['voice', v(n)])]);
    await this.room('bgm_12_currynight');
    await G.say(R, N, 'はあ〜……<ruby>今日<rt>きょう</rt></ruby>はいろいろあったなぁ', v('047'));
    await G.say(R, N, '（<ruby>王子様<rt>おうじさま</rt></ruby>のジョナ、<ruby>見<rt>み</rt></ruby>たかったなぁ……）', v('048_inner'));
    await G.say(R, N, '（……<ruby>次<rt>つぎ</rt></ruby>の<ruby>号<rt>ごう</rt></ruby>では、<ruby>絶対<rt>ぜったい</rt></ruby><ruby>勝<rt>か</rt></ruby>つ！）', v('049_inner'));
    G.showMsg(false);
    const sc = $('screen'); sc.className = 'on';
    sc.innerHTML = `<div id="geEnd" class="curry"><div class="t1">カレーエンド</div>
      <div class="hint">ヒント：ジョナとの<ruby>間違<rt>まちが</rt></ruby>い<ruby>探<rt>さが</rt></ruby>しに<ruby>勝<rt>か</rt></ruby>つと……？</div>
      <div class="btns"><div class="btn sel">やりなおす</div><div class="btn">タイトルへ</div></div></div>`;
    Sound.se('se_09_clear');
    await sleep(1600);
    const bs = [...sc.querySelectorAll('.btns .btn')];
    const r = await new Promise(ok => {
      let sel = 0;
      const set = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; bs.forEach((b, k) => b.classList.toggle('sel', k === i)); };
      const key = e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(sel ? 0 : 1); }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); finish(sel); }
      };
      const finish = i => { document.removeEventListener('keydown', key, true); Sound.se('se_01_decision'); ok(i === 0 ? 'retry' : 'title'); };
      bs.forEach((b, i) => { b.onmouseenter = () => set(i); b.addEventListener('click', e => { e.stopPropagation(); finish(i); }); });
      document.addEventListener('keydown', key, true);
    });
    Sound.stopBgm(0.6);
    await G.fadeOut(600);
    sc.className = ''; sc.innerHTML = '';
    G.resetView();
    return r;
  },
};
