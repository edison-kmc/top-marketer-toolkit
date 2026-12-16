// runtime.js: gives the toolkit (public/app.js) the same window.claude.use(name)
// interface it had on claude.ai, backed by this app's own server and the
// phone's built-in voice and speech recognition. app.js needs no other changes.
(function () {
  'use strict';

  function err(code, text) { var e = new Error(code); e.code = code; if (text) e.text = text; return e; }
  function api(url, opts) {
    return fetch(url, Object.assign({ credentials: 'same-origin' }, opts)).then(function (r) {
      if (r.status === 401) { location.href = '/login'; throw err('not_signed_in'); }
      return r;
    });
  }
  function jsonOf(r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw err(j.code || 'error'); return j; }); }

  var me = null;
  function getMe() { return me || (me = api('/api/me').then(jsonOf)); }

  // ---------- AI ----------
  var ERR = '\u0000ERR:';
  function sample(input, opts) {
    opts = opts || {};
    var body = Array.isArray(input) ? { messages: input } : { prompt: String(input) };
    return api('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: opts.signal })
      .then(function (r) {
        if (!r.ok) return jsonOf(r);
        var reader = r.body.getReader(), dec = new TextDecoder(), text = '';
        function pump() {
          return reader.read().then(function (c) {
            if (c.done) return { text: text };
            text += dec.decode(c.value, { stream: true });
            var i = text.indexOf(ERR);
            if (i >= 0) { var code = text.slice(i + ERR.length).trim() || 'error'; throw err(code, text.slice(0, i)); }
            if (opts.onText) try { opts.onText({ text: text }); } catch (e) {}
            return pump();
          });
        }
        return pump();
      })
      .catch(function (e) {
        if (e && e.name === 'AbortError') throw err('cancelled');
        if (e && e.code) throw e;
        throw err('network');
      });
  }
  sample.json = function (prompt, opts) {
    var p = String(prompt) + '\n\nReply with only valid JSON. No code fences, no commentary.';
    return sample(p, opts).then(function (r) {
      var t = r.text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
      var s = t.search(/[\[{]/);
      try { return JSON.parse(s > 0 ? t.slice(s) : t); } catch (e) { throw err('invalid_json'); }
    });
  };

  // ---------- user ----------
  var user = {
    id: function () { return getMe().then(function (m) { return m.uid; }); },
    canEdit: function () { return getMe().then(function (m) { return !!m.admin; }); },
    email: function () { return getMe().then(function (m) { return m.email; }); },
  };

  // ---------- db ----------
  // The server has no live updates, so onSnapshot delivers the current state once
  // and again after every write made from this device.
  var listeners = {};
  function notify(path) {
    Object.keys(listeners).forEach(function (k) {
      if (path === k || path.indexOf(k + '/') === 0) listeners[k].forEach(function (f) { f(); });
    });
  }
  function listen(path, f) { (listeners[path] = listeners[path] || []).push(f); f(); return function () { listeners[path] = listeners[path].filter(function (x) { return x !== f; }); }; }
  function write(op, path, data) {
    return api('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: op, path: path, data: data }) })
      .then(jsonOf).then(function () { notify(path); });
  }
  function snap(data) { return { exists: !!data, data: function () { return data; } }; }
  function doc(path) {
    return {
      id: path.split('/').pop(),
      get: function () { return api('/api/db?doc=' + encodeURIComponent(path)).then(jsonOf).then(function (j) { return snap(j.data); }); },
      set: function (data) { return write('set', path, data); },
      update: function (data) { return write('update', path, data); },
      delete: function () { return write('delete', path); },
      onSnapshot: function (next, onError) {
        var self = this;
        return listen(path, function () { self.get().then(next, onError || function () {}); });
      },
    };
  }
  function collection(path) {
    return {
      doc: function (id) { return doc(path + '/' + id); },
      onSnapshot: function (next, onError) {
        return listen(path, function () {
          api('/api/db?col=' + encodeURIComponent(path)).then(jsonOf).then(function (j) {
            next({ docs: (j.docs || []).map(function (d) { return { id: d.id, data: function () { return d.data; } }; }) });
          }, onError || function () {});
        });
      },
    };
  }
  var db = { doc: doc, collection: collection };

  // ---------- assets (book PDF upload, admins only) ----------
  var assets = {
    upload: function (file) {
      var fd = new FormData(); fd.append('file', file);
      return api('/api/book/upload', { method: 'POST', body: fd }).then(jsonOf);
    },
    delete: function (id) { return api('/api/book/upload?id=' + encodeURIComponent(id), { method: 'DELETE' }).then(jsonOf); },
  };

  // ---------- downloads ----------
  var downloads = {
    save: function (o) {
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: o.mimeType || 'text/calendar' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = o.filename || 'download';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      return Promise.resolve();
    },
  };

  // ---------- tts (the phone's built-in voices) ----------
  var tts = null;
  if ('speechSynthesis' in window) {
    var ss = window.speechSynthesis, lineCbs = [], stateCbs = [], state = 'idle', run = 0;
    var setState = function (s, reason) { state = s; stateCbs.forEach(function (f) { try { f({ state: s, reason: reason }); } catch (e) {} }); };
    var pickVoices = function () {
      var v = ss.getVoices().filter(function (x) { return /^en/i.test(x.lang); });
      var find = function (re, not) { return v.find(function (x) { return re.test(x.name) && x !== not; }); };
      var a = find(/samantha|zira|aria|jenny|female|google us english/i) || v[0];
      var b = find(/daniel|david|guy|alex|male|google uk english male/i, a) || v.find(function (x) { return x !== a; }) || a;
      return { airy: a, rounded: b };
    };
    tts = {
      onLine: function (f) { lineCbs.push(f); },
      onState: function (f) { stateCbs.push(f); },
      speak: function (lines, opts) {
        var my = ++run; ss.cancel();
        var voices = pickVoices(), rate = (opts && opts.rate) || 1;
        return new Promise(function (resolve, reject) {
          if (!lines.length) return resolve();
          lines.forEach(function (l, i) {
            var u = new SpeechSynthesisUtterance(l.text);
            var vo = voices[l.voice] || voices.airy; if (vo) { u.voice = vo; u.lang = vo.lang; }
            u.rate = rate;
            u.onstart = function () { if (my !== run) return; if (state !== 'speaking') setState('speaking'); lineCbs.forEach(function (f) { try { f({ id: l.id }); } catch (e) {} }); };
            u.onerror = function (e) { if (my !== run) return; if (e.error === 'interrupted' || e.error === 'canceled') return; run++; setState('idle', 'error'); reject(err('error')); };
            if (i === lines.length - 1) u.onend = function () { if (my !== run) return; setState('idle', 'done'); resolve(); };
            ss.speak(u);
          });
        }).catch(function (e) { throw e; });
      },
      pause: function () { ss.pause(); setState('paused'); return Promise.resolve(); },
      resume: function () { ss.resume(); setState('speaking'); return Promise.resolve(); },
      stop: function () { run++; ss.cancel(); setState('idle', 'stopped'); return Promise.resolve(); },
      setRate: function () { return Promise.resolve(); },
    };
    ss.getVoices();
  }

  // ---------- dictation (the browser's speech recognition) ----------
  var dictation = null;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    var rec = null, on = false, pCbs = [], fCbs = [], sCbs = [];
    var emit = function (arr, v) { arr.forEach(function (f) { try { f(v); } catch (e) {} }); };
    dictation = {
      onPartial: function (f) { pCbs.push(f); },
      onFinal: function (f) { fCbs.push(f); },
      onState: function (f) { sCbs.push(f); },
      active: function () { return on; },
      start: function () {
        return new Promise(function (resolve, reject) {
          rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
          rec.onstart = function () { on = true; emit(sCbs, { state: 'listening' }); resolve(); };
          rec.onresult = function (e) {
            var interim = '';
            for (var i = e.resultIndex; i < e.results.length; i++) {
              var t = e.results[i][0].transcript;
              if (e.results[i].isFinal) emit(fCbs, { text: t.trim() }); else interim += t;
            }
            if (interim) emit(pCbs, { text: interim.trim() });
          };
          rec.onerror = function (e) { if (!on) reject(err(e.error === 'not-allowed' ? 'not_granted' : 'error')); };
          rec.onend = function () { on = false; emit(sCbs, { state: 'idle' }); };
          emit(sCbs, { state: 'starting' });
          try { rec.start(); } catch (e) { reject(err('error')); }
        });
      },
      stop: function () { if (rec) rec.stop(); return Promise.resolve(); },
    };
  }

  // ---------- installable app ----------
  // Chrome fires beforeinstallprompt when the app can be installed; we hold it
  // so the Install button in Profile can show the prompt on tap.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  var installEvt = null;
  var standalone = function () { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; };
  window.tmInstall = { available: function () { return !!installEvt && !standalone(); } };
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installEvt = e;
    var b = document.getElementById('installBtn'); if (b) b.hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    installEvt = null;
    var b = document.getElementById('installBtn'); if (b) b.hidden = true;
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#installBtn');
    if (!b || !installEvt) return;
    var evt = installEvt; installEvt = null;
    evt.prompt();
    evt.userChoice.then(function (c) { if (c.outcome !== 'accepted') installEvt = evt; else b.hidden = true; }, function () {});
  });

  // App shortcuts (long-press the icon): /#book and /#ask open those tabs.
  window.addEventListener('load', function () {
    var h = location.hash.slice(1);
    if ((h === 'book' || h === 'ask') && typeof window.go === 'function') {
      history.replaceState(null, '', '/');
      setTimeout(function () { window.go(h); }, 0);
    }
  });

  var caps = { sample: sample, user: user, db: db, assets: assets, downloads: downloads, tts: tts, dictation: dictation };
  // With no AI key on the server, report AI as unavailable so the app shows its
  // "AI is off" state (and template fallbacks) instead of failing on every tap.
  window.claude = {
    use: function (name) {
      if (name === 'sample') return getMe().then(function (m) { return m.ai ? sample : null; }, function () { return sample; });
      return Promise.resolve(caps[name] || null);
    },
  };
})();
