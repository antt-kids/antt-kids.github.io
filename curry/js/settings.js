// ===== せってい（2026-11-29、見本 画像/設定/settings_mock.html） =====
// ・BGM／効果音／声：10段階、最初は7
// ・文字の速さ：おそい／ふつう／はやい（最初はふつう）
// ・ふりがな：なし／あり（最初はあり）。起動の注意書きは、せっていより前に出るので いつも ふりがなを出す
// ・決めた設定はブラウザ（localStorage の curry_settings）におぼえさせる
const Settings = {
  KEY: 'curry_settings',
  DEF: { bgm: 7, se: 7, voice: 7, speed: 1, ruby: 1 },
  SPEED: [60, 35, 15],   // 1文字のミリ秒（おそい／ふつう／はやい）
  S: null,

  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) {}
    this.S = Object.assign({}, this.DEF, s || {});
    this.apply();
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.S)); } catch (e) {} },
  apply() {
    for (const k of ['bgm', 'se', 'voice']) Sound.setVolume(k, this.S[k]);
    G.textSpeed = this.SPEED[this.S.speed];
    document.body.classList.toggle('noruby', !this.S.ruby);
  },

  // せっていの画面。閉じたら終わる
  screen() {
    return new Promise(close => {
      if ($('setUI')) return close();
      const S = this.S;
      const ui = document.createElement('div'); ui.id = 'setUI';
      ui.innerHTML = `<div id="stPanel"><div id="stHead">せってい</div><div id="stRows"></div>
        <div id="stTry"><span class="lab">ためし</span><span id="stTt"></span></div>
        <div class="stBtns"><div class="btn" id="stReset">さいしょの設定にもどす</div><div class="btn" id="stBack">もどる</div></div></div>`;
      $('stage').appendChild(ui);
      ui.addEventListener('pointerdown', e => e.stopPropagation());   // うしろの場面に届かないように
      const rows = ui.querySelector('#stRows');
      const items = [];   // キーボードで動く行（行ごとに left/right/enter）

      const volRow = (key, label) => {
        const r = document.createElement('div'); r.className = 'stRow';
        r.innerHTML = `<div class="name">${label}</div><div class="ctrl"><div class="pm">−</div><div class="bar">${'<i></i>'.repeat(10)}</div><div class="pm">＋</div><div class="num"></div></div>`;
        const [m, p] = r.querySelectorAll('.pm');
        const draw = () => { r.querySelectorAll('.bar i').forEach((e, k) => e.classList.toggle('on', k < S[key])); r.querySelector('.num').textContent = S[key]; };
        const add = d => {
          const n = Math.max(0, Math.min(10, S[key] + d)); if (n === S[key]) return;
          S[key] = n; this.apply(); this.save(); draw();
          Sound.se(key === 'se' ? 'se_02_cursor' : 'se_02_cursor');
        };
        m.onclick = e => { e.stopPropagation(); add(-1); };
        p.onclick = e => { e.stopPropagation(); add(1); };
        // めもりを押すと、その数にする
        r.querySelectorAll('.bar i').forEach((el, k) => { el.onclick = e => { e.stopPropagation(); add(k + 1 - S[key]); }; });
        draw(); rows.appendChild(r);
        items.push({ el: r, left: () => add(-1), right: () => add(1), redraw: draw });
      };
      const optRow = (key, label, opts, after) => {
        const r = document.createElement('div'); r.className = 'stRow';
        r.innerHTML = `<div class="name">${label}</div><div class="ctrl">${opts.map(o => `<div class="opt">${o}</div>`).join('')}</div>`;
        const os = [...r.querySelectorAll('.opt')];
        const draw = () => os.forEach((e, k) => e.classList.toggle('on', k === S[key]));
        const set = k => {
          k = Math.max(0, Math.min(opts.length - 1, k)); if (k === S[key]) return;
          S[key] = k; this.apply(); this.save(); draw(); Sound.se('se_02_cursor'); if (after) after();
        };
        os.forEach((e, k) => { e.onclick = ev => { ev.stopPropagation(); set(k); }; });
        draw(); rows.appendChild(r);
        items.push({ el: r, left: () => set(S[key] - 1), right: () => set(S[key] + 1), redraw: draw });
      };

      volRow('bgm', 'BGM'); volRow('se', '効果音'); volRow('voice', '声');
      optRow('speed', '文字の速さ', ['おそい', 'ふつう', 'はやい'], () => play());
      optRow('ruby', 'ふりがな', ['なし', 'あり'], () => play());
      const back = ui.querySelector('#stBack'), reset = ui.querySelector('#stReset');
      items.push({ el: reset, enter: () => doReset() });
      items.push({ el: back, enter: () => end() });

      // ためしの文（ふりがなは ruby で付ける）
      const parts = ['<ruby>商店街<rt>しょうてんがい</rt></ruby>', 'の', '<ruby>特売日<rt>とくばいび</rt></ruby>', '……', '<ruby>今日<rt>きょう</rt></ruby>', 'だ！'];
      let tm = 0;
      const play = () => {
        clearInterval(tm); const tt = ui.querySelector('#stTt'); let k = 0; tt.innerHTML = '';
        tm = setInterval(() => { k++; tt.innerHTML = parts.slice(0, k).join(''); if (k >= parts.length) clearInterval(tm); }, this.SPEED[S.speed] * 3);
      };
      ui.querySelector('#stTt').onclick = e => { e.stopPropagation(); play(); };
      play();

      const doReset = () => {
        Object.assign(S, this.DEF); this.apply(); this.save();
        items.forEach(it => it.redraw && it.redraw()); Sound.se('se_01_decision'); play();
      };
      reset.onclick = e => { e.stopPropagation(); doReset(); };
      back.onclick = e => { e.stopPropagation(); Sound.se('se_03_cancel'); end(); };

      let sel = 0;
      const setSel = i => { sel = (i + items.length) % items.length; items.forEach((it, k) => it.el.classList.toggle('sel', k === sel)); };
      items.forEach((it, i) => { it.el.addEventListener('mouseenter', () => setSel(i)); });
      const key = e => {
        e.stopImmediatePropagation();   // うしろの場面にキーが届かないように
        const it = items[sel];
        if (e.key === 'ArrowDown') { e.preventDefault(); setSel(sel + 1); Sound.se('se_02_cursor'); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(sel - 1); Sound.se('se_02_cursor'); }
        else if (e.key === 'ArrowLeft' && it.left) { e.preventDefault(); it.left(); }
        else if (e.key === 'ArrowRight' && it.right) { e.preventDefault(); it.right(); }
        else if ((e.key === 'Enter' || e.key === ' ') && it.enter) { e.preventDefault(); if (it.el === back) Sound.se('se_03_cancel'); it.enter(); }
        else if (e.key === 'Escape') { Sound.se('se_03_cancel'); end(); }
      };
      const end = () => {
        clearInterval(tm);
        document.removeEventListener('keydown', key, true);
        ui.remove(); close();
      };
      document.addEventListener('keydown', key, true);
      setSel(0);
    });
  },
};
