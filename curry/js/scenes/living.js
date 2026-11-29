// ===== 1. リビング（導入） =====
// シナリオ第3稿「1. リビング（導入）」。声は vo_01_living_001〜026（011は無言なので声なし）
const Living = {
  // 立ち絵の位置（身長のきまり：いちばん背の高いりんごの頭を上から約40px、双子は身長差の分だけ下げる。顔の大きさをそろえる）
  POS: {
    rinngo: { left: -60, top: 40, height: 900 },
    kou:    { right: 280, top: 310, height: 612 },
    ou:     { right: 0,   top: 312, height: 612 },
  },
  // 吹き出しの位置（双子が出る場面なので、窓ではなく吹き出し）
  BUBBLE: {
    rinngo:    { type: 'L', left: 360, top: 90 },             // りんごの顔の右横
    rinngoLow: { type: 'L', left: 360, top: 488, up: true },  // アイテム枠が出ているとき
    kou:       { type: 'D', cx: 828,  bottom: 300 },          // こうの頭の上
    ou:        { type: 'D', cx: 1100, bottom: 300 },          // おうの頭の上
    'kou+ou':  { type: 'D', cx: 965,  bottom: 300 },          // 2人いっしょ
  },

  async run() {
    const R = 'rinngo', K = 'kou', O = 'ou', N = '〈名前〉';
    const v = n => 'vo_01_living_' + n;
    const face = f => G.face(R, 'rinngo_nobag_' + f + '.webp');

    Sound.preload([
      ['bgm', 'bgm_01_daily'],
      ...['001','002','003','004','005','006_inner','007','008','009_inner','010_inner'].map(n => ['voice', v(n)]),
      ['se', 'se_23_purse_open'], ['se', 'se_04_popup'], ['se', 'se_15_flyer_kira'],
    ]);

    await G.fadeOut(400);
    $('screen').className = ''; $('screen').innerHTML = '';
    G.resetView();
    G.setTalk('bubble', this.BUBBLE);
    G.bg('bg_living_day.webp');
    G.show(R, 'rinngo_nobag_base.webp', this.POS.rinngo);
    G.show(K, 'kou_base.webp', this.POS.kou);
    G.show(O, 'ou_base.webp', this.POS.ou);
    // テーブルの上のチラシ（小さな紙）
    $('props').innerHTML = '<div class="tableFlyer" style="left:516px;top:444px"></div>';
    G.focus(null);
    Sound.stopBgm();
    Sound.bgm('bgm_01_daily', 0.3);   // 声のある場面なのでBGMは小さく
    await G.fadeIn(600);

    await G.say(K, 'こう', 'ねえちゃん！\n<ruby>今日<rt>きょう</rt></ruby>の<ruby>晩<rt>ばん</rt></ruby>ごはん、カレーな！', v('001'));
    // 残りの声を先読み
    Sound.preload(['012_inner','013_inner','014_inner','015_inner','016_inner','017','018','019','020_inner','021','022','023_inner','024','025','026_inner'].map(n => ['voice', v(n)]));
    await G.say(O, 'おう', 'ねえちゃ〜ん、\nカレーがいいなぁ', v('002'));
    await G.say(R, N, 'はいはい、わかったから。\nちょっと<ruby>落<rt>お</rt></ruby>ち<ruby>着<rt>つ</rt></ruby>いて', v('003'));
    await G.say(K, 'こう', '<ruby>絶対<rt>ぜったい</rt></ruby>カレーだからな！\n<ruby>約束<rt>やくそく</rt></ruby>だぞ！', v('004'));
    await G.say(O, 'おう', 'ぼく、\nおかわり<ruby>三回<rt>さんかい</rt></ruby>するんだぁ', v('005'));
    await G.say(R, N, '（<ruby>三回<rt>さんかい</rt></ruby>……。\n<ruby>食<rt>た</rt></ruby>べ<ruby>盛<rt>ざか</rt></ruby>りの<ruby>小学生<rt>しょうがくせい</rt></ruby>ふたり、おそるべし）', v('006_inner'));
    await G.say(K, 'こう', 'お<ruby>父<rt>とう</rt></ruby>さんもお<ruby>母<rt>かあ</rt></ruby>さんも、\n<ruby>今日<rt>きょう</rt></ruby>おそいんだろ？', v('007'));
    await G.say(R, N, 'うん。<ruby>帰<rt>かえ</rt></ruby>ってくるのは\n<ruby>晩<rt>ばん</rt></ruby>ごはんのころかな', v('008'));
    await G.say(R, N, '（<ruby>両親<rt>りょうしん</rt></ruby>とも<ruby>仕事<rt>しごと</rt></ruby>が<ruby>忙<rt>いそが</rt></ruby>しいから、\n<ruby>晩<rt>ばん</rt></ruby>ごはんは<ruby>私<rt>わたし</rt></ruby>の<ruby>担当<rt>たんとう</rt></ruby>。）／（<ruby>家族<rt>かぞく</rt></ruby>5<ruby>人分<rt>にんぶん</rt></ruby>、<ruby>毎日<rt>まいにち</rt></ruby>だ）', v('009_inner'));
    await G.say(R, N, '（カレーなら<ruby>安<rt>やす</rt></ruby>くできるし、\nたくさん<ruby>作<rt>つく</rt></ruby>れるし。）／（えーっと、\n<ruby>食費<rt>しょくひ</rt></ruby>のお<ruby>財布<rt>さいふ</rt></ruby>は……）', v('010_inner'));

    // 【財布】閉じた財布 →（財布を開ける音）→ 開いた財布
    G.showMsg(false);
    await G.item(`<img class="purse" src="${IMG}purse_closed.webp">`);
    await sleep(700);
    Sound.se('se_23_purse_open');
    await sleep(250);
    G.itemSwap(`<img class="purse" src="${IMG}purse_open.webp">`);
    await sleep(500);
    // 残金の表示はここから（財布の中身がわかったところ）
    G.showMoney(true);

    face('freeze');
    await G.say(R, N, '…………', null, { at: 'rinngoLow' });
    await G.say(R, N, '（ご、500<ruby>円<rt>えん</rt></ruby>）', v('012_inner'), { at: 'rinngoLow' });
    await G.itemHide();
    await G.say(R, N, '（……そうだった。\n<ruby>先週<rt>せんしゅう</rt></ruby>、<ruby>友<rt>とも</rt></ruby>だちと<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>に<ruby>行<rt>い</rt></ruby>ったとき、）／（<ruby>自分<rt>じぶん</rt></ruby>のお<ruby>金<rt>かね</rt></ruby>が<ruby>足<rt>た</rt></ruby>りなくて）', v('013_inner'));
    await G.say(R, N, '（このお<ruby>財布<rt>さいふ</rt></ruby>から、\nこっそり……）', v('014_inner'));
    await G.say(R, N, '（ちょっと<ruby>借<rt>か</rt></ruby>りるだけの\nつもりだったのに！）／（<ruby>次<rt>つぎ</rt></ruby>に<ruby>食費<rt>しょくひ</rt></ruby>がもらえるのは、\n<ruby>明日<rt>あした</rt></ruby>）', v('015_inner'));
    await G.say(R, N, '（お<ruby>父<rt>とう</rt></ruby>さんとお<ruby>母<rt>かあ</rt></ruby>さんには\n<ruby>言<rt>い</rt></ruby>えない。）／（<ruby>言<rt>い</rt></ruby>ったら<ruby>絶対<rt>ぜったい</rt></ruby><ruby>怒<rt>おこ</rt></ruby>られる）', v('016_inner'));
    await G.say(K, 'こう', 'ねえちゃん、\nなんで<ruby>財布<rt>さいふ</rt></ruby><ruby>見<rt>み</rt></ruby>て<ruby>固<rt>かた</rt></ruby>まってんの？', v('017'));
    face('panic');
    await G.say(R, N, 'な、なんでもない！\nなんでもないよ！', v('018'));
    await G.say(O, 'おう', 'ねえちゃ〜ん、\nカレー<ruby>作<rt>つく</rt></ruby>れる？', v('019'));
    face('base');
    await G.say(R, N, '（500<ruby>円<rt>えん</rt></ruby>で、<ruby>家族<rt>かぞく</rt></ruby>5<ruby>人分<rt>にんぶん</rt></ruby>のカレー。\n……<ruby>無理<rt>むり</rt></ruby>では？）', v('020_inner'));

    // 【チラシがキラッと光る】
    G.showMsg(false); G.focus(null);
    await sleep(300);
    const k = document.createElement('div'); k.className = 'kira'; k.style.left = '539px'; k.style.top = '448px';
    $('props').appendChild(k); Sound.se('se_15_flyer_kira');
    await sleep(900); k.remove();

    await G.say(R, N, '……ん？ これって', v('021'));
    // 【チラシのアップ】
    G.showMsg(false);
    await G.item(FLYER_HTML, { w: 560, h: 410, top: 60 });
    await G.say(R, N, '<ruby>商店街<rt>しょうてんがい</rt></ruby>の<ruby>特売日<rt>とくばいび</rt></ruby>……\n<ruby>今日<rt>きょう</rt></ruby>だ！', v('022'), { at: 'rinngoLow' });
    await G.say(R, N, '（<ruby>特売<rt>とくばい</rt></ruby>なら、\n500<ruby>円<rt>えん</rt></ruby>でもなんとかなるかも！）', v('023_inner'), { at: 'rinngoLow' });
    await G.itemHide();
    face('smile');
    await G.say(R, N, 'よーし！ ふたりとも、\n<ruby>今日<rt>きょう</rt></ruby>はカレーにするよ！', v('024'));
    await G.say([K, O], 'こう・おう', 'やったー！', v('025'));
    await G.say(R, N, '（<ruby>目標<rt>もくひょう</rt></ruby>、<ruby>予算<rt>よさん</rt></ruby>500<ruby>円<rt>えん</rt></ruby>で\nカレーの<ruby>材料<rt>ざいりょう</rt></ruby>をそろえる！）／（がんばれ、<ruby>私<rt>わたし</rt></ruby>！）', v('026_inner'));

    // 【目標の表示】
    $('walkMenu').classList.add('hide'); G.showMoney(false); G.focus(null);
    await G.banner('<ruby>予算<rt>よさん</rt></ruby>500<ruby>円<rt>えん</rt></ruby>で、カレーの<ruby>材料<rt>ざいりょう</rt></ruby>をそろえよう！');
    Sound.stopBgm(0.8);
    await G.fadeOut(800);
  },
};

