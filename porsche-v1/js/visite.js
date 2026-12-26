/* VISITE.JS : la caméra vole d'un détail à l'autre
   Repères, en mètres : x = côté, y = hauteur, z = avant (+) ou arrière (-) */
(async () => {
	const ETAPES = [
		{ titre: "Une ligne qui ne change pas", oeil: [7.6, 1.5, 0.3], cible: [0, 0.6, 0],
		  texte: "Voici la 911 Turbo de 1975, code 930. Le toit descend d'un seul trait jusqu'au pare-chocs arrière. Toutes les 911 ont gardé cette silhouette." },
		{ titre: "Des yeux ronds", oeil: [1.9, 1.15, 4.3], cible: [0.35, 0.62, 1.7],
		  texte: "Les phares ronds sont posés tout en haut des ailes. Du volant, le conducteur voit ces deux bosses et sait exactement où sont ses roues." },
		{ titre: "La queue de baleine", oeil: [-2.5, 1.75, -4.1], cible: [0, 0.85, -1.6],
		  texte: "Ce grand aileron plaque l'arrière au sol à haute vitesse. Il laisse aussi passer l'air qui refroidit le moteur, juste en dessous." },
		{ titre: "Le moteur est derrière", oeil: [0.5, 0.75, -4.4], cible: [0, 0.55, -1.8],
		  texte: "Six cylindres, un turbo, 260 chevaux, le tout derrière les roues arrière. La voiture démarre très fort, mais elle peut partir en tête-à-queue si on lâche l'accélérateur en plein virage." },
		{ titre: "Les jantes Fuchs", oeil: [2.5, 0.5, -1.9], cible: [0.75, 0.34, -1.12],
		  texte: "Cinq branches en aluminium forgé, dessinées dans les années 1960. Plus légères que l'acier, elles aident les roues à suivre la route. L'aile est élargie pour loger des pneus énormes." },
		{ titre: "37 ans plus tard", oeil: [6.2, 2.2, 8.0], cible: [1.0, 0.45, 0], deux: true,
		  texte: "À côté, une Carrera 4S de 2012, à la même échelle : 20 cm de plus en longueur, et 400 chevaux sans turbo. Pourtant, on reconnaît la famille du premier coup d'œil." },
	];
	const canvas = $("canvas"), attente = $(".attente"), avant = $("#avant"), apres = $("#apres");
	let numero = 0, tour = 0, moderne = null, vol = 1;

	const ecrire = () => {
		$("#titre").textContent = ETAPES[numero].titre;
		$("#texte").textContent = ETAPES[numero].texte;
		avant.disabled = numero === 0;
		apres.disabled = numero === ETAPES.length - 1;
	};
	ecrire();

	try {
		const { rendu, scene, camera } = Scene3D.creer(canvas, { champ: 32 });
		const ancienne = await Scene3D.voiture("930");
		scene.add(ancienne);
		attente.hidden = true;
		document.body.dataset.pret = "oui";

		const peindre = () => [ancienne, moderne].forEach(v => v && Scene3D.peindre(v, Teinte.actuelle));
		peindre();
		document.addEventListener("teinte", peindre);

		const V = p => new THREE.Vector3(...p);
		const oeil = V(ETAPES[0].oeil), cible = V(ETAPES[0].cible);
		let oeil0 = oeil.clone(), cible0 = cible.clone();

		const aller = async n => {
			numero = Math.min(Math.max(n, 0), ETAPES.length - 1);
			ecrire();
			oeil0 = oeil.clone(); cible0 = cible.clone();
			vol = MOINS_D_ANIMATIONS ? 1 : 0;   // 0 = départ, 1 = arrivée
			tour = 0;
			if (ETAPES[numero].deux && !moderne) {
				attente.hidden = false;
				moderne = await Scene3D.voiture("991");
				moderne.position.x = 2.5;
				scene.add(moderne);
				peindre();
				attente.hidden = true;
			}
		};
		avant.addEventListener("click", () => aller(numero - 1));
		apres.addEventListener("click", () => aller(numero + 1));
		surFleches(sens => aller(numero + sens));

		// Tourner autour à la souris, au doigt ou au clavier
		let x0 = null;
		canvas.addEventListener("pointerdown", e => { x0 = e.clientX; canvas.setPointerCapture(e.pointerId); });
		canvas.addEventListener("pointermove", e => { if (x0 !== null) { tour -= (e.clientX - x0) * 0.006; x0 = e.clientX; } });
		["pointerup", "pointercancel"].forEach(t => canvas.addEventListener(t, () => { x0 = null; }));
		canvas.addEventListener("keydown", e => {
			const sens = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
			if (sens) { tour += sens * 0.12; e.preventDefault(); }
		});

		const axe = new THREE.Vector3(0, 1, 0);
		let avantTemps = performance.now();
		rendu.setAnimationLoop(t => {
			vol = Math.min(1, vol + Math.min(0.1, (t - avantTemps) / 1000) / 1.5);   // un vol dure 1,5 seconde
			avantTemps = t;
			const doux = vol * vol * (3 - 2 * vol);               // démarre et s'arrête en douceur
			const e = ETAPES[numero];
			oeil.lerpVectors(oeil0, V(e.oeil), doux);
			cible.lerpVectors(cible0, V(e.cible), doux);
			// Entre deux points, on passe au large pour ne pas traverser la voiture
			const large = 1 + Math.sin(Math.PI * doux) * 0.45 * (vol < 1);
			const etroit = Math.max(1, 1.25 / camera.aspect);     // recule sur un téléphone

			const ecart = oeil.clone().sub(cible).multiplyScalar(large * etroit).applyAxisAngle(axe, tour);
			camera.position.copy(cible).add(ecart);
			camera.position.y = Math.max(0.25, camera.position.y);
			camera.lookAt(cible);
			// Décale l'image pour laisser la place au texte : à gauche, ou en bas sur téléphone
			const l = canvas.clientWidth, h = canvas.clientHeight, haut = camera.aspect < 1;
			camera.setViewOffset(l, h, haut ? 0 : -l * 0.15, haut ? h * 0.17 : 0, l, h);
			if (moderne) moderne.visible = !!e.deux;
			rendu.render(scene, camera);
		});
	} catch (erreur) {
		console.error(erreur);
		canvas.hidden = true;
		attente.innerHTML = '<img src="../images/f.webp" alt="Porsche 911 bleue de 1965">';
		avant.addEventListener("click", () => { numero--; ecrire(); });
		apres.addEventListener("click", () => { numero++; ecrire(); });
	}
})();
