// ===== ゲームの共通のしくみ =====
const $ = id => document.getElementById(id);
const IMG = 'assets/img/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const G = {
  state: { name: 'りんご', money: 500, flags: {} },
  textSpeed: 35,          // 1文字のミリ秒（せっていの「文字の速さ」で 60／35／15 になる。settings.js）

  // ---------- 画面の大きさ ----------
  fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    $('stage').style.transform = `translate(-50%,-50%) scale(${s})`;
  },
  canFullscreen() {
    const el = document.documentElement;
    return !!(document.fullscreenEnabled && el && typeof el.requestFullscreen === 'function');
  },
  isFullscreen() { return !!document.fullscreenElement; },
  async toggleFullscreen() {
    try {
      if (this.isFullscreen()) await document.exitFullscreen();
      else if (this.canFullscreen()) await document.documentElement.requestFullscreen();
    } catch (e) {}
  },
  _fsLabel() {
    return this.isFullscreen()
      ? 'もとに<ruby>戻<rt>もど</rt></ruby>す'
      : '<ruby>全画面<rt>ぜんがめん</rt></ruby>';
  },
  _updFsBtns() {
    const label = this._fsLabel();
    document.querySelectorAll('.mb.fsBtn, #titleFs').forEach(el => { el.innerHTML = label; });
  },

  // ---------- 入力（クリック・タップ・Enter・スペース） ----------
  _advance: null,
  waitClick() { return new Promise(r => { this._advance = r; }); },
  _onInput() {
    Sound.unlock();
    if ($('ask').style.display === 'flex') return;
    const f = this._advance; if (f) { this._advance = null; f(); }
  },

  // ---------- 名前の差しこみ ----------
  _esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); },
  fill(t) { return t.replace(/〈名前〉/g, this.state.name); },
  fillHtml(t) { return t.replace(/〈名前〉/g, this._esc(this.state.name)); },

  // ---------- 背景・立ち絵 ----------
  bg(file) { $('bg').src = IMG + file; },
  charas: {},
  // pos：{left|right, top, height}
  show(id, file, pos) {
    let el = this.charas[id];
    if (!el) { el = document.createElement('img'); el.className = 'chara'; $('charas').appendChild(el); this.charas[id] = el; }
    el.src = IMG + file;
    if (pos) { el.style.cssText = ''; Object.entries(pos).forEach(([k, v]) => el.style[k] = typeof v === 'number' ? v + 'px' : v); }
  },
  face(id, file) { if (this.charas[id]) this.charas[id].src = IMG + file; },
  hideChara(id) { if (this.charas[id]) { this.charas[id].remove(); delete this.charas[id]; } },
  clearCharas() { Object.keys(this.charas).forEach(k => this.hideChara(k)); },
  // しゃべっている人だけ明るく（null＝全員明るい）
  focus(who) {
    const list = who == null ? null : [].concat(who);
    Object.entries(this.charas).forEach(([k, el]) => el.classList.toggle('off', !!list && !list.includes(k)));
  },

  // ---------- メッセージ ----------
  _typing: false,
  showMsg(on) { $('msg').classList.toggle('hide', !on); },
  // 会話の出し方：'window'＝メッセージ窓／'bubble'＝吹き出し（双子が出る場面）
  talk: 'window',
  anchors: {},   // 吹き出しの位置（場面ごとに決める）
  setTalk(mode, anchors) {
    this.talk = mode; this.anchors = anchors || {};
    $('bubble').classList.add('hide');
    this.showMsg(false);
    $('walkMenu').classList.toggle('hide', mode !== 'bubble');
  },

  // 1文字ずつ出す（rubyのかたまりは1文字として扱う。クリックで全部出す）
  _tokens(html) {
    const out = [];
    const re = /<ruby>[\s\S]*?<\/ruby>|<[^>]+>|[\s\S]/gu;
    let m;
    while ((m = re.exec(html)) !== null) out.push(m[0]);
    return out;
  },
  _type(el, full) {
    const chars = this._tokens(full); let k = 0;
    this._typing = true;
    return new Promise(done => {
      const tick = () => {
        if (!this._typing) { el.innerHTML = full; return done(); }
        k++; el.innerHTML = chars.slice(0, k).join('');
        if (k >= chars.length) return done();
        this._typeTimer = setTimeout(tick, this.textSpeed);
      };
      this._advance = () => { this._typing = false; clearTimeout(this._typeTimer); el.innerHTML = full; done(); };
      tick();
    }).then(() => { this._typing = false; });
  },

  // who：明るくする立ち絵のid（配列も可）　name：札の文字（null＝地の文）
  // text：「／」で吹き出しを区切る、「\n」で改行（吹き出しのときだけ）
  // opt.at：吹き出しの位置を場面の決まりと変えるとき　opt.noname：名前抜きの声があるセリフ
  async say(who, name, text, voice, opt = {}) {
    if (opt.focus !== false) this.focus(who);
    let v = voice;
    if (v && opt.noname && this.state.name !== 'りんご') v = v + '_noname';
    if (v) Sound.voice(v);
    const pages = this.fillHtml(text).split('／');

    if (this.talk === 'bubble') {
      const b = $('bubble'), bt = b.querySelector('.bt'), nx = b.querySelector('.nx');
      const key = opt.at || [].concat(who).join('+');
      const a = this.anchors[key] || {};
      const inner = pages[0].startsWith('（');
      b.querySelector('.tag').textContent = name ? this.fill(name) : '';
      b.querySelector('.tag').classList.toggle('hide', !name);
      for (const pg of pages) {
        b.className = '';
        b.classList.add(...(inner && a.type === 'L' ? ['cloud'] : ['tail' + (a.type || 'D')]));
        if (a.up) b.classList.add('up');
        // 大きさを決めてから位置を合わせる
        bt.innerHTML = pg; nx.classList.remove('on');
        b.style.cssText = 'visibility:hidden;left:0;top:0';
        const w = b.offsetWidth, h = b.offsetHeight;
        if (a.type === 'L') {
          b.style.cssText = `left:${a.left}px;top:${a.top}px`;
        } else {
          const left = Math.max(20, Math.min(1260 - w, a.cx - w * 0.55));
          b.style.cssText = `left:${left}px;top:${a.bottom - h}px;--tx:${a.cx - left}px`;
        }
        await this._type(bt, pg);
        nx.classList.add('on');
        await this.waitClick();
      }
      b.classList.add('hide');
    } else {
      this.showMsg(true);
      const tag = $('nameTag');
      tag.textContent = name ? this.fill(name) : '';
      tag.classList.toggle('hide', !name);
      const t = $('text');
      for (const pg of pages) {
        $('next').classList.remove('on');
        await this._type(t, pg.replace(/\n/g, ''));
        $('next').classList.add('on');
        await this.waitClick();
      }
      $('next').classList.remove('on');
    }
    Sound.stopVoice();
  },

  // ---------- アイテム枠 ----------
  // html：枠の中身　size：{w,h,top}（チラシのように形が違うとき）
  async item(html, size) {
    const f = $('itemFrame');
    f.style.width = (size ? size.w : 280) + 'px';
    f.style.height = (size ? size.h : 280) + 'px';
    f.style.marginLeft = -(size ? size.w : 280) / 2 + 'px';
    f.style.top = (size ? size.top : 130) + 'px';
    $('itemInner').innerHTML = html;
    $('dim').classList.add('on');
    f.classList.remove('hideAnim', 'show'); void f.offsetWidth; f.classList.add('show');
    Sound.se('se_04_popup');
    await sleep(300);
  },
  itemSwap(html) {
    const i = $('itemInner'); i.innerHTML = html;
    i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake');
  },
  async itemHide() {
    const f = $('itemFrame');
    if (!f.classList.contains('show')) return;
    f.classList.remove('show'); f.classList.add('hideAnim');
    $('dim').classList.remove('on');
    await sleep(250);
    f.classList.remove('hideAnim');
  },

  // ---------- 残金 ----------
  showMoney(on) { $('money').classList.toggle('hide', !on); this.updateMoney(false); },
  updateMoney(pop = true) {
    const y = $('yen'); y.innerHTML = this.state.money + '<small>円</small>';
    if (pop) { y.classList.remove('pop'); void y.offsetWidth; y.classList.add('pop'); }
  },

  // ---------- 目標の帯 ----------
  async banner(text) {
    $('banner').querySelector('.t2').innerHTML = text;
    $('banner').classList.add('on');
    Sound.se('se_17_item_get');
    await this.waitClick();
    $('banner').classList.remove('on');
  },

  // ---------- 暗転 ----------
  async fadeOut(ms = 600) { $('fade').style.transitionDuration = ms + 'ms'; $('fade').classList.add('on'); await sleep(ms); },
  async fadeIn(ms = 600) { $('fade').style.transitionDuration = ms + 'ms'; $('fade').classList.remove('on'); await sleep(ms); },

  // ---------- おしらせ ----------
  toast(t) {
    const e = $('toast'); e.textContent = t; e.classList.add('on');
    clearTimeout(this._toastT); this._toastT = setTimeout(() => e.classList.remove('on'), 1800);
  },

  // ---------- 確認の窓（はい／いいえ） ----------
  ask(q, sub, def = 1) {
    return new Promise(ok => {
      $('ask').querySelector('.q').innerHTML = q + (sub ? `<small>${sub}</small>` : '');
      const row = $('ask').querySelector('.row'); row.innerHTML = '';
      const bs = ['はい', 'いいえ'].map((t, i) => {
        const b = document.createElement('div'); b.className = 'btn'; b.textContent = t;
        b.onmouseenter = () => set(i);
        b.onclick = e => { e.stopPropagation(); finish(i); };
        row.appendChild(b); return b;
      });
      let sel = def;
      const set = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; bs.forEach((b, k) => b.classList.toggle('sel', k === i)); };
      const key = e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') set(sel ? 0 : 1);
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(sel); }
      };
      const finish = i => {
        document.removeEventListener('keydown', key, true);
        Sound.se(i === 0 ? 'se_01_decision' : 'se_03_cancel');
        $('askDim').style.display = 'none'; $('ask').style.display = 'none';
        ok(i === 0);
      };
      sel = def; bs.forEach((b, k) => b.classList.toggle('sel', k === def));
      document.addEventListener('keydown', key, true);
      $('askDim').style.display = 'block'; $('ask').style.display = 'flex';
    });
  },

  // ---------- メニューのボタン（会話の窓の右上） ----------
  buildMenu() {
    const items = ['もちもの', 'セーブ', 'ロード', 'せってい', 'タイトル'];
    if (this.canFullscreen()) items.unshift('全画面');
    for (const m of [$('msgMenu'), $('walkMenu')]) { m.innerHTML = '';
    items.forEach(t => {
      const b = document.createElement('div');
      b.className = t === '全画面' ? 'mb fsBtn' : 'mb';
      if (t === '全画面') b.innerHTML = this._fsLabel();
      else b.textContent = t;
      b.addEventListener('click', async e => {
        e.stopPropagation(); Sound.unlock(); Sound.se('se_01_decision');
        if (t === '全画面') {
          await this.toggleFullscreen();
        } else if (t === 'タイトル') {
          if (await this.ask('タイトルにもどりますか？', 'セーブしていないところは消えます')) location.href = location.pathname;
        } else if (t === 'セーブ') await Save.screen('save');
        else if (t === 'ロード') await Save.screen('load');
        else if (t === 'せってい') await Settings.screen();
        else await Items.screen();
      });
      m.appendChild(b);
    }); }
  },

  // ---------- 場面をリセット ----------
  resetView() {
    this.clearCharas(); $('props').innerHTML = '';
    this.showMsg(false); this.showMoney(false);
    $('bubble').classList.add('hide');
    $('itemFrame').classList.remove('show'); $('dim').classList.remove('on');
  },
};

