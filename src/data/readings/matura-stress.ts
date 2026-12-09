import type { Reading } from "../../models/reading";

export const maturaStressReading: Reading = {
	id: "matura-stress",
	title: "Surviving the Matura Without Panic",
	titleSl: "Kako preživeti maturo brez panike",
	topic: "School and Exams",
	level: "B1",
	paragraphs: [
		"Every spring, thousands of Slovenian students in their final year prepare for the matura, the exam that decides which university programmes they can enrol in. For many of them, it is the most stressful period of their school life. A school psychologist from Celje shared some tips that help students stay calm and study effectively.",
		'Her first piece of advice is to start early and make a realistic plan. "Students often underestimate how much time they need," she says. "If you begin revising two months before the exam and study a little every day, you will remember much more than if you try to learn everything in the last week."',
		"She also recommends taking regular breaks. Research shows that the brain cannot concentrate well for hours without a pause. A popular method is to study for 25 minutes and then rest for five. During the break, students should move, drink water or get some fresh air rather than check their phones.",
		"Sleep is another area where many students make mistakes. Staying up all night before an exam may seem like a good idea, but it usually has the opposite effect. Tired students find it harder to remember information and make more careless mistakes.",
		'Finally, the psychologist reminds students that the matura is important, but it is not everything. "Some students believe that one bad result will ruin their future," she explains. "In reality, there are always other paths. Talking to friends, family or a school counsellor can help when the pressure becomes too much."',
	],
	glossary: [
		{ en: "to enrol", sl: "vpisati se" },
		{ en: "to underestimate", sl: "podcenjevati" },
		{ en: "to revise", sl: "ponavljati (snov)" },
		{ en: "careless mistake", sl: "napaka iz nepazljivosti" },
		{ en: "counsellor", sl: "svetovalni delavec" },
	],
	questions: [
		{
			id: "q1",
			question: "Why is the matura so important for students?",
			options: [
				"It decides which university programmes they can enrol in",
				"It is the first exam they have ever taken",
				"It decides which secondary school they attend",
				"It is only taken by the best students",
			],
			correctIndex: 0,
			explanationSl:
				'V prvem odstavku piše, da matura odloča o tem, na katere študijske programe se lahko vpišejo ("which university programmes they can enrol in").',
		},
		{
			id: "q2",
			question:
				"What mistake do students often make, according to the psychologist?",
			options: [
				"They study too much every day",
				"They underestimate how much time they need",
				"They start revising too early",
				"They make too many plans",
			],
			correctIndex: 1,
			explanationSl:
				'Psihologinja pravi: "Students often underestimate how much time they need", dijaki pogosto podcenijo, koliko časa potrebujejo.',
		},
		{
			id: "q3",
			question: "What should students do during a study break?",
			options: [
				"Check social media",
				"Start a new subject",
				"Move, drink water or get fresh air",
				"Sleep for an hour",
			],
			correctIndex: 2,
			explanationSl:
				'Med odmorom naj se dijaki gibljejo, pijejo vodo ali gredo na svež zrak, "rather than check their phones".',
		},
		{
			id: "q4",
			question:
				"What happens when students stay up all night before an exam?",
			options: [
				"They remember more information",
				"They feel more relaxed",
				"They finish the exam faster",
				"They make more careless mistakes",
			],
			correctIndex: 3,
			explanationSl:
				'Četrti odstavek pravi, da utrujeni dijaki težje pomnijo in "make more careless mistakes".',
		},
		{
			id: "q5",
			question: "What is the main message of the last paragraph?",
			options: [
				"A bad result will ruin your future",
				"The matura is important, but there are always other paths",
				"Students should not talk about their problems",
				"Only the school counsellor can help",
			],
			correctIndex: 1,
			explanationSl:
				'Psihologinja pravi, da je matura pomembna, ni pa vse: "there are always other paths". Svetuje tudi pogovor s prijatelji, družino ali svetovalnim delavcem.',
		},
	],
};
