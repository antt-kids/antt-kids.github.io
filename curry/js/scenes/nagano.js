// ===== 5. おばあさんとナガノ商店の通り =====
// シナリオ第3稿「5. おばあさんとナガノ商店の通り」
// 声：vo_05_nagano_001〜099
const Nagano = {
  SCALE: { rinngo: 0.30, obaasan: 0.275, nagano: 0.24 },
  AREA: { x0: 40, x1: 1240, y0: 428, y1: 462 },

  // opt.from：'spot'＝間違い探しの直前から（自動セーブ・やりなおす用）
  async run(opt = {}) {
    const R = 'rinngo', J = 'jona', NG = 'nagano';
    const SPOT = opt.from === 'spot';
    let hard = false;   // 間違い探しの むずかしい
    const N = '〈名前〉', OB = 'おばあさん', NS = 'ナガノさん', JN = 'ジョナ';
    const v = n => 'vo_05_nagano_' + n;
    const f = G.state.flags;
    const W = Walk;

    Sound.preload([
      ['bgm', 'bgm_03_shopping'], ['bgm', 'bgm_08_minigame'], ['bgm', 'bgm_09_jona'],
      ...['001_inner', '002', '003', '004', '005', '006', '007', '008', '009_inner', '010',
          '011', '013', '014', '015', '016_inner', '017_inner', '019', '020_inner', '022',
          '024', '025', '026'].map(n => ['voice', v(n)]),
    ]);

    $('screen').className = ''; $('screen').innerHTML = '';
    if (!SPOT) {
      G.resetView();
      G.setTalk('window');
      G.bg('bg_street_nagano.webp');
      $('bg').classList.add('walkBg');
      $('props').innerHTML = `<img id="band" src="${IMG}band_street_nagano.webp"><div id="dots"></div>`;

      W.clear();
      const saveArea = W.AREA; W.AREA = this.AREA;
      const me = W.add(R, 'dot_rinngo.webp', this.SCALE.rinngo, 40, 448, 'right');
      const oba = f.helpedObaasan ? null : W.add('obaasan', 'dot_obaasan.webp', this.SCALE.obaasan, 520, 440, 'left');
      W.add('nagano', 'dot_nagano_bench.webp', this.SCALE.nagano, 1210, 428, 'down');
      W.pin('nagano', 1125, 235, 'ナガノ商店');

      // おばあさんを通りでうろうろさせる（少し歩いては立ち止まる）
      let obaDir = -1, obaPause = false, obaAlive = !!oba;
      if (oba) {
        let last = performance.now(), phase = 1.4, walking = true;
        const wander = now => {
          if (!obaAlive || f.helpedObaasan) return;
          const dt = Math.min(0.05, (now - last) / 1000); last = now;
          if (!obaPause) {
            phase -= dt;
            if (phase <= 0) {
              walking = !walking;
              phase = walking ? 1.4 : 1.1;
              if (walking && (oba.x <= 455 || oba.x >= 585)) obaDir = oba.x <= 455 ? 1 : -1;
            }
            if (walking) {
              oba.x += obaDir * 16 * dt;
              if (oba.x <= 450) { oba.x = 450; walking = false; phase = 1.1; obaDir = 1; }
              if (oba.x >= 590) { oba.x = 590; walking = false; phase = 1.1; obaDir = -1; }
              oba.dir = obaDir < 0 ? 'left' : 'right';
              oba.moving = true;
              W.anim(oba, dt, 0.32);
            } else {
              oba.moving = false;
            }
            W.draw(oba);
          }
          requestAnimationFrame(wander);
        };
        requestAnimationFrame(wander);
      }

      G.showMoney(true);
      Sound.bgm('bgm_03_shopping', 0.3);
      await G.fadeIn(600);
      $('walkMenu').classList.remove('hide');

      if (!f.naganoStreetEntered) {
        f.naganoStreetEntered = true;
        $('walkMenu').classList.add('hide');
        await G.say(R, N, '（ナガノ<ruby>商店<rt>しょうてん</rt></ruby>は、この<ruby>通<rt>とお</rt></ruby>りの<ruby>一番奥<rt>いちばんおく</rt></ruby>。……あれ？ あのおばあさん、<ruby>何<rt>なに</rt></ruby>か<ruby>困<rt>こま</rt></ruby>ってるみたい）', v('001_inner'));
        G.showMsg(false);
        $('walkMenu').classList.remove('hide');
      }

      const obaasanTalk = async () => {
        if (f.helpedObaasan) return;
        f.helpedObaasan = true;
        obaPause = true; obaAlive = false;
        if (oba) { oba.moving = false; oba.dir = me.x < oba.x ? 'left' : 'right'; W.draw(oba); }
        await G.say(null, OB, 'ええと……バス<ruby>停<rt>てい</rt></ruby>はどっちだったかしら……', v('002'));
        await G.say(R, N, 'こんにちは。バス<ruby>停<rt>てい</rt></ruby>を<ruby>探<rt>さが</rt></ruby>してるんですか？', v('003'));
        await G.say(null, OB, 'そうなのよ。<ruby>久<rt>ひさ</rt></ruby>しぶりに<ruby>来<rt>き</rt></ruby>たら、すっかりわからなくなっちゃって', v('004'));
        await G.say(R, N, 'この<ruby>道<rt>みち</rt></ruby>をまっすぐ<ruby>行<rt>い</rt></ruby>けばバス<ruby>停<rt>てい</rt></ruby>がありますよ', v('005'));
        await G.say(null, OB, 'まあ、ご<ruby>親切<rt>しんせつ</rt></ruby>に。……これ、よかったら', v('006'));
        await G.say(null, OB, 'たくさんもらったりんごなの。<ruby>重<rt>おも</rt></ruby>くて<ruby>困<rt>こま</rt></ruby>ってたところだから、もらってちょうだい', v('007'));
        await G.say(R, N, 'いいんですか？ ありがとうございます！', v('008'));
        G.showMsg(false);
        await G.itemGet('item_apple.webp', '<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>「りんご」');
        f.apple = true;
        G.state.items = G.state.items || {}; G.state.items.apple = true;
        await G.say(R, N, '（そうだ、すりおろしてカレーの<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>にしよう。お<ruby>肉<rt>にく</rt></ruby>もやわらかくなるって<ruby>聞<rt>き</rt></ruby>いたことあるし）', v('009_inner'));
        await G.say(null, OB, 'それじゃあね。お<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>、がんばってね', v('010'));
        G.showMsg(false);
        // おばあさんは右へすたすた歩いて去る（1秒80px。待たずにすぐ操作できる）
        if (oba) {
          W.walkTo(oba, 1340, oba.y, 80).then(() => W.remove('obaasan'));
        }
      };

      const enterShop = async () => {
        const nag = W.actors.nagano;
        if (nag) { me.dir = nag.x < me.x ? 'left' : 'right'; W.draw(me); }
        await G.say(R, N, 'こんにちは、ナガノさん！', v('011'));
        await G.say(null, NS, '……んあ？ おや、〈名前〉ちゃん。いらっしゃい', v('012'), { noname: true });
        await G.say(null, NS, 'どれ、よっこいしょ。さあさあ、<ruby>中<rt>なか</rt></ruby>へどうぞ', v('013'));
        G.showMsg(false);
        Sound.se('se_41_autodoor');
        return true;
      };

      await W.control(me, {
        people: () => [
          ...(oba && !f.helpedObaasan ? [{ id: 'obaasan', onTalk: obaasanTalk }] : []),
          { id: 'nagano', onTalk: enterShop },
          { box: { x0: 1050, x1: 1190, y0: 320, y1: 428 }, at: { x: 1120, y: 432 }, near: 65, face: 'up', onTalk: enterShop },
        ],
        onEdge: async side => {
          if (side === 'right') return await enterShop();
          await G.say(R, N, '（カレールーを<ruby>買<rt>か</rt></ruby>わなきゃ。ナガノ<ruby>商店<rt>しょうてん</rt></ruby>はこの<ruby>通<rt>とお</rt></ruby>りの<ruby>奥<rt>おく</rt></ruby>だよ）', null);
          G.showMsg(false);
          await W.walkTo(me, me.x + 40, me.y);
          return false;
        },
      });

      W.unpin('nagano');
      obaAlive = false;
      Sound.stopBgm(0.6);
      await G.fadeOut(600);
      W.clear(); W.AREA = saveArea;
      $('props').style.display = 'none'; $('bg').classList.remove('walkBg');
    }

    // ===== ナガノ商店 店内 =====
    const POS = {
      rinngo: { left: -60, top: 155, height: 900 },
      jona: { right: 150, top: 10, height: 860 },
      nagano: { right: -140, top: 115, height: 819 },
    };
    const rf = face => G.face(R, 'rinngo_bag_' + face + '.webp');
    const jf = face => G.face(J, 'jona_' + face + '.webp');

    if (!SPOT) {
      G.bg('bg_nagano_store.webp');
      G.show(NG, 'nagano_base.webp', POS.nagano);
      G.show(R, 'rinngo_bag_base.webp', POS.rinngo);
      Sound.se('se_42_store_chime');
      await G.fadeIn(600);

      await G.say(NG, NS, 'ジョナさーん、お<ruby>客<rt>きゃく</rt></ruby>さんだよう', v('014'));
      await G.say(null, JN, 'はーい', v('015'));
      G.showMsg(false);
      G.show(J, 'jona_base.webp', POS.jona);
      const jel = G.charas[J];
      jel.style.opacity = '0';
      jel.style.transition = 'opacity 1.2s ease, filter .2s';
      void jel.offsetWidth;
      jel.style.opacity = '1';
      Sound.se('se_16_jona_sparkle');
      Sound.bgm('bgm_09_jona', 0.3, 1.2);
      // ジョナの全身まわりにキラキラを飛ばす
      [
        [690, 90, 0], [990, 120, 120],
        [640, 230, 200], [1030, 250, 320],
        [710, 370, 100], [960, 390, 420],
        [660, 510, 260], [1010, 520, 540],
        [740, 640, 380], [940, 650, 660],
        [840, 160, 480], [830, 450, 760], [860, 610, 860],
      ].forEach(([kx, ky, delay]) => {
        const k = document.createElement('div');
        k.className = 'jonaKira';
        k.style.cssText = `left:${kx}px;top:${ky}px;animation-delay:${delay}ms`;
        $('stage').appendChild(k);
        setTimeout(() => k.remove(), delay + 1200);
      });
      await sleep(2000);
      jel.style.transition = '';
      // 登場の心の声2行は、りんごがジョナを見ているのでジョナも暗くしない（ユーザー指摘 2026-11-29）
      G.focus([R, J]);
      await G.say(R, N, '（き、<ruby>来<rt>き</rt></ruby>た……！ エプロンに<ruby>眼鏡<rt>めがね</rt></ruby>の、いつものジョナ！）', v('016_inner'), { focus: false });
      await G.say(R, N, '（<ruby>今日一日<rt>きょういちにち</rt></ruby>の<ruby>疲<rt>つか</rt></ruby>れが、<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>吹<rt>ふ</rt></ruby>き<ruby>飛<rt>と</rt></ruby>んでいく……）', v('017_inner'), { focus: false });
      await G.say(J, JN, 'いらっしゃいませ。……あ、〈名前〉。ごめん、<ruby>奥<rt>おく</rt></ruby>で<ruby>品出<rt>しなだ</rt></ruby>ししてた', v('018'), { noname: true });
      rf('smile');
      await G.say(R, N, 'やっほー、ジョナ', v('019'));
      rf('base');
      await G.say(R, N, '（<ruby>声<rt>こえ</rt></ruby>、<ruby>裏返<rt>うらがえ</rt></ruby>ってないよね……？）', v('020_inner'));
      await G.say(J, JN, '〈名前〉が<ruby>教<rt>おし</rt></ruby>えてくれた<ruby>間違<rt>まちが</rt></ruby>い<ruby>探<rt>さが</rt></ruby>しの<ruby>雑誌<rt>ざっし</rt></ruby>、<ruby>新<rt>あたら</rt></ruby>しいの<ruby>出<rt>で</rt></ruby>たよ', v('021'), { noname: true });
      await G.say(R, N, 'そうなんだ！ おもしろそうなのあった？', v('022'));
      await G.say(J, JN, '<ruby>今回<rt>こんかい</rt></ruby>もなかなかよかったよ。ボクも1<ruby>冊<rt>さつ</rt></ruby><ruby>買<rt>か</rt></ruby>った。よかったら〈名前〉も<ruby>見<rt>み</rt></ruby>てみて。レジの<ruby>横<rt>よこ</rt></ruby>に<ruby>置<rt>お</rt></ruby>いてある', v('023'), { noname: true });
      await G.say(J, JN, '<ruby>今日<rt>きょう</rt></ruby>は、<ruby>何<rt>なに</rt></ruby>をお<ruby>探<rt>さが</rt></ruby>しですか？', v('024'));
      await G.say(R, N, 'カレールーください！', v('025'));
      await G.say(J, JN, 'カレールーは、200<ruby>円<rt>えん</rt></ruby>です', v('026'));

      G.state.items = G.state.items || {};
      if (G.state.money >= 300) {
        await G.say(R, N, '（ルーを<ruby>買<rt>か</rt></ruby>っても、100<ruby>円<rt>えん</rt></ruby><ruby>残<rt>のこ</rt></ruby>る……）', v('027_inner'));
        await G.say(R, N, '（あっ、<ruby>板<rt>いた</rt></ruby>チョコ！ チョコって、カレーの<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>にいいって<ruby>聞<rt>き</rt></ruby>いたことある！）', v('028_inner'));
        G.focus(R);
        G.showLine(N, '（<ruby>板<rt>いた</rt></ruby>チョコ、どうしよう？）');
        const pick = await G.choose(['<ruby>板<rt>いた</rt></ruby>チョコも<ruby>買<rt>か</rt></ruby>う', '<ruby>買<rt>か</rt></ruby>わない'], 0);
        if (pick === 0) {
          await G.say(R, N, 'あと、この<ruby>板<rt>いた</rt></ruby>チョコもください！', v('029'));
          await G.say(J, JN, 'チョコも？ ……もしかして、カレーに<ruby>入<rt>い</rt></ruby>れるの？', v('030'));
          rf('smile');
          await G.say(R, N, 'うん、<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>！ コクが<ruby>出<rt>で</rt></ruby>るんだって', v('031'));
          jf('smile');
          await G.say(J, JN, 'へえ……カレーにチョコ。<ruby>今度<rt>こんど</rt></ruby>ボクもやってみようかな', v('032'));
          G.showMsg(false);
          Sound.se('se_24_register'); await sleep(700);
          await G.itemGet('item_roux.webp', 'カレールー', 200);
          await G.itemGet('item_chocolate.webp', '<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>「チョコ」', 100);
          G.state.items.roux = true; G.state.items.choco = true;
          f.choco = true;
          await G.say(R, N, '（500<ruby>円<rt>えん</rt></ruby>、ぴったり<ruby>使<rt>つか</rt></ruby>い<ruby>切<rt>き</rt></ruby>った！）', v('033_inner'));
        } else {
          await G.say(R, N, '（ううん、おつりは<ruby>取<rt>と</rt></ruby>っておこう）', v('034_inner'));
          G.showMsg(false);
          Sound.se('se_24_register'); await sleep(700);
          await G.itemGet('item_roux.webp', 'カレールー', 200);
          G.state.items.roux = true;
        }
      } else {
        await G.say(R, N, '（<ruby>残金<rt>ざんきん</rt></ruby>200<ruby>円<rt>えん</rt></ruby>。ルーは200<ruby>円<rt>えん</rt></ruby>）', v('035_inner'));
        rf('panic');
        await G.say(R, N, '（た、<ruby>足<rt>た</rt></ruby>りるよね？ <ruby>計算<rt>けいさん</rt></ruby>、<ruby>間違<rt>まちが</rt></ruby>ってないよね……？）', v('036_inner'));
        G.showMsg(false);
        // 【小銭を1枚ずつトレーに出す。ドキドキの効果音】
        Sound.se('se_18_heartbeat');
        for (let i = 0; i < 4; i++) { await sleep(450); Sound.se('se_25_coins_tray'); }
        await sleep(500);
        await G.say(J, JN, '……200<ruby>円<rt>えん</rt></ruby>、ちょうどいただきます', v('037'));
        rf('smile');
        await G.say(R, N, '（ぴったり……！ セーフ……！）', v('038_inner'));
        G.showMsg(false);
        Sound.se('se_24_register'); await sleep(700);
        await G.itemGet('item_roux.webp', 'カレールー', 200);
        G.state.items.roux = true;
        await G.say(J, JN, '〈名前〉、すごい<ruby>汗<rt>あせ</rt></ruby>だよ', v('039'), { noname: true });
        rf('panic');
        await G.say(R, N, 'あ、あはは。<ruby>今日<rt>きょう</rt></ruby>ちょっと<ruby>暑<rt>あつ</rt></ruby>くない？', v('040'));
        await G.say(J, JN, '……<ruby>秋<rt>あき</rt></ruby>だよ？', v('041'));
      }

      rf('base'); jf('base');
      await G.say(J, JN, '<ruby>毎度<rt>まいど</rt></ruby>ありがとうございます', v('042'));
      await G.say(R, N, '（……<ruby>聞<rt>き</rt></ruby>くなら、<ruby>今<rt>いま</rt></ruby>しかない）', v('043_inner'));
      await G.say(R, N, 'そういえばジョナ、<ruby>文化祭<rt>ぶんかさい</rt></ruby>で<ruby>王子様<rt>おうじさま</rt></ruby>の<ruby>格好<rt>かっこう</rt></ruby>してたって<ruby>本当<rt>ほんとう</rt></ruby>？', v('044'));
      jf('upset');
      await G.say(J, JN, '…………', null);
      await G.say(J, JN, '……<ruby>誰<rt>だれ</rt></ruby>に<ruby>聞<rt>き</rt></ruby>いたの', v('046'));
      await G.say(R, N, '<ruby>肉屋<rt>にくや</rt></ruby>さんで<ruby>会<rt>あ</rt></ruby>ったおばさんが。<ruby>私<rt>わたし</rt></ruby>、その<ruby>日<rt>ひ</rt></ruby><ruby>風邪<rt>かぜ</rt></ruby>で<ruby>行<rt>い</rt></ruby>けなくて……<ruby>見<rt>み</rt></ruby>たかったなぁ', v('047'));
      jf('shy');
      await G.say(J, JN, '……<ruby>学食<rt>がくしょく</rt></ruby>のおばちゃんたちに、<ruby>頼<rt>たの</rt></ruby>まれて。<ruby>断<rt>ことわ</rt></ruby>る<ruby>理由<rt>りゆう</rt></ruby>を、<ruby>見<rt>み</rt></ruby>つけられなかった', v('048'));
      await G.say(J, JN, 'あれは、ボクの<ruby>本意<rt>ほんい</rt></ruby>ではなかったと、<ruby>主張<rt>しゅちょう</rt></ruby>したい', v('049'));
      await G.say(R, N, '（<ruby>急<rt>きゅう</rt></ruby>に<ruby>教科書<rt>きょうかしょ</rt></ruby>みたいなしゃべり<ruby>方<rt>かた</rt></ruby>になった）', v('050_inner'));
      rf('smile');
      await G.say(R, N, '（<ruby>照<rt>て</rt></ruby>れてる……ジョナが<ruby>照<rt>て</rt></ruby>れてる……！ レアだ……！）', v('051_inner'));
      await G.say(NG, NS, '<ruby>写真<rt>しゃしん</rt></ruby>、<ruby>見<rt>み</rt></ruby>せてもらったよう。<ruby>洒落<rt>しゃれ</rt></ruby>た<ruby>格好<rt>かっこう</rt></ruby>してねえ、<ruby>立派<rt>りっぱ</rt></ruby>なもんだった', v('052'));
      rf('surprise');
      await G.say(R, N, 'えっ、ナガノさんは<ruby>見<rt>み</rt></ruby>たんですか！？ ずるい！', v('053'));
      await G.say(J, JN, 'ナガノさん……！', v('054'));
      await G.say(J, JN, '……<ruby>学食<rt>がくしょく</rt></ruby>のおばちゃんが、<ruby>記念<rt>きねん</rt></ruby>にって<ruby>撮<rt>と</rt></ruby>って、<ruby>送<rt>おく</rt></ruby>ってきたんだ', v('055'));
      await G.say(J, JN, '…………', null);
      await G.say(J, JN, '……〈名前〉は、<ruby>見<rt>み</rt></ruby>たいの？', v('057'), { noname: true });
      rf('smile');
      await G.say(R, N, '<ruby>見<rt>み</rt></ruby>たい！', v('058'));
      rf('panic');
      await G.say(R, N, '（しまった、<ruby>食<rt>く</rt></ruby>い<ruby>気味<rt>ぎみ</rt></ruby>だった）', v('059_inner'));
      jf('base');
      await G.say(J, JN, '…………', null);
      await G.say(J, JN, 'じゃあ、この<ruby>新<rt>あたら</rt></ruby>しい<ruby>号<rt>ごう</rt></ruby>の<ruby>間違<rt>まちが</rt></ruby>い<ruby>探<rt>さが</rt></ruby>しで<ruby>勝負<rt>しょうぶ</rt></ruby>しよう', v('061'));
      await G.say(J, JN, '〈名前〉が<ruby>正解<rt>せいかい</rt></ruby>できたら、あとで<ruby>写真<rt>しゃしん</rt></ruby><ruby>送<rt>おく</rt></ruby>るよ', v('062'), { noname: true });
      rf('smile');
      await G.say(R, N, '<ruby>本当<rt>ほんとう</rt></ruby>！？ やる！', v('063'));
      rf('base');
      await G.say(R, N, '（<ruby>王子様<rt>おうじさま</rt></ruby>のジョナ……！ <ruby>絶対<rt>ぜったい</rt></ruby>に<ruby>負<rt>ま</rt></ruby>けられない……！）', v('064_inner'));
      // かんたん／むずかしい（ミニゲームごとに選ぶ。ユーザー判断 2026-11-29）。ジョナのセリフの秒数に関わるので、このセリフの前で選ぶ
      G.showLine(null, 'むずかしさを えらんでね');
      hard = (await G.chooseLevel()) === 1;
      if (hard) await G.say(J, JN, '…<ruby>制限時間内<rt>せいげんじかんない</rt></ruby>に<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>見<rt>み</rt></ruby>つけられたら、〈名前〉の<ruby>勝<rt>か</rt></ruby>ちでいいよ', v('065h'), { noname: true });
      else await G.say(J, JN, 'このページはまだやってない。どう？ 60<ruby>秒以内<rt>びょういない</rt></ruby>に<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>見<rt>み</rt></ruby>つけられたら、〈名前〉の<ruby>勝<rt>か</rt></ruby>ちでいいよ', v('065'), { noname: true });
      await G.say(R, N, '（<ruby>真剣<rt>しんけん</rt></ruby>な<ruby>顔<rt>かお</rt></ruby>……<ruby>近<rt>ちか</rt></ruby>い……！ いや、<ruby>集中<rt>しゅうちゅう</rt></ruby>、<ruby>集中<rt>しゅうちゅう</rt></ruby>！）', v('066_inner'));
    } else {
      // 間違い探しの直前から始めるとき
      G.resetView();
      G.setTalk('window');
      $('props').innerHTML = ''; $('bg').classList.remove('walkBg');
      G.bg('bg_nagano_store.webp');
      G.show(NG, 'nagano_base.webp', POS.nagano);
      G.show(R, 'rinngo_bag_base.webp', POS.rinngo);
      G.show(J, 'jona_base.webp', POS.jona);
      G.showMoney(true);
      Sound.bgm('bgm_09_jona', 0.3);
      await G.fadeIn(600);
      // やりなおし・ロードのときも、ここで むずかしさを選ぶ
      G.showLine(null, 'むずかしさを えらんでね');
      hard = (await G.chooseLevel()) === 1;
      G.showMsg(false);
    }
    Save.auto('spot');

    // ===== 間違い探しミニゲーム =====
    const spotDiff = async () => {
      G.showMsg(false);
      G.focus(null);
      Sound.bgm('bgm_08_minigame', 0.3);
      $('msgMenu').classList.add('hide');

      // むずかしい（2026-11-29）：Geminiで作った八百屋の店先の絵、制限時間180秒（かんたんは60秒のまま。ユーザー判断）
      const T0 = hard ? 180 : 60;
      const W0 = 2752, H0 = 1536, DX = hard ? 1382 : 1392, PW = 1152, PH = 643;
      const SPOTS = hard ? [
        { x: 984, y: 764, r: 70, hits: [[984, 764, 65]] },      // 緑のかぼちゃのしま
        { x: 1286, y: 124, r: 60, hits: [[1286, 124, 55]] },    // 右上の木の葉っぱ
        { x: 328, y: 482, r: 55, hits: [[328, 482, 52]] },      // にんにくの房のいちばん下
        { x: 294, y: 1448, r: 55, hits: [[294, 1448, 52]] },    // 地面の落ち葉
        { x: 960, y: 1256, r: 50, hits: [[960, 1256, 48]] },    // 黄緑のみかん
      ] : [
        { x: 238, y: 1202, r: 75, hits: [[238, 1202, 70]] },
        { x: 1206, y: 330, r: 115, hits: [[1206, 330, 110]] },
        { x: 1170, y: 850, r: 70, hits: [[1170, 850, 65]] },
        { x: 488, y: 1172, r: 70, hits: [[488, 1172, 65]] },
        { x: 936, y: 1000, r: 135, hits: [[936, 945, 90], [936, 1065, 70]] },
      ];

      const tap = matchMedia('(pointer:coarse)').matches ? 'タップ' : 'クリック';   // スマホはタップ、パソコンはクリック
      const ui = document.createElement('div');
      ui.id = 'spotDiff';
      ui.innerHTML = `
        <div id="sdDim"></div>
        <div id="sdPic" style="background-image:url(${IMG}${hard ? 'spot_diff_yaoya.webp' : 'spot_diff_apple.webp'})"></div>
        <div id="sdHud"><div id="sdTime">${T0}</div><div id="sdBar"><div id="sdFill"></div></div><div id="sdFound">0 / 5</div></div>
        <div id="sdRule"><div class="box">
          <h2>まちがい<ruby>探<rt>さが</rt></ruby>し<ruby>勝負<rt>しょうぶ</rt></ruby>！</h2>
          <ruby>制限時間<rt>せいげんじかん</rt></ruby>${T0}<ruby>秒<rt>びょう</rt></ruby>のあいだに、<ruby>左右<rt>さゆう</rt></ruby>の<ruby>絵<rt>え</rt></ruby>のちがいを<strong>5つ</strong><ruby>見<rt>み</rt></ruby>つけて${tap}しよう！<br>
          <ruby>間違<rt>まちが</rt></ruby>えると、のこり<ruby>時間<rt>じかん</rt></ruby>が<strong>5<ruby>秒<rt>びょう</rt></ruby></strong>へるよ。<br>
          <small>（どちらの<ruby>絵<rt>え</rt></ruby>を${tap}してもOKです）</small>
          <div class="btn sel" id="sdGo">はじめる</div>
        </div></div>`;
      $('stage').appendChild(ui);
      Sound.se('se_04_popup');

      await new Promise(ok => {
        const go = () => {
          document.removeEventListener('keydown', kd, true);
          Sound.se('se_01_decision');
          $('sdRule').remove();
          ok();
        };
        const kd = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
        document.addEventListener('keydown', kd, true);
        $('sdGo').addEventListener('click', e => { e.stopPropagation(); go(); });
      });

      const pic = $('sdPic');
      const ring = (s, cls) => {
        for (const dx of [0, DX]) {
          const d = document.createElement('div');
          d.className = 'sdRing' + (cls ? ' ' + cls : '');
          const r = s.r / W0 * PW * 2;
          d.style.width = d.style.height = r + 'px';
          d.style.left = ((s.x + dx) / W0 * PW) + 'px';
          d.style.top = (s.y / H0 * PH) + 'px';
          pic.appendChild(d);
        }
      };

      const found = new Set();
      const win = await new Promise(done => {
        let t = T0, over = false;
        const upd = () => {
          $('sdFound').textContent = `${found.size} / 5`;
          $('sdTime').textContent = t;
          const fill = $('sdFill');
          fill.style.width = (t / T0 * 100) + '%';
          fill.classList.toggle('warn', t <= 10);
        };
        const finish = ok => {
          if (over) return;
          over = true;
          clearInterval(iv);
          done(ok);
        };
        pic.addEventListener('click', e => {
          e.stopPropagation();
          if (over) return;
          const b = pic.getBoundingClientRect();
          let x = (e.clientX - b.left) / b.width * W0;
          const y = (e.clientY - b.top) / b.height * H0;
          if (x >= DX) x -= DX;
          let hit = false;
          SPOTS.forEach((s, i) => {
            if (found.has(i)) return;
            if (s.hits.some(([hx, hy, hr]) => Math.hypot(x - hx, y - hy) <= hr)) {
              found.add(i); hit = true; ring(s); upd();
            }
          });
          if (hit) {
            Sound.se('se_08_correct');
            if (found.size >= 5) { Sound.se('se_09_clear'); finish(true); }
          } else {
            // 間違えたら残り時間を5秒へらす（2026-11-28 ユーザーの案）
            Sound.se('se_13_miss_tap');
            const pen = document.createElement('div');
            pen.textContent = '−5秒';
            pen.style.cssText = `position:absolute;left:${(e.clientX - b.left) / b.width * PW}px;top:${(e.clientY - b.top) / b.height * PH}px;transform:translate(-50%,-50%);color:#e8483b;font:bold 34px 'Mochiy Pop One',sans-serif;text-shadow:0 0 4px #fff,0 0 4px #fff;pointer-events:none;transition:transform .7s,opacity .7s`;
            pic.appendChild(pen);
            requestAnimationFrame(() => { pen.style.transform = 'translate(-50%,-110%)'; pen.style.opacity = '0'; });
            setTimeout(() => pen.remove(), 750);
            t = Math.max(0, t - 5); upd();
            if (t <= 0) { Sound.se('se_12_timeup'); finish(false); }
          }
        });
        const iv = setInterval(() => {
          if (over) return;
          t--; upd();
          if (t <= 0) {
            Sound.se('se_12_timeup');
            finish(false);
          }
        }, 1000);
      });

      await sleep(1100);
      if (win) {
        rf('smile');
        await G.say(R, N, '……<ruby>見<rt>み</rt></ruby>つけた！ これで<ruby>全部<rt>ぜんぶ</rt></ruby>！', v('067'));
      } else {
        rf('panic');
        await G.say(R, N, 'ああっ、<ruby>時間切<rt>じかんぎ</rt></ruby>れ……！', v('090'));
        G.showLine(JN, '……あ、あった。<ruby>残<rt>のこ</rt></ruby>りは、ここだよ');
        G.focus(J);
        await sleep(200);
        Sound.se('se_19_point_bishi');
        SPOTS.forEach((s, i) => { if (!found.has(i)) ring(s, 'jona'); });
        await G.say(J, JN, '……あ、あった。<ruby>残<rt>のこ</rt></ruby>りは、ここだよ', v('091'));
        rf('surprise');
        await G.say(R, N, 'えーっ、そこ！？ <ruby>全然<rt>ぜんぜん</rt></ruby><ruby>気<rt>き</rt></ruby>づかなかった……', v('092'));
        await G.say(J, JN, 'ボクも、<ruby>横<rt>よこ</rt></ruby>で<ruby>見<rt>み</rt></ruby>てて<ruby>今<rt>いま</rt></ruby>やっと<ruby>見<rt>み</rt></ruby>つけた', v('093'));
      }
      G.showMsg(false);
      ui.remove();
      $('msgMenu').classList.remove('hide');
      Sound.bgm('bgm_09_jona', 0.3);
      return win;
    };

    const jonaWin = await spotDiff();
    f.jonaWin = jonaWin;

    if (jonaWin) {
      await G.say(J, JN, '…………', null);
      jf('smile');
      await G.say(J, JN, '<ruby>正解<rt>せいかい</rt></ruby>。〈名前〉の<ruby>勝<rt>か</rt></ruby>ち', v('069'), { noname: true });
      rf('smile');
      await G.say(R, N, 'やったー！', v('070'));
      jf('base');
      await G.say(J, JN, 'じゃあ、<ruby>約束<rt>やくそく</rt></ruby>どおり<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>送<rt>おく</rt></ruby>るね', v('071'));
      rf('base');
      await G.say(R, N, 'うん！ ……って、<ruby>送<rt>おく</rt></ruby>るって、どこに？', v('072'));
      await G.say(J, JN, 'どこって……', v('073'));
      await G.say(J, JN, '……あ', v('074'));
      await G.say(R, N, '……あ', v('075'));
      await G.say(R, N, '（そういえば<ruby>私<rt>わたし</rt></ruby>たち、<ruby>連絡先<rt>れんらくさき</rt></ruby><ruby>知<rt>し</rt></ruby>らない）', v('076_inner'));
      await G.say(J, JN, 'いつも、ここで<ruby>会<rt>あ</rt></ruby>えるから……', v('077'));
      await G.say(R, N, 'うん。<ruby>気<rt>き</rt></ruby>にしたこと、なかったね……', v('078'));
      jf('shy');
      await G.say(J, JN, '<ruby>連絡先<rt>れんらくさき</rt></ruby>の<ruby>交換<rt>こうかん</rt></ruby>を、お<ruby>願<rt>ねが</rt></ruby>いいたします', v('079'));
      rf('panic');
      await G.say(R, N, '（なんで<ruby>急<rt>きゅう</rt></ruby>に<ruby>敬語<rt>けいご</rt></ruby>！？ いや、それより……）', v('080_inner'));
      rf('phone');
      await G.say(R, N, 'う、うん！ よろしくお<ruby>願<rt>ねが</rt></ruby>いします……！', v('081'));

      // スマホ連絡先登録演出
      const phone = document.createElement('div');
      phone.id = 'phonePop';
      phone.innerHTML = `<div class="bezel"><div class="scr">
        <div class="notch"></div>
        <div class="st"><span>16:42</span><span>▮▮▮ 85%</span></div>
        <div class="bar">連絡先</div>
        <div class="av">J</div><div class="cn">Jonathan</div>
        <div class="dn">✓ 連絡先に登録しました</div>
      </div></div>`;
      $('dim').classList.add('on');
      $('stage').appendChild(phone);
      Sound.se('se_05_contact_pikon');
      setTimeout(() => { const d = phone.querySelector('.dn'); if (d) d.classList.add('show'); }, 350);

      await G.say(R, N, '（<ruby>登録<rt>とうろく</rt></ruby>された<ruby>名前<rt>なまえ</rt></ruby>……『Jonathan』。<ruby>本名<rt>ほんみょう</rt></ruby>だ）', v('082_inner'));
      await G.say(R, N, '（ジョナの<ruby>連絡先<rt>れんらくさき</rt></ruby>が、<ruby>私<rt>わたし</rt></ruby>のスマホに……！？ うそ、<ruby>夢<rt>ゆめ</rt></ruby>？ <ruby>夢<rt>ゆめ</rt></ruby>じゃない？）', v('083_inner'));
      await G.say(R, N, '（<ruby>落<rt>お</rt></ruby>ち<ruby>着<rt>つ</rt></ruby>け<ruby>私<rt>わたし</rt></ruby>！ <ruby>顔<rt>かお</rt></ruby>に<ruby>出<rt>だ</rt></ruby>すな！ <ruby>平常心<rt>へいじょうしん</rt></ruby>、<ruby>平常心<rt>へいじょうしん</rt></ruby>……！）', v('084_inner'));
      G.showMsg(false);
      $('dim').classList.remove('on');
      phone.remove();

      rf('base'); jf('base');
      await G.say(J, JN, '<ruby>写真<rt>しゃしん</rt></ruby>は、<ruby>夜<rt>よる</rt></ruby>に<ruby>送<rt>おく</rt></ruby>るね', v('085'));
      rf('panic');
      await G.say(R, N, 'う、うん！ <ruby>待<rt>ま</rt></ruby>ってる！ ……あ、いや、べつにそんなに<ruby>待<rt>ま</rt></ruby>ってるってほどじゃ……<ruby>待<rt>ま</rt></ruby>ってる！', v('086'));
      jf('smile');
      await G.say(J, JN, '……うん', v('087'));
      await G.say(NG, NS, 'おやおや、ジョナさん、<ruby>顔<rt>かお</rt></ruby>が<ruby>赤<rt>あか</rt></ruby>いねえ', v('088'));
      jf('shy');
      await G.say(J, JN, '……<ruby>夕日<rt>ゆうひ</rt></ruby>の、せいです', v('089'));
      // 【表示：隠し味「愛情」が加わった！】
      G.showMsg(false); G.focus(null);
      await G.item(`<img class="icon" src="${IMG}item_love.webp">`);
      Sound.se('se_17_item_get');
      f.love = true; G.state.items.love = true;
      G.showMsg(true); $('nameTag').classList.add('hide');
      $('text').innerHTML = '<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby><span class="get">「<ruby>愛情<rt>あいじょう</rt></ruby>」</span>が<ruby>加<rt>くわ</rt></ruby>わった！';
      $('next').classList.add('on');
      await G.waitClick();
      $('next').classList.remove('on');
      await G.itemHide();
    } else {
      rf('sad');
      await G.say(R, N, 'うう……<ruby>次<rt>つぎ</rt></ruby>は<ruby>負<rt>ま</rt></ruby>けないから！', v('094'));
      jf('smile');
      await G.say(J, JN, 'うん。<ruby>次<rt>つぎ</rt></ruby>の<ruby>号<rt>ごう</rt></ruby>で、また<ruby>勝負<rt>しょうぶ</rt></ruby>しよう', v('095'));
      await G.say(R, N, '（<ruby>王子様<rt>おうじさま</rt></ruby>のジョナ、<ruby>遠<rt>とお</rt></ruby>のいた……）', v('096_inner'));
    }

    rf('base'); jf('base');
    await G.say(R, N, 'じゃあ、そろそろ<ruby>帰<rt>かえ</rt></ruby>るね。<ruby>弟<rt>おとうと</rt></ruby>たちがお<ruby>腹<rt>なか</rt></ruby>すかせて<ruby>帰<rt>かえ</rt></ruby>ってくるから、<ruby>急<rt>きゅう</rt></ruby>いで<ruby>作<rt>つく</rt></ruby>らないと', v('097'));
    await G.say(J, JN, 'うん。ありがとうございました。またお<ruby>越<rt>こ</rt></ruby>しくださいませ', v('098'));
    await G.say(R, N, '（さっきまで<ruby>照<rt>て</rt></ruby>れてたのに、もう<ruby>完璧<rt>かんぺき</rt></ruby>な<ruby>接客<rt>せっきゃく</rt></ruby>……）', v('099_inner'));

    Sound.stopBgm(0.8);
    await G.fadeOut(800);
    G.clearCharas(); G.showMsg(false);
  },
};
