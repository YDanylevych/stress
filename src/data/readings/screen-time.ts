import type { Reading } from "../../models/reading";

export const screenTimeReading: Reading = {
	id: "screen-time",
	title: "Can You Live Without Your Phone?",
	titleSl: "Ali lahko živiš brez telefona?",
	topic: "Technology",
	level: "B1",
	paragraphs: [
		"Last spring, a secondary school in Ljubljana asked its students to take part in an unusual experiment. For one week, thirty volunteers from the third year agreed to leave their smartphones at home. They were allowed to use a basic phone for calls and text messages, but no apps, no social media and no streaming.",
		'At first, many of them found it difficult. "On the first day I kept reaching into my pocket for a phone that wasn\'t there," said Maja, 17. "I felt as if I was missing something important." Several students admitted that they had no idea how much time they normally spent online until they tried to stop.',
		"By the end of the week, however, most participants noticed positive changes. Two thirds of them said they slept better, and almost half reported that they had finished their homework faster than usual. Some started reading books again, while others spent more time with friends face to face.",
		'Not everything was easy. A few students complained that they missed messages from classmates about tests and changes in the timetable. "School life depends on group chats," explained Luka, 18. "Without them, you can easily fall behind."',
		"The organisers do not believe that teenagers should give up their phones completely. Instead, they hope the experiment will help young people use technology more consciously. After the week, most volunteers decided to turn off notifications for at least some apps.",
	],
	glossary: [
		{ en: "volunteer", sl: "prostovoljec" },
		{ en: "to admit", sl: "priznati" },
		{ en: "participant", sl: "udeleženec" },
		{ en: "to fall behind", sl: "zaostati" },
		{ en: "consciously", sl: "zavestno" },
	],
	questions: [
		{
			id: "q1",
			question:
				"What were the volunteers allowed to use during the week?",
			options: [
				"A smartphone without social media",
				"A basic phone for calls and texts",
				"A laptop for homework only",
				"Nothing at all",
			],
			correctIndex: 1,
			explanationSl:
				'V prvem odstavku piše: "They were allowed to use a basic phone for calls and text messages".',
		},
		{
			id: "q2",
			question: "How did Maja feel on the first day?",
			options: [
				"Relaxed and calm",
				"Bored with her homework",
				"As if she was missing something",
				"Happy to have more free time",
			],
			correctIndex: 2,
			explanationSl:
				'Maja pove: "I felt as if I was missing something important." Pomen je, da se je počutila, kot da ji nekaj uhaja.',
		},
		{
			id: "q3",
			question: "Which result did most participants report?",
			options: [
				"They slept better",
				"They got better marks",
				"They stopped using group chats",
				"They bought a new phone",
			],
			correctIndex: 0,
			explanationSl:
				'"Two thirds of them said they slept better": dve tretjini je večina. O ocenah v besedilu ni podatka.',
		},
		{
			id: "q4",
			question: "What problem does Luka describe?",
			options: [
				"He could not call his parents",
				"He missed school information from group chats",
				"He could not read books",
				"He lost his basic phone",
			],
			correctIndex: 1,
			explanationSl:
				'Luka pravi, da je šolsko življenje odvisno od skupinskih klepetov ("group chats") in da brez njih lahko zaostaneš.',
		},
		{
			id: "q5",
			question:
				"What is the main aim of the experiment, according to the organisers?",
			options: [
				"To ban phones at school",
				"To prove that phones are dangerous",
				"To help students use technology more consciously",
				"To sell basic phones to teenagers",
			],
			correctIndex: 2,
			explanationSl:
				'V zadnjem odstavku: organizatorji ne želijo, da bi se mladi telefonom popolnoma odpovedali, ampak "use technology more consciously".',
		},
	],
};
