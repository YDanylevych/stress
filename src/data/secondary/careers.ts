import type { Lesson } from "../../models/lesson";

export const careersLesson: Lesson = {
	id: "future-careers-b2",
	level: 2,
	order: 300,
	title: "Future Careers",
	titleSl: "Poklicna prihodnost",
	cefr: "B2",
	independent: true,
	descriptionSl:
		"Utemelji svoje spretnosti, opiši izkušnje in razmisli o poklicnih možnostih z zahtevnejšimi jezikovnimi strukturami.",
	icon: "",
	content: {
		wordIds: [
			"career-b2-transferable-skills",
			"career-b2-qualification",
			"career-b2-application",
			"career-b2-internship",
			"career-b2-responsibility",
			"career-b2-initiative",
			"career-b2-feedback",
			"career-b2-career-prospects",
		],
		grammarHints: [
			{
				id: "career-b2-experience",
				titleSl: "Povezovanje izkušenj in dogodkov",
				explanationSl:
					"Present perfect continuous poudari trajajočo dejavnost od preteklosti do sedanjosti. Past perfect označi dejanje pred drugim preteklim dogodkom. Pri poročanju preteklega pogovora se present simple pogosto spremeni v past simple; časovni izrazi se prilagodijo.",
				rows: [
					{
						label: "Trajajoča dejavnost",
						pattern: "have/has been + -ing",
						example:
							"I have been volunteering here since September.",
					},
					{
						label: "Prejšnji dogodek",
						pattern: "had + past participle",
						example:
							"I had prepared examples before the interview began.",
					},
					{
						label: "Poročanje",
						pattern: "said + past simple",
						example:
							"She said that she wanted to work abroad the following summer.",
					},
				],
			},
			{
				id: "career-b2-opportunities",
				titleSl: "Možnosti in profesionalno izražanje",
				explanationSl:
					"Drugi pogojnik izraža zamišljeno situacijo: if + past simple, would + glagol. Prihodnji trpnik je will be + pretekli deležnik. Whose izraža svojino v odvisnem stavku; modalnemu glagolu should sledi osnovna oblika. Po look forward to uporabimo samostalnik ali -ing, ker je to tukaj predlog.",
				rows: [
					{
						label: "Zamišljena možnost",
						pattern: "if + past simple, would + verb",
						example:
							"If I had more experience, I would apply for that role.",
					},
					{
						label: "Prihodnji trpnik",
						pattern: "will be + past participle",
						example: "Your application will be reviewed next week.",
					},
					{
						label: "Profesionalno sporočilo",
						pattern: "look forward to + -ing",
						example: "I look forward to hearing from you.",
					},
				],
			},
		],
		grammar: [
			{
				id: "career-b2-grammar-1",
				sentence:
					"I ___ at the library every weekend since September, and I still enjoy it.",
				options: [
					"volunteered",
					"have been volunteering",
					"had volunteer",
				],
				correctAnswer: "have been volunteering",
				explanationSl:
					"Dejavnost se je začela septembra in še traja. Present perfect continuous poudari njeno trajanje: have been volunteering.",
			},
			{
				id: "career-b2-grammar-2",
				sentence:
					"By the time the interview began, Sara ___ three examples of her experience.",
				options: ["has prepared", "prepares", "had prepared"],
				correctAnswer: "had prepared",
				explanationSl:
					"Priprava primerov je bila končana pred drugim preteklim dogodkom, začetkom razgovora. Uporabimo past perfect: had prepared.",
			},
			{
				id: "career-b2-grammar-3",
				sentence:
					"If I had more practical experience, I ___ for that technical role.",
				options: ["would apply", "will apply", "had applied"],
				correctAnswer: "would apply",
				explanationSl:
					"Gre za zamišljeno situacijo, zato drugi pogojnik združi if + past simple in would + osnovno obliko: would apply.",
			},
			{
				id: "career-b2-grammar-4",
				sentence:
					"Your application will ___ reviewed by the internship coordinator.",
				options: ["been", "be", "being"],
				correctAnswer: "be",
				explanationSl:
					"Prihodnji trpnik ima obliko will be + pretekli deležnik. Pravilno je will be reviewed.",
			},
			{
				id: "career-b2-grammar-5",
				sentence:
					"I met a student ___ internship involved organising community events.",
				options: ["which", "who", "whose"],
				correctAnswer: "whose",
				explanationSl:
					"Whose izraža svojino: praksa pripada omenjenemu dijaku. Who ali which sama ne moreta določati samostalnika internship na tem mestu.",
			},
			{
				id: "career-b2-grammar-6",
				sentence:
					"At yesterday's meeting, Ana said that she ___ to work abroad the following summer.",
				options: ["want", "wanted", "wanting"],
				correctAnswer: "wanted",
				explanationSl:
					"Preteklo poročanje s said tukaj uporablja wanted. V podanem stavku potrebujemo osebno glagolsko obliko; want in wanting ne ustrezata osebku she ter zgradbi stavka.",
			},
			{
				id: "career-b2-grammar-7",
				sentence:
					"I look forward to ___ more about the responsibilities of the role.",
				options: ["learning", "learn", "to learn"],
				correctAnswer: "learning",
				explanationSl:
					"V zvezi look forward to je to predlog, zato mu sledi samostalnik ali oblika -ing: look forward to learning.",
			},
			{
				id: "career-b2-grammar-8",
				sentence:
					"You should ___ specific evidence of teamwork instead of only listing adjectives.",
				options: ["including", "to include", "include"],
				correctAnswer: "include",
				explanationSl:
					"Modalnemu glagolu should sledi osnovna oblika glagola brez to: should include. Tako izrazimo nasvet za prijavo.",
			},
		],
	},
};
