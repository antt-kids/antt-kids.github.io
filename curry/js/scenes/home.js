// ===== 6. 帰宅 =====
// シナリオ第3稿「6. 帰宅」。声は vo_06_home_001〜006。双子がいないので窓で進める（立ち絵はりんごだけ、鞄あり）
const Home = {
  POS: { rinngo: { left: -60, top: 40, height: 900 } },   // リビングと同じ位置

  async run() {
    const R = 'rinngo', N = '〈名前〉';
    const v = n => 'vo_06_home_' + n;
    const it = G.state.items = G.state.items || {};
    const f = G.state.flags;
    const hasApple = !!(f.apple || it.apple), hasChoco = !!(f.choco || it.choco);
    const hasHidden = hasApple || hasChoco || !!(f.love || it.love);

    Sound.preload([
      ['bgm', 'bgm_01_daily'],
      ...['001', '002_inner', '003_inner', hasHidden ? '004_inner' : '005_inner', '006'].map(n => ['voice', v(n)]),
      ['se', 'se_04_popup'],
    ]);

    G.resetView();
    $('screen').className = ''; $('screen').innerHTML = '';
    G.setTalk('window');
    G.bg('bg_living_evening.webp');
    G.show(R, 'rinngo_bag_base.webp', this.POS.rinngo);
    G.focus(null);
    G.showMoney(true);
    Sound.stopBgm();
    Sound.bgm('bgm_01_daily', 0.3);
    await G.fadeIn(600);

    await G.say(R, N, 'ただいまー……って、まだふたりとも<ruby>帰<rt>かえ</rt></ruby>ってないか', v('001'));
    await G.say(R, N, '（よし、<ruby>材料<rt>ざいりょう</rt></ruby>チェック！）', v('002_inner'));

    // 【買ってきたものを並べる】野菜・豚こま・カレールー、持っていればりんご・板チョコ・愛情（ハート）
    const list = ['item_vegetables.webp', 'item_pork.webp', 'item_roux.webp'];
    if (hasApple) list.push('item_apple.webp');
    if (hasChoco) list.push('item_chocolate.webp');
    if (f.love || it.love) list.push('item_love.webp');
    G.showMsg(false); G.focus(null);
    const W = list.length * 150 + 40;
    await G.item('<div class="lineup"></div>', { w: W, h: 200, top: 140 });
    const row = $('itemInner').querySelector('.lineup');
    for (const file of list) {
      const img = document.createElement('img');
      img.src = IMG + file; img.className = 'pop';
      row.appendChild(img);
      Sound.se('se_04_popup');
      await sleep(350);
    }
    await sleep(250);

    await G.say(R, N, '（じゃがいも、にんじん、たまねぎ、<ruby>豚<rt>ぶた</rt></ruby>こま、カレールー。<ruby>全部<rt>ぜんぶ</rt></ruby>そろった！）', v('003_inner'));
    if (hasHidden) await G.say(R, N, '（<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>もある。これならきっと、おいしいカレーができる！）', v('004_inner'));
    else await G.say(R, N, '（<ruby>隠<rt>かく</rt></ruby>し<ruby>味<rt>あじ</rt></ruby>はないけど……<ruby>腕<rt>うで</rt></ruby>でカバーするしかない！）', v('005_inner'));
    await G.itemHide();

    G.face(R, 'rinngo_bag_smile.webp');
    await G.say(R, N, 'よーし。<ruby>作<rt>つく</rt></ruby>るぞ、カレー！', v('006'));

    Sound.stopBgm(0.8);
    await G.fadeOut(800);
    G.clearCharas(); G.showMsg(false);
  },
};
