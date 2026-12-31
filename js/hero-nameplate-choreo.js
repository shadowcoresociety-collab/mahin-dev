// Mahin: Hero Nameplate Scroll Choreography — Kinetic Transform + Always-On RTL Marquee
// Rail stays inside hero section, flush with portrait bottom, scrolls with page.
// Notice bar is absolute within rail, latches at scrollY >= 260.
// Marquee runs continuously (CSS animation) once InfoBar is revealed — decoupled from scroll.

(function() {
    'use strict';

    var rail = document.getElementById('hero-nameplate-rail');
    var railName = document.getElementById('hero-rail-name');
    var hydraulicPress = document.getElementById('hero-hydraulic-press');
    var microLines = document.getElementById('hero-micro-lines');
    var noticeBar = document.getElementById('scroll-notice-bar');
    var marquee = document.getElementById('scroll-marquee');
    var hero = document.querySelector('.hero');
    var portrait = document.querySelector('.one-third.js-fullheight.hero-float');

    if (!rail || !railName || !hydraulicPress || !microLines || !noticeBar || !marquee || !hero || !portrait) {
        return;
    }

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rafId = null;
    var lastScrollY = 0;
    var currentStage = 0; // 0=resting, 1=press, 2=lines, 3=notice
    var marqueeStarted = false;

    // Flush dock: set portrait height and dock rail; force nameplate width proportional to portrait
        function flushDock() {
            var hRect = hero.getBoundingClientRect();
            var pRect = portrait.getBoundingClientRect();
            var rRect = rail.getBoundingClientRect();
            var nRect = railName.getBoundingClientRect();
            var bar = document.getElementById('hero-rail-bar');
            var isMobile = window.innerWidth < 992;

            // Force rail width = portrait width + 2*gap where gap = clamp(20px, 4vw, 64px)
            var portraitWidth = pRect.width;
            var gap = Math.max(20, Math.min(4 * window.innerWidth / 100, 64));
            var railWidth = portraitWidth + 2 * gap;

            if (isMobile) {
                // On mobile: portrait 40% of hero, rail at hero bottom via CSS
                var portraitHeight = Math.round(hRect.height * 0.4);
                portrait.style.setProperty('height', portraitHeight + 'px', 'important');
                portrait.style.setProperty('max-height', 'none', 'important');
                // Center rail on portrait, clamp to viewport bounds
                var railLeft = Math.max(0, Math.min(pRect.left - gap, window.innerWidth - railWidth));
                rail.style.top = 'auto';
                rail.style.bottom = '0';
                rail.style.left = railLeft + 'px';
            } else {
                // On desktop: portrait fills hero minus rail, rail flush with portrait bottom
                var railHeight = rail.offsetHeight || 48;
                var portraitTargetHeight = hRect.height - railHeight;
                portrait.style.setProperty('height', portraitTargetHeight + 'px', 'important');
                portrait.style.setProperty('max-height', 'none', 'important');
                var railTop = portraitTargetHeight;
                rail.style.top = railTop + 'px';
                rail.style.bottom = 'auto';
                rail.style.left = pRect.left - gap + 'px';
            }

            rail.style.setProperty('width', railWidth + 'px', 'important');

            // Set amber bar width = rail width (full width amber behind plate)
            bar.style.setProperty('width', railWidth + 'px', 'important');
            bar.style.setProperty('left', '0px', 'important');

            // Center #hero-rail-name plate under the portrait cutout
            var portraitCenter = pRect.left + pRect.width / 2;
            var railLeft = pRect.left - gap;
            var targetPlateWidth = Math.min(Math.max(portraitWidth, 340), rRect.width - 32);
            railName.style.setProperty('width', targetPlateWidth + 'px', 'important');

            var nameLeft = portraitCenter - railLeft - targetPlateWidth / 2;
            var clampMin = 0;
            var clampMax = Math.max(clampMin, rRect.width - targetPlateWidth);
            var nameLeftClamped = Math.min(Math.max(nameLeft, clampMin), clampMax);
            railName.style.left = nameLeftClamped + 'px';
        }

    // Throttled scroll handler using requestAnimationFrame
    function onScroll() {
        lastScrollY = window.scrollY;
        if (rafId === null) {
            rafId = requestAnimationFrame(updateChoreography);
        }
    }

    function updateChoreography() {
        rafId = null;
        var sy = lastScrollY;

        if (reduceMotion) {
            if (sy >= 260) {
                rail.classList.add('rail-kinetic', 'phase-unfold');
                noticeBar.classList.add('visible');
                marquee.classList.add('pause-on-hover');
                marqueeStarted = true;
            } else {
                rail.classList.remove('rail-kinetic', 'phase-press', 'phase-lines', 'phase-unfold');
                noticeBar.classList.remove('visible');
                marquee.classList.remove('pause-on-hover');
                marqueeStarted = false;
            }
            flushDock();
            return;
        }

        var stageChanged = false;

        // Stage 0: Resting (scrollY < 40)
        if (sy < 40) {
            if (currentStage !== 0) {
                currentStage = 0;
                stageChanged = true;
            }
            rail.classList.remove('rail-kinetic', 'phase-press', 'phase-lines', 'phase-unfold');
            railName.style.transform = 'translate3d(0, 0, 0) scaleX(1)';
            railName.style.opacity = '1';
            hydraulicPress.style.transform = 'scaleX(0)';
            microLines.innerHTML = '';
            noticeBar.classList.remove('visible');
            marquee.classList.remove('pause-on-hover');
            marqueeStarted = false;
        }
        // Stage 1: Hydraulic Guillotine (40 <= scrollY < 140)
        else if (sy < 140) {
            if (currentStage !== 1) {
                currentStage = 1;
                stageChanged = true;
            }
            rail.classList.add('rail-kinetic', 'phase-press');
            rail.classList.remove('phase-lines', 'phase-unfold');
            var progress = (sy - 40) / 100; // 0 to 1
            var scaleX = 1 - progress * 0.98; // compress to 2% width (2px seam)
            var translateX = -progress * 60; // move left as it crushes
            railName.style.transform = 'translate3d(' + translateX + 'px, 0, 0) scaleX(' + scaleX + ')';
            railName.style.opacity = Math.max(0.05, 1 - progress * 0.9).toString();
            hydraulicPress.style.transform = 'scaleX(' + progress + ')';
            microLines.innerHTML = '';
            noticeBar.classList.remove('visible');
            marquee.classList.remove('pause-on-hover');
            marqueeStarted = false;
        }
        // Stage 2: Laser Scan + Micro-Line Burst (140 <= scrollY < 260)
        else if (sy < 260) {
            if (currentStage !== 2) {
                currentStage = 2;
                stageChanged = true;
            }
            rail.classList.add('rail-kinetic', 'phase-lines');
            rail.classList.remove('phase-press', 'phase-unfold');
            var progress = (sy - 140) / 120; // 0 to 1
            railName.style.transform = 'translate3d(-60px, 0, 0) scaleX(0.02)';
            railName.style.opacity = '0.05';
            hydraulicPress.style.transform = 'scaleX(1)';

            // Generate micro-lines streaking rightward (laser scan burst)
            var lineCount = Math.floor(8 + progress * 10); // 8 to 18 lines
            var linesHTML = '';
            for (var i = 0; i < lineCount; i++) {
                var delay = i * 0.05;
                var lineProgress = (progress + delay) % 1;
                var x = lineProgress * 140 + 10;
                linesHTML += '<div class="micro-line" style="left: ' + x + 'px; width: ' + (15 + Math.random() * 50) + 'px; animation-delay: -' + delay + 's;"></div>';
            }
            microLines.innerHTML = linesHTML;
            noticeBar.classList.remove('visible');
            marquee.classList.remove('pause-on-hover');
            marqueeStarted = false;
        }
        // Stage 3: Magnetic Rail Unfold + InfoBar (scrollY >= 260)
        else {
            if (currentStage !== 3) {
                currentStage = 3;
                stageChanged = true;
            }
            rail.classList.add('rail-kinetic', 'phase-unfold');
            rail.classList.remove('phase-press', 'phase-lines');
            railName.style.transform = 'translate3d(-60px, 0, 0) scaleX(0.02)';
            railName.style.opacity = '0.05';
            hydraulicPress.style.transform = 'scaleX(1)';
            microLines.innerHTML = '';
            noticeBar.classList.add('visible');

            // Always-on RTL marquee — CSS animation, decoupled from scroll
            if (!marqueeStarted) {
                marquee.classList.add('pause-on-hover');
                marqueeStarted = true;
            }
        }

        flushDock();

        if (stageChanged) {
            rail.offsetHeight; // force repaint
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pageshow', onScroll);
    window.addEventListener('resize', flushDock);
    window.addEventListener('load', flushDock);

    // Initial call
    onScroll();
})();
