'use client'

import { useEffect } from 'react'
import { WEB3FORMS_KEY } from '../lib/siteConfig'

export default function LandingGP({ html }) {
  useEffect(() => {
    const D = [] // disposers
    const on = (el, ev, fn, opt) => { if (!el) return; el.addEventListener(ev, fn, opt); D.push(() => el.removeEventListener(ev, fn, opt)) }
    const $ = (s, r = document) => r.querySelector(s)
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const retry = (fn, t = 300) => { const id = setTimeout(fn, t); D.push(() => clearTimeout(id)) }
    let rafs = []
    const RAF = (fn) => { const id = requestAnimationFrame(fn); rafs.push(id); return id }

    // ---- mute all videos ----
    const muteAll = () => $$('video').forEach(v => { v.muted = true; v.defaultMuted = true; v.volume = 0; v.setAttribute('muted', '') })
    muteAll()
    const muteMO = new MutationObserver(muteAll); muteMO.observe(document.body, { childList: true, subtree: true }); D.push(() => muteMO.disconnect())
    on(document, 'volumechange', e => { if (e.target.tagName === 'VIDEO' && !e.target.muted) e.target.muted = true }, true)

    // ---- stat hover ----
    function initStatHover() {
      const cells = $$('[data-stat-cell]')
      if (cells.length < 2) return retry(initStatHover)
      if (!matchMedia('(hover:hover)').matches) return
      cells.forEach(cell => {
        const ov = $('[data-stat-ov]', cell)
        const go = (e, open) => {
          const r = cell.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = Math.hypot(r.width, r.height) + 20
          ov.style.transition = 'none'; ov.style.clipPath = 'circle(' + (open ? 0 : R) + 'px at ' + x + 'px ' + y + 'px)'; ov.offsetWidth
          ov.style.transition = 'clip-path ' + (open ? '.6s' : '.5s') + ' cubic-bezier(.65,0,.25,1)'
          ov.style.clipPath = 'circle(' + (open ? R : 0) + 'px at ' + x + 'px ' + y + 'px)'
        }
        on(cell, 'mouseenter', e => go(e, true)); on(cell, 'mouseleave', e => go(e, false))
      })
    }

    // ---- lemon title ----
    function initLemonTitle() {
      const v = $('video[data-lemon-title]'); if (!v) return retry(initLemonTitle)
      v.muted = true; v.loop = true; v.playsInline = true
      on(v, 'ended', () => { v.currentTime = 0; v.play().catch(() => {}) })
      v.play().catch(() => {})
    }

    // ---- nav ----
    function initNav() {
      const nav = document.getElementById('gpNav'); if (!nav) return retry(initNav, 200)
      let lastY = window.scrollY, ticking = false
      const upd = () => {
        const y = window.scrollY, d = y - lastY
        const hero = document.getElementById('gpHero'), inHero = hero && hero.getBoundingClientRect().bottom > nav.offsetHeight + 20
        nav.style.background = inHero ? 'rgba(255,255,255,0)' : 'rgba(255,255,255,.8)'
        nav.style.backdropFilter = nav.style.webkitBackdropFilter = inHero ? 'none' : 'blur(16px) saturate(1.2)'
        if (y < 80 || d < -4) nav.style.transform = 'translateY(0)'
        else if (d > 4) nav.style.transform = 'translateY(calc(-100% - 24px))'
        if (Math.abs(d) > 4) lastY = y; ticking = false
      }
      const navScroll = () => { if (!ticking) { ticking = true; RAF(upd) } }
      on(window, 'scroll', navScroll, { passive: true })
      const links = $('[data-nav-links]', nav), pill = links && $('[data-nav-pill]', links)
      if (links && pill) {
        let shown = false
        $$('a', links).forEach(a => on(a, 'mouseenter', () => {
          const lr = links.getBoundingClientRect(), r = a.getBoundingClientRect()
          if (!shown) { pill.style.transition = 'none'; pill.style.transform = 'translate(' + (r.left - lr.left + r.width / 2) + 'px,' + (r.top - lr.top) + 'px)'; pill.style.width = '0px'; pill.style.height = r.height + 'px'; pill.offsetWidth; pill.style.transition = '' }
          pill.style.transform = 'translate(' + (r.left - lr.left) + 'px,' + (r.top - lr.top) + 'px)'
          pill.style.width = r.width + 'px'; pill.style.height = r.height + 'px'; pill.style.opacity = '1'; shown = true
        }))
        on(links, 'mouseleave', () => { pill.style.opacity = '0'; shown = false })
      }
      const spacer = nav.previousElementSibling
      // escritorio: hero full-bleed centrado bajo el nav (spacer 0).
      // móvil: hero apilado -> el spacer empuja el título bajo el nav.
      const fit = () => { if (spacer && spacer.hasAttribute('data-nav-spacer')) spacer.style.height = (window.innerWidth <= 1180 ? nav.offsetHeight + 16 : 0) + 'px' }
      const navRO = new ResizeObserver(fit); navRO.observe(nav); D.push(() => navRO.disconnect())
      on(window, 'resize', fit); fit()
      upd()
    }

    // ---- reveal (impacto) ----
    function initReveal() {
      const root = $('[data-rv-root]'); if (!root) return retry(initReveal)
      $$('[data-rv-words]', root).forEach(p => {
        const walk = n => {
          [...n.childNodes].forEach(c => {
            if (c.nodeType === 3 && c.textContent.trim()) {
              const f = document.createDocumentFragment()
              c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const s = document.createElement('span'); s.setAttribute('data-rv', ''); s.style.display = 'inline-block'; s.textContent = w; f.appendChild(s) } })
              c.replaceWith(f)
            } else if (c.nodeType === 1 && !c.hasAttribute('data-rv')) walk(c)
          })
        }
        walk(p)
      })
      const els = $$('[data-rv]', root)
      els.forEach(el => { if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block'; el.style.opacity = '0'; el.style.filter = 'blur(14px)'; el.style.transform = 'translateY(.25em)'; el.style.willChange = 'filter,opacity,transform' })
      const show = () => els.forEach((el, i) => { el.style.transition = 'opacity .9s ease ' + (i * 0.06) + 's, filter 1s ease ' + (i * 0.06) + 's, transform 1s cubic-bezier(.2,.8,.2,1) ' + (i * 0.06) + 's'; el.style.opacity = '1'; el.style.filter = 'blur(0px)'; el.style.transform = 'none' })
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { show(); io.disconnect() } }, { threshold: 0.3 })
      io.observe(root); D.push(() => io.disconnect())
    }

    // ---- hero video (time of day) ----
    function heroKey() {
      const t = new Date().getHours() + new Date().getMinutes() / 60
      return t >= 5 && t < 11 ? 'manana' : t >= 11 && t < 16 ? 'mediodia' : t >= 16 && t < 19.5 ? 'atardecer' : 'noche'
    }
    let loadedSrc, heroWired
    function loadVideo() {
      const key = heroKey()
      const src = '/assets/hero-' + key + '.mp4'
      if (src === loadedSrc) return; loadedSrc = src
      const v = document.getElementById('gpHeroVideo'); if (!v) return retry(loadVideo)
      v.poster = '/assets/hero-' + key + '.jpg'
      // atributos que habilitan el autoplay silencioso (sobre todo en móvil)
      v.loop = true; v.muted = true; v.defaultMuted = true; v.playsInline = true
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('autoplay', '')
      const tryPlay = () => {
        if (!v.paused) return
        if (v.readyState < 2) { try { v.load() } catch (e) {} }
        const p = v.play(); if (p && p.catch) p.catch(() => {})
      }
      v.onended = () => { v.currentTime = 0; tryPlay() }
      // streaming directo (sin blob): primer frame antes y autoplay más fiable
      v.src = src
      v.load()
      tryPlay()
      ;['loadeddata', 'canplay', 'canplaythrough'].forEach(ev => v.addEventListener(ev, tryPlay))
      // reintentos por gesto PERSISTENTES hasta que arranque de verdad (clave en móvil)
      if (!heroWired) {
        heroWired = true
        const gestures = ['pointerdown', 'touchstart', 'touchend', 'click', 'scroll']
        const kick = () => tryPlay()
        gestures.forEach(ev => window.addEventListener(ev, kick, { passive: true }))
        v.addEventListener('playing', () => gestures.forEach(ev => window.removeEventListener(ev, kick)))
        document.addEventListener('visibilitychange', () => { if (!document.hidden) tryPlay() })
      }
    }

    // ---- proceso secuencial ----
    let seqRaf, seqIO, seqMT, seqVs
    function initSeq() {
      const vs = [1, 2, 3].map(i => $('video[data-seq="' + i + '"]'))
      if (vs.some(v => !v)) return retry(initSeq)
      seqVs = vs
      const ov = i => $('[data-seq-ov="' + (i + 1) + '"]')
      let seqCur = 0
      const start = i => {
        seqCur = i
        vs.forEach((x, j) => { const o = ov(j); if (o) o.style.opacity = j === i ? '0' : '1'; if (j !== i) x.pause() })
        vs[i].currentTime = 0; vs[i].play().catch(() => {})
      }
      const isMob = () => window.innerWidth < 768
      vs.forEach((v, i) => { v.muted = true; v.loop = false; v.onended = () => { if (isMob()) { const o = ov(i); if (o) o.style.opacity = '1'; return } start((i + 1) % vs.length) } })
      const bars = [1, 2, 3].map(i => $('[data-seq-bar="' + i + '"]'))
      const loop = () => {
        const c = seqCur, m = isMob()
        vs.forEach((v, i) => { const b = bars[i]; if (!b) return; const p = m ? (v.duration ? v.currentTime / v.duration : 0) : i < c ? 1 : i > c ? 0 : (v.duration ? v.currentTime / v.duration : 0); b.style.width = (p * 100) + '%' })
        seqRaf = requestAnimationFrame(loop)
      }
      loop()
      let begun = false
      const io = new IntersectionObserver(es => {
        if (isMob()) return
        const vis = es.some(e => e.isIntersecting)
        if (vis && !begun) { begun = true; start(0) }
        else if (vis) { vs[seqCur].play().catch(() => {}) }
        else if (begun) { vs[seqCur].pause() }
      }, { threshold: 0.35 })
      const proceso = document.getElementById('proceso'); if (proceso) io.observe(proceso)
      const mState = {}
      const mCheck = () => {
        if (!isMob()) return
        const vh = window.innerHeight
        ;[1, 2, 3].forEach(n => {
          const v = $('video[data-seq="' + n + '"]'), o = $('[data-seq-ov="' + n + '"]'); if (!v) return
          const r = v.getBoundingClientRect()
          const vis = r.height > 0 ? Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height : 0
          const onv = vis >= 0.6
          if (onv && mState[n] !== true) { mState[n] = true; if (o) o.style.opacity = '0'; v.muted = true; v.currentTime = 0; v.play().catch(() => {}) }
          else if (!onv && vis < 0.1 && mState[n] !== false) { mState[n] = false; v.pause(); v.currentTime = 0; if (o) o.style.opacity = '1' }
        })
      }
      const mScroll = () => requestAnimationFrame(mCheck)
      on(window, 'scroll', mScroll, { passive: true }); on(window, 'resize', mScroll)
      seqMT = setInterval(mCheck, 500); mCheck()
      seqIO = { disconnect: () => { io.disconnect(); clearInterval(seqMT) } }
    }

    // ---- flap (stats numbers) ----
    let flapT = []
    function initFlap() {
      const sec = document.getElementById('stats')
      const els = sec ? $$('[data-flap]', sec) : []
      if (!els.length || els.some(e => !e.textContent.trim())) return retry(initFlap)
      const run = () => {
        els.forEach((el, k) => {
          const final = el.textContent
          const m = final.match(/^(\D*)([\d.]+)(.*)$/); if (!m) return
          const [, pre, num, post] = m
          const star = (s) => s.replace('★', '<span style="color:#D4FF00;-webkit-text-stroke:1.5px #0D0D0D">★</span>')
          const target = parseFloat(num), dec = (num.split('.')[1] || '').length
          el.style.opacity = '0'; el.style.transform = 'translateY(16px)'; el.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.2,.8,.2,1)'
          el.innerHTML = pre + (0).toFixed(dec) + star(post)
          flapT.push(setTimeout(() => {
            el.style.opacity = '1'; el.style.transform = 'none'
            const t0 = performance.now(), DUR = 1100
            const tick = now => { const p = Math.min(1, (now - t0) / DUR), v = target * (1 - Math.pow(1 - p, 3)); el.innerHTML = pre + (p < 1 ? v.toFixed(dec) : num) + star(post); if (p < 1) requestAnimationFrame(tick) }
            requestAnimationFrame(tick)
          }, k * 350))
        })
      }
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run() } }, { threshold: 0.35 })
      io.observe(sec); D.push(() => io.disconnect())
    }

    // ---- servicios ----
    function initSvc() {
      const cards = $$('[data-svc-card]')
      if (cards.length < 4) return retry(initSvc)
      const E = 'cubic-bezier(.2,.8,.2,1)'
      let touch = false
      cards.forEach(c => {
        const img = $('image-slot', c)
        c.style.opacity = '0'; c.style.transform = 'translateY(56px) scale(.97)'; c.style.transition = 'opacity .8s ease, transform 1s ' + E + ', box-shadow .5s ease'
        if (img) { img.style.display = 'block'; img.style.transform = 'scale(1.14)'; img.style.transition = 'transform 1.4s ' + E }
        const ov = $('[data-svc-ov]', c), txt = $('[data-svc-txt]', c)
        const ovSib = ov ? [...c.children].filter(x => x !== ov && x.compareDocumentPosition(ov) & Node.DOCUMENT_POSITION_PRECEDING) : []
        const head = ovSib[0], pills = ovSib[1] ? [...ovSib[1].querySelectorAll('span')].filter(s => s.style.borderRadius === '999px') : []
        ;[head, ...pills].forEach(el => { if (el) el.style.transition = 'color .4s ease, background .4s ease, border-color .4s ease' })
        const set = en => {
          if (ov) ov.style.opacity = en ? '1' : '0'
          if (txt) txt.style.transform = en ? 'none' : 'translateY(12px)'
          if (head) head.style.color = en ? '#0D0D0D' : '#FFFFFF'
          pills.forEach(p => { p.style.color = en ? '#0D0D0D' : '#FFFFFF'; p.style.borderColor = en ? 'rgba(13,13,13,.3)' : 'rgba(255,255,255,.35)'; p.style.background = en ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.14)' })
        }
        c.style.webkitTouchCallout = 'none'; c.style.userSelect = 'none'
        on(c, 'mouseenter', () => { if (touch) return; set(true); if (!c._in) return; c.style.transform = 'translateY(-8px)'; c.style.boxShadow = '0 28px 60px rgba(13,13,13,.22)'; if (img) { img.style.transition = 'transform .8s ' + E; img.style.transform = 'scale(1.06)' } })
        on(c, 'mouseleave', () => { if (touch) return; set(false); if (!c._in) return; c.style.transform = 'none'; c.style.boxShadow = 'none'; if (img) img.style.transform = 'scale(1)' })
      })
      const fitAR = () => { const m = window.innerWidth < 768; cards.forEach(c => { if (!c._ar) c._ar = c.style.aspectRatio; c.style.aspectRatio = m ? '3 / 4' : c._ar }) }
      on(window, 'touchstart', () => { touch = true }, { once: true, passive: true })
      on(window, 'resize', fitAR); fitAR()
      let q = 0, qt = 0
      const io = new IntersectionObserver(es => {
        const now = performance.now(); if (now - qt > 400) q = 0
        es.filter(x => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left).forEach(x => {
          const c = x.target, img = $('image-slot', c), d = q++ * 160; qt = now; io.unobserve(c)
          flapT.push(setTimeout(() => { c.style.opacity = '1'; c.style.transform = 'none'; if (img) img.style.transform = 'scale(1)'; setTimeout(() => { c._in = true }, 1000) }, d))
        })
      }, { threshold: 0.18 })
      cards.forEach(c => io.observe(c)); D.push(() => io.disconnect())
    }

    // ---- lemon loop (impacto) ----
    function initLemon() {
      const v = $('video[data-lemon]'); if (!v) return retry(initLemon)
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
      const go = () => v.play().catch(() => {})
      if (v.readyState >= 2) go(); else on(v, 'canplay', go, { once: true })
      v.load()
      const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? go() : v.pause()), { threshold: 0.1 })
      io.observe(v); D.push(() => io.disconnect())
    }

    // ---- testimonios (slider limpio con drag, wheel, clic lateral y ~10% peek) ----
    let tstRaf
    function initTst() {
      const wrap = document.getElementById('gpTst'), track = wrap && $('[data-tst-track]', wrap)
      const orig = track ? $$('[data-tst-card]', track) : []
      if (orig.length < 3) return retry(initTst)
      const N = orig.length
      if (!track.dataset.cloned) {
        track.dataset.cloned = '1'
        const pre1 = orig[N - 2].cloneNode(true), pre2 = orig[N - 1].cloneNode(true)
        const post1 = orig[0].cloneNode(true), post2 = orig[1].cloneNode(true)
        ;[pre1, pre2, post1, post2].forEach(c => { c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-tst-clone', '') })
        track.insertBefore(pre2, orig[0])
        track.insertBefore(pre1, pre2)
        track.appendChild(post1)
        track.appendChild(post2)
        D.push(() => { $$('[data-tst-clone]', track).forEach(c => c.remove()); delete track.dataset.cloned })
      }
      const cards = $$('[data-tst-card]', track)
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let pos = 2, paused = false, inView = true
      const baseX = (p) => {
        const c = cards[p]
        return c ? wrap.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2) : 0
      }
      const render = (anim) => {
        if (!cards[pos]) return
        if (!anim || reduce) {
          track.style.transition = 'none'
          cards.forEach(el => { el.style.transition = 'none' })
        }
        track.style.transform = 'translate3d(' + baseX(pos) + 'px,0,0)'
        cards.forEach((el, i) => {
          const act = i === pos
          el.style.opacity = act ? '1' : '.46'
          el.style.transform = act ? 'scale(1)' : 'scale(.97)'
          el.style.cursor = act ? 'grab' : 'pointer'
          const nav = $('[data-tst-nav]', el)
          if (nav) {
            if (!anim || reduce) nav.style.transition = 'none'
            nav.style.opacity = act ? '1' : '0'
            nav.style.pointerEvents = act ? 'auto' : 'none'
          }
        })
        if (!anim || reduce) {
          track.offsetHeight
          track.style.transition = ''
          cards.forEach(el => {
            el.style.transition = ''
            const nav = $('[data-tst-nav]', el)
            if (nav) nav.style.transition = ''
          })
        }
      }
      const normalize = () => {
        if (pos >= 2 + N) { pos -= N; render(false) }
        else if (pos < 2) { pos += N; render(false) }
      }
      const move = (dir) => {
        normalize()
        pos += dir
        render(true)
      }
      on(track, 'transitionend', (e) => {
        if (e.target !== track) return
        normalize()
      })
      // Flechas dentro de las tarjetas + drag con mouse o touch en tiempo real
      on(wrap, 'click', e => {
        const prevBtn = e.target && e.target.closest && e.target.closest('[data-tst-prev]')
        const nextBtn = e.target && e.target.closest && e.target.closest('[data-tst-next]')
        if (prevBtn) { e.stopPropagation(); move(-1); resetAuto() }
        else if (nextBtn) { e.stopPropagation(); move(1); resetAuto() }
      })
      let dragging = false, startX = 0, startY = 0, startTrackX = 0, prevX = 0, prevT = 0, vx = 0, maxDx = 0, locked = null
      on(wrap, 'dragstart', e => e.preventDefault())
      on(wrap, 'pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        if (e.target && e.target.closest && e.target.closest('[data-tst-prev],[data-tst-next]')) return
        normalize()
        dragging = true; locked = null; paused = true
        startX = prevX = e.clientX; startY = e.clientY
        prevT = performance.now(); vx = 0; maxDx = 0
        startTrackX = baseX(pos)
        wrap.classList.add('is-dragging')
      })
      on(window, 'pointermove', e => {
        if (!dragging) return
        const dx = e.clientX - startX, dy = e.clientY - startY
        if (!locked) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
          locked = e.pointerType === 'mouse' || Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
          if (locked === 'y') { dragging = false; wrap.classList.remove('is-dragging'); paused = false; return }
          track.style.transition = 'none'
          cards.forEach(el => { el.style.transition = 'none'; el.style.cursor = 'grabbing' })
        }
        maxDx = Math.max(maxDx, Math.abs(dx))
        const now = performance.now(), dt = Math.max(1, now - prevT)
        vx = (e.clientX - prevX) / dt; prevX = e.clientX; prevT = now
        track.style.transform = 'translate3d(' + (startTrackX + dx) + 'px,0,0)'
        const stepW = Math.max(1, Math.abs(baseX(2) - baseX(3)))
        const prog = Math.max(-1, Math.min(1, -dx / stepW))
        const inc = prog > 0 ? pos + 1 : pos - 1
        cards.forEach((el, i) => {
          if (i === pos) { el.style.opacity = String(1 - Math.abs(prog) * .54); el.style.transform = 'scale(' + (1 - Math.abs(prog) * .03) + ')' }
          else if (i === inc) { el.style.opacity = String(.46 + Math.abs(prog) * .54); el.style.transform = 'scale(' + (.97 + Math.abs(prog) * .03) + ')' }
          else { el.style.opacity = '.46'; el.style.transform = 'scale(.97)' }
        })
      })
      const endDrag = (e) => {
        if (!dragging) return
        dragging = false
        wrap.classList.remove('is-dragging')
        track.style.transition = ''
        cards.forEach(el => { el.style.transition = '' })
        const dx = e.clientX - startX
        if (!locked && maxDx < 6) {
          const card = e.target && e.target.closest && e.target.closest('[data-tst-card]')
          const idx = card ? cards.indexOf(card) : -1
          if (idx === pos - 1) move(-1)
          else if (idx === pos + 1) move(1)
        } else if (locked === 'x') {
          if (dx < -55 || (dx < -15 && vx < -0.32)) pos += 1
          else if (dx > 55 || (dx > 15 && vx > 0.32)) pos -= 1
          render(true)
        }
        paused = false
        resetAuto()
      }
      on(window, 'pointerup', endDrag)
      on(window, 'pointercancel', endDrag)
      // Swipe horizontal con trackpad (wheel deltaX)
      let wheelLock = 0
      on(wrap, 'wheel', e => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return
        e.preventDefault()
        const now = performance.now()
        if (now - wheelLock < 550) return
        wheelLock = now
        move(e.deltaX > 0 ? 1 : -1)
        resetAuto()
      }, { passive: false })
      let autoId
      const resetAuto = () => {
        clearInterval(autoId)
        if (!reduce) autoId = setInterval(() => { if (!paused && inView && !dragging) move(1) }, 6500)
      }
      D.push(() => clearInterval(autoId))
      on(wrap, 'mouseenter', () => { paused = true })
      on(wrap, 'mouseleave', () => { if (!dragging) paused = false })
      const io = new IntersectionObserver(es => { inView = es.some(e => e.isIntersecting) }, { threshold: 0.2 })
      io.observe(wrap); D.push(() => io.disconnect())
      on(window, 'resize', () => render(false))
      render(false)
      resetAuto()
    }

    // ---- portafolio pinned ----
    let pfRaf, onPf
    function initPf() {
      const sec = document.getElementById('gpPf')
      const list = sec && $('[data-pf-list]', sec), track = sec && $('[data-pf-track]', sec)
      if (!list || !track || track.children.length < 2) return retry(initPf)
      const names = [...list.children], titles = names.map(n => $('[data-pf-title]', n)), imgs = [...track.children]
      const N = imgs.length
      const upd = () => {
        const rc = sec.getBoundingClientRect(), vh = window.innerHeight
        const p = Math.min(1, Math.max(0, -rc.top / Math.max(1, rc.height - vh)))
        const view = track.parentElement.clientHeight, ih = imgs[0].offsetHeight, gap = 32
        const first = (view - ih) / 2, f = p * (N - 1)
        track.style.transform = 'translate3d(0,' + (first - f * (ih + gap)) + 'px,0)'
        const a = Math.round(f)
        const box = list.parentElement.clientHeight, an = names[a]
        const y = box / 2 - (names[0].offsetTop + 0) - (an.offsetTop - names[0].offsetTop) - an.offsetHeight / 2
        list.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; list.style.transform = 'translate3d(0,' + y + 'px,0)'
        titles.forEach((t, i) => { if (t) t.style.color = i === a ? '#F3F2F2' : 'rgba(243,242,242,.28)' })
      }
      onPf = () => { cancelAnimationFrame(pfRaf); pfRaf = requestAnimationFrame(upd) }
      on(window, 'scroll', onPf, { passive: true }); on(window, 'resize', onPf); upd()
    }
    function initPfHover() {
      const sec = document.getElementById('gpPf'), cur = sec && $('[data-pf-cur]', sec)
      if (!cur || $$('[data-pf-ov]', sec).length < 2) return retry(initPfHover)
      if (!matchMedia('(hover:hover)').matches) return
      const col = cur.parentElement, R = (el) => { const r = el.getBoundingClientRect(); return Math.hypot(r.width, r.height) + 40 }
      let tx = 0, ty = 0, cx = 0, cy = 0, active = null, raf
      const loop = () => { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.left = cx + 'px'; cur.style.top = cy + 'px'; raf = requestAnimationFrame(loop) }
      const pos = (e, el) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
      const open = (card, e) => { const ov = $('[data-pf-ov]', card); const [x, y] = pos(e, card); ov.style.transition = 'none'; ov.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)'; ov.offsetWidth; ov.style.transition = 'clip-path .7s cubic-bezier(.65,0,.25,1)'; ov.style.clipPath = 'circle(' + R(card) + 'px at ' + x + 'px ' + y + 'px)' }
      const close = (card, e) => { const ov = $('[data-pf-ov]', card); const [x, y] = pos(e, card); ov.style.transition = 'none'; ov.style.clipPath = 'circle(' + R(card) + 'px at ' + x + 'px ' + y + 'px)'; ov.offsetWidth; ov.style.transition = 'clip-path .6s cubic-bezier(.65,0,.25,1)'; ov.style.clipPath = 'circle(0px at ' + x + 'px ' + y + 'px)' }
      on(col, 'mousemove', (e) => {
        const [x, y] = pos(e, col); tx = x; ty = y
        const card = e.target.closest && e.target.closest('[data-pf-img]')
        if (card !== active) { if (active) close(active, e); if (card) open(card, e); active = card }
        cur.style.transform = card ? 'scale(1)' : 'scale(0)'
      })
      on(col, 'mouseenter', (e) => { const [x, y] = pos(e, col); cx = tx = x; cy = ty = y; if (!raf) loop() })
      on(col, 'mouseleave', (e) => { if (active) close(active, e); active = null; cur.style.transform = 'scale(0)'; cancelAnimationFrame(raf); raf = null })
      col.style.cursor = 'none'
      D.push(() => cancelAnimationFrame(raf))
    }

    // ---- problema scroll cards ----
    let onProbScroll
    function initProb() {
      const finals = [{ x: -1, y: 10, r: -6 }, { x: 0, y: -4, r: -2 }, { x: 1, y: 6, r: 4 }]
      const ease = (t) => 1 - Math.pow(1 - t, 3)
      onProbScroll = () => {
        const s = document.getElementById('gpProb'); if (!s) return
        const cardRefs = $$('.gpProbCard'); if (cardRefs.length < 3) return
        const r = s.getBoundingClientRect()
        const span = r.height - window.innerHeight
        const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
        const spread = Math.min(300, window.innerWidth * 0.6) * 0.82
        const mob = window.innerWidth < 768
        const mw = Math.min(520, window.innerWidth - 40), mh = Math.min(184, window.innerHeight * 0.23)
        const finalsM = [{ y: -1, r: -2 }, { y: 0, r: 1.5 }, { y: 1, r: -1.5 }]
        cardRefs.forEach((el, i) => {
          if (!el) return
          const mode = mob ? 'm' : 'd'
          if (el._mode !== mode || (mob && el.style.flexDirection !== 'row')) {
            el._mode = mode
            const st = el.style, kids = el.children
            const K = ['width', 'height', 'left', 'top', 'flexDirection', 'alignItems', 'justifyContent', 'gap', 'padding']
            if (!el._orig) { el._orig = {}; K.forEach(k => el._orig[k] = st[k]); el._origK = [kids[0].style.fontSize, kids[0].style.flex, kids[1].style.justifyContent, kids[1].style.gap, kids[1].style.minWidth, kids[1].children[0].style.fontSize, kids[1].children[1].style.fontSize] }
            if (mob) { st.width = mw + 'px'; st.height = mh + 'px'; st.left = (-mw / 2) + 'px'; st.top = (-mh / 2) + 'px'; st.flexDirection = 'row'; st.alignItems = 'center'; st.justifyContent = 'flex-start'; st.gap = '20px'; st.padding = '22px'; kids[0].style.fontSize = '56px'; kids[0].style.flex = 'none'; kids[1].style.justifyContent = 'center'; kids[1].style.gap = '10px'; kids[1].style.minWidth = '0'; kids[1].children[0].style.fontSize = '22px'; kids[1].children[1].style.fontSize = '15px' }
            else { K.forEach(k => st[k] = el._orig[k]); const o = el._origK; kids[0].style.fontSize = o[0]; kids[0].style.flex = o[1]; kids[1].style.justifyContent = o[2]; kids[1].style.gap = o[3]; kids[1].style.minWidth = o[4]; kids[1].children[0].style.fontSize = o[5]; kids[1].children[1].style.fontSize = o[6] }
          }
          if (mob) {
            const tm = ease(Math.min(1, Math.max(0, (p - 0.05 - i * 0.27) / 0.3)))
            const fm = finalsM[i]
            const ym = (1 - tm) * window.innerHeight * 1.1 + fm.y * (mh + 16) * tm
            const rm = (1 - tm) * (i % 2 ? -10 : 10) + fm.r * tm
            el.style.transform = 'translate3d(0,' + ym + 'px,0) rotate(' + rm + 'deg)'; return
          }
          const t = ease(Math.min(1, Math.max(0, (p - 0.05 - i * 0.27) / 0.3)))
          const f = finals[i]
          const x = f.x * spread * t
          const y = (1 - t) * window.innerHeight * 1.1 + f.y * t
          const rot = (1 - t) * (i % 2 ? -14 : 14) + f.r * t
          el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)'
        })
      }
      on(window, 'scroll', onProbScroll, { passive: true }); on(window, 'resize', onProbScroll); onProbScroll()
    }

    // ---- clock ----
    function initClock() {
      const tick = () => {
        const c = document.getElementById('gpClock'), l = document.getElementById('gpClockLabel'); if (!c) return
        const now = new Date()
        c.textContent = now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: false })
        if (l) l.textContent = { manana: 'Mañana', mediodia: 'Mediodía', atardecer: 'Atardecer', noche: 'Noche' }[heroKey()]
      }
      const id = setInterval(tick, 15000); D.push(() => clearInterval(id)); tick()
    }

    // ---- menu ----
    function initMenu() {
      const menu = document.getElementById('gpMenu'); if (!menu) return
      const setMenu = v => { menu.style.opacity = v ? '1' : '0'; menu.style.transform = 'scale(' + (v ? 1 : .96) + ')'; menu.style.pointerEvents = v ? 'auto' : 'none'; document.documentElement.style.overflow = v ? 'hidden' : '' }
      $$('[data-gp="menuOpen"]').forEach(b => on(b, 'click', () => setMenu(true)))
      $$('[data-gp="menuClose"]').forEach(b => on(b, 'click', () => setMenu(false)))
    }

    // ---- faq hover + mobile ----
    function initFaq() {
      const rows = $$('.gpFaqRow'); if (!rows.length) return
      rows.forEach(row => {
        const line = row.children[0], img = row.children[1], qd = row.children[2], ansWrap = row.children[3]
        const ans = ansWrap && ansWrap.children[0]; if (!ans) return
        const isMob = () => window.innerWidth < 768
        const setHover = en => { if (isMob()) return; img.style.opacity = en ? '1' : '0'; img.style.transform = en ? 'scale(1)' : 'scale(.97)'; qd.style.fontWeight = en ? '600' : '400'; qd.style.color = en ? '#FFFFFF' : '#0D0D0D'; ans.style.opacity = en ? '1' : '0'; ans.style.transform = en ? 'translateX(0px)' : 'translateX(-16px)' }
        on(row, 'mouseenter', () => setHover(true)); on(row, 'mouseleave', () => setHover(false))
        const sync = () => {
          if (isMob()) { row.style.minHeight = '0px'; line.style.background = '#D4FF00'; qd.style.color = '#0D0D0D'; qd.style.fontWeight = '400'; ansWrap.style.justifyContent = 'flex-start'; ansWrap.style.textAlign = 'left'; ans.style.color = '#3A3836'; ans.style.webkitLineClamp = 'unset'; ans.style.opacity = '1'; ans.style.transform = 'translateX(0px)'; img.style.opacity = '0' }
          else { row.style.minHeight = 'clamp(104px,8vw,124px)'; line.style.background = 'rgba(13,13,13,.18)'; qd.style.color = '#0D0D0D'; qd.style.fontWeight = '400'; ansWrap.style.justifyContent = 'flex-end'; ansWrap.style.textAlign = 'right'; ans.style.color = '#F3F2F2'; ans.style.webkitLineClamp = '2'; ans.style.opacity = '0'; ans.style.transform = 'translateX(-16px)'; img.style.opacity = '0'; img.style.transform = 'scale(.97)' }
        }
        on(window, 'resize', sync); sync()
      })
    }

    // ---- blog hover ----
    function initBlog() {
      $$('.gpBlogCard').forEach(a => {
        const card = a.children[0]; if (!card) return
        const bg = card.children[0], grad = card.children[3], txt = card.children[4], title = a.children[2]
        const set = en => {
          if (bg) bg.style.transform = en ? 'scale(1.05)' : 'scale(1)'
          if (grad) grad.style.opacity = en ? '1' : '0'
          if (txt) { txt.style.opacity = en ? '1' : '0'; txt.style.filter = en ? 'blur(0px)' : 'blur(10px)'; txt.style.transform = en ? 'translateY(0px)' : 'translateY(14px)' }
          if (title) title.style.fontWeight = en ? '600' : '400'
        }
        on(a, 'mouseenter', () => set(true)); on(a, 'mouseleave', () => set(false))
      })
    }

    // ---- portafolio móvil hover ----
    function initPfm() {
      $$('.gpPfmCard').forEach(a => {
        const card = a.children[0]; if (!card) return
        const scaleWrap = card.children[0], overlay = card.children[4]
        const rc0 = overlay && overlay.children[0], rc1 = overlay && overlay.children[1]
        const set = en => {
          if (scaleWrap) scaleWrap.style.transform = en ? 'scale(1.05)' : 'scale(1)'
          if (overlay) overlay.style.clipPath = en ? 'circle(75% at 50% 50%)' : 'circle(0% at 50% 50%)'
          if (rc0) { rc0.style.opacity = en ? '1' : '0'; rc0.style.filter = en ? 'blur(0px)' : 'blur(10px)'; rc0.style.transform = en ? 'translateY(0px)' : 'translateY(14px)' }
          if (rc1) rc1.style.opacity = en ? '1' : '0'
        }
        on(a, 'mouseenter', () => set(true)); on(a, 'mouseleave', () => set(false))
      })
    }

    // ---- form ----
    function initForm() {
      const idle = $('[data-gp-form="idle"]'), done = $('[data-gp-form="done"]')
      if (!idle) return
      const btn = $('button[type="submit"]', idle)
      const btnLabel = btn ? btn.childNodes[0] : null
      const setBtn = (t) => { if (btnLabel && btnLabel.nodeType === 3) btnLabel.textContent = t }
      on(idle, 'submit', async (e) => {
        e.preventDefault()
        // Sin clave configurada: modo demo (muestra el panel de éxito sin enviar).
        if (!WEB3FORMS_KEY) { idle.style.display = 'none'; if (done) done.style.display = 'flex'; return }
        if (btn) btn.disabled = true
        setBtn('Enviando…')
        try {
          const fd = new FormData(idle)
          fd.append('access_key', WEB3FORMS_KEY)
          fd.append('subject', 'Nuevo contacto desde greenpop.studio')
          fd.append('from_name', 'Greenpop Studio — Web')
          const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd })
          const data = await res.json().catch(() => ({}))
          if (res.ok && data.success) {
            idle.style.display = 'none'
            if (done) done.style.display = 'flex'
          } else {
            throw new Error(data.message || 'No se pudo enviar')
          }
        } catch (err) {
          if (btn) btn.disabled = false
          setBtn('Reintentar envío')
          window.alert('No pudimos enviar tu mensaje ahora mismo. Escríbenos por WhatsApp o inténtalo de nuevo.')
        }
      })
    }

    // ---- intro del hero (solo desktop): video de pequeño a grande + texto con blur progresivo ----
    function initHeroIntro() {
      if (window.innerWidth <= 1180) return
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const hero = document.getElementById('gpHero'); if (!hero) return retry(initHeroIntro)
      const vid = hero.querySelector('.gpHeroVid')
      const h1 = hero.querySelector('h1')
      const sub = hero.querySelector('p')
      const cta = sub && sub.nextElementSibling
      if (!vid || !h1 || !sub || !cta) return retry(initHeroIntro)
      const textEls = [h1, sub, cta]
      // estado inicial
      vid.style.transformOrigin = 'center center'
      vid.style.transform = 'scale(.58)'
      vid.style.opacity = '0'
      vid.style.willChange = 'transform,opacity'
      textEls.forEach(el => { el.style.opacity = '0'; el.style.filter = 'blur(16px)'; el.style.transform = 'translateY(20px)'; el.style.willChange = 'opacity,filter,transform' })
      // 1) el video crece
      rafs.push(requestAnimationFrame(() => rafs.push(requestAnimationFrame(() => {
        vid.style.transition = 'transform 1s cubic-bezier(.2,.85,.25,1), opacity .85s ease'
        vid.style.transform = 'scale(1)'
        vid.style.opacity = '1'
      }))))
      // 2) entra el texto con blur progresivo, escalonado, tras el video
      const t = setTimeout(() => {
        textEls.forEach((el, i) => {
          const d = i * 0.14
          el.style.transition = 'opacity .7s ease ' + d + 's, filter 1s cubic-bezier(.2,.8,.2,1) ' + d + 's, transform 1s cubic-bezier(.2,.8,.2,1) ' + d + 's'
          el.style.opacity = '1'; el.style.filter = 'blur(0px)'; el.style.transform = 'none'
        })
      }, 620)
      D.push(() => clearTimeout(t))
    }

    // arrancar todo
    initReveal(); initStatHover(); initLemonTitle(); initNav(); initClock(); loadVideo(); initSeq(); initFlap(); initSvc(); initLemon(); initTst(); initPf(); initPfHover(); initProb(); initMenu(); initFaq(); initBlog(); initPfm(); initForm(); initHeroIntro()

    return () => {
      D.forEach(fn => { try { fn() } catch (e) {} })
      rafs.forEach(id => cancelAnimationFrame(id))
      cancelAnimationFrame(seqRaf); cancelAnimationFrame(tstRaf); cancelAnimationFrame(pfRaf)
      if (seqIO) seqIO.disconnect()
      if (seqVs) seqVs.forEach(v => { v.onended = null })
      flapT.forEach(clearTimeout)
      document.documentElement.style.overflow = ''
    }
  }, [html])

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
