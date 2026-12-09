import type { Reading } from "../../models/reading";

export const interrailReading: Reading = {
	id: "interrail",
	title: "Europe by Train on a Student Budget",
	titleSl: "Po Evropi z vlakom s študentskim proračunom",
	topic: "Travel",
	level: "B1",
	paragraphs: [
		"After finishing their third year of secondary school, Nika and Jan from Maribor decided to spend two weeks travelling around Europe by train. They bought an Interrail pass, which allows young people to travel on most European trains for a fixed price. Their plan was to visit five cities: Vienna, Prague, Berlin, Amsterdam and Paris.",
		"Because they did not have much money, they planned everything carefully. They stayed in hostels, where a bed in a shared room costs much less than a hotel room. For breakfast and dinner they usually bought food in supermarkets and cooked in the hostel kitchen. They only ate in restaurants twice during the whole trip.",
		'Not everything went according to plan. In Germany their train was cancelled because of a strike, and they had to spend a night at the station in Nuremberg. "It was cold and uncomfortable, but we met two students from Spain who were in the same situation," said Jan. "We are still in contact with them."',
		"Nika says the trip taught her more than any geography lesson. She learned to read timetables in different languages, to ask strangers for help and to solve problems quickly. Her English also improved, because it was the language they used almost everywhere.",
		'Their advice for other students is simple: book the most popular trains early, always carry a little extra money for emergencies, and do not try to see too much. "Two or three days in each city is enough," Nika explains. "If you rush, you remember only the stations."',
	],
	glossary: [
		{ en: "pass", sl: "vozovnica (za več voženj)" },
		{ en: "shared room", sl: "skupna soba" },
		{ en: "strike", sl: "stavka" },
		{ en: "emergency", sl: "nujen primer" },
		{ en: "to rush", sl: "hiteti" },
	],
	questions: [
		{
			id: "q1",
			question: "What does an Interrail pass allow young people to do?",
			options: [
				"Stay in hostels for free",
				"Travel on most European trains for a fixed price",
				"Get cheaper food in supermarkets",
				"Fly between European cities",
			],
			correctIndex: 1,
			explanationSl:
				'V prvem odstavku piše, da vozovnica omogoča potovanje "on most European trains for a fixed price".',
		},
		{
			id: "q2",
			question: "How did Nika and Jan save money on food?",
			options: [
				"They ate in restaurants only at lunch",
				"Their hostel gave them free meals",
				"They bought food in supermarkets and cooked it themselves",
				"They did not eat dinner",
			],
			correctIndex: 2,
			explanationSl:
				'Hrano sta kupovala v trgovinah in kuhala v kuhinji hostla ("bought food in supermarkets and cooked in the hostel kitchen").',
		},
		{
			id: "q3",
			question: "Why did they spend a night at the station in Nuremberg?",
			options: [
				"Their train was cancelled because of a strike",
				"All the hostels were full",
				"They missed their train",
				"They wanted to meet other students",
			],
			correctIndex: 0,
			explanationSl:
				'Vlak je bil odpovedan zaradi stavke: "their train was cancelled because of a strike".',
		},
		{
			id: "q4",
			question: "Which skill did Nika NOT mention learning on the trip?",
			options: [
				"Reading timetables in different languages",
				"Asking strangers for help",
				"Cooking traditional dishes",
				"Solving problems quickly",
			],
			correctIndex: 2,
			explanationSl:
				"Nika omenja branje voznih redov, prošnjo za pomoč neznancem in hitro reševanje težav. O kuhanju tradicionalnih jedi ne govori.",
		},
		{
			id: "q5",
			question: "What is Nika's advice about visiting cities?",
			options: [
				"See as many cities as possible",
				"Stay at least a week in each city",
				"Spend only one day in each city",
				"Stay two or three days in each city",
			],
			correctIndex: 3,
			explanationSl:
				'Nika svetuje: "Two or three days in each city is enough", ker se pri hitenju spomniš samo postaj.',
		},
	],
};
