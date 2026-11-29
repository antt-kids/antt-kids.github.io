// ===== 2. 家の前の通り（はじめての歩く場面） =====
// シナリオ第3稿「2. 家の前の通り」。声は vo_02_street1_001〜006
// 画面：イラスト背景を暗く（50%）＋ドットの帯（上から150px、1280×318）。立ち絵は出さない
// ドット絵：1コマ300×300のシート（3列×4段：正面／左／右／後ろ）。表示の倍率は追記6（1.7倍の版）

// ---------- 歩くしくみ（ほかの通りでも使う） ----------
const Walk = {
  CELL: 300, FOOT: 289,                 // 1コマの大きさと、コマの中の足もとの高さ
  AREA: { x0: 40, x1: 1240, y0: 436, y1: 460 },   // 歩ける範囲（足もとの位置）。塀や植えこみの手前〜縁石まで（家の前の通りで測った）
  SPEED: 150,                           // 1秒に進む px
  DIR_ROW: { down: 0, left: 1, right: 2, up: 3 },
  actors: {},

  // id, シート, 倍率, 足もとのx・y, 向き
  add(id, sheet, scale, x, y, dir = 'down') {
    const el = document.createElement('div');
    el.className = 'dot';
    const w = this.CELL * scale;
    el.style.width = el.style.height = w + 'px';
    el.style.backgroundImage = `url(${IMG}${sheet})`;
    el.style.backgroundSize = `${w * 3}px ${w * 4}px`;
    $('dots').appendChild(el);
    const a = { id, el, scale, w, x, y, dir, step: 0, moving: false, t: 0 };
    this.actors[id] = a; this.draw(a); return a;
  },
  remove(id) { const a = this.actors[id]; if (a) { a.el.remove(); delete this.actors[id]; } },
  clear() { Object.keys(this.actors).forEach(k => this.remove(k)); },

  draw(a) {
    const col = a.moving ? [0, 1, 2, 1][a.step % 4] : 1;
    const row = this.DIR_ROW[a.dir];
    a.el.style.backgroundPosition = `${-col * a.w}px ${-row * a.w}px`;
    a.el.style.left = (a.x - a.w / 2) + 'px';
    a.el.style.top = (a.y - this.FOOT * a.scale) + 'px';
    a.el.style.zIndex = Math.round(a.y);
  },
  // 歩きのコマを進める
  anim(a, dt, fast = 1) {
    a.t += dt * fast;
    if (a.t > 0.16) { a.t = 0; a.step++; }
  },
  // 目的の場所まで歩かせる（演出用。Promise）
  walkTo(a, x, y, speed = this.SPEED) {
    return new Promise(done => {
      let last = performance.now();
      const loop = now => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy);
        if (d < 2) { a.x = x; a.y = y; a.moving = false; this.draw(a); return done(); }
        const s = Math.min(d, speed * dt);
        a.x += dx / d * s; a.y += dy / d * s;
        a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        a.moving = true; this.anim(a, dt, speed / this.SPEED); this.draw(a);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  },

  // ---------- プレイヤーの操作 ----------
  // opt.people：話しかけられる相手 [{id, onTalk}]
  // opt.onEdge(side)：画面の端に来たとき（'left' / 'right'）。true を返すとその場面を終える
  control(player, opt) {
    const keys = {};
    let target = null, talkTo = null, busy = false, cool = 0, alive = true, finishControl = null, stopControl = null;
    const near = (b) => Math.abs(b.x - player.x) < 62 && Math.abs(b.y - player.y) < 35;
    // 調べられる物（玄関など）：box＝タップで当たる範囲、at＝そこに立つと調べられる足もとの位置
    const nearThing = t => Math.abs(t.at.x - player.x) < (t.near || 30) && player.y < t.at.y + 10;

    const run = async fn => {
      busy = true; target = null; talkTo = null;
      Object.keys(keys).forEach(k => keys[k] = false);
      player.moving = false; this.draw(player);
      $('walkMenu').classList.add('hide');
      const res = await fn();
      if (res === true) { if (stopControl) stopControl(); if (finishControl) finishControl(); return; }
      if (!alive) return;
      $('walkMenu').classList.remove('hide');
      busy = false; cool = performance.now() + 250;   // 話し終わりのキーで、すぐ話しかけなおさない
    };
    const talk = p => run(async () => {
      if (p.box) player.dir = p.face || 'up';
      else { const b = this.actors[p.id]; player.dir = b.x < player.x ? 'left' : 'right'; }
      this.draw(player);
      return await p.onTalk();
    });
    const tryTalk = () => {
      for (const p of opt.people()) {
        if (p.box) { if (nearThing(p)) { talk(p); return true; } continue; }
        const b = this.actors[p.id]; if (b && near(b)) { talk(p); return true; }
      }
      return false;
    };

    const kd = e => {
      if (busy || $('ask').style.display === 'flex' || $('screen').className === 'on') return;
      const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
      if (k) { e.preventDefault(); keys[k] = true; target = null; talkTo = null; }
      if ((e.key === 'Enter' || e.key === ' ') && performance.now() > cool) { e.preventDefault(); tryTalk(); }
    };
    const ku = e => {
      const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
      if (k) keys[k] = false;
    };
    // クリック・タップ：その場所へ歩く。人をタップしたら、そこまで歩いて話しかける
    const pd = e => {
      if (busy || performance.now() < cool || $('screen').className === 'on') return;
      if (e.target.closest('.mb,.btn,#msg,#ask')) return;
      const r = $('stage').getBoundingClientRect(), s = r.width / 1280;
      const x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
      for (const p of opt.people()) {
        if (p.box) {
          const q = p.box;
          if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) { talkTo = p; target = { x: p.at.x, y: p.at.y }; return; }
          continue;
        }
        const b = this.actors[p.id]; if (!b) continue;
        const hw = Math.max(22, b.w * 0.25), left = b.x - hw, right = b.x + hw, top = b.y - this.FOOT * b.scale * 0.9;
        if (x > left && x < right && y > top && y < b.y + 10) {
          talkTo = p;
          const side = player.x < b.x ? -1 : 1;
          target = { x: b.x + side * 45, y: b.y };
          return;
        }
      }
      talkTo = null;
      target = { x, y };
    };
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    $('stage').addEventListener('pointerdown', pd);

    return new Promise(finish => {
      finishControl = finish;
      let last = performance.now();
      const A = this.AREA;
      const loop = async now => {
        if (!alive) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (!busy) {
          let vx = 0, vy = 0;
          if (keys.left) vx -= 1; if (keys.right) vx += 1;
          if (keys.up) vy -= 1; if (keys.down) vy += 1;
          if (!vx && !vy && target) {
            const tx = Math.max(A.x0 - 30, Math.min(A.x1 + 30, target.x));
            const ty = Math.max(A.y0, Math.min(A.y1, target.y));
            const dx = tx - player.x, dy = ty - player.y, d = Math.hypot(dx, dy);
            if (d < 4) {
              target = null;
              if (talkTo) { const p = talkTo; talkTo = null; talk(p); }
            } else { vx = dx / d; vy = dy / d; }
          }
          if (vx || vy) {
            const n = Math.hypot(vx, vy);
            const nx = player.x + vx / n * this.SPEED * dt;
            const ny = Math.max(A.y0, Math.min(A.y1, player.y + vy / n * this.SPEED * dt * 0.6));
            // ほかの人とは重ならない（すり抜けたり、うしろを通ったりしない）
            const hit = (x, y) => Object.values(this.actors).some(o => o !== player && Math.abs(o.x - x) < 24 && Math.abs(o.y - y) < 14);
            if (!hit(nx, ny)) { player.x = nx; player.y = ny; }
            else if (!hit(nx, player.y)) player.x = nx;
            else if (!hit(player.x, ny)) player.y = ny;
            else if (target) {
              const p = talkTo;
              const reached = !p || (p.box ? nearThing(p) : (this.actors[p.id] && near(this.actors[p.id])));
              if (reached) { target = null; talkTo = null; if (p) talk(p); }
              else {
                const altY = Math.max(A.y0, Math.min(A.y1, player.y + (player.y < (A.y0 + A.y1) / 2 ? 1 : -1) * this.SPEED * dt * 0.6));
                if (!hit(player.x, altY)) player.y = altY;
                else { target = null; talkTo = null; }
              }
            }
            player.dir = Math.abs(vx) >= Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
            player.moving = true; this.anim(player, dt);
            // 画面の端
            const side = player.x < A.x0 ? 'left' : player.x > A.x1 ? 'right' : null;
            // 通ると自動で起きる出来事（掲示板など）
            const ev = opt.trigger && opt.trigger(player);
            if (ev) { await run(ev); }
            if (side) {
              player.x = side === 'left' ? A.x0 : A.x1;
              let end = false;
              await run(async () => { end = await opt.onEdge(side); });
              if (end) { stop(); return finish(); }
            }
          } else player.moving = false;
          this.draw(player);
        }
        requestAnimationFrame(loop);
      };
      const stop = () => {
        alive = false;
        document.removeEventListener('keydown', kd);
        document.removeEventListener('keyup', ku);
        $('stage').removeEventListener('pointerdown', pd);
      };
      stopControl = stop;
      requestAnimationFrame(loop);
    });
  },

  // 次へ進める出口の矢印（ぴょこぴょこ）
  arrow(side, on) {
    let el = document.querySelector('.exitArrow.' + side);
    if (on && !el) { el = document.createElement('div'); el.className = 'exitArrow ' + side; $('dots').appendChild(el); }
    if (!on && el) el.remove();
  },
  // 目的地の店の目印
  pin(id, x, y, label) {
    this.unpin(id);
    const el = document.createElement('div');
    el.className = 'destPin'; el.dataset.pin = id;
    el.style.cssText = `left:${x}px;top:${y}px`;
    el.innerHTML = `<span>${label}</span>`;
    $('dots').appendChild(el);
  },
  unpin(id) {
    const el = document.querySelector(`.destPin[data-pin="${id}"]`);
    if (el) el.remove();
  },
};

