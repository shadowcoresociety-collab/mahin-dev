 AOS.init({
 	duration: 800,
 	easing: 'slide'
 });

(function($) {

	"use strict";

	// Mahin: start all skill bars empty so they animate on scroll into view
	$('.progress-bar').css('width', '0');

	$(window).stellar({
    responsive: true,
    parallaxBackgrounds: true,
    parallaxElements: true,
    horizontalScrolling: false,
    hideDistantElements: false,
    scrollProperty: 'scroll'
  });


	var fullHeight = function() {

		$('.js-fullheight').css('height', $(window).height());
		$(window).resize(function(){
			$('.js-fullheight').css('height', $(window).height());
		});

	};
	fullHeight();

	// loader
	var loader = function() {
		setTimeout(function() { 
			if($('#ftco-loader').length > 0) {
				$('#ftco-loader').removeClass('show');
			}
		}, 1);
	};
	loader();

	// Scrollax
   $.Scrollax();



   // Burger Menu
	var burgerMenu = function() {

		$('body').on('click', '.js-fh5co-nav-toggle', function(event){

			event.preventDefault();

			if ( $('#ftco-nav').is(':visible') ) {
				$(this).removeClass('active');
			} else {
				$(this).addClass('active');	
			}

			
			
		});

	};
	burgerMenu();


	var onePageClick = function() {


		$(document).on('click', '#ftco-nav a[href^="#"]', function (event) {
	    event.preventDefault();

	    var href = $.attr(this, 'href');

	    $('html, body').animate({
	        scrollTop: $($.attr(this, 'href')).offset().top - 70
	    }, 500, function() {
	    	// window.location.hash = href;
	    });
		});

	};

	onePageClick();
	

	var carousel = function() {
	var $slider = $('.home-slider');
	$slider.owlCarousel({
		loop:false,
		autoplay: false,
		dots:false,
		margin:0,
		animateOut: 'fadeOut',
		animateIn: 'fadeIn',
		nav:false,
		autoplayHoverPause: false,
		items: 1,
		navText : ["<span class='ion-md-arrow-back'></span>","<span class='ion-chevron-right'></span>"],
		responsive:{
			0:{ items:1 },
			600:{ items:1 },
			1000:{ items:1 }
		}
	});

	function fixStageOuter() {
		$slider.find('.owl-stage-outer').css({'overflow': 'visible', 'height': 'auto'});
		$slider.find('.slider-item').css({'padding-bottom': '120px', 'height': 'auto'});
	}

	// Fix immediately, on Owl events, and periodic fallback
	fixStageOuter();
	$slider.on('initialized.owl.carousel refreshed.owl.carousel resized.owl.carousel', fixStageOuter);
	setTimeout(fixStageOuter, 0);
	setTimeout(fixStageOuter, 50);
	setTimeout(fixStageOuter, 200);
	setTimeout(fixStageOuter, 500);
	setInterval(fixStageOuter, 2000);
};
carousel();

	$('nav .dropdown').hover(function(){
		var $this = $(this);
		// 	 timer;
		// clearTimeout(timer);
		$this.addClass('show');
		$this.find('> a').attr('aria-expanded', true);
		// $this.find('.dropdown-menu').addClass('animated-fast fadeInUp show');
		$this.find('.dropdown-menu').addClass('show');
	}, function(){
		var $this = $(this);
			// timer;
		// timer = setTimeout(function(){
			$this.removeClass('show');
			$this.find('> a').attr('aria-expanded', false);
			// $this.find('.dropdown-menu').removeClass('animated-fast fadeInUp show');
			$this.find('.dropdown-menu').removeClass('show');
		// }, 100);
	});


	$('#dropdown04').on('show.bs.dropdown', function () {
	  console.log('show');
	});

	// scroll
	var scrollWindow = function() {
		$(window).scroll(function(){
			var $w = $(this),
					st = $w.scrollTop(),
					navbar = $('.ftco_navbar'),
					sd = $('.js-scroll-wrap');

			if (st > 150) {
				if ( !navbar.hasClass('scrolled') ) {
					navbar.addClass('scrolled');	
				}
			} 
			if (st < 150) {
				if ( navbar.hasClass('scrolled') ) {
					navbar.removeClass('scrolled sleep');
				}
			} 
			if ( st > 350 ) {
				if ( !navbar.hasClass('awake') ) {
					navbar.addClass('awake');	
				}
				
				if(sd.length > 0) {
					sd.addClass('sleep');
				}
			}
			if ( st < 350 ) {
				if ( navbar.hasClass('awake') ) {
					navbar.removeClass('awake');
					navbar.addClass('sleep');
				}
				if(sd.length > 0) {
					sd.removeClass('sleep');
				}
			}
		});
	};
	scrollWindow();

	

	var counter = function() {
		var observer = new IntersectionObserver(function(entries) {
			entries.forEach(function(entry) {
				if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
					entry.target.classList.add('counted');
					animateCounterNumber(entry.target);
				}
			});
		}, { threshold: 0.5 });

		$('.number').each(function() {
			observer.observe(this);
		});
	}

	function animateCounterNumber(el) {
		var target = parseFloat($(el).data('number')) || 0;
		var duration = 1200;
		var startTime = null;
		function step(ts) {
			if (!startTime) startTime = ts;
			var p = Math.min((ts - startTime) / duration, 1);
			var ease = 1 - Math.pow(1 - p, 3);
			var value = Math.floor(target * ease);
			$(el).text(value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
			if (p < 1) {
				requestAnimationFrame(step);
			} else {
				$(el).text(target.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
			}
		}
		requestAnimationFrame(step);
	}

	counter();

	// Mahin: lifestyle counters + banner smooth-scroll (idempotent, reduced-motion safe)
	(function () {
		if (window.__mahinLifestyleInit) return;
		window.__mahinLifestyleInit = true;
		var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var cards = document.querySelectorAll('[data-counter]');
		if (cards.length) {
			var io = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) {
					if (en.isIntersecting && !en.target.classList.contains('counted')) {
						en.target.classList.add('counted');
						io.unobserve(en.target);
						var el = en.target.querySelector('.lifestyle-value');
						if (!el) return;
						var target = parseFloat(el.getAttribute('data-target')) || 0;
						var suffix = el.getAttribute('data-suffix') || '';
						if (reduce) { el.textContent = target + suffix; return; }
						var start = null, dur = 1400;
						(function step(ts) {
							if (!start) start = ts;
							var p = Math.min((ts - start) / dur, 1);
							var eased = 1 - Math.pow(1 - p, 3);
							el.textContent = Math.round(target * eased) + suffix;
							if (p < 1) requestAnimationFrame(step);
						})(performance.now());
					}
				});
			}, { threshold: 0.4 });
			cards.forEach(function (c) { io.observe(c); });
		}
		document.querySelectorAll('.lifestyle-btn[href^="#"]').forEach(function (btn) {
			btn.addEventListener('click', function (e) {
				var dest = document.querySelector(btn.getAttribute('href'));
				if (dest) { e.preventDefault(); dest.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
			});
		});
	})();


	// Mahin: hero typewriter effect cycling through core domains
	// (idempotent: guarded by data attribute; respects prefers-reduced-motion)
	var heroTyping = function() {
		var lines = ["SaaS Building", "Automation Development", "Cybersecurity", "Agentic Workflow"];
		var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		$('.typewriter-text').each(function() {
			var $el = $(this);
			if ($el.attr('data-typewriter-initialized') === '1') return;
			$el.attr('data-typewriter-initialized', '1');
			if (reduceMotion) { $el.text(lines[0]); return; }
			var ci = 0;
			var i = 0;
			var dir = 1;
			tick();
			function tick() {
				var cur = lines[ci];
				if (dir === 1) {
					i++;
					$el.text(cur.slice(0, i));
					if (i > cur.length) {
						dir = -1;
						setTimeout(tick, 1500);
						return;
					}
				} else {
					i--;
					$el.text(cur.slice(0, i));
					if (i < 0) {
						ci = (ci + 1) % lines.length;
						i = 0;
						dir = 1;
					}
				}
				setTimeout(tick, dir === 1 ? 70 : 40);
			}
		});
	};

	// Mahin: skill graph multi-stage animation (blink -> full 100% -> unfull 0% -> destination mark)
	var skillGraphs = function() {
		var observer = new IntersectionObserver(function(entries) {
			entries.forEach(function(entry) {
				if (entry.isIntersecting && !entry.target.classList.contains('skills-animated')) {
					entry.target.classList.add('skills-animated');
					animateSkillBar(entry.target);
				}
			});
		}, { threshold: 0.25 });

		var checkScroll = function() {
			$('.progress-wrap').each(function() {
				if (!$(this).hasClass('skills-animated') && isInViewport(this)) {
					$(this).addClass('skills-animated');
					animateSkillBar(this);
				}
			});
		};
		$(window).on('scroll', checkScroll);
		checkScroll();

		$('.progress-wrap').each(function() {
			observer.observe(this);
		});
	};

	var isInViewport = function(el) {
		var r = el.getBoundingClientRect();
		return r.top < (window.innerHeight || document.documentElement.clientHeight) * 0.82 && r.bottom > 0;
	};

	function animateSkillBar(wrap) {
		var $wrap = $(wrap);
		var $bar = $wrap.find('.progress-bar');
		var $num = $bar.find('span');
		var target = parseFloat($bar.data('target')) || parseFloat($bar.attr('aria-valuenow')) || 0;

		// Mahin: respect prefers-reduced-motion — lock to destination immediately, no snap-back stages
		var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduceMotion) {
			$bar.css('width', target + '%');
			$num.text(target + '%');
			return;
		}

		// reset to 0
		$bar.css('width', '0%');
		$num.text('0%');
		$bar.removeClass('skill-pulse');
		void $bar[0].offsetWidth;
		$bar.addClass('skill-pulse');

		// Stage 1: blink/pulse ignition (~700ms) then full 100%
		setTimeout(function() {
			$bar.css('width', '100%');
			$num.text('100%');
		}, 700);

		// Stage 2: unfull back to 0%
		setTimeout(function() {
			$bar.css('width', '0%');
			$num.text('0%');
		}, 1200);

		// Stage 3: destination lock with percentage count-up in sync (CSS transition 0.45s)
		setTimeout(function() {
			$bar.css('width', target + '%');
			animateCount($num, 0, target, 450);
		}, 1700);
	}

	function animateCount($el, from, to, duration) {
		var start = null;
		function step(ts) {
			if (!start) start = ts;
			var p = Math.min((ts - start) / duration, 1);
			var ease = 1 - Math.pow(1 - p, 3);
			var val = Math.round(from + (to - from) * ease);
			$el.text(val + '%');
			if (p < 1) {
				requestAnimationFrame(step);
			} else {
				$el.text(to + '%');
			}
		}
		requestAnimationFrame(step);
	}

	heroTyping();
	skillGraphs();

	var contentWayPoint = function() {
		var i = 0;
		$('.ftco-animate').waypoint( function( direction ) {

			if( direction === 'down' && !$(this.element).hasClass('ftco-animated') ) {
				
				i++;

				$(this.element).addClass('item-animate');
				setTimeout(function(){

					$('body .ftco-animate.item-animate').each(function(k){
						var el = $(this);
						setTimeout( function () {
							var effect = el.data('animate-effect');
							if ( effect === 'fadeIn') {
								el.addClass('fadeIn ftco-animated');
							} else if ( effect === 'fadeInLeft') {
								el.addClass('fadeInLeft ftco-animated');
							} else if ( effect === 'fadeInRight') {
								el.addClass('fadeInRight ftco-animated');
							} else {
								el.addClass('fadeInUp ftco-animated');
							}
							el.removeClass('item-animate');
						},  k * 50, 'easeInOutExpo' );
					});
					
				}, 100);
				
			}

		} , { offset: '95%' } );
	};
	contentWayPoint();

	// magnific popup
	$('.image-popup').magnificPopup({
    type: 'image',
    closeOnContentClick: true,
    closeBtnInside: false,
    fixedContentPos: true,
    mainClass: 'mfp-no-margins mfp-with-zoom', // class to remove default margin from left and right side
     gallery: {
      enabled: true,
      navigateByImgClick: true,
      preload: [0,1] // Will preload 0 - before current, and 1 after the current image
    },
    image: {
      verticalFit: true
    },
    zoom: {
      enabled: true,
      duration: 300 // don't foget to change the duration also in CSS
    }
  });

  $('.popup-youtube, .popup-vimeo, .popup-gmaps').magnificPopup({
    disableOn: 700,
    type: 'iframe',
    mainClass: 'mfp-fade',
    removalDelay: 160,
    preloader: false,

    fixedContentPos: false
  });





})(jQuery);

	// Mahin: deterministic icon mosaic (idempotent, seeded PRNG)
	(function () {
		if (window.__mahinMosaicInit) return;
		window.__mahinMosaicInit = true;
		var seed = 0x9E3779B9;
		function rnd() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
		var ICONS = [
			"M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z",
			"M12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 9v3M12 12l-5 3M12 12l5 3",
			"M7 7h10v10H7zM7 7L4 4M17 7l3-3M7 17l-3 3M17 17l3 3",
			"M12 3l8 4.5-8 4.5-8-4.5zM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5",
			"M4 5h16v14H4zM7 9l3 3-3 3M12.5 15H17",
			"M5 4h11v16H5zM16 8h3v9h-3M8 8h5M8 12h5",
			"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c3 3 3 13 0 16",
			"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3"
		];
		var LAYERS = [
			{ cls: "back", count: 26, min: 46, max: 84 },
			{ cls: "mid", count: 22, min: 30, max: 56 },
			{ cls: "front", count: 14, min: 22, max: 40 }
		];
		document.querySelectorAll(".mosaic-stage").forEach(function (stage) {
			if (stage.getAttribute("data-mosaic-initialized")) return;
			stage.setAttribute("data-mosaic-initialized", "1");
			var frag = document.createDocumentFragment();
			LAYERS.forEach(function (L) {
				for (var i = 0; i < L.count; i++) {
					var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
					s.setAttribute("viewBox", "0 0 24 24");
					s.setAttribute("class", "mosaic-tile " + L.cls);
					var size = L.min + Math.round(rnd() * (L.max - L.min));
					s.style.width = size + "px"; s.style.height = size + "px";
					s.style.left = (rnd() * 98).toFixed(2) + "%";
					s.style.top = (rnd() * 96).toFixed(2) + "%";
					s.style.transform = "rotate(" + Math.round(rnd() * 40 - 20) + "deg)";
					s.style.opacity = (0.55 + rnd() * 0.45).toFixed(2);
					s.innerHTML = '<path d="' + ICONS[Math.floor(rnd() * ICONS.length)] + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
					frag.appendChild(s);
				}
			});
			stage.appendChild(frag);
		});
	})();
