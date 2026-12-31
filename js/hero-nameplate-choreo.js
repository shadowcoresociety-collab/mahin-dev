// Mahin: Hero Nameplate Scroll Choreography
// GPU-only, 60fps, reversible scroll-driven animation
// Rail stays inside hero section (position: relative), scrolls with page.
// Notice bar is absolute within rail, latches at scrollY >= 320.
// When scrolled past hero into #about, rail scrolls up with hero—no lingering bottom bar.

(function() {
    'use strict';

    var rail = document.getElementById('hero-nameplate-rail');
    var railName = document.getElementById('hero-rail-name');
    var hydraulicPress = document.getElementById('hero-hydraulic-press');
    var microLines = document.getElementById('hero-micro-lines');
    var noticeBar = document.getElementById('scroll-notice-bar');
    var marquee = document.getElementById('scroll-marquee');

    if (!rail || !railName || !hydraulicPress || !microLines || !noticeBar || !marquee) {
        return;
    }

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rafId = null;
    var lastScrollY = 0;
    var currentStage = 0; // 0=resting, 1=press, 2=lines, 3=notice
    var marqueeX = 0;
    var marqueeWidth = 0;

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
            if (sy >= 320) {
                noticeBar.classList.add('visible');
                marquee.style.transform = 'translate3d(0, 0, 0)';
            } else {
                noticeBar.classList.remove('visible');
            }
            return;
        }

        var stageChanged = false;

        // Stage 0: Resting (scrollY < 40)
        if (sy < 40) {
            if (currentStage !== 0) {
                currentStage = 0;
                stageChanged = true;
            }
            railName.style.transform = 'translate3d(0, 0, 0) scaleX(1)';
            railName.style.opacity = '1';
            hydraulicPress.style.transform = 'scaleX(0)';
            microLines.innerHTML = '';
            noticeBar.classList.remove('visible');
        }
        // Stage 1: Hydraulic Press (40 <= scrollY < 180)
        else if (sy < 180) {
            if (currentStage !== 1) {
                currentStage = 1;
                stageChanged = true;
            }
            var progress = (sy - 40) / 140; // 0 to 1
            var scaleX = 1 - progress * 0.9; // compress to 10% width
            var translateX = -progress * 60; // move left
            railName.style.transform = 'translate3d(' + translateX + 'px, 0, 0) scaleX(' + scaleX + ')';
            railName.style.opacity = Math.max(0.1, 1 - progress * 0.7).toString();
            hydraulicPress.style.transform = 'scaleX(' + progress + ')';
            microLines.innerHTML = '';
            noticeBar.classList.remove('visible');
        }
        // Stage 2: Micro-Lines (180 <= scrollY < 320)
        else if (sy < 320) {
            if (currentStage !== 2) {
                currentStage = 2;
                stageChanged = true;
            }
            var progress = (sy - 180) / 140; // 0 to 1
            railName.style.transform = 'translate3d(-60px, 0, 0) scaleX(0.1)';
            railName.style.opacity = '0.3';
            hydraulicPress.style.transform = 'scaleX(1)';

            // Generate micro-lines streaking rightward
            var lineCount = Math.floor(6 + progress * 6); // 6 to 12 lines
            var linesHTML = '';
            for (var i = 0; i < lineCount; i++) {
                var delay = i * 0.1;
                var lineProgress = (progress + delay) % 1;
                var x = lineProgress * 120 + 20;
                linesHTML += '<div class="micro-line" style="left: ' + x + 'px; width: ' + (20 + Math.random() * 40) + 'px; animation-delay: -' + delay + 's;"></div>';
            }
            microLines.innerHTML = linesHTML;
            noticeBar.classList.remove('visible');
        }
        // Stage 3: Rope-Pull Notice Bar (scrollY >= 320)
        else {
            if (currentStage !== 3) {
                currentStage = 3;
                stageChanged = true;
            }
            railName.style.transform = 'translate3d(-60px, 0, 0) scaleX(0.1)';
            railName.style.opacity = '0.3';
            hydraulicPress.style.transform = 'scaleX(1)';
            microLines.innerHTML = '';
            noticeBar.classList.add('visible');

            // Continuous marquee animation (right-to-left)
            if (!marqueeWidth) {
                marqueeWidth = marquee.offsetWidth;
                var clone = marquee.cloneNode(true);
                marquee.parentNode.appendChild(clone);
                marqueeWidth = marquee.offsetWidth; // doubled width
                clone.remove();
            }
            marqueeX -= 0.5; // pixels per frame
            if (marqueeX <= -marqueeWidth / 2) {
                marqueeX = 0;
            }
            marquee.style.transform = 'translate3d(' + marqueeX + 'px, 0, 0)';
        }

        if (stageChanged) {
            rail.offsetHeight; // force repaint
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pageshow', onScroll);

    // Initial call
    onScroll();
})();
