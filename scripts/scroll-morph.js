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

    let enabled = false;
    let ticking = false;

    function render() {
        ticking = false;

        // --p: progress through the hero scroll track (0 at top, 1 once pinned scroll ends)
        const track = hero.offsetHeight - window.innerHeight;
        const scrolled = window.scrollY - hero.offsetTop;
        const p = track > 0 ? Math.min(1, Math.max(0, scrolled / track)) : 0;
        root.style.setProperty('--p', p.toFixed(4));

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
    }

    function evaluate() {
        if (wideScreen.matches && !reduceMotion.matches) enable();
        else disable();
    }

    evaluate();
    reduceMotion.addEventListener('change', evaluate);
    wideScreen.addEventListener('change', evaluate);
});
