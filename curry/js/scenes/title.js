// ===== 0. タイトル・名前入力 =====
const Title = {
  // 起動したときの注意書き（タップで次へ。このタップで音も出せるようになる）
  notice() {
    return new Promise(done => {
      const sc = $('screen'); sc.className = 'on';
      sc.innerHTML = `
        <div id="notice">
          <div class="nbox">
            <p>この<ruby>作品<rt>さくひん</rt></ruby>はフィクションです。<br><ruby>実在<rt>じつざい</rt></ruby>の<ruby>人物<rt>じんぶつ</rt></ruby>・<ruby>団体<rt>だんたい</rt></ruby>・<ruby>地名<rt>ちめい</rt></ruby>などとは<ruby>関係<rt>かんけい</rt></ruby>ありません。</p>
            <hr>
            <p>シナリオ・イラスト・<ruby>音声<rt>おんせい</rt></ruby>・BGM・<br>プログラムの<ruby>制作<rt>せいさく</rt></ruby>に<ruby>生成<rt>せいせい</rt></ruby>AIを<ruby>使用<rt>しよう</rt></ruby>しています。</p>
          </div>
          <div class="ntap">タップしてね</div>
        </div>`;
      const go = async e => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        sc.removeEventListener('pointerdown', go); document.removeEventListener('keydown', key);
        Sound.unlock();
        await G.fadeOut(400);
        done();
      };
      const key = e => { if (e.key === 'Enter' || e.key === ' ') go(e); };
      setTimeout(() => { sc.addEventListener('pointerdown', go); document.addEventListener('keydown', key); }, 600);
    });
  },

  // ハッピーカレーエンドを見たあとは王子様のジョナ版が解禁される
  isJona() { try { return localStorage.getItem('curry_jona_title') === '1'; } catch (e) { return false; } },
  pickTitle() {
    if (!this.isJona()) return 'rinngo';
    try { return localStorage.getItem('curry_title_pick') === 'rinngo' ? 'rinngo' : 'jona'; } catch (e) { return 'jona'; }
  },
  saveTitlePick(v) { try { localStorage.setItem('curry_title_pick', v); } catch (e) {} },
  hasSave() { return Save.any(); },

  run() {
    return new Promise(done => {
      G.resetView();
      const sc = $('screen'); sc.className = 'on';
      G.fadeIn(400);
      const unlocked = this.isJona();
      const canFs = G.canFullscreen();
      let jona = unlocked && this.pickTitle() === 'jona';
      sc.innerHTML = `
        ${unlocked
          ? `<img class="full tbg" id="tbgR" src="${IMG}title_rinngo.webp">
             <img class="full tbg ${jona ? 'on' : ''}" id="tbgJ" src="${IMG}title_jona.webp">`
          : `<img class="full" src="${IMG}title_rinngo.webp">`}
        <img id="titleLogo" src="${IMG}logo.webp">
        <div id="titleMenu">
          <div class="btn">はじめる</div>
          <div class="btn ${this.hasSave() ? '' : 'off'}">つづきから</div>
          <div class="btn">せってい</div>
        </div>
        ${canFs ? '<div id="titleFs" role="button"></div>' : ''}
        ${unlocked ? '<div id="titleToggle" role="button"></div>' : ''}`;
      // 最初のタップで音を出せるようになったら、タイトルの曲を流す
      const startBgm = () => { Sound.unlock(); Sound.bgm('bgm_07_title', 1); stopStart(); };
      // タイトル画面を出ているあいだだけ。ほかの場面のキーやタップでタイトル曲を流さない
      const stopStart = () => { sc.removeEventListener('pointerdown', startBgm, true); document.removeEventListener('keydown', startBgm); };
      sc.addEventListener('pointerdown', startBgm, true);
      document.addEventListener('keydown', startBgm);
      if (Sound.unlocked) startBgm();

      if (canFs) {
        const fs = $('titleFs');
        fs.innerHTML = G._fsLabel();
        fs.addEventListener('click', e => {
          e.stopPropagation();
          Sound.se('se_01_decision');
          G.toggleFullscreen();
        });
      }

      if (unlocked) {
        const tg = $('titleToggle');
        const upd = () => {
          $('tbgJ').classList.toggle('on', jona);
          tg.innerHTML = jona
            ? '⇄ りんご<ruby>版<rt>ばん</rt></ruby>にする'
            : '⇄ <ruby>王子様<rt>おうじさま</rt></ruby>のジョナ<ruby>版<rt>ばん</rt></ruby>にする';
        };
        upd();
        tg.addEventListener('click', e => {
          e.stopPropagation();
          jona = !jona;
          this.saveTitlePick(jona ? 'jona' : 'rinngo');
          Sound.se('se_02_cursor');
          upd();
        });
      }

      const B = [...sc.querySelectorAll('#titleMenu .btn')];
      const ok = B.filter(b => !b.classList.contains('off'));
      let sel = 0;
      const set = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; B.forEach(b => b.classList.toggle('sel', b === ok[i])); };
      const press = b => {
        if (b.classList.contains('off')) return;
        startBgm(); Sound.se('se_01_decision');
        const t = b.textContent;
        if (t === 'はじめる') { document.removeEventListener('keydown', key); stopStart(); done(); }
        else if (t === 'つづきから') Save.screen('load');   // 選ぶと読みこみ直して、その場所から始まる
        else if (t === 'せってい') Settings.screen();
      };
      ok.forEach((b, i) => { b.onmouseenter = () => set(i); });
      B.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); press(b); }));
      const key = e => {
        if (e.key === 'ArrowDown') set((sel + 1) % ok.length);
        if (e.key === 'ArrowUp') set((sel + ok.length - 1) % ok.length);
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); press(ok[sel]); }
      };
      document.addEventListener('keydown', key);
      sel = 0; B.forEach(b => b.classList.toggle('sel', b === ok[0]));
    });
  },

  nameInput() {
    return new Promise(done => {
      const sc = $('screen'); sc.className = 'on';
      sc.innerHTML = `
        <img class="full" src="${IMG}title_bg_only.webp">
        <div class="panel" id="p1">
          <div class="q">あなたの名前を入れてください</div>
          <input id="nm" value="りんご" maxlength="12" autocomplete="off">
          <div class="hint">6文字まで</div>
          <div class="row"><div class="btn sel" id="okBtn">けってい</div></div>
        </div>
        <div class="panel hide" id="p2">
          <div class="q"><span id="who"></span> でいいですか？</div>
          <div class="row" id="yn"><div class="btn">はい</div><div class="btn">いいえ</div></div>
        </div>`;
      const nm = $('nm'); let mode = 1, sel = 0, composing = false;
      const cut = () => { const a = [...nm.value]; if (a.length > 6) nm.value = a.slice(0, 6).join(''); };
      nm.addEventListener('compositionstart', () => composing = true);
      nm.addEventListener('compositionend', () => { composing = false; cut(); });
      nm.addEventListener('input', () => { if (!composing) cut(); });
      const show = m => {
        mode = m; $('p1').classList.toggle('hide', m !== 1); $('p2').classList.toggle('hide', m !== 2);
        if (m === 1) { nm.focus(); nm.select(); } else setSel(0);
      };
      const decide = () => {
        Sound.se('se_01_decision');
        let v = nm.value.trim(); if (!v) v = 'りんご'; nm.value = v; $('who').textContent = v; nm.blur(); show(2);
      };
      const yn = [...$('yn').children];
      const setSel = i => { if (i !== sel) Sound.se('se_02_cursor'); sel = i; yn.forEach((b, k) => b.classList.toggle('sel', k === i)); };
      const answer = i => {
        if (i === 0) {
          Sound.se('se_01_decision'); G.state.name = $('who').textContent;
          document.removeEventListener('keydown', key); done();
        } else { Sound.se('se_03_cancel'); show(1); }
      };
      $('okBtn').onclick = e => { e.stopPropagation(); decide(); };
      yn.forEach((b, i) => { b.onmouseenter = () => setSel(i); b.onclick = e => { e.stopPropagation(); answer(i); }; });
      const key = e => {
        if (mode === 1 && e.key === 'Enter' && !composing && !e.isComposing) { e.preventDefault(); decide(); }
        else if (mode === 2) {
          if (e.key.startsWith('Arrow')) setSel(sel ? 0 : 1);
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); answer(sel); }
        }
      };
      document.addEventListener('keydown', key);
      show(1);
    });
  },
};
