// ===== 音（BGM・効果音・声） =====
// ・oggが鳴る環境ではogg、だめならmp3（iPhone/iPadのSafariは最初からmp3）
// ・心の声（_inner）とLINEの声（_echo）はエコーをかける
// ・声の途中で次へ進んだら、前の声を止める
// ・http(s)で開いたときはWeb Audio（エコーあり）。ファイルを直接開いたとき（file://）はエコーなしの簡易再生
const Sound = (() => {
  const BASE = { voice: 'assets/voice/', bgm: 'assets/bgm/', se: 'assets/se/' };

  // 曲ごとの音量の補正（bgm_04はほかより大きいので小さめ）
  const BGM_TRIM = { bgm_04_battle: 0.7 };
  // 効果音ごとの音量補正（小さい音を大きくする）
  const SE_TRIM = { se_27_fridge_open: 3.0 };
  // 声ごとの音量の補正（男の子＝おうのすけの録音は大きめなので小さく、ジョナの遠い「はーい」は小さいので大きめ）
  const VOICE_TRIM = [
    [/^vo_03_boy_(002|003|005|006|008|010)$/, 0.6],   // 0.45→0.6（ユーザー「もうすこし大きく」2026-11-29）
    [/^vo_05_nagano_015$/, 2.0],
  ];
  const vtrim = name => { for (const [re, g] of VOICE_TRIM) if (re.test(name)) return g; return 1; };

  const settings = { bgm: 7, se: 7, voice: 7 };   // 10段階。最初はどれも7

  let ext = 'mp3';

  const useWA = location.protocol !== 'file:' && (window.AudioContext || window.webkitAudioContext);
  let ctx = null, master, bgmGain, seGain, voiceGain, echoIn, lineEchoIn;
  const buffers = {};      // 読みこんだ音
  let bgmNow = null;       // {name, src|el}
  let bgmLevel = 1;        // 場面ごとの大きさ（声のある場面は小さく）
  let voiceNow = null;

  function initCtx() {
    if (!useWA || ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination);
    bgmGain = ctx.createGain(); bgmGain.connect(master);
    seGain = ctx.createGain(); seGain.connect(master);
    voiceGain = ctx.createGain(); voiceGain.connect(master);
    // エコー（案B：短いディレイ＋フィードバック＋ローパス、Dry0.8／Wet0.22）
    const makeEcho = (delaySec, fbVal, dryVal, wetVal, lpHz) => {
      const inp = ctx.createGain();
      const dry = ctx.createGain(); dry.gain.value = dryVal;
      const wet = ctx.createGain(); wet.gain.value = wetVal;
      const delay = ctx.createDelay(1); delay.delayTime.value = delaySec;
      const fb = ctx.createGain(); fb.gain.value = fbVal;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpHz;
      inp.connect(dry); dry.connect(voiceGain);
      inp.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay);
      lp.connect(wet); wet.connect(voiceGain);
      return inp;
    };
    echoIn = makeEcho(0.07, 0.22, 0.8, 0.22, 3000);       // 心の声（_inner）
    lineEchoIn = makeEcho(0.09, 0.26, 0.8, 0.30, 3000);   // LINE文（_echo）：ほどよい残響
    applyVolume();
  }

  // 最初のクリック・タップで音を出せるようにする（ブラウザの決まり）
  let unlocked = false;
  function unlock() {
    unlocked = true;
    initCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function url(kind, name, e = ext) { return BASE[kind] + name + '.' + e; }

  async function load(kind, name) {
    const key = kind + '/' + name;
    if (buffers[key]) return buffers[key];
    const p = (async () => {
      for (const e of (ext === 'ogg' ? ['ogg', 'mp3'] : ['mp3'])) {
        try {
          const r = await fetch(url(kind, name, e));
          if (!r.ok) throw new Error(r.status);
          const ab = await r.arrayBuffer();
          return await new Promise((ok, ng) => ctx.decodeAudioData(ab, ok, ng));
        } catch (err) { if (e === 'ogg') ext = 'mp3'; }  // oggがだめならこの先はmp3
      }
      console.warn('音が読めません：', key); return null;
    })();
    buffers[key] = p; return p;
  }
  function preload(list) { if (!useWA) return; initCtx(); list.forEach(([k, n]) => load(k, n)); }

  // file:// のときの簡易再生
  function el(kind, name, loop) {
    const a = new Audio(url(kind, name)); a.loop = !!loop;
    a.onerror = () => { if (ext === 'ogg') { ext = 'mp3'; a.src = url(kind, name); a.play().catch(() => {}); } };
    return a;
  }

  function applyVolume() {
    const v = s => s / 10;
    if (ctx) {
      seGain.gain.value = v(settings.se);
      voiceGain.gain.value = v(settings.voice);
      const trim = bgmNow ? (BGM_TRIM[bgmNow.name] || 1) : 1;
      bgmGain.gain.setTargetAtTime(v(settings.bgm) * bgmLevel * trim, ctx.currentTime, 0.15);
    } else if (bgmNow && bgmNow.el) {
      bgmNow.el.volume = v(settings.bgm) * bgmLevel * (BGM_TRIM[bgmNow.name] || 1);
    }
  }

  // ===== BGM =====
  // level：1＝ふつう、0.3＝声のある場面（声より約10dB小さく）
  async function bgm(name, level = 1, fadeSec = 0) {
    bgmLevel = level;
    if (bgmNow && bgmNow.name === name) { applyVolume(); return; }
    stopBgm();
    if (!name) return;
    const me = { name }; bgmNow = me;
    if (ctx) {
      const buf = await load('bgm', name);
      if (!buf || bgmNow !== me) return;
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(bgmGain);
      if (fadeSec) {
        const target = (settings.bgm / 10) * bgmLevel * (BGM_TRIM[name] || 1);
        bgmGain.gain.cancelScheduledValues(ctx.currentTime);
        bgmGain.gain.setValueAtTime(0, ctx.currentTime);
        bgmGain.gain.linearRampToValueAtTime(target, ctx.currentTime + fadeSec);
      }
      s.start();
      me.src = s;
    } else {
      me.el = el('bgm', name, true); me.el.play().catch(() => {});
    }
    if (!fadeSec) applyVolume();
  }
  function stopBgm(fadeSec = 0) {
    if (!bgmNow) return;
    const b = bgmNow; bgmNow = null;
    if (b.src) {
      if (fadeSec && ctx) {
        // 新しいゲインを作らずに済むよう、止める時刻を予約
        bgmGain.gain.setTargetAtTime(0, ctx.currentTime, fadeSec / 3);
        b.src.stop(ctx.currentTime + fadeSec);
        setTimeout(applyVolume, fadeSec * 1000 + 50);
      } else b.src.stop();
    }
    if (b.el) b.el.pause();
  }
  function setBgmLevel(level) { bgmLevel = level; applyVolume(); }

  // ===== 効果音 =====
  async function se(name) {
    if (ctx) {
      const buf = await load('se', name); if (!buf) return null;
      const s = ctx.createBufferSource(); s.buffer = buf;
      const g = ctx.createGain(); g.gain.value = SE_TRIM[name] || 1; s.connect(g); g.connect(seGain); s.start();
      return {
        stop(fadeSec = 0) {
          try {
            if (fadeSec) {
              g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
              g.gain.linearRampToValueAtTime(0, ctx.currentTime + fadeSec);
              s.stop(ctx.currentTime + fadeSec);
            } else s.stop();
          } catch (e) {}
        }
      };
    } else {
      const a = el('se', name); a.volume = Math.min(1, settings.se / 10 * (SE_TRIM[name] || 1)); a.play().catch(() => {});
      return {
        stop(fadeSec = 0) {
          if (!fadeSec) { a.pause(); return; }
          const t0 = performance.now(), v0 = a.volume;
          const step = () => {
            const p = Math.min(1, (performance.now() - t0) / (fadeSec * 1000));
            a.volume = v0 * (1 - p);
            if (p < 1 && !a.paused) requestAnimationFrame(step); else a.pause();
          };
          requestAnimationFrame(step);
        }
      };
    }
  }

  // ===== 声 =====
  // 戻り値のPromiseは、声が終わったら（または止められたら）解決する
  function voice(name) {
    stopVoice();
    if (!name) return Promise.resolve();
    const isLineEcho = /_echo$/.test(name), isInner = /_inner$/.test(name);
    const dest = !ctx ? null : (isLineEcho ? lineEchoIn : isInner ? echoIn : voiceGain);
    const me = {}; voiceNow = me;
    return new Promise(async done => {
      me.done = done;
      if (ctx) {
        const buf = await load('voice', name);
        if (!buf || voiceNow !== me) return done();
        const s = ctx.createBufferSource(); s.buffer = buf;
        const t = vtrim(name);
        if (t !== 1) { const g = ctx.createGain(); g.gain.value = t; s.connect(g); g.connect(dest); }
        else s.connect(dest);
        s.onended = () => { if (voiceNow === me) voiceNow = null; done(); };
        s.start(); me.src = s;
      } else {
        const a = el('voice', name); a.volume = Math.min(1, settings.voice / 10 * vtrim(name));   // file://では1より大きくできない
        a.onended = () => { if (voiceNow === me) voiceNow = null; done(); };
        a.play().catch(() => done()); me.el = a;
      }
    });
  }
  function stopVoice() {
    if (!voiceNow) return;
    const v = voiceNow; voiceNow = null;
    try { v.src && v.src.stop(); } catch (e) {}
    v.el && v.el.pause();
    v.done && v.done();
  }

  function setVolume(kind, n) { settings[kind] = Math.max(0, Math.min(10, n)); applyVolume(); }

  return { unlock, preload, bgm, stopBgm, setBgmLevel, se, voice, stopVoice, settings, setVolume, get ext() { return ext; }, get unlocked() { return unlocked; }, useWA: !!useWA };
})();
