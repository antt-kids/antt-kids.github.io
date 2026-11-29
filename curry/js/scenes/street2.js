// ===== 3. 商店街の入口の通り（区切り3-1：歩く・掲示板・男の子／3-2：八百屋・クイズ・詰め放題） =====
// シナリオ第3稿「3. 商店街の入口の通り」
// 声：vo_03_yaoya_001〜039、vo_03_boy_001〜010、家に戻ろうとしたときは vo_02_street1_006_inner
const Street2 = {
  // 大きさは家の前の通りと同じ（りんご0.30）。ほかのキャラも追記6の倍率の関係で縮める（×0.30/0.85）
  SCALE: { rinngo: 0.30, yaoya: 0.353 },
  BOY_SCALE: 0.072,        // 男の子（1コマ533×717の画像に掛ける）。0.056は「小さすぎ」（2026-11-28）
  AREA: { x0: 40, x1: 1240, y0: 428, y1: 462 },   // 店先の木箱・植木鉢の手前〜歩道の手前（帯を拡大して測った）

  // opt.from：'quiz'＝八百屋クイズの直前から（自動セーブ用）
  async run(opt = {}) {
    const R = 'rinngo', N = '〈名前〉';
    const v = n => 'vo_03_yaoya_' + n, vb = n => 'vo_03_boy_' + n;
    const f = G.state.flags;
    const W = Walk;

    Sound.preload([['bgm', 'bgm_03_shopping'], ['bgm', 'bgm_08_minigame'],
      ...['001_inner', '033', '034_inner', '035_inner', '036_inner', '037_inner', '038_inner', '039_inner'].map(n => ['voice', v(n)]),
      ...['001', '002', '003', '004_inner', '005', '006', '007', '008', '009_inner', '010'].map(n => ['voice', vb(n)]),
      ['voice', 'vo_02_street1_006_inner']]);

    $('screen').className = ''; $('screen').innerHTML = '';
    G.resetView();
    G.setTalk('window');
    G.bg('bg_street_shop.webp');
    $('bg').classList.add('walkBg');
    // 入口の門の看板の文字（ゲーム側で入れる）
    $('props').innerHTML = `<img id="band" src="${IMG}band_street_shop.webp"><div class="gateSign">からな市商店街</div><div id="dots"></div>`;
    W.clear();
    const saveArea = W.AREA; W.AREA = this.AREA;
    const me = W.add(R, 'dot_rinngo.webp', this.SCALE.rinngo, 40, 448, 'right');
    W.add('yaoya', 'dot_yaoya.webp', this.SCALE.yaoya, 360, 428, 'down');   // 歩ける範囲のいちばん奥＝うしろは通れない
    // 洋服屋の前にしゃがんだ男の子（4コマを0.15秒ずつくり返す）
    const boy = document.createElement('img');
    boy.className = 'dotImg';
    const bw = 533 * this.BOY_SCALE, bx = 905, by = 424;
    boy.style.cssText = `width:${bw}px;left:${bx - bw / 2}px;top:${by - 691 * this.BOY_SCALE}px;z-index:${by}`;
    $('dots').appendChild(boy);
    let bf = 0; boy.src = IMG + 'dot_boy_1.webp';
    [1, 2, 3, 4].forEach(i => { new Image().src = IMG + `dot_boy_${i}.webp`; });
    const boyT = setInterval(() => { bf = (bf + 1) % 4; boy.src = IMG + `dot_boy_${bf + 1}.webp`; }, 150);
    if (f.gotVeg) W.arrow('right', true);
    else W.pin('yaoya', 360, 270, '八百屋');

    G.showMoney(true);
    Sound.bgm('bgm_03_shopping', 0.3);
    await G.fadeIn(600);
    $('walkMenu').classList.remove('hide');

    // 入ったとき（1回目だけ）
    if (!f.shopEntered) {
      f.shopEntered = true;
      $('walkMenu').classList.add('hide');
      await G.say(R, N, '（<ruby>特売<rt>とくばい</rt></ruby>のポップがいっぱい。どのお<ruby>店<rt>みせ</rt></ruby>も<ruby>気合<rt>きあい</rt></ruby>い<ruby>入<rt>はい</rt></ruby>ってるなぁ）', v('001_inner'));
      G.showMsg(false);
      $('walkMenu').classList.remove('hide');
    }

    // 掲示板のポスター（アイテム枠：縦長370×482、上から20px）
    const POSTER = `<img class="poster" src="${IMG}poster_festival.webp">`;
    const posterEvent = async () => {
      me.dir = 'up'; W.draw(me);
      await G.say(R, N, '……あ', v('033'));
      G.showMsg(false);
      await G.item(POSTER, { w: 370, h: 482, top: 20 });
      await G.say(R, N, '（<ruby>大学<rt>だいがく</rt></ruby>の<ruby>文化祭<rt>ぶんかさい</rt></ruby>のポスター。まだ<ruby>貼<rt>は</rt></ruby>ってあったんだ）', v('034_inner'));
      await G.say(R, N, '（<ruby>行<rt>い</rt></ruby>きたかったなぁ……<ruby>彼<rt>かれ</rt></ruby>のコスプレ<ruby>姿<rt>すがた</rt></ruby>、<ruby>見<rt>み</rt></ruby>たかった。どんな<ruby>格好<rt>かっこう</rt></ruby>したのかな）', v('035_inner'));
      await G.say(R, N, '（よりによって<ruby>当日<rt>とうじつ</rt></ruby>に<ruby>熱<rt>ねつ</rt></ruby>を<ruby>出<rt>だ</rt></ruby>して<ruby>寝込<rt>ねこ</rt></ruby>むなんて。<ruby>私<rt>わたし</rt></ruby>のばか）', v('036_inner'));
      await G.itemHide();
      await G.say(R, N, '（……はっ。<ruby>落<rt>お</rt></ruby>ち<ruby>込<rt>こ</rt></ruby>んでる<ruby>場合<rt>ばあい</rt></ruby>じゃない。<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>、<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>！）', v('037_inner'));
      G.showMsg(false);
    };
    const posterAgain = async () => {
      await G.item(POSTER, { w: 370, h: 482, top: 20 });
      await G.say(R, N, '（どんな<ruby>衣装<rt>いしょう</rt></ruby>だったんだろう……）', v('038_inner'));
      await G.itemHide();
      G.showMsg(false);
    };

    // 男の子
    const boyTalk = async () => {
      if (!f.boyTalked) {
        f.boyTalked = true;
        await G.say(R, N, 'あれ？ こうたちと<ruby>公園<rt>こうえん</rt></ruby>じゃないの？', vb('001'));
        await G.say(null, '男の子', 'お<ruby>母<rt>かあ</rt></ruby>さんの<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>。<ruby>早<rt>はや</rt></ruby>く<ruby>帰<rt>かえ</rt></ruby>りたい', vb('002'));
        await G.say(null, '男の子', '<ruby>秋物<rt>あきもの</rt></ruby>が2<ruby>割引<rt>わりびき</rt></ruby>なんだって。もう30<ruby>分<rt>ぷん</rt></ruby>たってる', vb('003'));
        await G.say(R, N, '（あー……<ruby>服<rt>ふく</rt></ruby><ruby>選<rt>えら</rt></ruby>びって<ruby>長<rt>なが</rt></ruby>いもんね）', vb('004_inner'));
        await G.say(null, '男の子', 'でも、お<ruby>母<rt>かあ</rt></ruby>さんのスマホ<ruby>借<rt>か</rt></ruby>りてるから、いいんだ', vb('005'));
        await G.say(null, '男の子', 'お<ruby>母<rt>かあ</rt></ruby>さんが<ruby>出<rt>で</rt></ruby>てくるまで、<ruby>遊<rt>あそ</rt></ruby>んでいいって', vb('006'));
        await G.say(R, N, 'そっか。こうたちに<ruby>会<rt>あ</rt></ruby>ったら<ruby>言<rt>い</rt></ruby>っとくね', vb('007'));
        await G.say(null, '男の子', '……ゆっくり<ruby>選<rt>えら</rt></ruby>んでてほしいなぁ', vb('008'));
        await G.say(R, N, '（さっき『<ruby>早<rt>はや</rt></ruby>く<ruby>帰<rt>かえ</rt></ruby>りたい』って<ruby>言<rt>い</rt></ruby>ってたのに）', vb('009_inner'));
      } else {
        await G.say(null, '男の子', 'いま、いいとこだから', vb('010'));
      }
      G.showMsg(false);
    };

    // ---------- 八百屋（ちゃんとした会話：帯を消してイラストを明るく、立ち絵を出す） ----------
    const Y = 'yaoya', OJ = 'おじさん';
    const POS = { rinngo: { left: -60, top: 155, height: 900 }, yaoya: { right: -40, top: 40, height: 848 } };
    const rf = f2 => G.face(R, 'rinngo_bag_' + f2 + '.webp');
    const yf = f2 => G.face(Y, 'yaoya_' + f2 + '.webp');
    const toTalk = async () => {
      await G.fadeOut(300);
      $('props').style.display = 'none'; $('bg').classList.remove('walkBg');
      G.show(R, 'rinngo_bag_base.webp', POS.rinngo);
      G.show(Y, 'yaoya_base.webp', POS.yaoya);
      await G.fadeIn(300);
    };
    const toWalk = async () => {
      await G.fadeOut(300);
      G.clearCharas(); $('props').style.display = ''; $('bg').classList.add('walkBg');
      G.showMsg(false);
      await G.fadeIn(300);
    };
    const QUIZ = [
      { q: 'この<ruby>野菜<rt>やさい</rt></ruby>はなんでしょう', c: ['<ruby>小松菜<rt>こまつな</rt></ruby>', 'ほうれん<ruby>草<rt>そう</rt></ruby>', 'ちんげんさい'], a: 0, vo: '040' },
      { q: 'このくだものはなんでしょう', c: ['なし', 'りんご', 'かりん'], a: 1, vo: '041' },
      { q: 'この<ruby>野菜<rt>やさい</rt></ruby>はなんでしょう', c: ['きゅうり', 'ゴーヤ', 'ズッキーニ'], a: 2, vo: '040' },
      { q: 'このくだものはなんでしょう', c: ['デコポン', 'はっさく', 'いよかん'], a: 0, vo: '041' },
      { q: 'このきのこはなんでしょう', c: ['しめじ', 'まいたけ', 'ひらたけ'], a: 2, vo: '042' },
    ];
    // むずかしい（2026-11-29 ユーザーの問題。写真 quiz_h1〜5、「おしい！」の声 019h_a〜e）
    // ans：「おしい！ 正解は〇〇でした！」で言う名前（選択肢の文字とちがうときだけ）
    const QUIZ_H = [
      { q: 'この<ruby>野菜<rt>やさい</rt></ruby>はなんでしょう', c: ['<ruby>大葉<rt>おおば</rt></ruby>', 'サラダ<ruby>菜<rt>な</rt></ruby>', 'えごま'], a: 2, vo: '040' },
      { q: 'このくだものはなんでしょう', c: ['ヤシの<ruby>実<rt>み</rt></ruby>', 'シャインマスカット', 'パパイヤ'], a: 0, vo: '041' },
      { q: 'この<ruby>野菜<rt>やさい</rt></ruby>はなんでしょう', c: ['しょうが', 'やまいも', 'ゆりね'], a: 0, vo: '040' },
      { q: 'このくだものはなんでしょう', c: ['ドリアン', 'マンゴスチン', 'ライチ'], a: 2, vo: '041' },
      { q: 'このきのこはなんでしょう', c: ['香菇', '金針菇', '真姬菇'], a: 1, vo: '042', ans: 'えのき' },
    ];
    const tablet = html => {
      let t = $('tab');
      if (!t) { t = document.createElement('div'); t.id = 'tab'; t.innerHTML = '<div class="glass"></div><div class="cam"></div><div class="scr"></div>'; $('stage').appendChild(t); }
      t.querySelector('.scr').innerHTML = html;
    };
    const tabletMark = ok => {
      const m = document.createElement('div'); m.className = 'mark ' + (ok ? 'ok' : 'ng'); m.textContent = ok ? '○' : '×';
      $('tab').appendChild(m); return m;
    };

    const quiz = async () => {
      Sound.bgm('bgm_08_minigame', 0.3);
      $('msgMenu').classList.add('hide');   // ミニゲームのあいだはメニューを隠す
      // 【おじさんがタブレットを取り出す。手作りのタイトル】
      Sound.se('se_04_popup');
      tablet('<div class="qtitle">八百屋クイズ</div>');
      await G.say(Y, OJ, 'ルールはかんたん！ このタブレットで<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>見<rt>み</rt></ruby>せるから、<ruby>何<rt>なに</rt></ruby>が<ruby>写<rt>うつ</rt></ruby>ってるか<ruby>当<rt>あ</rt></ruby>ててみな！', v('012'));
      // かんたん／むずかしい（ミニゲームごとに選ぶ。ユーザー判断 2026-11-29）。行けるエンディングは変わらない
      tablet('<div class="qtitle">八百屋クイズ</div><div class="lvq">むずかしさを えらんでね</div>');
      const hard = (await G.chooseLevel()) === 1;
      tablet('<div class="qtitle">八百屋クイズ</div>' + (hard ? '<div class="lvq hard">むずかしい</div>' : '<div class="lvq">かんたん</div>'));
      const QS = hard ? QUIZ_H : QUIZ;
      await G.say(Y, OJ, 'よーし、いくぞ！ <ruby>第<rt>だい</rt></ruby>1<ruby>問<rt>もん</rt></ruby>！', v('013'));
      let score = 0, okN = 0, ngN = 0;
      for (let i = 0; i < 5; i++) {
        const Q = QS[i];
        tablet(`<div class="no">第${i + 1}問</div><img class="photo" src="${IMG}quiz_${hard ? 'h' : ''}${i + 1}.webp">`);
        // 「第2問！」〜「第5問！」（1問目は「よーし、いくぞ！ 第1問！」）。声 vo_03_yaoya_043〜046
        if (i > 0) await G.say(Y, OJ, `<ruby>第<rt>だい</rt></ruby>${i + 1}<ruby>問<rt>もん</rt></ruby>！`, v(String(42 + i).padStart(3, '0')));
        G.focus(Y);
        G.showLine(OJ, Q.q);
        Sound.voice(v(Q.vo));   // 問題文の声 vo_03_yaoya_040〜042（選ぶあいだも流す）
        const pick = await G.choose(Q.c, 0);
        Sound.stopVoice();
        const ok = pick === Q.a;
        const m = tabletMark(ok);
        Sound.se(ok ? 'se_08_correct' : 'se_10_incorrect');
        await sleep(500);
        if (ok) {
          score++;
          if (!hard && i === 1 && G.state.name === 'りんご') await G.say(Y, OJ, '<ruby>正解<rt>せいかい</rt></ruby>！ さすが、<ruby>自分<rt>じぶん</rt></ruby>の<ruby>名前<rt>なまえ</rt></ruby>のくだものは<ruby>間違<rt>まちが</rt></ruby>えないな！', v('014'));
          else {
            const L = [['おっ、<ruby>正解<rt>せいかい</rt></ruby>！ やるねえ！', '015'], ['<ruby>正解<rt>せいかい</rt></ruby>！ さすが<ruby>毎日<rt>まいにち</rt></ruby><ruby>台所<rt>だいどころ</rt></ruby>に<ruby>立<rt>た</rt></ruby>ってるだけあるな！', '016'], ['くぅ〜、<ruby>正解<rt>せいかい</rt></ruby>だ！', '017']][okN++ % 3];
            await G.say(Y, OJ, L[0], v(L[1]));
          }
        } else {
          if (ngN++ % 2 === 0) await G.say(Y, OJ, 'ブッブー！ <ruby>残念<rt>ざんねん</rt></ruby>！', v('018'));
          else await G.say(Y, OJ, `おしい！ <ruby>正解<rt>せいかい</rt></ruby>は${Q.ans || Q.c[Q.a]}でした！`, v((hard ? '019h_' : '019_') + 'abcde'[i]));
        }
        m.remove();
      }
      $('tab').remove();
      $('msgMenu').classList.remove('hide');
      Sound.bgm('bgm_03_shopping', 0.3);
      return score >= 3;
    };

    // 詰め放題の袋（口が開いた → パンパン）
    const BAG_OPEN = `<img class="bag" src="${IMG}bag_open.webp">`, BAG_FULL = `<img class="bag" src="${IMG}bag_full.webp">`;
    const VEG = '<ruby>野菜<rt>やさい</rt></ruby>（じゃがいも・にんじん・たまねぎ）';

    const yaoyaTalk = async () => {
      // クイズのあとは、歩く画面のまま簡単な会話（立ち絵・暗転なし。ユーザー判断）
      if (f.gotVeg) {
        if (f.quizWin) await G.say(null, OJ, 'おいしいカレー<ruby>作<rt>つく</rt></ruby>ってな！', v('031'));
        else await G.say(null, OJ, '<ruby>次<rt>つぎ</rt></ruby>はリベンジしにおいで！', v('032'));
        G.showMsg(false); return;
      }
      await toTalk();
      await G.say(Y, OJ, 'おっ、〈名前〉ちゃん！ いらっしゃい！', v('002'), { noname: true });
      await G.say(R, N, 'こんにちは、おじさん！ じゃがいもと、にんじんと、たまねぎがほしいんですけど', v('003'));
      await G.say(Y, OJ, 'カレーかい？ いいねえ！ <ruby>今日<rt>きょう</rt></ruby>は<ruby>野菜<rt>やさい</rt></ruby>の<ruby>詰<rt>つ</rt></ruby>め<ruby>放題<rt>ほうだい</rt></ruby>をやってるよ。<ruby>袋<rt>ふくろ</rt></ruby>ひとつ200<ruby>円<rt>えん</rt></ruby>！', v('004'));
      await G.say(R, N, '200<ruby>円<rt>えん</rt></ruby>……', v('005'));
      await G.say(R, N, '（うっ。500<ruby>円<rt>えん</rt></ruby>のうちの200<ruby>円<rt>えん</rt></ruby>は<ruby>痛<rt>いた</rt></ruby>い）', v('006_inner'));
      await G.say(Y, OJ, '……と、<ruby>言<rt>い</rt></ruby>いたいところだけどな', v('007'));
      await G.say(Y, OJ, '<ruby>特売日<rt>とくばいび</rt></ruby><ruby>恒例<rt>こうれい</rt></ruby>、おじさんのクイズ<ruby>勝負<rt>しょうぶ</rt></ruby>！ <ruby>勝<rt>か</rt></ruby>ったら<ruby>詰<rt>つ</rt></ruby>め<ruby>放題<rt>ほうだい</rt></ruby>を100<ruby>円<rt>えん</rt></ruby>にまけてやる！', v('008'));
      await G.say(Y, OJ, '<ruby>八百屋<rt>やおや</rt></ruby>クイズ、5<ruby>問中<rt>もんちゅう</rt></ruby>3<ruby>問正解<rt>もんせいかい</rt></ruby>で〈名前〉ちゃんの<ruby>勝<rt>か</rt></ruby>ちだ！', v('009'), { noname: true });
      await G.say(R, N, '<ruby>本当<rt>ほんとう</rt></ruby>ですか！？ やります！', v('010'));
      await G.say(R, N, '（100<ruby>円<rt>えん</rt></ruby><ruby>浮<rt>う</rt></ruby>いたら<ruby>大<rt>おお</rt></ruby>きい！ <ruby>絶対<rt>ぜったい</rt></ruby><ruby>勝<rt>か</rt></ruby>つ！）', v('011_inner'));
      return quizPart();
    };

    // クイズから先（自動セーブはここ）
    const quizPart = async () => {
      Save.auto('quiz');
      const win = await quiz();
      f.quizWin = win;
      if (win) {
        yf('frustrated');
        await G.say(Y, OJ, 'まいった！ 〈名前〉ちゃんの<ruby>勝<rt>か</rt></ruby>ちだ！ <ruby>約束<rt>やくそく</rt></ruby>どおり、<ruby>詰<rt>つ</rt></ruby>め<ruby>放題<rt>ほうだい</rt></ruby>100<ruby>円<rt>えん</rt></ruby>！', v('020'), { noname: true });
        rf('smile');
        await G.say(R, N, 'やったー！ ありがとうございます！', v('021'));
        yf('base');
        G.showMsg(false);
        await G.item(BAG_OPEN);
        await G.say(R, N, '（じゃがいも、にんじん、たまねぎ。すきまなく、ぎゅうぎゅうに……）', v('022_inner'));
        await G.say(R, N, '（よし、もうひとつ。いける、まだいける！）', v('023_inner'));
        G.itemSwap(BAG_FULL);   // パンパンの袋は「まだいける！」のあと（ユーザー指摘）
        await G.say(Y, OJ, 'おいおい、<ruby>袋<rt>ふくろ</rt></ruby>が<ruby>破<rt>やぶ</rt></ruby>けちまうよ！', v('024'));
        G.showMsg(false);
        await G.itemHide();
        Sound.se('se_24_register'); await sleep(700);
        await G.itemGet('item_vegetables.webp', VEG, 100);
        await G.say(Y, OJ, '<ruby>毎度<rt>まいど</rt></ruby>あり！ おいしいカレー<ruby>作<rt>つく</rt></ruby>ってな！', v('025'));
      } else {
        await G.say(Y, OJ, '<ruby>残念<rt>ざんねん</rt></ruby>！ おじさんの<ruby>勝<rt>か</rt></ruby>ちだな！', v('026'));
        rf('sad');
        await G.say(R, N, 'うう、くやしい……', v('027'));
        await G.say(Y, OJ, 'でもまあ、<ruby>詰<rt>つ</rt></ruby>め<ruby>放題<rt>ほうだい</rt></ruby>は200<ruby>円<rt>えん</rt></ruby>でちゃんとやってるからな！ <ruby>好<rt>す</rt></ruby>きなだけ<ruby>詰<rt>つ</rt></ruby>めてきな！', v('028'));
        await G.say(R, N, '（200<ruby>円<rt>えん</rt></ruby>……しかたない。そのぶん、ぎゅうぎゅうに<ruby>詰<rt>つ</rt></ruby>めてやる！）', v('029_inner'));
        rf('base');
        G.showMsg(false);
        await G.item(BAG_OPEN);
        await G.waitClick();
        G.itemSwap(BAG_FULL);
        await G.waitClick();
        await G.itemHide();
        Sound.se('se_24_register'); await sleep(700);
        await G.itemGet('item_vegetables.webp', VEG, 200);
        await G.say(Y, OJ, '<ruby>毎度<rt>まいど</rt></ruby>あり！ また<ruby>挑戦<rt>ちょうせん</rt></ruby>しにおいで！', v('030'));
      }
      f.gotVeg = true;
      W.unpin('yaoya');
      G.state.items = G.state.items || {}; G.state.items.vegetables = true;
      await toWalk();
      W.arrow('right', true);   // 野菜を買ったら、次へ進める
      Save.enter('street2');   // このあとの手動セーブは、野菜を買ったあとの商店街の入口から
    };

    // クイズの直前から始めるとき
    if (opt.from === 'quiz') {
      me.x = 405; me.y = 428; me.dir = 'left'; W.draw(me);   // 八百屋の右どなり（重なると動けなくなる）
      W.unpin('yaoya');
      $('walkMenu').classList.add('hide');
      await toTalk();
      await quizPart();
      $('walkMenu').classList.remove('hide');
    }

    await W.control(me, {
      people: () => [
        { id: 'yaoya', onTalk: yaoyaTalk },
        { box: { x0: 525, x1: 615, y0: 330, y1: 412 }, at: { x: 570, y: 430 }, onTalk: posterAgain },   // 掲示板
        { box: { x0: 882, x1: 930, y0: 370, y1: 430 }, at: { x: 945, y: 434 }, near: 50, face: 'left', onTalk: boyTalk },   // 男の子（右横に立って話す）
      ],
      // 掲示板の前を通ると、自動で立ち止まる（1回目だけ）
      trigger: p => {
        if (!f.posterSeen && p.x > 545 && p.x < 595) { f.posterSeen = true; return posterEvent; }
        return null;
      },
      onEdge: async side => {
        if (side === 'right') {
          if (f.gotVeg) return true;
          await G.say(R, N, '（あっ、<ruby>八百屋<rt>やおや</rt></ruby>さんで<ruby>野菜<rt>やさい</rt></ruby><ruby>買<rt>か</rt></ruby>わなきゃ）', v('039_inner'));
        } else {
          await G.say(R, N, '（<ruby>材料<rt>ざいりょう</rt></ruby>をそろえるまで<ruby>帰<rt>かえ</rt></ruby>れない！）', 'vo_02_street1_006_inner');
        }
        G.showMsg(false);
        await W.walkTo(me, me.x + (side === 'right' ? -40 : 40), me.y);
        return false;
      },
    });

    await W.walkTo(me, 1320, me.y);
    W.arrow('right', false);
    clearInterval(boyT);
    Sound.stopBgm(0.8);
    await G.fadeOut(800);
    $('bg').classList.remove('walkBg');
    W.clear(); W.AREA = saveArea;
  },
};
