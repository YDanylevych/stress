import type { Lesson } from "../../models/lesson";

export const technologyLesson: Lesson = {
	id: "technology-b1",
	level: 1,
	order: 100,
	title: "Technology",
	titleSl: "Tehnologija in digitalno življenje",
	cefr: "B1",
	independent: true,
	descriptionSl:
		"Presojaj spletne vire, opiši digitalne izkušnje in pojasni, kako varuješ svoje podatke.",
	icon: "",
	content: {
		wordIds: [
			"tech-b1-account",
			"tech-b1-privacy",
			"tech-b1-reliable",
			"tech-b1-source",
			"tech-b1-permission",
			"tech-b1-update",
			"tech-b1-backup",
			"tech-b1-digital-footprint",
		],
		grammarHints: [
			{
				id: "tech-b1-experience",
				titleSl: "Izkušnje in zaključeni dogodki",
				explanationSl:
					"Present perfect (have/has + pretekli deležnik) povezuje preteklo dejanje s sedanjostjo, kadar ne navedemo zaključenega časa. Past simple uporabimo z zaključenim časom, kot je yesterday. Since označuje začetno točko, for pa trajanje.",
				rows: [
					{
						label: "Izkušnja",
						pattern: "have/has + past participle",
						example:
							"Have you ever checked your digital footprint?",
					},
					{
						label: "Zaključen čas",
						pattern: "past simple + yesterday/last week",
						example: "I changed my password yesterday.",
					},
					{
						label: "Trajanje",
						pattern: "for + duration; since + starting point",
						example:
							"I have used this account for a year, since last September.",
					},
				],
			},
			{
				id: "tech-b1-decisions",
				titleSl: "Pravila in možne posledice",
				explanationSl:
					"Prvi pogojnik opisuje realno možnost: if + present simple, will + glagol. Mustn't izraža prepoved. Trpnik v sedanjiku (is/are + pretekli deležnik) poudari postopek ali podatke namesto izvajalca dejanja. Which uvaja odvisni stavek, ki dodatno opiše stvar, na primer spletni vir.",
				rows: [
					{
						label: "Možna posledica",
						pattern: "if + present simple, will + verb",
						example:
							"If you make a backup, you will protect your work.",
					},
					{
						label: "Prepoved",
						pattern: "mustn't + base verb",
						example: "You mustn't share another person's password.",
					},
					{
						label: "Trpnik",
						pattern: "is/are + past participle",
						example: "The files are stored on a secure server.",
					},
					{
						label: "Opis stvari",
						pattern: "noun + which + clause",
						example: "Use a source which explains its evidence.",
					},
				],
			},
		],
		grammar: [
			{
				id: "tech-b1-grammar-1",
				sentence:
					"I ___ my password yesterday after receiving a security warning.",
				options: ["have changed", "changed", "am changing"],
				correctAnswer: "changed",
				explanationSl:
					"Yesterday določa zaključen pretekli čas, zato uporabimo past simple: changed. Present perfect ne uporabljamo z izrecno navedenim zaključenim časom.",
			},
			{
				id: "tech-b1-grammar-2",
				sentence:
					"Have you ever ___ the original source of a story before sharing it?",
				options: ["check", "checking", "checked"],
				correctAnswer: "checked",
				explanationSl:
					"Vprašanje v present perfect ima obliko have + osebek + pretekli deležnik. Pretekli deležnik glagola check je checked.",
			},
			{
				id: "tech-b1-grammar-3",
				sentence: "We have used this online library ___ September.",
				options: ["for", "since", "during"],
				correctAnswer: "since",
				explanationSl:
					"September je začetna časovna točka, zato uporabimo since. For bi uporabili s trajanjem, na primer for three months.",
			},
			{
				id: "tech-b1-grammar-4",
				sentence: "I have kept a separate backup ___ three months.",
				options: ["since", "during", "for"],
				correctAnswer: "for",
				explanationSl:
					"Three months izraža trajanje, zato uporabimo for. Since potrebuje začetno točko, na primer since September.",
			},
			{
				id: "tech-b1-grammar-5",
				sentence:
					"If you install this update, the browser ___ more reliably.",
				options: ["will work", "worked", "would have worked"],
				correctAnswer: "will work",
				explanationSl:
					"Realno možno prihodnjo posledico izrazimo s prvim pogojnikom: if + present simple, will + osnovna oblika glagola.",
			},
			{
				id: "tech-b1-grammar-6",
				sentence: "Your personal information ___ on a secure server.",
				options: ["are stored", "is stored", "has storing"],
				correctAnswer: "is stored",
				explanationSl:
					"Information je neštevni samostalnik in zahteva ednino. Trpnik je is + pretekli deležnik: is stored.",
			},
			{
				id: "tech-b1-grammar-7",
				sentence:
					"Sharing passwords is forbidden here, so you ___ send yours to a classmate.",
				options: ["don't have to", "mustn't", "could"],
				correctAnswer: "mustn't",
				explanationSl:
					"Mustn't izraža prepoved. Don't have to pomeni, da dejanje ni potrebno, ne pa, da je prepovedano.",
			},
			{
				id: "tech-b1-grammar-8",
				sentence:
					"Choose a source ___ explains where its information comes from.",
				options: ["who", "where", "which"],
				correctAnswer: "which",
				explanationSl:
					"Which uvaja odvisni stavek o stvari, tukaj o viru. Who se nanaša na osebo, where pa na kraj.",
			},
		],
	},
};