// ---------- あそびかた（操作説明） ----------
const Howto = {
  show() {
    const sp = matchMedia('(pointer:coarse)').matches;   // 指で触る機械かどうか
    const body = sp ? `
      <div class="line"><div class="ill"><img class="taphand" src="${IMG}tap_hand.webp"></div>
        <div class="txt">行きたい場所をタップすると あるく</div></div>
      <div class="line"><div class="ill"><img src="${IMG}ou_front.webp" style="height:70px;image-rendering:pixelated;margin-top:-20px"><img class="taphand" src="${IMG}tap_hand.webp" style="margin-left:-14px"></div>
        <div class="txt">人や物をタップすると<small>そこまで歩いて、話しかける（調べる）</small></div></div>` : `
      <div class="line"><div class="ill"><div class="arrows"><span></span><span class="key">↑</span><span></span><span class="key">←</span><span class="key">↓</span><span class="key">→</span></div></div>
        <div class="txt">↑↓←→で あるく</div></div>
      <div class="line"><div class="ill"><span class="key">Enter</span><span class="or">か</span><span class="key" style="min-width:110px">スペース</span></div>
        <div class="txt">人の前で押すと 話しかける</div></div>
      <div class="note">※マウスでクリックしても、同じように動かせます</div>`;
    return new Promise(ok => {
      $('screen').className = 'on';
      $('screen').innerHTML = `<div id="howDim"></div><div id="howto"><div class="head">あそびかた</div>${body}
        <div class="btn sel" id="howOk">わかった！</div></div>`;
      Sound.se('se_04_popup');
      const close = () => {
        document.removeEventListener('keydown', key, true);
        Sound.se('se_01_decision');
        $('screen').className = ''; $('screen').innerHTML = '';
        setTimeout(ok, 200);   // このクリックで歩き出さないように少し待つ
      };
      const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
      document.addEventListener('keydown', key, true);
      $('howOk').addEventListener('click', e => { e.stopPropagation(); close(); });
    });
  },
};

