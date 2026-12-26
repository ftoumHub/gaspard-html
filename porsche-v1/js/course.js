/* COURSE.JS : 400 mètres départ arrêté, en 3D */
(async () => {
	const LONGUEUR = 400, VOIES = [1.7, -1.7];
	const moi = $("#moi"), rival = $("#rival"), action = $("#action"), message = $("#message");
	const lampes = [...document.querySelectorAll(".feux i")];
	const nombre = (n, d = 2) => n.toFixed(d).replace(".", ",");

	GENERATIONS.forEach((g, i) => [moi, rival].forEach(s =>
		s.add(new Option(`${g.code} (${g.annees.match(/\d{4}/)[0]})`, i))));
	moi.value = 7; rival.value = 0;

	/* ----- La physique : plus on va vite, plus l'air freine -----
	   vitesse(t) = max x (1 - e^(-t / tau))
	   tau est calculé pour retrouver le vrai temps de 0 à 100 km/h. */
	const tau = g => -g.zero100 / Math.log(1 - 100 / g.max);
	const vitesse = (g, t) => t <= 0 ? 0 : g.max * (1 - Math.exp(-t / tau(g)));
	const distance = (g, t) => t <= 0 ? 0 : g.max / 3.6 * (t - tau(g) * (1 - Math.exp(-t / tau(g))));
	const tempsPour = (g, metres) => {           // on cherche par dichotomie : on coupe en deux 40 fois
		let a = 0, b = 60;
		for (let i = 0; i < 40; i++) { const m = (a + b) / 2; distance(g, m) < metres ? a = m : b = m; }
		return a;
	};

	/* ----- Les étapes du jeu : pret, feux, course, fini ----- */
	let etat = "chargement", minuteur, depart = 0, reaction = 0, coureurs = [], recul = 0;
	const REACTION_RIVAL = 0.35;

	const dire = texte => { message.textContent = texte; };
	const eteindre = () => lampes.forEach(l => { l.className = ""; });
	const attendre = () => {
		etat = "pret"; clearTimeout(minuteur); eteindre();
		recul = 0;
		coureurs.forEach(c => { c.d = 0; });
		$("#vitesse").textContent = "0";
		moi.disabled = rival.disabled = false;
		action.disabled = false; action.textContent = "Préparer le départ";
		dire("Choisissez les voitures. Au feu vert, appuyez le plus vite possible.");
	};
	const feux = () => {
		coureurs.forEach(c => { c.d = 0; });
		etat = "feux"; reaction = 0; eteindre();
		moi.disabled = rival.disabled = true;
		action.textContent = "Démarrer !";
		dire("Attendez le vert…");
		let n = 0;
		const suivant = () => {
			if (n < 3) { lampes[n++].className = "rouge"; minuteur = setTimeout(suivant, 700); }
			else minuteur = setTimeout(() => {        // durée au hasard : impossible de tricher
				lampes.forEach(l => { l.className = "vert"; });
				depart = performance.now(); etat = "course"; dire("Partez !");
			}, 500 + Math.random() * 1800);
		};
		suivant();
	};
	const arrivee = () => {
		etat = "fini";
		const [a, b] = coureurs.map((c, i) => tempsPour(c.g, LONGUEUR) + (i ? REACTION_RIVAL : reaction));
		const ecart = nombre(Math.abs(a - b));
		dire(`${a < b ? "Gagné" : "Perdu"} de ${ecart} s. Votre temps : ${nombre(a)} s, dont ${nombre(reaction)} s de réaction.`);
		action.disabled = false; action.textContent = "Recommencer";
		action.focus();
	};
	action.addEventListener("click", () => {
		if (etat === "pret") feux();
		else if (etat === "feux") {
			clearTimeout(minuteur); attendre();
			dire("Faux départ ! Il faut attendre le vert.");
		} else if (etat === "course" && !reaction) {
			reaction = Math.max(0.001, (performance.now() - depart) / 1000);
			action.disabled = true;
			dire(`Réaction : ${nombre(reaction)} s`);
		} else if (etat === "fini") attendre();
	});

	/* ----- Le décor : des couleurs simples, sans reflets, pour laisser la vedette aux voitures ----- */
	const canvas3d = $("canvas");
	let studio;
	try { studio = Scene3D.creer(canvas3d, { champ: 42 }); }
	catch (e) { console.error(e); dire("Votre navigateur ne peut pas afficher la 3D."); return; }
	const { rendu, scene, camera, lampe, sol } = studio;

	const bloc = (l, h, p, couleur, x, y, z) => {
		const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshBasicMaterial({ color: couleur }));
		m.position.set(x, y, z); 
		scene.add(m);
		return m;
	};
	bloc(9, 0.1, 1200, "#575757", 0, -0.055, 500);                  // la route
	sol.position.y = 0.002;
	const serie = (l, h, p, couleur, pas, x, y, z = 0) => {                // beaucoup d'objets identiques
		const n = Math.floor(560 / pas);
		const m = new THREE.InstancedMesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshBasicMaterial({ color: couleur }), n);
		for (let i = 0; i < n; i++) m.setMatrixAt(i, new THREE.Matrix4().setPosition(x, y, i * pas - 20 + z));
		m.frustumCulled = false;
		scene.add(m);
	};
	serie(0.14, 0.02, 3, "#FFFFFF", 8, 0, 0);                       // pointillés
	[-4.6, 4.6].forEach(x => { serie(0.5, 0.06, 2, "#FFFFFF", 4, x, 0); serie(0.5, 0.06, 2, "#E3262E", 4, x, 0, 2); });
	[-7, 7].forEach(x => serie(0.18, 1.1, 0.18, "#FFFFFF", 20, x, 0.5)); // poteaux
	const damier = z => { for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) bloc(0.5, 0.02, 0.5, (i + j) % 2 ? "#FFF" : "#111", i * 0.5 - 4.25, 0, z + j * 0.5); };
	damier(LONGUEUR + 2.2);
	bloc(0.4, 5.4, 0.4, "#141414", -5.4, 2.7, LONGUEUR + 3);
	bloc(0.4, 5.4, 0.4, "#141414", 5.4, 2.7, LONGUEUR + 3);
	bloc(11.2, 1, 0.4, "#141414", 0, 5.2, LONGUEUR + 3);
	bloc(9, 0.02, 0.3, "#FFFFFF", 0, 0, 2.6);                       // ligne de départ
	const brume = new THREE.Fog(Teinte.fond, 60, 260);          // la route se fond dans la couleur
	scene.fog = brume;

	/* ----- Les voitures : deux formes 3D pour huit générations ----- */
	const garage = {};
	const sortir = async (g, voie) => {
		const forme = GENERATIONS.indexOf(g) < 4 ? "930" : "991";
		const cle = forme + voie;
		garage[cle] ??= await Scene3D.voiture(forme);
		return garage[cle];
	};
	const placer = async () => {
		etat = "chargement"; action.disabled = true; dire("Chargement des voitures…");
		const gs = [GENERATIONS[moi.value], GENERATIONS[rival.value]];
		const autos = [await sortir(gs[0], 0), await sortir(gs[1], 1)];
		coureurs.forEach(c => scene.remove(c.auto));
		coureurs = gs.map((g, i) => ({ g, auto: autos[i], d: 0 }));
		coureurs.forEach((c, i) => {
			c.auto.position.set(VOIES[i], 0, 0);
			c.auto.userData.axes.forEach(a => a.quaternion.identity());  // roues droites
			Scene3D.peindre(c.auto, i ? "#F2F2F2" : Teinte.actuelle);
			scene.add(c.auto);
		});
		attendre();
		document.body.dataset.pret = "oui";
	};
	[moi, rival].forEach(s => s.addEventListener("change", placer));

	/* ----- L'animation ----- */
	let derniere = performance.now();
	rendu.setAnimationLoop(() => {
		if (coureurs.length < 2) return;
		const maintenant = performance.now(), t = (maintenant - depart) / 1000;
		const dt = Math.min(0.1, (maintenant - derniere) / 1000);   // durée de l'image précédente
		derniere = maintenant;
		if (etat === "course") {
			coureurs[0].d = reaction ? distance(coureurs[0].g, t - reaction) : 0;
			coureurs[1].d = distance(coureurs[1].g, t - REACTION_RIVAL);
			$("#vitesse").textContent = reaction ? Math.round(vitesse(coureurs[0].g, t - reaction)) : 0;
			if (reaction && coureurs[0].d >= LONGUEUR && coureurs[1].d >= LONGUEUR) arrivee();
		}
		coureurs.forEach((c, i) => {
			const d = Math.min(c.d, LONGUEUR + 30);           // on s'arrête après la ligne
			c.auto.position.z = d;
			// Angle = distance / rayon. Mais à grande vitesse, l'écran (60 images par seconde)
			// donnerait l'illusion de roues qui reculent : on limite la rotation affichée.
			const avance = Math.max(0, d - (c.dAvant ?? 0));
			c.dAvant = d;
			c.auto.userData.axes.forEach(a => { a.userData.roue.rotation.x += Math.min(avance / a.userData.rayon, 18 * dt); });
			$(i ? "#barre-rival" : "#barre-moi").style.width = Math.min(100, d / LONGUEUR * 100) + "%";
		});
		const z = coureurs[0].auto.position.z;
		// Au départ, la caméra est devant ; pendant la course, elle suit derrière
		const but = etat === "course" ? 1 : 0;
		recul += (but - recul) * (MOINS_D_ANIMATIONS ? 1 : 0.045);
		const etroit = camera.aspect < 1 ? 1.5 : 1;
		const angle = 0.62 + recul * 2.1;                     // tour autour de la voiture
		const rayon = (8.8 + recul * 0.6) * etroit;
		camera.position.set(Math.sin(angle) * rayon, 1.7 + recul * 1.1, z + Math.cos(angle) * rayon);
		camera.lookAt(0, 0.4, z + recul * 5);
		// On remonte l'image : le bas de l'écran est caché par le tableau de bord
		const l = canvas3d.clientWidth, h = canvas3d.clientHeight;
		camera.setViewOffset(l, h, 0, h * 0.09, l, h);
		lampe.position.set(3, 8, z + 4); lampe.target.position.set(0, 0, z);
		sol.position.z = z;
		rendu.render(scene, camera);
	});

	await placer();
})();
