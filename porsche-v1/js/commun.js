/* ==========================================================
   COMMUN.JS : chargé en premier sur toutes les pages
   - la teinte choisie, gardée en mémoire d'une page à l'autre
   - le nuancier et le menu des téléphones
   ========================================================== */

document.documentElement.classList.add("js"); // le CSS sait que JavaScript marche

// Couleurs approchées de peintures Porsche célèbres
const TEINTES = [
	{ nom: "Rouge Indien", code: "#C4161C" },
	{ nom: "Orange Signal", code: "#EE6A14" },
	{ nom: "Jaune Vitesse", code: "#F5C400" },
	{ nom: "Vert Vipère", code: "#2F9E3F" },
	{ nom: "Bleu Riviera", code: "#1C9AD6" },
	{ nom: "Rubis étoilé", code: "#C2185B" },
	{ nom: "Argent GT", code: "#B4B9BD", metallise: true },
];

const Teinte = {
	actuelle: "#C4161C",

	// Luminosité d'une couleur pour l'œil humain, de 0 (noir) à 1 (blanc) : formule du W3C
	luminosite(code) {
		const [r, v, b] = [1, 3, 5].map(i => {
			const c = parseInt(code.slice(i, i + 2), 16) / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * v + 0.0722 * b;
	},

	// Mélange une couleur avec du blanc (255) ou du noir (0). part = 0.3 donne 30 % de mélange
	melanger(code, vers, part) {
		return "#" + [1, 3, 5].map(i => {
			const c = parseInt(code.slice(i, i + 2), 16);
			return Math.round(c + (vers - c) * part).toString(16).padStart(2, "0");
		}).join("");
	},

	// Repeint la page, choisit une encre lisible, puis prévient la 3D
	choisir(code) {
		this.actuelle = code;
		const l = this.luminosite(code);
		const contrasteBlanc = 1.05 / (l + 0.05), contrasteNoir = (l + 0.05) / 0.05;
		const encreBlanche = contrasteBlanc >= 4.5 || contrasteBlanc > contrasteNoir;
		const style = document.documentElement.style;
		style.setProperty("--encre", encreBlanche ? "#FFFFFF" : "#000000");

		// Le fond n'est jamais la couleur exacte de la voiture, sinon elle s'y perd :
		// il est plus sombre si l'on écrit en blanc, plus clair si l'on écrit en noir.
		const [vers, halo, fond, bord] = encreBlanche ? [0, 0.22, 0.42, 0.68] : [255, 0.78, 0.52, 0.2];
		style.setProperty("--halo", this.melanger(code, vers, halo));
		style.setProperty("--peinture", this.fond = this.melanger(code, vers, fond));
		style.setProperty("--bord", this.melanger(code, vers, bord));
		try { localStorage.setItem("teinte", code); } catch { /* mémoire bloquée : tant pis */ }
		document.dispatchEvent(new CustomEvent("teinte", { detail: code }));
	},
};

// Tout de suite, avant l'affichage, pour éviter un flash de couleur
{
	let memoire = null;
	try { memoire = localStorage.getItem("teinte"); } catch { /* rien */ }
	Teinte.choisir(TEINTES.some(t => t.code === memoire) ? memoire : TEINTES[0].code);
}

const MOINS_D_ANIMATIONS = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Raccourci : $("#moteur") au lieu de document.querySelector("#moteur")
const $ = (selecteur, dans = document) => dans.querySelector(selecteur);

document.addEventListener("DOMContentLoaded", () => {
	// Le nuancier, sur les pages qui en ont un
	const nuancier = $(".nuancier div");
	if (nuancier) {
		const nom = $(".nuancier output");
		TEINTES.forEach(t => {
			const label = document.createElement("label");
			label.title = t.nom;
			label.innerHTML = `<input type="radio" name="teinte" value="${t.code}" aria-label="${t.nom}"><span style="background:${t.code}"></span>`;
			const bouton = $("input", label);
			bouton.checked = t.code === Teinte.actuelle;
			if (bouton.checked) nom.textContent = t.nom;
			bouton.addEventListener("change", () => { nom.textContent = t.nom; Teinte.choisir(t.code); });
			nuancier.append(label);
		});
	}

	// Le menu des petits écrans
	const menu = $(".menu"), liste = $("nav ul");
	const ouvrir = oui => { liste.classList.toggle("ouvert", oui); menu.setAttribute("aria-expanded", oui); };
	menu.addEventListener("click", () => ouvrir(!liste.classList.contains("ouvert")));
	document.addEventListener("keydown", e => {
		if (e.key === "Escape" && liste.classList.contains("ouvert")) { ouvrir(false); menu.focus(); }
	});

	// Les fenêtres : <button data-ouvre="id"> ouvre <dialog id="id">
	document.querySelectorAll("[data-ouvre]").forEach(b =>
		b.addEventListener("click", () => document.getElementById(b.dataset.ouvre).showModal()));
});

// Flèches gauche et droite du clavier, sauf quand on règle un champ
function surFleches(action) {
	document.addEventListener("keydown", e => {
		if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input, select, canvas, dialog")) return;
		if (e.key === "ArrowRight") action(1);
		if (e.key === "ArrowLeft") action(-1);
	});
}
