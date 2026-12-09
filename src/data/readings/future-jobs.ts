import type { Reading } from "../../models/reading";

export const futureJobsReading: Reading = {
	id: "future-jobs",
	title: "Preparing for Jobs That Don't Exist Yet",
	titleSl: "Priprava na poklice, ki jih še ni",
	topic: "Future Careers",
	level: "B2",
	paragraphs: [
		"When today's secondary-school students were born, nobody had heard of a social media manager or a drone pilot. Experts predict that a significant proportion of the jobs young people will do in twenty years have not been invented yet. This raises an obvious question: how can schools prepare students for careers that nobody can describe?",
		'According to many career advisers, the answer lies less in specific knowledge and more in transferable skills. Abilities such as communicating clearly, working in a team and analysing information remain valuable regardless of the industry. "Technology changes every few years," says one adviser from a Ljubljana employment office, "but an employer will always need someone who can explain a problem and work out a solution with others."',
		"Another key quality is adaptability. Workers are increasingly expected to retrain several times during their working lives, sometimes moving into completely different fields. Those who enjoy learning new things are therefore likely to find it easier to keep up than those who see education as something that ends with a diploma.",
		"This does not mean that traditional subjects have become irrelevant. Mathematics trains logical thinking, while languages open doors to international companies and study programmes abroad. What is changing is the way these subjects are taught: more schools now use projects in which students apply their knowledge to real-world problems instead of simply memorising facts.",
		"For students who are unsure about their future, advisers recommend gaining experience early. Summer jobs, volunteering and short work placements give a realistic picture of what a job involves and help students discover what they enjoy. Even a placement that turns out to be disappointing is useful, because it shows what they do not want to do.",
	],
	glossary: [
		{ en: "proportion", sl: "delež" },
		{ en: "transferable skills", sl: "prenosljive veščine" },
		{ en: "regardless of", sl: "ne glede na" },
		{ en: "to retrain", sl: "prekvalificirati se" },
		{ en: "work placement", sl: "praksa (delovna)" },
	],
	questions: [
		{
			id: "q1",
			question: "What problem does the first paragraph describe?",
			options: [
				"There are too few social media managers",
				"Schools must prepare students for jobs that are not known yet",
				"Young people do not want to become drone pilots",
				"Experts cannot agree about future salaries",
			],
			correctIndex: 1,
			explanationSl:
				"Prvi odstavek se konča z vprašanjem, kako naj šole pripravijo dijake na poklice, ki jih še nihče ne zna opisati.",
		},
		{
			id: "q2",
			question: "What do career advisers mainly recommend developing?",
			options: [
				"Knowledge of one specific technology",
				"A diploma from a foreign university",
				"Experience with social media",
				"Skills that are useful in any industry",
			],
			correctIndex: 3,
			explanationSl:
				'Svetovalci poudarjajo "transferable skills", torej veščine, ki so koristne "regardless of the industry" (ne glede na panogo).',
		},
		{
			id: "q3",
			question:
				"According to the text, who will find it easier to keep up with changes?",
			options: [
				"People who stop learning after getting a diploma",
				"People who never change their field",
				"People who enjoy learning new things",
				"People who work alone",
			],
			correctIndex: 2,
			explanationSl:
				'V tretjem odstavku piše, da bodo "those who enjoy learning new things" lažje sledili spremembam.',
		},
		{
			id: "q4",
			question: "What does the text say about traditional subjects?",
			options: [
				"They are no longer necessary",
				"They are still useful, but they are taught differently",
				"Only mathematics is still important",
				"Students should memorise more facts",
			],
			correctIndex: 1,
			explanationSl:
				'Besedilo pravi, da tradicionalni predmeti niso postali nepomembni ("irrelevant"), spreminja pa se način poučevanja: več je projektov.',
		},
		{
			id: "q5",
			question: "Why can a disappointing work placement still be useful?",
			options: [
				"It shows students what they do not want to do",
				"It is usually well paid",
				"It replaces a summer job",
				"It guarantees a job after school",
			],
			correctIndex: 0,
			explanationSl:
				'Zadnji stavek: tudi razočaranje je koristno, "because it shows what they do not want to do".',
		},
		{
			id: "q6",
			question:
				'In paragraph 3, the word "adaptability" is closest in meaning to …',
			options: [
				"the ability to change and adjust",
				"the ability to work very fast",
				"the wish to earn more money",
				"the habit of working alone",
			],
			correctIndex: 0,
			explanationSl:
				'"Adaptability" pomeni prilagodljivost. Odstavek to pojasni s tem, da se morajo delavci večkrat prekvalificirati in preiti v druga področja.',
		},
	],
};
