/* ==========================================================
   DONNEES.JS : les huit générations de la 911
   Utilisé par la page « La 911 » et par la course.
   Chiffres du premier modèle de base (ou Carrera) de chaque génération.
   ch = puissance, zero100 = secondes de 0 à 100 km/h, max = km/h
   ========================================================== */
const GENERATIONS = [
	{ code: "Type F", annees: "1964 à 1973", modele: "911 2.0", photo: "f", alt: "Porsche 911 bleue de 1965, phares ronds et toit fuyant",
	  cylindree: "2,0", ch: 130, zero100: 9.1, max: 210,
	  texte: "Présentée sous le nom de 901, elle devient 911 après une plainte de Peugeot, qui se réservait les numéros à trois chiffres avec un zéro au milieu. Le six-cylindres à plat est derrière les roues arrière, refroidi par air." },
	{ code: "Type G", annees: "1973 à 1989", modele: "911 2.7", photo: "g", alt: "Porsche 911 SC marron de 1977, avec ses gros pare-chocs à soufflets",
	  cylindree: "2,7", ch: 150, zero100: 8.5, max: 210,
	  texte: "De nouveaux pare-chocs absorbent les petits chocs, comme l'exige la loi américaine. En 1974 arrive la première 911 Turbo, connue sous son code 930 : c'est elle que l'on voit en 3D sur ce site." },
	{ code: "964", annees: "1989 à 1994", modele: "Carrera 4", photo: "964", alt: "Porsche 911 type 964 rouge, vue de trois quarts",
	  cylindree: "3,6", ch: 250, zero100: 5.7, max: 260,
	  texte: "Elle ressemble à l'ancienne, mais presque tout est neuf dessous : quatre roues motrices, ABS, direction assistée et un aileron qui sort tout seul quand la voiture va vite." },
	{ code: "993", annees: "1993 à 1998", modele: "Carrera", photo: "993", alt: "Porsche 911 type 993 gris foncé, vue de l'arrière",
	  cylindree: "3,6", ch: 272, zero100: 5.6, max: 270,
	  texte: "La dernière 911 refroidie par air, et pour beaucoup de passionnés la plus belle. Sa nouvelle suspension arrière la rend bien plus facile à conduire." },
	{ code: "996", annees: "1997 à 2005", modele: "Carrera", photo: "996", alt: "Porsche 911 type 996 argentée, avec ses phares en forme de goutte",
	  cylindree: "3,4", ch: 300, zero100: 5.2, max: 280,
	  texte: "La grande rupture : le moteur passe au refroidissement par eau, pour polluer moins et gagner en puissance. Ses phares ne sont plus ronds, et les fans protestent." },
	{ code: "997", annees: "2004 à 2012", modele: "Carrera", photo: "997", alt: "Porsche 911 type 997 argentée, vue de l'arrière",
	  cylindree: "3,6", ch: 325, zero100: 5.0, max: 285,
	  texte: "Les phares ronds reviennent. En 2008, elle reçoit la boîte PDK à double embrayage : le rapport suivant est déjà prêt, le changement est presque instantané." },
	{ code: "991", annees: "2011 à 2019", modele: "Carrera", photo: "991", alt: "Porsche 911 type 991 grise, vue de l'arrière sur une route de montagne",
	  cylindree: "3,4", ch: 350, zero100: 4.8, max: 289,
	  texte: "Plus longue, mais plus légère grâce à une carrosserie en grande partie en aluminium. C'est sous cette génération, en mai 2017, que sort la millionième 911." },
	{ code: "992", annees: "depuis 2019", modele: "Carrera", photo: "992", alt: "Porsche 911 type 992 blanche, vue de trois quarts",
	  cylindree: "3,0", ch: 385, zero100: 4.2, max: 293,
	  texte: "Deux turbos sur le modèle de base, et des roues arrière plus grandes que celles de l'avant. En 2024 arrive la première 911 de route hybride, la Carrera GTS." },
];
