/* GENERATIONS.JS : la fiche d'une 911, et le graphique qui sert de menu */
{
	const barres = $(".barres");
	const nombre = n => String(n).replace(".", ",");   // 9.1 devient 9,1
	const legendes = {
		ch: "En chevaux : la puissance a triplé en 55 ans.",
		zero100: "En secondes, de 0 à 100 km/h : plus la colonne est basse, plus la voiture est rapide.",
		max: "Vitesse maximale, en km/h.",
	};
	let choisie = 0, mesure = "ch";

	GENERATIONS.forEach((g, i) => {
		const b = document.createElement("button");
		b.type = "button";
		b.innerHTML = `<b></b><i></i><span>${g.code.replace("Type ", "")}</span>`;
		b.addEventListener("click", () => montrer(i));
		barres.append(b);
		new Image().src = `../images/${g.photo}.webp`; // photo préparée d'avance
	});

	const dessiner = () => {
		const plusGrand = Math.max(...GENERATIONS.map(g => g[mesure]));
		[...barres.children].forEach((b, i) => {
			const valeur = GENERATIONS[i][mesure];
			$("b", b).textContent = nombre(valeur);
			$("i", b).style.setProperty("--h", valeur / plusGrand * 68);
			b.setAttribute("aria-pressed", i === choisie);
		});
		$("#legende").textContent = legendes[mesure];
	};

	const montrer = i => {
		choisie = Math.min(Math.max(i, 0), GENERATIONS.length - 1);
		const g = GENERATIONS[choisie];
		$("#nom").textContent = /^\d/.test(g.code) ? "Type " + g.code : g.code;
		$("#annees").textContent = `${g.annees}, ${g.modele}`;
		["texte", "ch", "max", "cylindree"].forEach(c => { $("#" + c).textContent = g[c]; });
		$("#zero100").textContent = nombre(g.zero100);
		$("#photo").src = `../images/${g.photo}.webp`;
		$("#photo").alt = g.alt;
		dessiner();
	};

	document.querySelectorAll("[data-mesure]").forEach(b => b.addEventListener("click", () => {
		mesure = b.dataset.mesure;
		document.querySelectorAll("[data-mesure]").forEach(x => x.setAttribute("aria-pressed", x === b));
		dessiner();
	}));
	surFleches(sens => montrer(choisie + sens));
	montrer(0);
}
