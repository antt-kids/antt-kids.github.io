// ===== 4. 肉屋と魚屋の通り =====
// シナリオ第3稿「4. 肉屋と魚屋の通り」
// 声：vo_04_butcher_001〜050
const Butcher = {
  SCALE: { rinngo: 0.30, sakana: 0.315, cat: 0.17 },
  AREA: { x0: 40, x1: 1240, y0: 428, y1: 462 },

  // opt.from：'janken'＝じゃんけんの直前から（自動セーブ・やりなおす用）
  async run(opt = {}) {
    const R = 'rinngo', O = 'obasan', N = '〈名前〉', OB = 'おばさん', SK = '魚屋の店員';
    const v = n => 'vo_04_butcher_' + n;
    const f = G.state.flags;
    const W = Walk;

    Sound.preload([
      ['bgm', 'bgm_03_shopping'], ['bgm', 'bgm_08_minigame'],
      ...['001', '002', '003_inner', '004_inner', '005', '006_inner', '007_inner',
          '008', '009', '011', '012', '013_inner', '014', '015', '016',
          '017_jan', '017_ken', '017_pon', '018', '019', '020', '021_inner', '022',
          '050_inner'].map(n => ['voice', v(n)]),
      ['voice', v('010') + (G.state.name !== 'りんご' ? '_noname' : '')],
    ]);

    $('screen').className = ''; $('screen').innerHTML = '';
    G.resetView();
    G.setTalk('window');
    G.bg('bg_street_butcher.webp');
    $('bg').classList.add('walkBg');
    $('props').innerHTML = `<img id="band" src="${IMG}band_street_butcher.webp"><div id="dots"></div>`;

    W.clear();
    const saveArea = W.AREA; W.AREA = this.AREA;
    const me = W.add(R, 'dot_rinngo.webp', this.SCALE.rinngo, 40, 448, 'right');

    // 猫と魚屋の店員（にらみ合い中）
    W.add('sakana', 'dot_sakana.webp', this.SCALE.sakana, 208, 428, 'left');
    W.add('cat', 'dot_cat.webp', this.SCALE.cat, 118, 430, 'right');

    if (f.gotPork) W.arrow(f.porkWin ? 'right' : 'left', true);
    else W.pin('butcher', 960, 275, '肉屋');

    G.showMoney(true);
    Sound.bgm('bgm_03_shopping', 0.3);
    await G.fadeIn(600);
    $('walkMenu').classList.remove('hide');

    // 立ち絵の切り替え用
    const POS = {
      rinngo: { left: -60, top: 155, height: 900 },
      obasan: { right: 20, top: 183, height: 667 },
    };
    const rf = face => G.face(R, 'rinngo_bag_' + face + '.webp');
    const of = face => G.face(O, 'obasan_' + face + '.webp');

    const toTalk = async () => {
      await G.fadeOut(300);
      $('props').style.display = 'none'; $('bg').classList.remove('walkBg');
      G.show(R, 'rinngo_bag_base.webp', POS.rinngo);
      await G.fadeIn(300);
    };
    const toWalk = async () => {
      await G.fadeOut(300);
      G.clearCharas(); $('props').style.display = ''; $('bg').classList.add('walkBg');
      G.showMsg(false);
      await G.fadeIn(300);
    };

    // 魚屋の店員
    const sakanaTalk = async () => {
      if (!f.sakanaTalked) {
        f.sakanaTalked = true;
        await G.say(R, N, 'こんにちは！ ……あの、<ruby>何<rt>なに</rt></ruby>してるんですか？', v('001'));
        await G.say(null, SK, '……しっ。<ruby>今<rt>いま</rt></ruby>、<ruby>目<rt>め</rt></ruby>をそらしたら<ruby>負<rt>ま</rt></ruby>けなんで', v('002'));
        await G.say(R, N, '（<ruby>猫<rt>ねこ</rt></ruby>とにらみ<ruby>合<rt>あ</rt></ruby>ってる……）', v('003_inner'));
        await G.say(R, N, '（……<ruby>邪魔<rt>じゃま</rt></ruby>しちゃ<ruby>悪<rt>わる</rt></ruby>いし、そーっと<ruby>離<rt>はな</rt></ruby>れよう）', v('004_inner'));
      } else {
        await G.say(null, SK, '……まだ<ruby>勝負中<rt>しょうぶちゅう</rt></ruby>です', v('005'));
      }
      G.showMsg(false);
    };

    // 猫
    const catTalk = async () => {
      await G.say(R, N, '（<ruby>店員<rt>てんいん</rt></ruby>さんから<ruby>一瞬<rt>いっしゅん</rt></ruby>も<ruby>目<rt>め</rt></ruby>をそらさない。すごい<ruby>集中力<rt>しゅうちゅうりょく</rt></ruby>）', v('006_inner'));
      G.showMsg(false);
    };

    // じゃんけんミニゲーム（2026-11-29 ルール変更：目押しをやめて、おばさんの手を見て勝つ手を選ぶ。ユーザー判断）
    // ・おばさんの出す手が先に真ん中に出る → 「じゃん、けん、ぽん！」と言い終わるまでに勝つ手を選ぶ（ユーザー判断）
    // ・掛け声は回ごとに速くなる（0.65→0.53→0.43秒おき）＝選べる時間も短くなる
    // ・あいこは、その回をやりなおし（声なし、文字だけ）。間に合わなければ負け
    const janken = async () => {
      G.showMsg(false);
      G.focus(null);
      Sound.bgm('bgm_08_minigame', 0.3);
      $('msgMenu').classList.add('hide');

      const H = { gu: 'janken_gu.webp', choki: 'janken_choki.webp', paa: 'janken_paa.webp' };
      const NAME = { gu: 'グー', choki: 'チョキ', paa: 'パー' };
      const ORDER = ['gu', 'choki', 'paa'];
      const beats = { gu: 'choki', choki: 'paa', paa: 'gu' };   // 左が右に勝つ
      const CALL = [650, 530, 430];   // 掛け声の間（ミリ秒）。850/700/560 から速くした（ユーザー「もっとはやくていい」）
      const GRACE = 450;              // 「ぽん！」のあと、ここまでに選べばセーフ
      // むずかしい（2026-11-29 ユーザー案）：おばさんの手を絵ではなく文で出す。掛け声の速さは同じ。
      // 文が出てから「じゃん」までは 0.5→1.0秒（ユーザー「ギリギリセーフくらい」）
      const RIDDLE = {
        gu: ['<ruby>英語<rt>えいご</rt></ruby>で rock（いわ）', '<ruby>石<rt>いし</rt></ruby>', 'ゆびは 0<ruby>本<rt>ほん</rt></ruby>'],
        choki: ['<ruby>人差<rt>ひとさ</rt></ruby>し<ruby>指<rt>ゆび</rt></ruby>と<ruby>中指<rt>なかゆび</rt></ruby>だけ', '<ruby>英語<rt>えいご</rt></ruby>で scissors（はさみ）', 'はさみ', 'ゆびは 2<ruby>本<rt>ほん</rt></ruby>'],
        paa: ['グーでもなく、チョキでもない', '<ruby>英語<rt>えいご</rt></ruby>で paper（かみ）', '<ruby>紙<rt>かみ</rt></ruby>', 'ゆびは 5<ruby>本<rt>ほん</rt></ruby>', 'ゆびを ぜんぶ <ruby>広<rt>ひろ</rt></ruby>げる'],
      };
      let hard = false;

      // 勝負のあいだは、ふたりをバストアップ（顔の大きさをそろえる。ユーザーOK）
      const keep = { r: G.charas[R] && G.charas[R].style.cssText, o: G.charas[O] && G.charas[O].style.cssText };
      if (G.charas[R]) G.charas[R].style.cssText = 'left:-150px;top:70px;height:1200px';
      if (G.charas[O]) G.charas[O].style.cssText = 'right:-130px;top:100px;height:890px';

      const ui = document.createElement('div');
      ui.id = 'janken';
      ui.innerHTML = `
        <div id="jCall"><span>じゃん、</span><span>けん、</span><span>ぽん！</span></div>
        <div class="jHand" id="jHer" data-l="おばさんの手"><img></div>
        <div id="jRiddle"></div>
        <div class="jHand" id="jMe" data-l="あなたの手"><img></div>
        <div id="jAiko">あいこ！</div>
        <div class="jWins" id="jWMe"><i></i><i></i></div>
        <div class="jWins" id="jWHer"><i></i><i></i></div>
        <div id="jTime"><div></div></div>
        <div id="jPick">${ORDER.map(k => `<div class="jp" data-k="${k}"><img src="${IMG}${H[k]}"><span>${NAME[k]}</span></div>`).join('')}</div>
        <div id="jRule"><div class="box">
          <h2>じゃんけん<ruby>勝負<rt>しょうぶ</rt></ruby>！</h2>
          まんなかに、おばさんの<ruby>出<rt>だ</rt></ruby>す<ruby>手<rt>て</rt></ruby>が<ruby>出<rt>で</rt></ruby>るよ。<br>
          おばさんが「じゃん、けん、ぽん！」と<ruby>言<rt>い</rt></ruby>い<ruby>終<rt>お</rt></ruby>わるまでに、<ruby>勝<rt>か</rt></ruby>つ<ruby>手<rt>て</rt></ruby>をえらぼう！
          <div id="jSample">
            <span><img src="${IMG}${H.gu}">に<ruby>勝<rt>か</rt></ruby>つのは<img src="${IMG}${H.paa}"></span>
            <span><img src="${IMG}${H.choki}">に<ruby>勝<rt>か</rt></ruby>つのは<img src="${IMG}${H.gu}"></span>
            <span><img src="${IMG}${H.paa}">に<ruby>勝<rt>か</rt></ruby>つのは<img src="${IMG}${H.choki}"></span>
          </div>
          あいこは、もういちど。<ruby>間<rt>ま</rt></ruby>に<ruby>合<rt>あ</rt></ruby>わないと<ruby>負<rt>ま</rt></ruby>け。<ruby>先<rt>さき</rt></ruby>に2<ruby>回<rt>かい</rt></ruby><ruby>勝<rt>か</rt></ruby>ったほうの<ruby>勝<rt>か</rt></ruby>ち！<br>
          <small>パソコンは ←→ でえらんで、スペースキーかEnterキーでも<ruby>出<rt>だ</rt></ruby>せます</small>
          <div class="jLvNote">むずかしい：おばさんの<ruby>手<rt>て</rt></ruby>が、<ruby>絵<rt>え</rt></ruby>ではなく<ruby>文<rt>ぶん</rt></ruby>で<ruby>出<rt>で</rt></ruby>るよ</div>
          <div class="jLv"><div class="btn sel" data-lv="0">かんたん</div><div class="btn hard" data-lv="1">むずかしい</div></div>
        </div></div>`;
      $('stage').appendChild(ui);
      Sound.se('se_04_popup');

      // ルール説明を閉じるまで待つ
      // かんたん／むずかしいのボタンで始める（ミニゲームごとに選ぶ。ユーザー判断）
      await new Promise(ok => {
        const bs = [...ui.querySelectorAll('.jLv .btn')];
        let sel = 0;
        const set = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; bs.forEach((b, k) => b.classList.toggle('sel', k === i)); };
        const go = i => {
          document.removeEventListener('keydown', kd, true);
          hard = i === 1;
          Sound.se('se_01_decision');
          $('jRule').remove();
          ok();
        };
        const kd = e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); set(1 - sel); }
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); go(sel); }
        };
        document.addEventListener('keydown', kd, true);
        bs.forEach((b, i) => { b.onmouseenter = () => set(i); b.addEventListener('click', e => { e.stopPropagation(); go(i); }); });
      });

      const picks = [...ui.querySelectorAll('.jp')];
      const spans = ui.querySelectorAll('#jCall span');
      let round = 0, meW = 0, herW = 0;
      while (meW < 2 && herW < 2) {
        of('base'); rf('base');
        $('jMe').classList.add('show', 'q'); $('jHer').classList.remove('show');   // あなたの手は、選ぶまで「？」
        picks.forEach(p => p.classList.remove('sel', 'on', 'win'));
        $('jPick').classList.remove('on');
        $('jTime').classList.remove('on');
        spans.forEach(s => s.classList.remove('on'));

        if (round > 0) await G.say(O, OB, '<ruby>次<rt>つぎ</rt></ruby>はもっと<ruby>速<rt>はや</rt></ruby>くいくわよ〜！', v('022'));
        G.showMsg(false);

        const gap = CALL[Math.min(round, 2)];
        // 1回分（あいこならくり返す）。戻り値：'win'／'lose'／'late'
        let result;
        while (true) {
          spans.forEach(s => s.classList.remove('on'));
          $('jMe').classList.add('show', 'q'); $('jHer').classList.remove('show');
          picks.forEach(p => p.classList.remove('sel', 'win'));
          const hers = ORDER[Math.floor(Math.random() * 3)];
          $('jHer').querySelector('img').src = IMG + H[hers];
          $('jHer').classList.toggle('q', hard);   // むずかしいは、選ぶまで「？」で、文だけ出す
          $('jRiddle').classList.remove('on');
          // おばさんの手を先に見せて、すぐ掛け声。言い終わるまでに選ぶ
          await sleep(300);
          $('jHer').classList.add('show');
          if (hard) {
            const L = RIDDLE[hers];
            $('jRiddle').innerHTML = L[Math.floor(Math.random() * L.length)];
            $('jRiddle').classList.add('on');
          }
          Sound.se('se_04_popup');
          $('jPick').classList.add('on');
          await sleep(hard ? 1000 : 500);

          const LIMIT = gap * 2 + GRACE;   // 「じゃん」から「ぽん！」のあと少しまで
          const mine = await new Promise(done => {
            let sel = 1, live = true, chosen = undefined;
            const bar = $('jTime').firstElementChild;
            $('jTime').classList.add('on');
            const t0 = performance.now();
            const set = i => { if (chosen !== undefined) return; sel = i; picks.forEach((p, k) => p.classList.toggle('sel', k === i)); };
            const timers = [];
            // 掛け声（選んだあとも「ぽん！」まで言う）
            const parts = ['017_jan', '017_ken', '017_pon'];
            [0, gap, gap * 2].forEach((ms, i) => timers.push(setTimeout(() => { spans[i].classList.add('on'); Sound.voice(v(parts[i])); }, ms)));
            const finish = () => {
              live = false;
              cancelAnimationFrame(raf);
              document.removeEventListener('keydown', kd, true);
              picks.forEach(p => { p.onclick = null; p.onmouseenter = null; });
              $('jTime').classList.remove('on');
              done(chosen === undefined ? null : chosen);
            };
            const pick = k => {
              if (!live || chosen !== undefined) return;
              chosen = k;
              picks.forEach(p => p.classList.toggle('sel', p.dataset.k === k));
              Sound.se('se_14_janken_stop');
              // 「ぽん！」を言い終わるのを待ってから出す
              const wait = Math.max(0, gap * 2 + 250 - (performance.now() - t0));
              timers.push(setTimeout(finish, wait));
            };
            const kd = e => {
              if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); if (chosen === undefined) { Sound.se('se_02_cursor'); set((sel + 2) % 3); } }
              if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); if (chosen === undefined) { Sound.se('se_02_cursor'); set((sel + 1) % 3); } }
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); pick(ORDER[sel]); }
            };
            picks.forEach((p, i) => {
              p.onmouseenter = () => set(i);
              p.onclick = e => { e.stopPropagation(); pick(ORDER[i]); };
            });
            let raf = 0;
            const frame = now => {
              const left = Math.max(0, 1 - (now - t0) / LIMIT);
              if (chosen === undefined) { bar.style.width = (left * 100) + '%'; bar.classList.toggle('low', left < 0.34); }
              if (live) raf = requestAnimationFrame(frame);
            };
            raf = requestAnimationFrame(frame);
            timers.push(setTimeout(() => { if (chosen === undefined) finish(); }, LIMIT));
            document.addEventListener('keydown', kd, true);
            set(1);
          });
          picks.forEach(p => p.classList.remove('sel'));
          $('jHer').classList.remove('q');   // 答え合わせで、おばさんの手を絵で見せる

          if (mine === null) { result = 'late'; break; }
          $('jMe').querySelector('img').src = IMG + H[mine];
          $('jMe').classList.remove('q');
          picks[ORDER.indexOf(mine)].classList.add('win');
          if (mine === hers) {
            // あいこ：その回をやりなおし
            await sleep(500);
            const a = $('jAiko'); a.classList.remove('on'); void a.offsetWidth; a.classList.add('on');
            await sleep(1200);
            a.classList.remove('on');
            continue;
          }
          result = beats[mine] === hers ? 'win' : 'lose';
          break;
        }
        $('jPick').classList.remove('on');
        await sleep(400);

        if (result === 'win') {
          meW++;
          $('jWMe').children[meW - 1].classList.add('on');
          Sound.se('se_08_correct');
          of('frustrated');
          if (meW === 1) await G.say(O, OB, 'きいいっ！ くやしい〜！', v('018'));
          else await G.say(O, OB, 'あらやだ、また<ruby>負<rt>ま</rt></ruby>けちゃった！', v('019'));
        } else {
          herW++;
          $('jWHer').children[herW - 1].classList.add('on');
          Sound.se('se_10_incorrect');
          of('smug');
          if (result === 'late') await G.say(R, N, '（し、しまった……<ruby>迷<rt>まよ</rt></ruby>ってたら<ruby>出<rt>だ</rt></ruby>しおくれた……！）', v('021_inner'));
          else await G.say(O, OB, 'おほほほ！ おばさんの<ruby>勝<rt>か</rt></ruby>ちね！', v('020'));
        }
        round++;
      }

      ui.remove();
      G.showMsg(false);
      if (G.charas[R]) G.charas[R].style.cssText = keep.r;   // 会話の大きさにもどす
      if (G.charas[O]) G.charas[O].style.cssText = keep.o;
      $('msgMenu').classList.remove('hide');
      Sound.bgm('bgm_03_shopping', 0.3);
      return meW >= 2;
    };

    // 肉屋イベント
    const butcherTalk = async () => {
      if (f.gotPork) {
        if (!f.porkWin) await G.say(R, N, '（ルーが……<ruby>買<rt>か</rt></ruby>えない……）', v('048_inner'));
        else await G.say(R, N, '（……あ、そうだ、カレールー！ ナガノ<ruby>商店<rt>しょうてん</rt></ruby>で<ruby>買<rt>か</rt></ruby>わなきゃ）', v('038_inner'));
        G.showMsg(false);
        return;
      }

      await toTalk();
      await G.say(R, N, '（あった、<ruby>特売<rt>とくばい</rt></ruby>の<ruby>豚<rt>ぶた</rt></ruby>こま！ <ruby>最後<rt>さいご</rt></ruby>の1パック！）', v('007_inner'));
      G.showMsg(false);
      await G.item(`<img class="pointing" src="${IMG}butakoma_pointing.webp">`);
      G.show(O, 'obasan_base.webp', POS.obasan);
      await G.say(O, OB, 'あら', v('008'));
      rf('surprise');
      await G.say(R, N, 'あっ', v('009'));
      G.showMsg(false);
      await G.itemHide();

      await G.say(O, OB, 'あらあら、〈名前〉ちゃんじゃない！ <ruby>久<rt>ひさ</rt></ruby>しぶりねえ、<ruby>元気<rt>げんき</rt></ruby>？ <ruby>大学<rt>だいがく</rt></ruby>どう？', v('010'), { noname: true });
      await G.say(O, OB, 'あ、ちょっと<ruby>待<rt>ま</rt></ruby>って、その<ruby>豚<rt>ぶた</rt></ruby>こま、おばさんも<ruby>狙<rt>ねら</rt></ruby>ってたのよ〜', v('011'));
      rf('panic');
      await G.say(R, N, 'こ、こんにちは！ <ruby>私<rt>わたし</rt></ruby>も、どうしてもこれがほしくて……', v('012'));
      await G.say(R, N, '（<ruby>特売<rt>とくばい</rt></ruby>なら100<ruby>円<rt>えん</rt></ruby>、<ruby>定価<rt>ていか</rt></ruby>だと300<ruby>円<rt>えん</rt></ruby>。この<ruby>差<rt>さ</rt></ruby>は<ruby>大<rt>おお</rt></ruby>きすぎる！ <ruby>絶対<rt>ぜったい</rt></ruby>に<ruby>譲<rt>ゆず</rt></ruby>れない！）', v('013_inner'));
      await G.say(O, OB, '<ruby>困<rt>こま</rt></ruby>ったわねえ。じゃあ、ここは<ruby>公平<rt>こうへい</rt></ruby>にじゃんけんで<ruby>決<rt>き</rt></ruby>めましょ！', v('014'));
      await G.say(O, OB, '3<ruby>回勝負<rt>かいしょうぶ</rt></ruby>、<ruby>先<rt>さき</rt></ruby>に2<ruby>回<rt>かい</rt></ruby><ruby>勝<rt>か</rt></ruby>ったほうがこの<ruby>豚<rt>ぶた</rt></ruby>こまをいただく！ いいわね？', v('015'));
      rf('base');
      await G.say(R, N, '……<ruby>望<rt>のぞ</rt></ruby>むところです！', v('016'));
      return jankenPart();
    };

    // じゃんけんから先（自動セーブはここ）
    const jankenPart = async () => {
      Save.auto('janken');
      const win = await janken();
      f.porkWin = win;
      f.gotPork = true;
      W.unpin('butcher');
      G.state.items = G.state.items || {}; G.state.items.pork = true;

      if (win) {
        of('frustrated');
        await G.say(O, OB, 'あああ〜ん！ <ruby>負<rt>ま</rt></ruby>けちゃった〜！ もう、〈名前〉ちゃん<ruby>強<rt>つよ</rt></ruby>いんだから！', v('023'), { noname: true });
        rf('smile');
        await G.say(R, N, 'やった……！ <ruby>勝<rt>か</rt></ruby>ったー！', v('024'));
        G.showMsg(false);
        Sound.se('se_24_register'); await sleep(700);
        await G.itemGet('item_pork.webp', '<ruby>豚<rt>ぶた</rt></ruby>こま（300g）', 100);

        of('base'); rf('base');
        await G.say(O, OB, 'いいのいいの、おばさんはお<ruby>魚<rt>さかな</rt></ruby>にするわ。……あ、そういえば！', v('025'));
        await G.say(O, OB, '〈名前〉ちゃんとこの<ruby>大学<rt>だいがく</rt></ruby>の<ruby>文化祭<rt>ぶんかさい</rt></ruby>、<ruby>娘<rt>むすめ</rt></ruby>が<ruby>行<rt>い</rt></ruby>ったみたいなんだけど', v('026'), { noname: true });
        await G.say(O, OB, 'ナガノさんとこのほら、ジョナくんだっけ？ <ruby>下宿<rt>げしゅく</rt></ruby>してる<ruby>男<rt>おとこ</rt></ruby>の<ruby>子<rt>こ</rt></ruby>', v('027'));
        await G.say(O, OB, 'あの<ruby>子<rt>こ</rt></ruby>が<ruby>王子様<rt>おうじさま</rt></ruby>の<ruby>格好<rt>かっこう</rt></ruby>してカレー<ruby>売<rt>う</rt></ruby>ってたんだって！ <ruby>私<rt>わたし</rt></ruby>も<ruby>行<rt>い</rt></ruby>けばよかったわぁ', v('028'));
        rf('surprise');
        await G.say(R, N, 'お、<ruby>王子様<rt>おうじさま</rt></ruby>……！？', v('029'));
        await G.say(R, N, '（ジョナが……あのジョナが、<ruby>王子様<rt>おうじさま</rt></ruby>の<ruby>格好<rt>かっこう</rt></ruby>……！？）', v('030_inner'));
        await G.say(R, N, '（<ruby>大学<rt>だいがく</rt></ruby>じゃいつも<ruby>人<rt>ひと</rt></ruby>に<ruby>囲<rt>かこ</rt></ruby>まれてて、<ruby>私<rt>わたし</rt></ruby>なんか<ruby>近<rt>ちか</rt></ruby>づくこともできないけど）', v('031_inner'));
        await G.say(R, N, '（ナガノ<ruby>商店<rt>しょうてん</rt></ruby>で、エプロンつけて<ruby>店番<rt>みせばん</rt></ruby>してる、あのジョナが……！）', v('032_inner'));
        G.showMsg(false);
        Sound.se('se_16_jona_sparkle');
        await G.item(`<img class="prince" src="${IMG}prince_silhouette.webp">`);
        await G.say(R, N, '（<ruby>見<rt>み</rt></ruby>たかった……！ <ruby>見<rt>み</rt></ruby>たかったよぉぉ……！）', v('033_inner'));
        G.showMsg(false);
        await G.itemHide();

        await G.say(O, OB, '<ruby>娘<rt>むすめ</rt></ruby>がね、すっごい<ruby>行列<rt>ぎょうれつ</rt></ruby>だったって。<ruby>写真<rt>しゃしん</rt></ruby><ruby>撮<rt>と</rt></ruby>ろうとしても、みんなスマホ<ruby>構<rt>かま</rt></ruby>えてて<ruby>見<rt>み</rt></ruby>えなかったみたいよ〜', v('034'));
        await G.say(O, OB, 'あらやだ、もうこんな<ruby>時間<rt>じかん</rt></ruby>！ じゃあね〜！', v('035'));
        G.hideChara(O);
        rf('base');
        await G.say(R, N, '（<ruby>行<rt>い</rt></ruby>っちゃった。<ruby>嵐<rt>あらし</rt></ruby>みたいな<ruby>人<rt>ひと</rt></ruby>だ……）', v('036_inner'));
        rf('sad');
        await G.say(R, N, '（だめだ、<ruby>悔<rt>くや</rt></ruby>しさが<ruby>倍<rt>ばい</rt></ruby>になった）', v('037_inner'));
        rf('base');
        await G.say(R, N, '（……あ、そうだ、カレールー！ ナガノ<ruby>商店<rt>しょうてん</rt></ruby>で<ruby>買<rt>か</rt></ruby>わなきゃ）', v('038_inner'));
        await G.say(R, N, '（ジョナ、<ruby>今日<rt>きょう</rt></ruby>お<ruby>店<rt>みせ</rt></ruby>にいるかな）', v('039_inner'));
        await toWalk();
        W.arrow('right', true);
        Save.enter('butcher');   // このあとの手動セーブは、豚こまを買ったあとの肉屋の通りから
      } else {
        of('smug');
        Sound.se('se_11_janken_lose_final');
        await G.say(O, OB, 'おほほほ！ おばさんの<ruby>勝<rt>か</rt></ruby>ち〜！ ごめんなさいねえ、〈名前〉ちゃん！', v('040'), { noname: true });
        G.hideChara(O);
        rf('sad');
        await G.say(R, N, '…………', null);
        await G.say(R, N, '（<ruby>負<rt>ま</rt></ruby>けた。でも、お<ruby>肉<rt>にく</rt></ruby>がないとカレーにならない）', v('042_inner'));
        await G.say(R, N, 'すみません、<ruby>豚<rt>ぶた</rt></ruby>こまを300グラムください……', v('043'));
        G.showMsg(false);
        Sound.se('se_24_register'); await sleep(700);
        await G.itemGet('item_pork.webp', '<ruby>豚<rt>ぶた</rt></ruby>こま（300g）', 300);

        await G.say(R, N, '（グラム100<ruby>円<rt>えん</rt></ruby>で、300グラム。300<ruby>円<rt>えん</rt></ruby>……）', v('044_inner'));
        if (G.state.money >= 100) {
          await G.say(R, N, `（えーっと、<ruby>残<rt>のこ</rt></ruby>りは${G.state.money}<ruby>円<rt>えん</rt></ruby>で）`, v('045_100_inner'));
        } else {
          await G.say(R, N, '（えーっと、<ruby>残<rt>のこ</rt></ruby>りはぜろえんで）', v('045_000_inner'));
        }
        await G.say(R, N, '（カレールーって、たしか200<ruby>円<rt>えん</rt></ruby>……）', v('046_inner'));
        rf('freeze');
        await G.say(R, N, '…………', null);
        await G.say(R, N, '（ルーが……<ruby>買<rt>か</rt></ruby>えない……）', v('048_inner'));
        rf('sad');
        await G.say(R, N, '（……<ruby>帰<rt>かえ</rt></ruby>ろう）', v('049_inner'));
        Sound.stopBgm(0.8);
        await G.fadeOut(800);
        G.clearCharas(); G.showMsg(false); $('props').style.display = '';
        exitSide = 'left';
        return true;
      }
    };

    let exitSide = 'right';
    // じゃんけんの直前から始めるとき
    let skipWalk = false;
    if (opt.from === 'janken') {
      me.x = 960; me.y = 432; me.dir = 'up'; W.draw(me);
      W.unpin('butcher');
      $('walkMenu').classList.add('hide');
      await toTalk();
      G.show(O, 'obasan_base.webp', POS.obasan);
      skipWalk = (await jankenPart()) === true;   // 負けたら そのまま ざんねんエンド1へ
      $('walkMenu').classList.remove('hide');
    }
    if (!skipWalk) await W.control(me, {
      people: () => [
        { id: 'sakana', onTalk: sakanaTalk },
        { id: 'cat', onTalk: catTalk },
        { box: { x0: 840, x1: 1080, y0: 330, y1: 430 }, at: { x: 960, y: 432 }, near: 70, face: 'up', onTalk: butcherTalk },
      ],
      onEdge: async side => {
        if (!f.gotPork) {
          await G.say(R, N, '（お<ruby>肉<rt>にく</rt></ruby>を<ruby>買<rt>か</rt></ruby>わなきゃ。<ruby>特売<rt>とくばい</rt></ruby>の<ruby>豚<rt>ぶた</rt></ruby>こま、まだ<ruby>残<rt>のこ</rt></ruby>ってるかな）', v('050_inner'));
          G.showMsg(false);
          await W.walkTo(me, me.x + (side === 'right' ? -40 : 40), me.y);
          return false;
        }
        if (f.porkWin && side === 'right') { exitSide = 'right'; return true; }
        if (!f.porkWin && side === 'left') { exitSide = 'left'; return true; }
        if (!f.porkWin) await G.say(R, N, '（……<ruby>帰<rt>かえ</rt></ruby>ろう）', v('049_inner'));
        else await G.say(R, N, '（……あ、そうだ、カレールー！ ナガノ<ruby>商店<rt>しょうてん</rt></ruby>で<ruby>買<rt>か</rt></ruby>わなきゃ）', v('038_inner'));
        G.showMsg(false);
        await W.walkTo(me, me.x + (side === 'right' ? -40 : 40), me.y);
        return false;
      },
    });

    if (exitSide === 'right') {
      await W.walkTo(me, 1320, me.y);
      W.arrow('right', false);
      Sound.stopBgm(0.8);
      await G.fadeOut(800);
      $('bg').classList.remove('walkBg');
    }
    W.clear(); W.AREA = saveArea;
    return exitSide === 'right' ? 'next' : 'badend1';
  },
};
