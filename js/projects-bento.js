/* Mahin: projects bento — filter pills, search, arrow carousel, case-study modal (idempotent) */
(function () {
	if (window.__mahinProjectsInit) return;
	window.__mahinProjectsInit = true;

	var DATA = {
		hermes: { badge: "AI & Agents", status: "st-active", statusText: "Active", title: "Hermes Agent & Multi-Bot Orchestration",
			sum: "Eight voice-enabled lead bots, offline model access and group-conference staging over one Ubuntu workstation.",
			problem: "Single-chat assistants cannot split research, QA and creative work without stepping on each other.",
			arch: "Hermes Agent hub delegates to six group-channel bots plus two out-of-channel specialists; edge-tts / faster-whisper voice bridge; Tailscale-only network; zero local model execution.",
			impact: "Turn-based round-table orchestration with zero-stall etiquette; every build and audit lands as a verified artifact.",
			artifacts: ["voice_conference_bridge.py", "group-chat.ts (9-member roster)", "AGENTS.md charter"],
			next: "Live audio conference on trigger; deeper QA gates per milestone." },
		n8n: { badge: "AI & Agents", status: "st-active", statusText: "Active", title: "n8n & Ollama Automation Pipelines",
			sum: "Self-hosted n8n with built-in AI Assistant, Chrome CDP supervision and NVIDIA NIM / Xingchi proxy failover.",
			problem: "Media-router workflows stall when AI endpoints fail or the assistant loses session state.",
			arch: "n8n in Docker plus host-side Xingchi proxy (:8787); Playwright-over-CDP watchdog loop; NVIDIA NIM as secondary endpoint.",
			impact: "The Omnichannel AI Router rebuilds itself through the AI Assistant UI with zero manual JSON edits.",
			artifacts: ["Omnichannel AI Router workflow", "xingchi-proxy :8787", "n8n_watchdog.py"],
			next: "Add retry tiers and NIM fallback ordering." },
		familyos: { badge: "Apps & Systems", status: "st-progress", statusText: "In Progress", title: "Family OS (Flutter)",
			sum: "Private digital-estate app in Flutter, served over Tailscale Funnel to the family only.",
			problem: "Family documents and records lived across consumer clouds with no single owner-controlled home.",
			arch: "Flutter 3.50 clean architecture, Android-first; Tailscale Funnel exposure; zero public cloud dependency.",
			impact: "One self-hosted estate app instead of scattered accounts.",
			artifacts: ["Family OS Flutter repo", "Funnel exposure config"],
			next: "Desktop build and automated backup rotation." }
	};

	var cards = Array.prototype.slice.call(document.querySelectorAll(".bento-card"));
	var slidesContainer = document.querySelector(".carousel-track");
	var pills = Array.prototype.slice.call(document.querySelectorAll(".ppill"));
	var search = document.getElementById("projects-search");
	var empty = document.querySelector(".projects-empty");
	var activeFilter = "all";

	var arrowLeft = document.querySelector(".carousel-arrow-left");
	var arrowRight = document.querySelector(".carousel-arrow-right");
	var pageCounter = document.querySelector(".page-counter");
	var pageDots = Array.prototype.slice.call(document.querySelectorAll(".page-dot"));
	var currentPage = 0;

	function getVisibleCards() {
		var q = (search && search.value || "").trim().toLowerCase();
		var result = [];
		cards.forEach(function (c) {
			var okCat = activeFilter === "all" || c.getAttribute("data-category") === activeFilter;
			var okQ = !q || (c.getAttribute("data-search") || "").indexOf(q) !== -1;
			if (okCat && okQ) result.push(c);
		});
		return result;
	}

	function renderSlides() {
		var visible = getVisibleCards();
		var totalPages = Math.ceil(visible.length / 4) || 1;

		// Clamp currentPage
		if (currentPage >= totalPages) currentPage = totalPages - 1;
		if (currentPage < 0) currentPage = 0;

		// Remove all existing slides from DOM
		while (slidesContainer.firstChild) {
			slidesContainer.removeChild(slidesContainer.firstChild);
		}

		// Build slides from visible cards (4 per slide)
		for (var i = 0; i < visible.length; i += 4) {
			var slide = document.createElement("div");
			slide.className = "carousel-slide";
			slide.setAttribute("data-page", Math.floor(i / 4));

			var grid = document.createElement("div");
			grid.className = "bento-grid grid-quad";

			for (var j = i; j < Math.min(i + 4, visible.length); j++) {
				grid.appendChild(visible[j]);
			}

			slide.appendChild(grid);
			slidesContainer.appendChild(slide);
		}

		// Apply slide transform (horizontal carousel)
		slidesContainer.style.transform = "translateX(-" + (currentPage * 100) + "%)";

		// Remove page counter text - keep only dots
		if (pageCounter) pageCounter.textContent = "";

		pageDots.forEach(function (d, i) {
			d.classList.toggle("page-dot-active", i === currentPage);
		});

		// Update arrow states
		if (arrowLeft) arrowLeft.disabled = currentPage === 0;
		if (arrowRight) arrowRight.disabled = currentPage >= totalPages - 1;

		if (empty) empty.hidden = visible.length !== 0;
	}

	function goToPage(page) {
		var visible = getVisibleCards();
		var totalPages = Math.ceil(visible.length / 4) || 1;
		if (page < 0) page = 0;
		if (page >= totalPages) page = totalPages - 1;
		currentPage = page;
		renderSlides();
	}

	// Category filter pills
	pills.forEach(function (p) {
		p.addEventListener("click", function () {
			activeFilter = p.getAttribute("data-filter");
			pills.forEach(function (o) { o.classList.toggle("active", o === p); o.setAttribute("aria-pressed", o === p ? "true" : "false"); });
			currentPage = 0;
			renderSlides();
		});
	});

	// Carousel arrows
	if (arrowLeft) {
		arrowLeft.addEventListener("click", function () { goToPage(currentPage - 1); });
	}
	if (arrowRight) {
		arrowRight.addEventListener("click", function () { goToPage(currentPage + 1); });
	}

	// Page dots
	pageDots.forEach(function (dot) {
		dot.addEventListener("click", function () {
			var p = parseInt(dot.getAttribute("data-page"), 10);
			if (!isNaN(p)) goToPage(p);
		});
	});

	// Keyboard arrow keys
	document.addEventListener("keydown", function (e) {
		if (e.key === "ArrowLeft") goToPage(currentPage - 1);
		if (e.key === "ArrowRight") goToPage(currentPage + 1);
	});

	if (search) search.addEventListener("input", function () {
		currentPage = 0;
		renderSlides();
	});

	// modal
	var modal = document.getElementById("bento-modal");
	var lastFocus = null;
	function set(id, sel, val) { var el = modal.querySelector(sel); if (el) el.textContent = val; }
	function open(id, trigger) {
		var d = DATA[id]; if (!d || !modal) return;
		lastFocus = trigger || document.activeElement;
		set(id, "#bento-modal-badge", d.badge);
		set(id, "#bento-modal-title", d.title);
		set(id, ".bento-modal-sum", d.sum);
		set(id, "#bento-modal-problem", d.problem);
		set(id, "#bento-modal-arch", d.arch);
		set(id, "#bento-modal-impact", d.impact);
		var ul = modal.querySelector("#bento-modal-artifacts");
		ul.innerHTML = "";
		d.artifacts.forEach(function (a) { var li = document.createElement("li"); li.textContent = a; ul.appendChild(li); });
		set(id, "#bento-modal-next", "Next step: " + d.next);
		modal.hidden = false;
		document.body.style.overflow = "hidden";
		var closeBtn = modal.querySelector(".bento-modal-close");
		if (closeBtn) closeBtn.focus();
	}
	function close() {
		if (!modal || modal.hidden) return;
		modal.hidden = true;
		document.body.style.overflow = "";
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}
	document.addEventListener("click", function (e) {
		var btn = e.target.closest(".bento-inspect");
		if (btn) {
			if (btn.getAttribute("data-open")) {
				e.preventDefault();
				e.stopPropagation();
				open(btn.getAttribute("data-open"), btn);
			}
		}
	});
	if (modal) {
		modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
		document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
	}

	// Initialize
	renderSlides();
})();