// ---------- 場面 ----------
const Street1 = {
  // 足もとの位置。家（真ん中の家）の前から始まる
  START: { rinngo: [700, 444], kou: [620, 438], ou: [655, 452] },
  // 大きさ（2026-11-28、ユーザー判断「E」）：りんごの身長が玄関の扉（帯で約68px）と同じくらい。双子はりんごの0.765倍
  SCALE: { rinngo: 0.30, kou: 0.23, ou: 0.23 },

  async run() {
    const R = 'rinngo', N = '〈名前〉';
    const v = n => 'vo_02_street1_' + n;
    const f = G.state.flags;

    Sound.preload([['bgm', 'bgm_02_outing'],
      ...['001', '002', '003', '004_inner', '005_inner', '006_inner'].map(n => ['voice', v(n)])]);

    // 暗転のあいだに画面を作る
    $('screen').className = ''; $('screen').innerHTML = '';
    G.resetView();
    G.setTalk('window');
    G.bg('bg_street_home.webp');
    $('bg').classList.add('walkBg');
    $('props').innerHTML = `<img id="band" src="${IMG}band_street_home.webp"><div id="dots"></div>`;
    Walk.clear();
    const me = Walk.add(R, 'dot_rinngo.webp', this.SCALE.rinngo, ...this.START.rinngo, 'down');
    if (!f.street1Twins) {
      Walk.add('kou', 'dot_kou.webp', this.SCALE.kou, ...this.START.kou, 'right');
      Walk.add('ou', 'dot_ou.webp', this.SCALE.ou, ...this.START.ou, 'right');
    } else Walk.arrow('right', true);
    G.showMoney(true);
    Sound.bgm('bgm_02_outing', 0.3);   // 声のある場面なのでBGMは小さく
    await G.fadeIn(600);

    // 【操作説明】
    await Howto.show();
    $('walkMenu').classList.remove('hide');

    const twins = async () => {
      await G.say('kou', 'こう', 'おれたち<ruby>公園<rt>こうえん</rt></ruby>いってくるね！', v('001'));
      await G.say('ou', 'おう', '<ruby>絶対<rt>ぜったい</rt></ruby>カレー<ruby>作<rt>つく</rt></ruby>ってね〜', v('002'));
      G.showMsg(false);
      // 【双子が画面の左へ走っていく】
      const k = Walk.actors.kou, o = Walk.actors.ou;
      await Promise.all([Walk.walkTo(k, -80, k.y, 260), (async () => { await sleep(150); await Walk.walkTo(o, -80, o.y, 260); })()]);
      Walk.remove('kou'); Walk.remove('ou');
      me.dir = 'left'; Walk.draw(me);
      await G.say(R, N, '<ruby>車<rt>くるま</rt></ruby>に<ruby>気<rt>き</rt></ruby>をつけるんだよー！', v('003'));
      me.dir = 'right'; Walk.draw(me);
      await G.say(R, N, '（さてと。<ruby>商店街<rt>しょうてんがい</rt></ruby>は、この<ruby>道<rt>みち</rt></ruby>をまっすぐ<ruby>右<rt>みぎ</rt></ruby>だったよね）', v('004_inner'));
      G.showMsg(false);
      f.street1Twins = true;
      Walk.arrow('right', true);   // 次へ進めるようになったら矢印を出す
    };

    // 家に戻ろうとしたとき（この先、材料がそろうまで共通）
    const goHome = async () => {
      await G.say(R, N, '（<ruby>材料<rt>ざいりょう</rt></ruby>をそろえるまで<ruby>帰<rt>かえ</rt></ruby>れない！）', v('006_inner'));
      G.showMsg(false);
    };

    await Walk.control(me, {
      people: () => [
        ...(f.street1Twins ? [] : [{ id: 'kou', onTalk: twins }, { id: 'ou', onTalk: twins }]),
        // 家の玄関（真ん中の家）。調べると「帰れない」
        { box: { x0: 690, x1: 745, y0: 320, y1: 405 }, at: { x: 717, y: 436 }, onTalk: goHome },
      ],
      onEdge: async side => {
        if (side === 'right') {
          if (f.street1Twins) return true;   // 商店街へ
          await G.say(R, N, '（あ、<ruby>出<rt>で</rt></ruby>かける<ruby>前<rt>まえ</rt></ruby>にふたりに<ruby>声<rt>こえ</rt></ruby>かけとかなきゃ）', v('005_inner'));
        } else {
          await G.say(R, N, '（<ruby>材料<rt>ざいりょう</rt></ruby>をそろえるまで<ruby>帰<rt>かえ</rt></ruby>れない！）', v('006_inner'));
        }
        G.showMsg(false);
        // 少しもどす
        await Walk.walkTo(me, me.x + (side === 'right' ? -40 : 40), me.y);
        return false;
      },
    });

    // 右の端から出ていく
    await Walk.walkTo(me, 1320, me.y);
    Walk.arrow('right', false);
    Sound.stopBgm(0.8);
    await G.fadeOut(800);
    $('bg').classList.remove('walkBg');
    Walk.clear();
  },
};
