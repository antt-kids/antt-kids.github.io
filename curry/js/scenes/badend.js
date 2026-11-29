// ===== ざんねんエンド1・2 =====
// シナリオ第3稿「バッドエンド1（材料不足）」「バッドエンド2（肉じゃが）」
// 声：vo_08_badend1_002〜017／vo_08_badend2_001〜020（「…………」だけの行は声なし）
// 双子が立ち絵で出る場面なので、窓ではなく吹き出し（リビングと同じ位置）
const BadEnd = {
  POS: {
    rinngo: { left: -60, top: 40, height: 900 },
    kou:    { right: 280, top: 310, height: 612 },
    ou:     { right: 0,   top: 312, height: 612 },
  },
  BUBBLE: {
    rinngo:    { type: 'L', left: 360, top: 90 },
    rinngoLow: { type: 'L', left: 360, top: 488, up: true },   // アイテム枠が出ているとき
    kou:       { type: 'D', cx: 828,  bottom: 300 },
    ou:        { type: 'D', cx: 1100, bottom: 300 },
    'kou+ou':  { type: 'D', cx: 965,  bottom: 300 },
  },

  async setup(voices) {
    Sound.preload([['bgm', 'bgm_06_badend'], ...voices.map(n => ['voice', n]),
      ...['se_26_door_open', 'se_27_fridge_open', 'se_28_cook_cut', 'se_29_cook_simmer', 'se_20_slip', 'se_21_fall_hyu', 'se_22_drop_boto', 'se_04_popup', 'se_43_zannen'].map(n => ['se', n])]);
    G.resetView();
    $('screen').className = ''; $('screen').innerHTML = '';
    $('props').style.display = '';
    G.setTalk('bubble', this.BUBBLE);
    G.bg('bg_living_evening.webp');
    G.show('rinngo', 'rinngo_nobag_sad.webp', this.POS.rinngo);
    G.focus(null);
    Sound.stopBgm();
  },
  twins(kou = 'kou_base', ou = 'ou_base') {
    G.show('kou', kou + '.webp', this.POS.kou);
    G.show('ou', ou + '.webp', this.POS.ou);
    for (const id of ['kou', 'ou']) { const e = G.charas[id]; e.classList.remove('beIn'); void e.offsetWidth; e.classList.add('beIn'); }
  },
  still(file) { return G.item(`<img class="beStill" src="${IMG}${file}">`); },

  // ---------- ざんねんエンド1（材料不足） ----------
  async one() {
    const R = 'rinngo', K = 'kou', O = 'ou', N = '〈名前〉';
    const v = n => 'vo_08_badend1_' + n;
    const rf = f => G.face(R, 'rinngo_nobag_' + f + '.webp');
    await this.setup(['002_inner', '003_inner', '004_inner', '005_inner', '006_inner', '007', '008', '011', '012', '013', '014', '015', '016_inner', '017_inner'].map(v));
    Sound.bgm('bgm_06_badend', 0.3);
    await G.fadeIn(800);

    await G.say(R, N, '…………', null);
    await G.say(R, N, '（<ruby>結局<rt>けっきょく</rt></ruby>、<ruby>買<rt>か</rt></ruby>えたのは\n<ruby>野菜<rt>やさい</rt></ruby>とお<ruby>肉<rt>にく</rt></ruby>だけ）', v('002_inner'));
    await G.say(R, N, '（カレールーがないと、\nカレーにならない……）', v('003_inner'));
    await G.say(R, N, '（<ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>に、<ruby>何<rt>なに</rt></ruby>か……）', v('004_inner'));
    Sound.se('se_27_fridge_open'); await sleep(700);
    rf('base');
    await G.say(R, N, '（<ruby>卵<rt>たまご</rt></ruby>が5<ruby>個<rt>こ</rt></ruby>と、みそ。）／（あと、<ruby>昨日<rt>きのう</rt></ruby>の<ruby>残<rt>のこ</rt></ruby>りの<ruby>漬物<rt>つけもの</rt></ruby>）', v('005_inner'));
    rf('smile');
    await G.say(R, N, '（……<ruby>豚汁<rt>とんじる</rt></ruby>なら、<ruby>作<rt>つく</rt></ruby>れる！）', v('006_inner'));

    // 【暗転。料理の音】→【玄関のドア】
    await G.fadeOut(600);
    Sound.se('se_28_cook_cut'); await sleep(1300);
    const sim = await Sound.se('se_29_cook_simmer'); await sleep(1800);
    sim && sim.stop(0.4);
    rf('base');
    await G.fadeIn(500);
    Sound.se('se_26_door_open'); await sleep(600);
    this.twins();
    await sleep(300);
    await G.say(K, 'こう', 'ただいまー！\n<ruby>腹<rt>はら</rt></ruby>へったー！', v('007'));
    await G.say(O, 'おう', 'カレーのにおい……\nしない……？', v('008'));

    // 【食卓に、豚汁と、卵かけごはんと、漬物】
    G.focus(null);
    await this.still('still_badend1.webp');
    await sleep(500);
    G.face(K, 'kou_pout.webp');
    await G.say(K, 'こう', '…………', null);
    G.face(O, 'ou_pout.webp');
    await G.say(O, 'おう', '…………', null);
    await G.itemHide();
    G.face(K, 'kou_angry.webp');
    await G.say([K, O], 'こう・おう', 'カレーって言ったじゃん！', v('011'));
    rf('panic');
    await G.say(R, N, 'ご、ごめん！\n<ruby>今日<rt>きょう</rt></ruby>はいろいろあって……！', v('012'));
    await G.say(K, 'こう', '<ruby>約束<rt>やくそく</rt></ruby>したのに！\n<ruby>絶対<rt>ぜったい</rt></ruby>って<ruby>言<rt>い</rt></ruby>ったのに！', v('013'));
    G.face(O, 'ou_crying.webp');
    await G.say(O, 'おう', 'ねえちゃんの\nうそつき〜……', v('014'));
    rf('sad');
    await G.say(R, N, 'うう……\nほんとにごめん……', v('015'));
    await G.say(R, N, '（<ruby>明日<rt>あした</rt></ruby><ruby>食費<rt>しょくひ</rt></ruby>をもらったら、\n<ruby>絶対<rt>ぜったい</rt></ruby>カレー<ruby>作<rt>つく</rt></ruby>るから……！）', v('016_inner'));
    await G.say(R, N, '（あと、もう<ruby>二度<rt>にど</rt></ruby>と\n<ruby>食費<rt>しょくひ</rt></ruby>には<ruby>手<rt>て</rt></ruby>をつけません……）', v('017_inner'));
    return this.card(1, '材料不足');
  },

  // ---------- ざんねんエンド2（肉じゃが） ----------
  async two() {
    const R = 'rinngo', K = 'kou', O = 'ou', N = '〈名前〉';
    const v = n => 'vo_08_badend2_' + n;
    const rf = f => G.face(R, 'rinngo_nobag_' + f + '.webp');
    await this.setup(['001_inner', '002', '003', '004_inner', '005', '007', '008', '009_inner', '010_inner', '011_inner', '012', '013', '014', '015', '018', '019_inner', '020_inner'].map(v));
    rf('freeze');
    Sound.bgm('bgm_06_badend', 0.3);
    await G.fadeIn(600);

    // 【画面が揺れる】
    const shake = () => { const s = $('stage'); s.classList.remove('beShake'); void s.offsetWidth; s.classList.add('beShake'); };
    shake(); await sleep(500);
    await G.say(R, N, '（つ、<ruby>疲<rt>つか</rt></ruby>れた。）／（でも、なんとか\n<ruby>煮込<rt>にこ</rt></ruby>むところまでは<ruby>来<rt>き</rt></ruby>た……！）', v('001_inner'));
    Sound.se('se_26_door_open'); await sleep(600);
    rf('base');
    this.twins();
    await sleep(300);
    await G.say(K, 'こう', 'ただいまー！\n<ruby>腹<rt>はら</rt></ruby>へったー！', v('002'));
    await G.say(O, 'おう', 'いいにおい〜', v('003'));
    await G.say(R, N, '（あとは、\nルーを<ruby>入<rt>い</rt></ruby>れるだけ……！）', v('004_inner'));

    // 【ルーを持ち上げる】→つるっ→ひゅ～→ボトッ
    G.focus(null);
    await G.item(`<img class="icon" src="${IMG}item_roux.webp">`);
    await sleep(500);
    Sound.se('se_20_slip');
    const f = $('itemFrame'); f.classList.add('beSlip');
    rf('panic');
    await G.say(R, N, 'あっ', v('005'), { at: 'rinngoLow' });
    Sound.se('se_21_fall_hyu');
    f.classList.add('beDrop');
    await sleep(900);
    Sound.se('se_22_drop_boto');
    shake();
    $('dim').classList.remove('on');
    f.classList.remove('show', 'beSlip', 'beDrop');
    await sleep(400);

    rf('freeze');
    await G.say(R, N, '…………', null);
    G.face(K, 'kou_disgusted.webp');
    await G.say(K, 'こう', 'うげー！\n<ruby>床<rt>ゆか</rt></ruby>に<ruby>落<rt>お</rt></ruby>ちた！', v('007'));
    G.face(O, 'ou_disappointed.webp');
    await G.say(O, 'おう', 'そんなんもう\n<ruby>食<rt>た</rt></ruby>べられないじゃん……', v('008'));
    rf('sad');
    await G.say(R, N, '（……<ruby>洗<rt>あら</rt></ruby>えばいけるかと<ruby>思<rt>おも</rt></ruby>ったけど、）／（<ruby>見<rt>み</rt></ruby>られちゃった<ruby>以上<rt>いじょう</rt></ruby>、<ruby>無理<rt>むり</rt></ruby>だ）', v('009_inner'));
    rf('base');
    await G.say(R, N, '（どうしよう。<ruby>鍋<rt>なべ</rt></ruby>の<ruby>中<rt>なか</rt></ruby>には、）／（じゃがいもと、にんじんと、\nたまねぎと、お<ruby>肉<rt>にく</rt></ruby>……）', v('010_inner'));
    await G.say(R, N, '（……しょうゆと、<ruby>砂糖<rt>さとう</rt></ruby>）', v('011_inner'));

    // 【暗転。煮込む音】→【食卓に、大皿の肉じゃが】
    await G.fadeOut(600);
    const sim = await Sound.se('se_29_cook_simmer'); await sleep(2000);
    sim && sim.stop(0.4);
    G.face(K, 'kou_pout.webp'); G.face(O, 'ou_pout.webp');
    await G.fadeIn(500);
    G.focus(null);
    await this.still('still_badend2.webp');
    await G.say(R, N, '……<ruby>肉<rt>にく</rt></ruby>じゃがです', v('012'), { at: 'rinngoLow' });
    await G.itemHide();
    await G.say(K, 'こう', 'ねえちゃんが\nルー<ruby>落<rt>お</rt></ruby>とすから……', v('013'));
    G.face(O, 'ou_disappointed.webp');
    await G.say(O, 'おう', 'カレーがよかったなぁ……', v('014'));
    rf('panic');
    await G.say(R, N, 'わかってるってば！', v('015'));

    // 【もぐもぐ】
    rf('base'); G.focus(null);
    for (const id of [K, O]) G.charas[id].classList.add('beChew');
    await sleep(1600);
    for (const id of [K, O]) G.charas[id].classList.remove('beChew');
    G.face(O, 'ou_base.webp');
    await G.say(O, 'おう', '…………', null);
    G.face(K, 'kou_unimpressed.webp');
    await G.say(K, 'こう', '…………', null);
    await G.say([K, O], 'こう・おう', '……おいしいけど！', v('018'));
    await G.say(R, N, '（<ruby>文句<rt>もんく</rt></ruby><ruby>言<rt>い</rt></ruby>いながら、\nおかわりしてる……）', v('019_inner'));
    await G.say(R, N, '（<ruby>明日<rt>あした</rt></ruby>こそは、\nカレーを<ruby>作<rt>つく</rt></ruby>ろう）', v('020_inner'));
    return this.card(2, '肉じゃが');
  },

  // ---------- 「ざんねんエンド」の表示とボタン ----------
  // 戻り値：'retry'（やりなおす）／'title'（タイトルへ）
  async card(n, sub) {
    G.focus(null);
    $('bubble').classList.add('hide'); $('walkMenu').classList.add('hide');
    const sc = $('screen');
    sc.className = 'on';
    sc.innerHTML = `<div id="beCard"><div class="tint"></div>
      <div class="box"><div class="t1">ざんねんエンド${n}</div><div class="t2">${sub}</div></div>
      <div class="drop" style="left:240px;top:230px"></div><div class="drop" style="left:1010px;top:250px;animation-delay:1.9s"></div>
      <div class="btns"><div class="btn sel">やりなおす</div><div class="btn">タイトルへ</div></div></div>`;
    const zse = Sound.se('se_43_zannen');
    await sleep(1600);   // ボタンが出るまで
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
    zse.then(h => h && h.stop(0.3));
    Sound.stopBgm(0.6);
    await G.fadeOut(600);
    sc.className = ''; sc.innerHTML = '';
    G.resetView();
    return r;
  },
};