// チラシ（アイテム枠の中）
const FLYER_HTML = `
<div id="flyer"><div class="inner">
  <div class="head"><span class="sm">商店街</span><span class="big">秋の大特売日</span><span class="today">本日<br>限り</span></div>
  <div class="main">
    <div class="deal"><span class="tag">八百屋</span><div class="name">野菜 詰め放題</div>
      <div class="note">じゃがいも<br>にんじん・たまねぎ<br>1袋</div><div class="price">200<small>円</small></div></div>
    <div class="deal"><span class="tag">肉屋</span><div class="burst">数量<br>限定</div><div class="name">豚こま</div>
      <div class="note">300g<br>ふだんは<br>100g 100円</div><div class="price">100<small>円</small></div></div>
  </div>
  <div class="sub">
    <div><span class="s">魚屋</span><div class="n">さんま 1尾</div><div class="p">98<small>円</small></div></div>
    <div><span class="s">米屋</span><div class="n">新米 5kg</div><div class="p">1980<small>円</small></div></div>
    <div><span class="s">お茶屋</span><div class="n">ほうじ茶 100g</div><div class="p">298<small>円</small></div></div>
    <div><span class="s">パン屋</span><div class="n">食パン 1斤</div><div class="p">150<small>円</small></div></div>
    <div><span class="s">花屋</span><div class="n">小菊 1束</div><div class="p">198<small>円</small></div></div>
    <div><span class="s">洋服屋</span><div class="n">秋物 全品</div><div class="p">2割引</div></div>
  </div>
  <div class="foot"><span>お買い得品いっぱい！</span><span class="mini">※売り切れの節はご容赦ください</span></div>
</div></div>`;
