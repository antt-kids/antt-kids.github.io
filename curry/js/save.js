// ===== セーブ／ロード（2026-11-28） =====
// ・枠は「じどうセーブ」＋「セーブ1〜3」。ブラウザ（localStorage）に保存する
// ・手動セーブ：ロードすると、その場所の入口から始まる（持ち物・残金は入口に入ったときのもの）
// ・自動セーブ：ミニゲームの直前（八百屋クイズ／じゃんけん／間違い探し／カレーバトル）。
//   「やりなおす」用に3つは別々に保存し、画面の「じどうセーブ」の欄には いちばん新しいものを出す
// ・ロードは、画面を読みこみ直して その場所から始める（sessionStorage で受けわたす）
const Save = {
  KEY: 'curry_save_',          // curry_save_1〜3、curry_save_auto
  CP: 'curry_cp_',             // curry_cp_quiz／janken／spot／battle
  RESUME: 'curry_resume',
  // 場所の名前とサムネイル
  AREAS: {
    living:  { place: '家のリビング',               img: 'bg_living_day.webp' },
    street1: { place: '家の前の通り',               img: 'bg_street_home.webp' },
    street2: { place: '商店街の入口の通り',         img: 'bg_street_shop.webp' },
    quiz:    { place: '八百屋（クイズの前）',       img: 'bg_street_shop.webp' },
    butcher: { place: '肉屋と魚屋の通り',           img: 'bg_street_butcher.webp' },
    janken:  { place: '肉屋（じゃんけんの前）',     img: 'bg_street_butcher.webp' },
    nagano:  { place: 'ナガノ商店の通り',           img: 'bg_street_nagano.webp' },
    spot:    { place: 'ナガノ商店（間違い探しの前）', img: 'bg_nagano_store.webp' },
    home:    { place: '家（帰宅）',                 img: 'bg_living_evening.webp' },
    battle:  { place: 'カレーバトルの前',           img: 'bg_living_evening.webp' },
  },
  cur: null,        // いまいる場所
  curState: null,   // その場所に入ったときの状態

  _get(k) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  _set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  _clone(o) { return JSON.parse(JSON.stringify(o)); },
  _date() {
    const d = new Date(), z = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${z(d.getMonth() + 1)}/${z(d.getDate())}　${z(d.getHours())}:${z(d.getMinutes())}`;
  },
  _data() { return { at: this.cur, state: this._clone(this.curState), date: this._date() }; },

  // 場所に入ったとき（手動セーブはここから始まる）
  enter(id) { this.cur = id; this.curState = this._clone(G.state); },
  // 自動セーブ
  auto(id) {
    this.enter(id);
    const d = this._data();
    this._set(this.CP + id, d);
    this._set(this.KEY + 'auto', d);
  },
  // やりなおす用の控え（なければ null）
  cp(id) { const d = this._get(this.CP + id); return d ? d.state : null; },
  any() { return ['auto', 1, 2, 3].some(k => this._get(this.KEY + k)); },

  // ロード：読みこみ直して始める
  _load(d) {
    try { sessionStorage.setItem(this.RESUME, JSON.stringify(d)); } catch (e) {}
    location.href = location.pathname;
  },
  // 読みこみ直したあと、main.js が受けとる
  takeResume() {
    try {
      const s = sessionStorage.getItem(this.RESUME);
      sessionStorage.removeItem(this.RESUME);
      return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
  },

  // ---------- セーブ／ロードの画面（見本 画像/セーブ/save_mock.html） ----------
  // mode：'save'／'load'　戻り値：閉じたら終わる（ロードを選んだら読みこみ直す）
  screen(mode) {
    return new Promise(close => {
      if ($('saveUI')) return close();
      const ui = document.createElement('div'); ui.id = 'saveUI';
      ui.innerHTML = `<div id="svPanel"><div id="svHead">${mode === 'save' ? 'セーブ' : 'ロード'}</div>
        <div id="svSlots"></div><div class="btn" id="svBack">もどる</div>
        <div id="svAsk"><div class="q">上書きしますか？</div><div class="row"><div class="btn">はい</div><div class="btn">いいえ</div></div></div></div>`;
      $('stage').appendChild(ui);
      // うしろの場面に、クリックやキーが届かないようにする
      ui.addEventListener('pointerdown', e => e.stopPropagation());

      const box = ui.querySelector('#svSlots');
      const slots = [['auto', 'じどう<br>セーブ'], [1, 'セーブ1'], [2, 'セーブ2'], [3, 'セーブ3']];
      let items = [], sel = 0, asking = false, ak = 1, askFor = null;

      const draw = () => {
        box.innerHTML = '';
        slots.forEach(([k, lab]) => {
          const d = this._get(this.KEY + k), a = d && this.AREAS[d.at];
          const s = document.createElement('div');
          s.className = 'slot' + (d ? '' : ' empty');
          s.dataset.k = k;
          s.innerHTML = `<div class="lab">${lab}</div>` + (d && a
            ? `<img class="thumb" src="${IMG}${a.img}"><div class="info"><div class="place">${a.place}</div><div class="sub">残金 ${d.state.money}円　／　${d.date}</div></div>`
            : `<div class="thumb"></div><div class="info none">まだ ありません</div>`);
          // セーブのとき：じどうセーブには書きこめない／ロードのとき：空の欄は選べない
          if ((mode === 'save' && k === 'auto') || (mode === 'load' && !d)) s.classList.add('off');
          box.appendChild(s);
        });
        items = [...box.children, ui.querySelector('#svBack')].filter(e => !e.classList.contains('off'));
        items.forEach((e, i) => { e.onmouseenter = () => { if (!asking) setSel(i); }; e.onclick = ev => { ev.stopPropagation(); pick(i); }; });
        setSel(Math.min(sel, items.length - 1), true);
      };
      const setSel = (i, quiet) => { if (i !== sel && !quiet) Sound.se('se_02_cursor'); sel = i; items.forEach((e, k) => e.classList.toggle('sel', k === i)); };

      const askEl = ui.querySelector('#svAsk'), yn = [...askEl.querySelectorAll('.btn')];
      const setAsk = i => { if (i !== ak) Sound.se('se_02_cursor'); ak = i; yn.forEach((b, k) => b.classList.toggle('sel', k === i)); };
      yn.forEach((b, i) => { b.onmouseenter = () => setAsk(i); b.onclick = e => { e.stopPropagation(); answer(i); }; });

      const write = k => {
        if (!this.cur) { G.toast('ここではセーブできません'); return; }
        if (this._set(this.KEY + k, this._data())) { Sound.se('se_01_decision'); G.toast('セーブしました'); }
        else G.toast('セーブできませんでした');
        draw();
      };
      const pick = i => {
        if (asking) return;
        const e = items[i];
        if (e.id === 'svBack') { Sound.se('se_03_cancel'); return end(); }
        const k = e.dataset.k, d = this._get(this.KEY + k);
        if (mode === 'save') {
          if (d) { asking = true; askFor = k; askEl.style.display = 'flex'; ak = 1; yn.forEach((b, j) => b.classList.toggle('sel', j === 1)); Sound.se('se_01_decision'); }
          else write(k);
        } else if (d) {
          Sound.se('se_01_decision');
          end(); this._load(d);
        }
      };
      const answer = i => {
        asking = false; askEl.style.display = 'none';
        if (i === 0) write(askFor); else Sound.se('se_03_cancel');
      };
      // 歩く場面や会話にキーが届かないように止める
      const key = e => {
        e.stopImmediatePropagation();
        if (asking) {
          if (e.key.startsWith('Arrow')) { e.preventDefault(); setAsk(ak ? 0 : 1); }
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); answer(ak); }
          if (e.key === 'Escape') answer(1);
          return;
        }
        if (e.key === 'ArrowDown') { e.preventDefault(); setSel((sel + 1) % items.length); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSel((sel + items.length - 1) % items.length); }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(sel); }
        if (e.key === 'Escape') { Sound.se('se_03_cancel'); end(); }
      };
      const end = () => {
        document.removeEventListener('keydown', key, true);
        ui.remove(); close();
      };
      document.addEventListener('keydown', key, true);
      sel = 0; draw();
    });
  },
};
