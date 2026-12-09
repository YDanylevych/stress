import type { Reading } from "../../models/reading";

export const gapYearReading: Reading = {
	id: "gap-year",
	title: "A Year Between School and University",
	titleSl: "Leto med srednjo šolo in fakulteto",
	topic: "Travel and Future Careers",
	level: "B2",
	paragraphs: [
		'In many English-speaking countries, it is common for students to take a "gap year" after finishing secondary school. Instead of going straight to university, they spend twelve months working, travelling or volunteering. In Slovenia the idea is less widespread, but it is slowly becoming more popular.',
		"Supporters argue that a gap year helps young people become more independent. Living abroad, even for a few months, forces you to manage your own money, solve problems without your parents and communicate in a foreign language every day. Many employers also value the experience, as it shows that a candidate can adapt to new situations.",
		"Critics, on the other hand, point out that a gap year can be expensive. Travelling around the world is not something every family can afford, so the opportunity is not equally available to everyone. Some teachers also worry that students may lose the habit of studying and find it harder to return to education.",
		'Tina, who spent her gap year working on an organic farm in New Zealand, believes the benefits outweighed the costs. "I earned enough to pay for my flights, and I came back knowing exactly what I wanted to study," she says. "Before I left, I had chosen a subject only because my friends had chosen it."',
		"Experts suggest that the key is planning. A gap year with a clear purpose, such as improving a language or gaining work experience, is far more useful than twelve months without any goals.",
	],
	glossary: [
		{ en: "widespread", sl: "razširjen" },
		{ en: "to adapt", sl: "prilagoditi se" },
		{ en: "to afford", sl: "privoščiti si" },
		{ en: "to outweigh", sl: "odtehtati, prevladati" },
		{ en: "purpose", sl: "namen" },
	],
	questions: [
		{
			id: "q1",
			question:
				"How popular is the gap year in Slovenia, according to the text?",
			options: [
				"It is more popular than in English-speaking countries",
				"It is not common yet, but it is becoming more popular",
				"It is forbidden by universities",
				"Nobody has ever taken one",
			],
			correctIndex: 1,
			explanationSl:
				'"In Slovenia the idea is less widespread, but it is slowly becoming more popular." Pomen: manj razširjeno, a vse bolj priljubljeno.',
		},
		{
			id: "q2",
			question: "Why do some employers value a gap year?",
			options: [
				"It shows the candidate can adapt to new situations",
				"The candidate has more money",
				"The candidate has a university degree",
				"It proves the candidate likes farming",
			],
			correctIndex: 0,
			explanationSl:
				'V drugem odstavku: izkušnja kaže, "that a candidate can adapt to new situations".',
		},
		{
			id: "q3",
			question: "What is one argument of the critics?",
			options: [
				"Students learn too many languages",
				"Gap years are too short",
				"Not every family can afford it",
				"Employers do not like travellers",
			],
			correctIndex: 2,
			explanationSl:
				'Kritiki opozarjajo na stroške: "Travelling around the world is not something every family can afford".',
		},
		{
			id: "q4",
			question: "What changed for Tina after her gap year?",
			options: [
				"She decided not to study at all",
				"She chose her studies for her own reasons",
				"She moved to New Zealand permanently",
				"She started following her friends' choices",
			],
			correctIndex: 1,
			explanationSl:
				"Tina pravi, da je vedela, kaj želi študirati, prej pa je predmet izbrala le zato, ker so ga izbrali prijatelji.",
		},
		{
			id: "q5",
			question:
				'The word "outweighed" in paragraph 4 is closest in meaning to:',
			options: [
				"were heavier than",
				"were more important than",
				"were cheaper than",
				"were shorter than",
			],
			correctIndex: 1,
			explanationSl:
				'"The benefits outweighed the costs" pomeni, da so bile koristi pomembnejše od stroškov. Gre za preneseni pomen, ne za težo.',
		},
		{
			id: "q6",
			question: "What do experts recommend?",
			options: [
				"Taking two gap years instead of one",
				"Travelling without any plans",
				"Planning a gap year with a clear goal",
				"Going straight to university",
			],
			correctIndex: 2,
			explanationSl:
				'Zadnji odstavek: "the key is planning" in leto z jasnim namenom je veliko bolj koristno.',
		},
	],
};
