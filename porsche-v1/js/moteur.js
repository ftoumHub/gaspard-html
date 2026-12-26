/* MOTEUR.JS : le six-cylindres à plat, dessiné en SVG et animé
   Un cycle complet dure 2 tours de vilebrequin, soit 720 degrés.
   Six cylindres : il y a donc une explosion tous les 720 / 6 = 120 degrés. */
{
	const ORDRE = [1, 6, 2, 4, 3, 5];   // l'ordre d'allumage de la 911
	const RALENTI = 60;                 // sinon, l'œil ne verrait rien
	const TEMPS = [                     // les quatre temps, à partir de l'explosion
		{ nom: "Explosion", couleur: "#FF5A36", rang: 2 },
		{ nom: "Échappement", couleur: "#A8A8A8", rang: 3 },
		{ nom: "Admission", couleur: "#4FB3FF", rang: 0 },
		{ nom: "Compression", couleur: "#F7C948", rang: 1 },
	];
	const svg = $(".atelier svg"), gaz = $("#gaz");
	const MANIVELLE = 52, BIELLE = 150, CX = 500;   // dimensions du dessin

	/* ----- Le dessin : cylindres 1, 2, 3 à gauche et 4, 5, 6 à droite ----- */
	const cylindres = [1, 2, 3, 4, 5, 6].map(n => {
		const gauche = n <= 3, rangee = (n - 1) % 3;
		return { n, sens: gauche ? -1 : 1, y: 95 + rangee * 180 + (gauche ? 0 : 50), allumage: ORDRE.indexOf(n) * 120 };
	});
	const rect = (c, a, b, dy, h, reste) => // un rectangle entre les distances a et b du centre
		`<rect x="${CX + (c.sens < 0 ? -b : a)}" y="${c.y - dy}" width="${b - a}" height="${h}" ${reste}/>`;

	svg.innerHTML = `
		<rect x="${CX - 92}" y="18" width="184" height="564" rx="16" fill="#262626" stroke="#6A6A6A" stroke-width="3"/>
		<rect x="${CX - 13}" y="6" width="26" height="588" rx="6" fill="#8D8D8D"/>
		${cylindres.map(c => `
			${rect(c, 96, 312, 62, 124, 'fill="#303030" stroke="#6A6A6A" stroke-width="3"')}
			${[0, 1, 2, 3, 4, 5, 6].map(i => rect(c, 116 + i * 27, 122 + i * 27, 72, 144, 'fill="#5A5A5A"')).join("")}
			${rect(c, 312, 352, 70, 140, 'rx="6" fill="#484848" stroke="#6A6A6A" stroke-width="3"')}
			${rect(c, 100, 312, 50, 100, 'fill="#141414"')}
			<rect id="gaz${c.n}" y="${c.y - 50}" height="100"/>
			<line id="bielle${c.n}" y1="${c.y}" y2="${c.y}" stroke="#D8D8D8" stroke-width="20" stroke-linecap="round"/>
			<g id="manivelle${c.n}"><rect x="-17" y="${c.y - 30}" width="34" height="60" rx="8" fill="#B5B5B5"/></g>
			<g id="piston${c.n}">
				${`<rect x="${c.sens < 0 ? -44 : -14}" y="${c.y - 48}" width="58" height="96" rx="5" fill="#EFEFEF"/>`}
				${[24, 33].map(d => `<rect x="${c.sens * d - 2}" y="${c.y - 48}" width="4" height="96" fill="#8A8A8A"/>`).join("")}
				<circle cy="${c.y}" r="9" fill="#777"/>
			</g>
			<path id="eclair${c.n}" d="M0 -26 L7 -8 L26 0 L7 8 L0 26 L-7 8 L-26 0 L-7 -8 Z" fill="#FFF" transform="translate(${CX + c.sens * 306} ${c.y})"/>
			<text x="${CX + c.sens * 332}" y="${c.y + 11}" text-anchor="middle" fill="#FFF" font-size="30" font-weight="800">${c.n}</text>
			<text id="nom${c.n}" x="${CX + c.sens * 364}" y="${c.y + 7}" text-anchor="${c.sens < 0 ? "end" : "start"}" fill="#FFF" font-size="20" font-weight="600"></text>`).join("")}`;
	const pieces = cylindres.map(c => Object.fromEntries(
		["gaz", "bielle", "manivelle", "piston", "eclair", "nom"].map(p => [p, $(`#${p}${c.n}`)])));

	$(".allumage").innerHTML = ORDRE.map(n => `<li>${n}</li>`).join("");
	const allumages = [...document.querySelectorAll(".allumage li")];
	const etiquettes = [...document.querySelectorAll(".temps li")];

	/* ----- Placer toutes les pièces pour un angle de vilebrequin ----- */
	const placer = angle => {
		cylindres.forEach((c, i) => {
			const p = pieces[i];
			const a = (angle - c.allumage + 720) % 720;   // où en est CE cylindre dans son cycle
			const temps = TEMPS[Math.floor(a / 180)];
			const rad = a * Math.PI / 180;
			// La manivelle tourne ; Pythagore donne la position du piston au bout de la bielle
			const pied = MANIVELLE * Math.cos(rad);
			const piston = pied + Math.sqrt(BIELLE ** 2 - (MANIVELLE * Math.sin(rad)) ** 2);
			const dessus = piston + 44, fond = 312;

			p.piston.setAttribute("transform", `translate(${CX + c.sens * piston} 0)`);
			p.manivelle.setAttribute("transform", `translate(${CX + c.sens * pied} 0)`);
			p.bielle.setAttribute("x1", CX + c.sens * pied);
			p.bielle.setAttribute("x2", CX + c.sens * piston);
			p.gaz.setAttribute("x", c.sens < 0 ? CX - fond : CX + dessus);
			p.gaz.setAttribute("width", Math.max(0, fond - dessus));
			p.gaz.setAttribute("fill", temps.couleur);
			p.eclair.style.opacity = a < 40 ? 1 - a / 40 : 0;
			if (p.nom.textContent !== temps.nom) p.nom.textContent = temps.nom;
			if (c.n === 1) etiquettes.forEach((e, k) => e.classList.toggle("actif", k === temps.rang));
		});
		allumages.forEach((l, i) => l.classList.toggle("feu", i === Math.floor(angle / 120)));
	};

	/* ----- Le son : une onde riche, dont la hauteur suit le régime ----- */
	let audio = null;
	const allumerSon = () => {
		const ctx = new AudioContext();
		// Note de base = un cycle. L'harmonique 6 correspond aux six explosions du cycle.
		const forces = new Float32Array(40);
		[[1, .10], [2, .14], [3, .55], [4, .12], [5, .14], [6, 1], [7, .16], [8, .12], [9, .5], [10, .1], [12, .62], [15, .26], [18, .34], [21, .14], [24, .2], [30, .1], [36, .07]]
			.forEach(([rang, force]) => { forces[rang] = force; });
		const onde = ctx.createPeriodicWave(new Float32Array(40), forces);
		const voix = [0, 7].map(ecart => { const o = ctx.createOscillator(); o.setPeriodicWave(onde); o.detune.value = ecart; return o; });
		// Le souffle : du bruit filtré
		const bruit = ctx.createBufferSource();
		bruit.buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
		const d = bruit.buffer.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		bruit.loop = true;
		const souffle = ctx.createGain(), filtre = ctx.createBiquadFilter(), saturation = ctx.createWaveShaper(), volume = ctx.createGain();
		filtre.type = "lowpass";
		saturation.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.4));
		voix.forEach(o => { o.connect(saturation); o.start(); });
		bruit.connect(souffle).connect(filtre);
		saturation.connect(filtre).connect(volume).connect(ctx.destination);
		bruit.start();
		volume.gain.value = 0;
		return { ctx, voix, souffle, filtre, volume };
	};
	const reglerSon = tours => {
		if (!audio) return;
		const t = audio.ctx.currentTime, force = (tours - 900) / 6300;
		audio.voix.forEach(o => o.frequency.setTargetAtTime(tours / 120, t, 0.03));
		audio.filtre.frequency.setTargetAtTime(380 + force * 3600, t, 0.05);
		audio.souffle.gain.setTargetAtTime(0.03 + force * 0.09, t, 0.05);
		audio.volume.gain.setTargetAtTime(actif("#son") && enMarche ? 0.10 + force * 0.10 : 0, t, 0.05);
	};
	const actif = s => $(s).getAttribute("aria-pressed") === "true";

	/* ----- Les commandes ----- */
	let enMarche = !MOINS_D_ANIMATIONS, pied = false, tours = 900, angle = 20;
	const boutonPause = $("#pause"), boutonGaz = $("#accelerer");
	const ecrirePause = () => { boutonPause.textContent = enMarche ? "Pause" : "Reprendre"; };
	ecrirePause();
	boutonPause.addEventListener("click", () => { enMarche = !enMarche; ecrirePause(); });
	$("#son").addEventListener("click", () => {
		audio ??= allumerSon();
		audio.ctx.resume();
		const allume = !actif("#son");
		$("#son").setAttribute("aria-pressed", allume);
		$("#son").textContent = allume ? "Couper le son" : "Son";
	});
	boutonGaz.addEventListener("pointerdown", e => { pied = true; boutonGaz.setPointerCapture(e.pointerId); });
	["pointerup", "pointercancel", "blur"].forEach(t => boutonGaz.addEventListener(t, () => { pied = false; }));
	boutonGaz.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { pied = true; e.preventDefault(); } });
	boutonGaz.addEventListener("keyup", () => { pied = false; });
	boutonGaz.addEventListener("contextmenu", e => e.preventDefault());

	/* ----- L'animation ----- */
	let dernier = performance.now(), poussait = false;
	const image = t => {
		const dt = Math.min(0.05, (t - dernier) / 1000);
		dernier = t;
		if (pied) { gaz.value = Math.min(7200, +gaz.value + 4200 * dt + 25); poussait = true; }
		else if (poussait) {                                 // on lâche : retour au ralenti
			gaz.value = +gaz.value - 3200 * dt - 25;
			if (+gaz.value <= 900) poussait = false;
		}
		tours += (+gaz.value - tours) * Math.min(1, dt * 9);  // le moteur a de l'inertie
		$("#regime").textContent = Math.round(tours / 10) * 10;
		if (enMarche) angle = (angle + tours * 6 / RALENTI * dt) % 720;  // tours/min x 6 = degrés/s
		placer(angle);
		reglerSon(tours);
		requestAnimationFrame(image);
	};
	gaz.addEventListener("input", () => { poussait = false; });
	document.addEventListener("visibilitychange", () => { if (audio) document.hidden ? audio.ctx.suspend() : audio.ctx.resume(); });
	requestAnimationFrame(image);
}
