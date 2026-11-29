// ===== もちもの（2026-11-29、見本 画像/会話UI/items_mock.html） =====
// ・カレーの材料：野菜／豚こま／カレールー。持っていなければ グレーで名前だけ出す
// ・かくし味：りんご／チョコ／愛情。持っていなければ「？」の点線枠と「？？？」
// ・持ち物は G.state.items（vegetables／pork／roux／apple／choco／love）。野菜と豚こまと愛情は G.state.flags でも見る
const Items = {
  MATERIAL: [
    { key: 'vegetables', flag: 'gotVeg', name: '野菜', img: 'item_vegetables.webp' },
    { key: 'pork', flag: 'gotPork', name: '豚こま', img: 'item_pork.webp' },
    { key: 'roux', name: 'カレールー', img: 'item_roux.webp' },
  ],
  SECRET: [
    { key: 'apple', name: 'りんご', img: 'item_apple.webp' },
    { key: 'choco', name: 'チョコ', img: 'item_chocolate.webp' },
    { key: 'love', flag: 'love', name: '愛情', img: 'item_love.webp' },
  ],

  has(d) {
    const it = G.state.items || {}, f = G.state.flags || {};
    return !!(it[d.key] || (d.flag && f[d.flag]));
  },

  // もちものの画面。閉じたら終わる
  screen() {
    return new Promise(close => {
      if ($('itUI')) return close();
      const cell = (d, secret) => {
        const got = this.has(d);
        if (secret && !got) return `<div class="itCell q"><div class="box">？</div><div class="nm">？？？</div></div>`;
        return `<div class="itCell${got ? ' got' : ''}"><div class="box"><img src="${IMG}${d.img}" alt=""></div><div class="nm">${d.name}</div></div>`;
      };
      const ui = document.createElement('div'); ui.id = 'itUI';
      ui.innerHTML = `<div id="itPanel"><div id="itHead">もちもの</div>
        <h3>カレーの材料</h3><div class="itRow">${this.MATERIAL.map(d => cell(d, false)).join('')}</div>
        <h3>かくし味</h3><div class="itRow">${this.SECRET.map(d => cell(d, true)).join('')}</div>
        <div class="stBtns"><div class="btn sel" id="itBack">もどる</div></div></div>`;
      $('stage').appendChild(ui);
      ui.addEventListener('pointerdown', e => e.stopPropagation());   // うしろの場面に届かないように
      const key = e => {
        e.stopImmediatePropagation();   // うしろの場面にキーが届かないように
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); end(); }
      };
      const end = () => {
        Sound.se('se_03_cancel');
        document.removeEventListener('keydown', key, true);
        ui.remove(); close();
      };
      ui.querySelector('#itBack').onclick = e => { e.stopPropagation(); end(); };
      document.addEventListener('keydown', key, true);
    });
  },
};
