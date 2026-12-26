/* HISTORIQUE.JS : montrer une époque à la fois */
{
	const epoques = [...document.querySelectorAll(".epoque")];
	const liens = [...document.querySelectorAll(".frise a")];
	const avant = $("#avant"), apres = $("#apres");
	let numero = 0;

	const montrer = n => {
		numero = Math.min(Math.max(n, 0), epoques.length - 1); // reste entre la première et la dernière
		epoques.forEach((e, i) => e.classList.toggle("active", i === numero));
		liens.forEach((a, i) => i === numero ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"));
		document.body.classList.toggle("guerre", "guerre" in epoques[numero].dataset);
		avant.disabled = numero === 0;
		apres.disabled = numero === epoques.length - 1;
	};
	const aller = n => {
		montrer(n);
		history.replaceState(null, "", "#" + epoques[numero].id); // l'adresse mène droit à cette époque
	};

	liens.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); aller(i); }));
	avant.addEventListener("click", () => aller(numero - 1));
	apres.addEventListener("click", () => aller(numero + 1));
	surFleches(sens => aller(numero + sens));

	const depuisAdresse = () => montrer(Math.max(0, epoques.findIndex(e => "#" + e.id === location.hash)));
	addEventListener("hashchange", depuisAdresse);
	depuisAdresse();
}
