/* ==========================================================
   SCENE3D.JS : tout ce qui est commun aux pages en 3D
   - fabriquer une scène (caméra, lumières, sol)
   - charger une voiture et la mettre à sa vraie taille
   - repeindre la carrosserie
   La bibliothèque three.js (js/lib) fait les calculs 3D.
   ========================================================== */

const Scene3D = {

	/* Longueurs réelles, en mètres : elles servent à mettre les voitures à l'échelle */
	longueurs: { "930": 4.291, "991": 4.491 },

	/* Le studio : un moteur de rendu, une caméra, des reflets et une lampe */
	creer(canvas, { champ = 28 } = {}) {
		const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
		rendu.toneMapping = THREE.NeutralToneMapping;
		rendu.toneMappingExposure = 0.92;
		rendu.shadowMap.enabled = true;
		rendu.shadowMap.type = THREE.PCFSoftShadowMap;

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(champ, 1, 0.1, 400);

		// Le studio change de couleur avec la page
		const refleter = () => {
			scene.environment?.dispose();
			scene.environment = this.studio(rendu, Teinte.fond);
		};
		refleter();
		document.addEventListener("teinte", refleter);

		const lampe = new THREE.DirectionalLight(0xffffff, 2.2);
		lampe.position.set(3, 8, 4);
		lampe.castShadow = true;
		lampe.shadow.mapSize.set(1024, 1024);
		lampe.shadow.radius = 9;
		lampe.shadow.normalBias = 0.03;
		Object.assign(lampe.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
		scene.add(lampe, lampe.target);

		// Un sol invisible qui ne montre que l'ombre
		const sol = new THREE.Mesh(
			new THREE.PlaneGeometry(60, 60),
			new THREE.ShadowMaterial({ opacity: 0.42 })
		);
		sol.rotation.x = -Math.PI / 2;
		sol.receiveShadow = true;
		scene.add(sol);

		// L'image garde toujours la taille de son cadre
		const taille = () => {
			const l = canvas.clientWidth, h = canvas.clientHeight;
			if (!l || !h) return;
			rendu.setSize(l, h, false);
			camera.aspect = l / h;
			camera.updateProjectionMatrix();
		};
		new ResizeObserver(taille).observe(canvas);
		taille();

		return { rendu, scene, camera, lampe, sol };
	},

	/* Le studio photo : on ne le voit jamais, mais la carrosserie le reflète.
	   Une peinture brillante est un miroir : ce qui la rend réaliste, c'est ce
	   qu'il y a AUTOUR. Il faut donc des lampes très vives et des murs sombres. */
	studio(rendu, couleur) {
		const piece = new THREE.Scene();
		const teinte = force => new THREE.Color(couleur).multiplyScalar(force);

		// Les murs : un dégradé, du sol coloré au plafond presque noir
		const murs = new THREE.SphereGeometry(30, 48, 32);
		const couleurs = [], hauteur = murs.attributes.position;
		for (let i = 0; i < hauteur.count; i++) {
			const y = hauteur.getY(i) / 30;                       // de -1 (sol) à 1 (plafond)
			const c = y < 0
				? teinte(0.34).lerp(teinte(0.62), Math.min(1, -y * 2.5))
				: teinte(0.62).lerp(new THREE.Color(0.05, 0.05, 0.06), Math.min(1, y * 1.9));
			couleurs.push(c.r, c.g, c.b);
		}
		murs.setAttribute("color", new THREE.Float32BufferAttribute(couleurs, 3));
		piece.add(new THREE.Mesh(murs, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

		// Une boîte à lumière : un rectangle très clair, aux bords adoucis
		const image = document.createElement("canvas");
		image.width = image.height = 128;
		const crayon = image.getContext("2d"), pixels = crayon.createImageData(128, 128);
		const bord = t => { const x = Math.min(1, Math.min(t, 127 - t) / 14); return x * x * (3 - 2 * x); };
		for (let i = 0; i < 128 * 128; i++) {
			pixels.data.set([255, 255, 255, 255 * bord(i % 128) * bord(i >> 7)], i * 4);
		}
		crayon.putImageData(pixels, 0, 0);
		const doux = new THREE.CanvasTexture(image);
		const boite = (largeur, longueur, x, y, z, force) => {
			const b = new THREE.Mesh(new THREE.PlaneGeometry(largeur, longueur), new THREE.MeshBasicMaterial({
				color: new THREE.Color(force, force, force), map: doux,
				transparent: true, side: THREE.DoubleSide, depthWrite: false,
			}));
			b.position.set(x, y, z);
			b.lookAt(0, 0, 0);
			piece.add(b);
		};
		boite(4, 13, 0, 9, 0.01, 11);          // le grand plafonnier, au-dessus du toit
		boite(16, 1.5, 11, 4.2, 1, 24);        // deux longs néons, un de chaque côté :
		boite(16, 1.5, -11, 4.2, -1, 24);      // ils soulignent les ailes et les portes
		boite(5, 3, 4, 5, 13, 12);             // devant
		boite(7, 2, -3, 5, -13, 14);           // derrière

		// On photographie la pièce dans les 6 directions, en haute définition
		const cube = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType });
		const appareil = new THREE.CubeCamera(0.1, 60, cube);
		appareil.position.y = 0.8;
		const reglage = rendu.toneMapping;
		rendu.toneMapping = THREE.NoToneMapping;
		appareil.update(rendu, piece);
		rendu.toneMapping = reglage;

		const filtre = new THREE.PMREMGenerator(rendu);
		const reflets = filtre.fromCubemap(cube.texture).texture;
		filtre.dispose(); cube.dispose(); doux.dispose();
		piece.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
		return reflets;
	},

	/* Charge un fichier de modeles3d/ avec une balise <script>.
	   (Un navigateur interdit de lire un .glb quand on ouvre la page par
	   double-clic : le modèle est donc rangé, en texte, dans un fichier .js) */
	chargerFichier(nom) {
		if (window.MODELES3D && MODELES3D[nom]) return Promise.resolve();
		const racine = document.documentElement.dataset.racine || "";
		return new Promise((ok, erreur) => {
			const s = document.createElement("script");
			s.src = racine + "modeles3d/" + nom + ".js";
			s.onload = ok;
			s.onerror = () => erreur(new Error("Modèle introuvable : " + nom));
			document.head.append(s);
		});
	},

	/* Renvoie la voiture : posée au sol, centrée, l'avant vers +z, à l'échelle 1 */
	async voiture(nom) {
		await this.chargerFichier(nom);
		const octets = Uint8Array.from(atob(MODELES3D[nom]), c => c.charCodeAt(0));
		const chargeur = new THREE.GLTFLoader().setMeshoptDecoder(THREE.MeshoptDecoder);
		const { scene: modele } = await chargeur.parseAsync(octets.buffer, "");

		modele.updateMatrixWorld(true);

		// 1. On trie les pièces : ombre dessinée et vernis en double à retirer, peinture, vitres, roues
		const aRetirer = [], roues = [], peintures = [new THREE.MeshPhysicalMaterial({
				name: "paint",
				// Deux couches, comme une vraie voiture : une couleur mate…
				metalness: 0, roughness: 0.6, specularIntensity: 0.35,
				// …puis un vernis transparent, lisse comme un miroir
				clearcoat: 1, clearcoatRoughness: 0,
			})];
		const carrosserie = new THREE.Box3(), pneus = new THREE.Box3();
		modele.traverse(o => {
			if (!o.isMesh) return;
			const matiere = o.material.name;
			if (matiere === "material_0" || matiere === "coat") return aRetirer.push(o);
			o.castShadow = true;
			if (matiere === "paint") {
				o.material = peintures[0];
				carrosserie.expandByObject(o, true);
			}
			if (/rim|tire|rubber|Material.001/.test(matiere) || /^Cylinder00[01]_[01]$/.test(o.name)) {
				roues.push(o);
				if (/tire|rubber/.test(matiere)) pneus.expandByObject(o, true);
			}
			// Un verre simplement transparent : bien plus rapide à dessiner
			if (o.material.transmission) {
				o.material.transmission = 0;
				o.material.transparent = true;
				o.material.opacity = 0.28;
				o.castShadow = false;
			}
		});
		aRetirer.forEach(o => o.removeFromParent());
		// 2. On la pose au sol, centrée, à sa longueur réelle en mètres
		const milieu = carrosserie.getCenter(new THREE.Vector3());
		const echelle = this.longueurs[nom] / (carrosserie.max.z - carrosserie.min.z);
		modele.position.sub(new THREE.Vector3(milieu.x, pneus.min.y, milieu.z));
		const voiture = new THREE.Group();
		voiture.add(modele);
		voiture.scale.setScalar(echelle);
		voiture.updateMatrixWorld(true);

		// Une ombre douce sous la caisse, là où la lumière ne passe presque pas
		const image = document.createElement("canvas");
		image.width = image.height = 128;
		const crayon = image.getContext("2d");
		const degrade = crayon.createRadialGradient(64, 64, 20, 64, 64, 64);
		degrade.addColorStop(0, "rgb(0 0 0 / .8)");
		degrade.addColorStop(1, "rgb(0 0 0 / 0)");
		crayon.fillStyle = degrade;
		crayon.fillRect(0, 0, 128, 128);
		const ombre = new THREE.Mesh(new THREE.PlaneGeometry(2.5 / echelle, 5.2 / echelle),
			new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(image), transparent: true, depthWrite: false, toneMapped: false }));
		ombre.rotation.x = -Math.PI / 2;
		ombre.position.y = 0.006;
		voiture.add(ombre);

		// 3. Chaque roue reçoit son propre axe, pour tourner sans se voiler
		const morceaux = roues.flatMap(r => this.separer(r));
		const milieuDe = o => new THREE.Box3().setFromObject(o, true).getCenter(new THREE.Vector3());
		const axes = morceaux.filter(m => /tire|rubber/.test(m.material.name)).map(pneu => {
			const { centre, direction, rayon } = this.mesurerPneu(pneu);
			// Le support donne le braquage ; la roue, dedans, tourne sur elle-même
			const support = new THREE.Group(), roue = new THREE.Group();
			support.position.copy(voiture.worldToLocal(centre.clone()));
			support.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), direction);
			support.userData = { centre, rayon, roue };
			support.add(roue);
			voiture.add(support);
			support.updateMatrixWorld(true);
			return support;
		});
		morceaux.forEach(m => {
			const c = milieuDe(m);
			const support = axes.reduce((x, y) => c.distanceTo(x.userData.centre) < c.distanceTo(y.userData.centre) ? x : y);
			// Les étriers de frein suivent le braquage, mais ne tournent pas
			(m.material.name === "Material.001" ? support : support.userData.roue).attach(m);
		});

		voiture.userData = { nom, peintures, axes };
		return voiture;
	},

	/* Une pièce qui contient la roue gauche ET la roue droite est coupée en deux */
	separer(piece) {
		const g = piece.geometry, p = new THREE.Vector3();
		const boite = new THREE.Box3().setFromObject(piece, true);
		if (boite.min.x > -0.2 || boite.max.x < 0.2) return [piece];   // une seule roue

		const cotes = [[], []];
		for (let i = 0; i < g.index.count; i += 3) {                   // triangle par triangle
			const sommets = [0, 1, 2].map(k => g.index.getX(i + k));
			p.fromBufferAttribute(g.attributes.position, sommets[0]).applyMatrix4(piece.matrixWorld);
			cotes[p.x < 0 ? 0 : 1].push(...sommets);
		}
		const moities = cotes.map(liste => {
			// On ne garde que les sommets utiles, pour que les mesures soient justes
			const utiles = [...new Set(liste)], rang = new Map(utiles.map((s, i) => [s, i]));
			const moitie = piece.clone();
			moitie.geometry = new THREE.BufferGeometry();
			for (const nom in g.attributes) {
				const source = g.attributes[nom], n = source.itemSize;
				const copie = new THREE.BufferAttribute(new Float32Array(utiles.length * n), n);
				utiles.forEach((s, i) => { for (let k = 0; k < n; k++) copie.setComponent(i, k, source.getComponent(s, k)); });
				moitie.geometry.setAttribute(nom, copie);
			}
			moitie.geometry.setIndex(liste.map(s => rang.get(s)));
			piece.parent.add(moitie);
			moitie.updateMatrixWorld(true);
			return moitie;
		});
		piece.removeFromParent();
		return moities;
	},

	/* Trouve l'axe d'un pneu, même braqué : c'est la direction où il est le plus mince */
	mesurerPneu(pneu) {
		const position = pneu.geometry.attributes.position;
		const points = Array.from({ length: position.count }, (_, i) =>
			new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(pneu.matrixWorld));
		const etendue = d => {                                         // du premier au dernier point, vu selon d
			let min = Infinity, max = -Infinity;
			for (const q of points) { const v = q.dot(d); if (v < min) min = v; if (v > max) max = v; }
			return { min, max, taille: max - min };
		};
		const dir = (braquage, carrossage) => new THREE.Vector3(1, carrossage, -Math.tan(braquage)).normalize();

		// On essaie de petits changements d'angle, de plus en plus fins
		let b = 0, c = 0, mince = etendue(dir(0, 0)).taille;
		for (let pas = 0.2; pas > 0.0002; ) {
			let mieux = false;
			for (const [db, dc] of [[pas, 0], [-pas, 0], [0, pas], [0, -pas]]) {
				const t = etendue(dir(b + db, c + dc)).taille;
				if (t < mince) { mince = t; b += db; c += dc; mieux = true; break; }
			}
			if (!mieux) pas /= 2;
		}
		const x = dir(b, c);
		const z = new THREE.Vector3().crossVectors(x, new THREE.Vector3(0, 1, 0)).normalize();
		const y = new THREE.Vector3().crossVectors(z, x);
		const centre = new THREE.Vector3();
		[x, y, z].forEach(d => { const e = etendue(d); centre.addScaledVector(d, (e.min + e.max) / 2); });
		return { centre, direction: x, rayon: etendue(y).taille / 2 };
	},

	/* Change la couleur de la carrosserie */
	peindre(voiture, couleur) {
		const metallise = TEINTES.some(t => t.code === couleur && t.metallise);
		voiture.userData.peintures.forEach(m => {
			// Couleur un peu assombrie : les lampes du studio, très fortes, la ravivent
			m.color.set(couleur).multiplyScalar(metallise ? 0.8 : 0.78);
			m.metalness = metallise ? 0.75 : 0.5;   // des paillettes : la couleur a du volume
			m.roughness = metallise ? 0.42 : 0.4;
			m.specularIntensity = metallise ? 1 : 0.5;
		});
	},
};