addEventListener('resize', () => G.fit());
addEventListener('orientationchange', () => setTimeout(() => G.fit(), 100));
document.addEventListener('fullscreenchange', () => { G.fit(); G._updFsBtns(); });
$('stage').addEventListener('pointerdown', e => {
  if (e.target.closest('.mb,.btn,input')) return;
  G._onInput();
});
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); G._onInput(); }
});

// ===== 区切り3-2で追加（2026-11-28） =====
// 選択肢のボタン（横一列、上から432px）。戻り値は選んだ番号
G.choose = function (labels, def = 0) {
  return new Promise(ok => {
    const row = document.createElement('div'); row.id = 'choices'; row.className = 'row';
    let sel = def;
    const bs = labels.map((t, i) => {
      const b = document.createElement('div'); b.className = 'btn'; b.innerHTML = t;
      b.onmouseenter = () => set(i);
      b.addEventListener('click', e => { e.stopPropagation(); finish(i); });
      row.appendChild(b); return b;
    });
    const set = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; bs.forEach((b, k) => b.classList.toggle('sel', k === i)); };
    const key = e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); set((sel + bs.length - 1) % bs.length); }
      if (e.key === 'ArrowRight') { e.preventDefault(); set((sel + 1) % bs.length); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); finish(sel); }
    };
    const finish = i => {
      document.removeEventListener('keydown', key, true);
      Sound.se('se_01_decision'); row.remove(); ok(i);
    };
    bs.forEach((b, k) => b.classList.toggle('sel', k === def));
    document.addEventListener('keydown', key, true);
    $('stage').appendChild(row);
  });
};
// メッセージ窓に1行出したまま（クリックを待たない）。選択肢の問題文などに使う
G.showLine = function (name, text) {
  this.showMsg(true);
  $('nameTag').textContent = name ? this.fill(name) : ''; $('nameTag').classList.toggle('hide', !name);
  $('text').innerHTML = this.fillHtml(text); $('next').classList.remove('on');
};
// アイテム入手の表示：アイテム枠にアイコン、窓に「〇〇を手に入れた！」（札なし、物の名前だけピンク）。同時に残金が変わる
G.itemGet = async function (icon, label, cost = 0) {
  this.focus(null);
  await this.item(`<img class="icon" src="${IMG}${icon}">`);
  Sound.se('se_17_item_get');
  if (cost) { this.state.money -= cost; this.updateMoney(); }
  this.showMsg(true); $('nameTag').classList.add('hide');
  const t = $('text'); t.innerHTML = `<span class="get">${label}</span>を<ruby>手<rt>て</rt></ruby>に<ruby>入<rt>い</rt></ruby>れた！`;
  $('next').classList.add('on');
  await this.waitClick();
  $('next').classList.remove('on');
  await this.itemHide();
};

// ===== ミニゲームの かんたん／むずかしい（2026-11-29） =====
// ミニゲームごとに選ぶ（ユーザー判断）。戻り値 0＝かんたん／1＝むずかしい。行けるエンディングは変わらない
G.chooseLevel = function () {
  const p = this.choose(['かんたん', 'むずかしい'], 0);
  const row = $('choices');
  if (row) { row.classList.add('level'); row.lastElementChild.classList.add('hard'); }
  return p;
};
