// Homepage scroll-morph controller.
// Drives the dark -> light hero morph (via the --p custom property) and a subtle
// parallax drift (via per-element --py) from a single rAF-throttled scroll loop.
//
// Progressive enhancement: the morph only turns on (body.morph) when JS runs,
// the viewport is wide and the user hasn't asked to reduce motion. Otherwise the
// page stays in its static, fully-readable fallback state.
document.addEventListener('DOMContentLoaded', function () {
    const hero = document.getElementById('heroMorph');
    if (!hero) return;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wideScreen = window.matchMedia('(min-width: 769px)');
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    const cap = document.querySelector('.hero-cap');
    const wavePathEl = document.querySelector('#heroWave path');
    const wavePathDefault = wavePathEl ? wavePathEl.getAttribute('d') : null;

    // Wave shape as normalized coefficients: each y = 1 + ampFrac * c, where ampFrac
    // is half the wave depth as a fraction of the cap height. Driving ampFrac from a
    // pixel target (not objectBoundingBox) keeps the wave equally wavy whether the cap
    // is the tall dark hero or the short header band. x's are fixed; only y's move.
    const WAVE_C = {
        edgeR: -1.5, c1: 0, c2: 0, a1: -1.125,
        c3: -2, c4: -2, a2: -1.125,
        c5: -0.375, c6: -0.375, edgeL: -1.375
    };

    function wavePath(ampFrac) {
        const y = (c) => (1 + ampFrac * c).toFixed(4);
        return 'M0 0L1 0' +
            'L1 ' + y(WAVE_C.edgeR) +
            'C0.88 ' + y(WAVE_C.c1) + ' 0.78 ' + y(WAVE_C.c2) + ' 0.66 ' + y(WAVE_C.a1) +
            'C0.54 ' + y(WAVE_C.c3) + ' 0.44 ' + y(WAVE_C.c4) + ' 0.32 ' + y(WAVE_C.a2) +
            'C0.22 ' + y(WAVE_C.c5) + ' 0.10 ' + y(WAVE_C.c6) + ' 0 ' + y(WAVE_C.edgeL) + 'Z';
    }

    let enabled = false;
    let ticking = false;

    function render() {
        ticking = false;

        // --p: progress through the hero scroll track (0 at top, 1 once pinned scroll ends)
        const track = hero.offsetHeight - window.innerHeight;
        const scrolled = window.scrollY - hero.offsetTop;
        const p = track > 0 ? Math.min(1, Math.max(0, scrolled / track)) : 0;
        root.style.setProperty('--p', p.toFixed(4));

        // Constant-depth wave: half the peak-to-trough depth (px) tracks viewport width
        // so it reads the same at every cap height; clamped so it never eats the band.
        if (cap && wavePathEl) {
            const capH = cap.getBoundingClientRect().height || 1;
            const halfPx = Math.min(window.innerWidth * 0.026, capH * 0.4);
            wavePathEl.setAttribute('d', wavePath(halfPx / capH));
        }

        // --py: parallax offset, relative to each element's distance from viewport centre
        for (const el of parallaxEls) {
            const speed = parseFloat(el.dataset.parallax) || 0;
            const rect = el.getBoundingClientRect();
            const fromCentre = rect.top + rect.height / 2 - window.innerHeight / 2;
            el.style.setProperty('--py', (-fromCentre * speed).toFixed(1) + 'px');
        }
    }

    function onScroll() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(render);
        }
    }

    function enable() {
        if (enabled) return;
        enabled = true;
        document.body.classList.add('morph');
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        render();
    }

    function disable() {
        if (!enabled) return;
        enabled = false;
        document.body.classList.remove('morph');
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        root.style.removeProperty('--p');
        for (const el of parallaxEls) el.style.removeProperty('--py');
        if (wavePathEl && wavePathDefault) wavePathEl.setAttribute('d', wavePathDefault);
    }

    function evaluate() {
        if (wideScreen.matches && !reduceMotion.matches) enable();
        else disable();
    }

    evaluate();
    reduceMotion.addEventListener('change', evaluate);
    wideScreen.addEventListener('change', evaluate);
});
