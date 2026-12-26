/* ACCUEIL.JS : la voiture 3D devant le titre géant */
(async () => {
	const canvas = $("canvas"), attente = $(".attente");
	const voitures = {};       // les voitures déjà chargées
	let visible = null;        // celle que l'on voit
	let angle = 0.72;          // sa rotation, en radians
	let elan = 0;              // la vitesse donnée par la souris
	let touchee = false;       // vrai dès que l'on a joué avec

	try {
		const { rendu, scene, camera } = Scene3D.creer(canvas);

		const montrer = async nom => {
			if (!voitures[nom]) {
				attente.hidden = false;
				voitures[nom] = await Scene3D.voiture(nom);
				scene.add(voitures[nom]);
				attente.hidden = true;
			}
			for (const n in voitures) voitures[n].visible = n === nom;
			visible = voitures[nom];
			Scene3D.peindre(visible, Teinte.actuelle);
			canvas.setAttribute("aria-label", `Porsche 911 ${nom === "930" ? "Turbo de 1975" : "Carrera 4S de 2012"} en 3D. Flèches gauche et droite pour la faire tourner.`);
		};
		await montrer("930");
		document.body.dataset.pret = "oui";

		document.addEventListener("teinte", e => Scene3D.peindre(visible, e.detail));

		document.querySelectorAll("[data-voiture]").forEach(b => b.addEventListener("click", async () => {
			document.querySelectorAll("[data-voiture]").forEach(x => x.setAttribute("aria-pressed", x === b));
			await montrer(b.dataset.voiture);
		}));

		// Tourner à la souris ou au doigt
		let x0 = null;
		canvas.addEventListener("pointerdown", e => { x0 = e.clientX; touchee = true; canvas.setPointerCapture(e.pointerId); });
		canvas.addEventListener("pointermove", e => {
			if (x0 === null) return;
			elan = (e.clientX - x0) * 0.008;
			angle += elan;
			x0 = e.clientX;
		});
		["pointerup", "pointercancel"].forEach(t => canvas.addEventListener(t, () => { x0 = null; }));
		// Tourner au clavier
		canvas.addEventListener("keydown", e => {
			if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
			touchee = true;
			angle += e.key === "ArrowRight" ? 0.15 : -0.15;
			e.preventDefault();
		});

		const image = () => {
			if (x0 === null) { angle += elan; elan *= 0.94; }       // l'élan s'épuise
			if (!touchee && !MOINS_D_ANIMATIONS) angle += 0.0022;   // rotation lente au début
			visible.rotation.y = angle;

			// Sur un écran étroit, on recule pour que la voiture tienne en largeur
			const distance = Math.max(6.9, 9.4 / camera.aspect);
			camera.position.set(0, 1.7, distance);
			camera.lookAt(0, camera.aspect < 1 ? -0.6 : 0.5, 0);
			rendu.render(scene, camera);
		};
		rendu.setAnimationLoop(image);
	} catch (erreur) {
		console.error(erreur);
		canvas.hidden = true;
		attente.innerHTML = '<img src="images/f.webp" alt="Porsche 911 bleue de 1965">';
	}
})();
