import type { Lesson } from "../../models/lesson";

export const examsLesson: Lesson = {
	id: "school-exams-b2",
	level: 2,
	order: 400,
	title: "School and Exams",
	titleSl: "Šola, učenje in izpiti",
	cefr: "B2",
	independent: true,
	descriptionSl:
		"Pojasni učne strategije, ovrednoti pretekle odločitve ter izrazi posledice, obžalovanje in načrte za izpite.",
	icon: "",
	content: {
		wordIds: [
			"exams-b2-revision",
			"exams-b2-distraction",
			"exams-b2-priority",
			"exams-b2-concentration",
			"exams-b2-assessment",
			"exams-b2-deadline",
			"exams-b2-confidence",
			"exams-b2-study-strategy",
		],
		grammarHints: [
			{
				id: "exams-b2-reflection",
				titleSl: "Razmislek o preteklosti in dokončanje v prihodnosti",
				explanationSl:
					"Tretji pogojnik izraža neuresničeno preteklo možnost: if + had + pretekli deležnik, would have + pretekli deležnik. Wish + past perfect izraža obžalovanje glede preteklosti. Future perfect (will have + pretekli deležnik) označi dejanje, ki bo dokončano pred navedeno prihodnjo točko.",
				rows: [
					{
						label: "Drugačen pretekli izid",
						pattern:
							"if + had + participle, would have + participle",
						example:
							"If I had checked the instructions, I wouldn't have made that mistake.",
					},
					{
						label: "Obžalovanje",
						pattern: "wish + past perfect",
						example: "I wish I had started my revision earlier.",
					},
					{
						label: "Prihodnje dokončanje",
						pattern: "will have + past participle",
						example:
							"By Friday, I will have completed all the practice papers.",
					},
				],
			},
			{
				id: "exams-b2-precise-language",
				titleSl: "Natančno povezovanje idej in sklepanje",
				explanationSl:
					"Despite sledi samostalnik ali oblika -ing, although pa cel stavek. Unless pomeni if not. Zveza the more ..., the better ... povezuje dve spremembi. V odvisnem vprašanju uporabimo trdilni besedni red. Must have + pretekli deležnik izraža močan sklep o preteklem dogodku.",
				rows: [
					{
						label: "Nasprotje",
						pattern: "despite + noun/-ing",
						example:
							"Despite feeling nervous, she completed the presentation.",
					},
					{
						label: "Odvisno vprašanje",
						pattern: "asked + question word + subject + verb",
						example: "She asked when the exam started.",
					},
					{
						label: "Sklep o preteklosti",
						pattern: "must have + past participle",
						example:
							"His notes are here, so he must have left them behind.",
					},
				],
			},
		],
		grammar: [
			{
				id: "exams-b2-grammar-1",
				sentence:
					"If I had checked the instructions, I ___ that mistake in yesterday's test.",
				options: ["wouldn't make", "won't make", "wouldn't have made"],
				correctAnswer: "wouldn't have made",
				explanationSl:
					"Pogoj had checked se nanaša na neuresničeno preteklo možnost. Tretji pogojnik zato zahteva would have + pretekli deležnik: wouldn't have made.",
			},
			{
				id: "exams-b2-grammar-2",
				sentence: "I wish I ___ my revision earlier last week.",
				options: ["had started", "start", "would start"],
				correctAnswer: "had started",
				explanationSl:
					"Last week označi že zaključeno preteklost. Obžalovanje glede preteklega dejanja izrazimo z wish + past perfect: had started.",
			},
			{
				id: "exams-b2-grammar-3",
				sentence:
					"By this time next Friday, I ___ all four practice papers.",
				options: ["had completed", "will have completed", "complete"],
				correctAnswer: "will have completed",
				explanationSl:
					"By this time next Friday določi prihodnjo točko, do katere bo delo končano. Uporabimo future perfect: will have completed.",
			},
			{
				id: "exams-b2-grammar-4",
				sentence:
					"___ her initial nerves, Mia completed the practice presentation.",
				options: ["Although", "However", "Despite"],
				correctAnswer: "Despite",
				explanationSl:
					"Her initial nerves je samostalniška zveza. Pred njo uporabimo despite; although potrebuje stavek, however pa ni predlog pred samostalnikom.",
			},
			{
				id: "exams-b2-grammar-5",
				sentence:
					"You will miss the deadline ___ you submit your work tonight.",
				options: ["unless", "if", "although"],
				correctAnswer: "unless",
				explanationSl:
					"Unless pomeni if not: rok bo zamujen, če dela nocoj ne oddaš. If bi obrnil pomen povedi.",
			},
			{
				id: "exams-b2-grammar-6",
				sentence:
					"The more carefully you review your errors, the ___ you understand the pattern.",
				options: ["best", "better", "good"],
				correctAnswer: "better",
				explanationSl:
					"Dve povezani spremembi izrazimo s primerjalno zvezo the more ..., the better .... Better je primerjalna oblika, best pa presežna.",
			},
			{
				id: "exams-b2-grammar-7",
				sentence:
					"The teacher asked me why I ___ the first question blank in the previous lesson.",
				options: ["have left", "did I leave", "had left"],
				correctAnswer: "had left",
				explanationSl:
					"Odgovor je bil puščen prazen pred učiteljevim vprašanjem, zato uporabimo had left. Odvisno vprašanje ohrani trdilni besedni red: why I had left.",
			},
			{
				id: "exams-b2-grammar-8",
				sentence:
					"His notes are still on the desk, so he ___ them behind when he left.",
				options: ["must have left", "must leave", "must be leaving"],
				correctAnswer: "must have left",
				explanationSl:
					"Zapiski na mizi so dokaz za močan sklep o že končanem dejanju. Must have + pretekli deležnik izraža takšno sklepanje o preteklosti.",
			},
		],
	},
};
