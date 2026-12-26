/* QUIZ.JS : dix questions, et un compte-tours en guise de score */
{
	// La bonne réponse est toujours écrite en premier ; l'ordre est mélangé à l'affichage
	const QUESTIONS = [
		["En quelle année Ferdinand Porsche ouvre-t-il son bureau d'études ?", ["1931", "1948", "1919", "1964"], "C'était à Stuttgart, le 25 avril 1931. La première voiture appelée Porsche n'arrive que 17 ans plus tard."],
		["Quelle voiture célèbre Porsche a-t-il conçue avant la guerre ?", ["La Coccinelle de Volkswagen", "La 2 CV de Citroën", "La Fiat 500", "La Mini"], "Hitler lui commande cette « voiture du peuple » en 1934."],
		["Que devient Ferdinand Porsche en décembre 1945 ?", ["Il est arrêté par les Français", "Il part aux États-Unis", "Il crée la 911", "Il dirige Renault"], "Il est détenu sans procès jusqu'en août 1947. Pendant ce temps, l'entreprise continue en Autriche."],
		["Quelle est la première voiture à porter le nom Porsche ?", ["La 356", "La 911", "La 917", "La 901"], "La 356 n° 1 est autorisée à rouler le 8 juin 1948."],
		["Pourquoi la 901 est-elle devenue la 911 ?", ["Peugeot a protesté", "C'était une erreur d'imprimerie", "Pour le 11 septembre", "Elle avait 911 pièces"], "Peugeot se réservait les numéros à trois chiffres avec un zéro au milieu, comme 404."],
		["Où se trouve le moteur d'une 911 ?", ["Derrière les roues arrière", "Sous le capot avant", "Au milieu de la voiture", "Dans les roues"], "C'est très rare. Le poids aide à démarrer, mais demande de l'attention dans les virages."],
		["Dans un moteur à plat, comment bougent deux pistons face à face ?", ["En miroir", "Toujours dans le même sens", "Un seul bouge à la fois", "De haut en bas"], "Ils s'éloignent et se rapprochent ensemble : leurs secousses s'annulent."],
		["Quand l'étincelle a lieu, quel temps commence ?", ["L'explosion", "L'admission", "La compression", "L'échappement"], "C'est le seul des quatre temps qui fait avancer la voiture."],
		["Qu'est-ce qui change avec la 911 type 996 ?", ["Le moteur est refroidi par eau", "Le moteur passe à l'avant", "Elle devient électrique", "Elle a quatre portes"], "Après plus de trente ans de refroidissement par air."],
		["Combien de fois Porsche a-t-il gagné les 24 Heures du Mans ?", ["19 fois", "7 fois", "11 fois", "32 fois"], "De 1970 à 2017. C'est le record parmi les constructeurs."],
	];
	const VERDICTS = [[9, "Pilote d'usine !"], [7, "Très belle course."], [4, "Bon tour de chauffe."], [0, "Retour aux stands."]];
	const zone = $(".reponses"), enonce = $("#enonce"), suite = $("#suite"), svg = $(".compteur svg");
	let numero = 0, score = 0;

	/* ----- Le compte-tours : de 0 à 10, sur 270 degrés ----- */
	const angleDe = n => -135 + n * 27;
	svg.innerHTML = `
		<circle cx="200" cy="200" r="190" fill="#0A0A0A" stroke="#5A5A5A" stroke-width="6"/>
		${Array.from({ length: 51 }, (_, i) => `<line x1="200" y1="${i % 5 ? 30 : 24}" x2="200" y2="${i % 5 ? 40 : 50}" stroke="${i >= 45 ? "#FF5A36" : "#FFF"}" stroke-width="${i % 5 ? 2 : 6}" transform="rotate(${angleDe(i / 5)} 200 200)"/>`).join("")}
		${Array.from({ length: 11 }, (_, n) => {
			const a = (angleDe(n) - 90) * Math.PI / 180;
			return `<text x="${200 + 128 * Math.cos(a)}" y="${200 + 128 * Math.sin(a) + 10}" text-anchor="middle" font-size="30" font-weight="700" fill="${n >= 9 ? "#FF5A36" : "#FFF"}">${n}</text>`;
		}).join("")}
		<text x="200" y="338" text-anchor="middle" font-size="20" fill="#FFF">bonnes réponses</text>
		<path id="aiguille" d="M193 222 L198 62 L202 62 L207 222 Z" fill="#FF5A36"/>
		<circle cx="200" cy="200" r="20" fill="#2B2B2B" stroke="#5A5A5A" stroke-width="2"/>`;
	const afficherScore = () => {
		$("#aiguille").style.transform = `rotate(${angleDe(score)}deg)`;
		svg.setAttribute("aria-label", `Score : ${score} sur ${QUESTIONS.length}`);
	};

	const melanger = liste => {              // mélange de Fisher-Yates
		const l = [...liste];
		for (let i = l.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[l[i], l[j]] = [l[j], l[i]];
		}
		return l;
	};

	const poser = () => {
		const [question, reponses, explication] = QUESTIONS[numero];
		$("#numero").textContent = `Question ${numero + 1} sur ${QUESTIONS.length}`;
		enonce.textContent = question;
		$("#explication").textContent = "";
		suite.hidden = true;
		zone.replaceChildren(...melanger(reponses).map(r => {
			const b = document.createElement("button");
			b.type = "button";
			b.textContent = r;
			b.addEventListener("click", () => {
				const bon = r === reponses[0];
				if (bon) score++;
				[...zone.children].forEach(x => { x.disabled = true; if (x.textContent === reponses[0]) x.classList.add("juste"); });
				if (!bon) b.classList.add("faux");
				$("#explication").textContent = (bon ? "Juste ! " : `Non, c'était : ${reponses[0]}. `) + explication;
				afficherScore();
				suite.textContent = numero === QUESTIONS.length - 1 ? "Voir le résultat" : "Question suivante";
				suite.hidden = false;
				suite.focus();
			});
			return b;
		}));
	};
	const finir = () => {
		$("#numero").textContent = `${score} sur ${QUESTIONS.length}`;
		enonce.textContent = VERDICTS.find(([mini]) => score >= mini)[1];
		zone.replaceChildren();
		$("#explication").textContent = "";
		suite.textContent = "Rejouer";
		enonce.focus();
	};
	suite.addEventListener("click", () => {
		numero++;
		if (numero === QUESTIONS.length) return finir();
		if (numero > QUESTIONS.length) { numero = 0; score = 0; afficherScore(); }
		poser();
		enonce.focus();
	});
	afficherScore();
	poser();
}
