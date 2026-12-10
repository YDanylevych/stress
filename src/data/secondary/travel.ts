import type { Lesson } from "../../models/lesson";

export const travelLesson: Lesson = {
	id: "travel-b1",
	level: 1,
	order: 200,
	title: "Travel",
	titleSl: "Potovanja in kultura",
	cefr: "B1",
	independent: true,
	descriptionSl:
		"Načrtuj potovanje, primerjaj možnosti in se odzovi na spremembe načrta z ustreznim besediščem in slovnico.",
	icon: "",
	content: {
		wordIds: [
			"travel-b1-accommodation",
			"travel-b1-destination",
			"travel-b1-reservation",
			"travel-b1-departure",
			"travel-b1-delay",
			"travel-b1-local-customs",
			"travel-b1-budget",
			"travel-b1-public-transport",
		],
		grammarHints: [
			{
				id: "travel-b1-future",
				titleSl: "Načrti, odločitve in dogovori",
				explanationSl:
					"Be going to uporabimo za načrt, sprejet pred pogovorom, will pa pogosto za odločitev v trenutku govora. Present continuous lahko izraža že dogovorjeno prihodnjo dejavnost. Vljudno vprašanje s could ima za modalnim glagolom osnovno obliko glagola brez to.",
				rows: [
					{
						label: "Predhodni načrt",
						pattern: "am/is/are going to + verb",
						example:
							"We are going to compare train tickets tonight.",
					},
					{
						label: "Trenutna odločitev",
						pattern: "will + verb",
						example:
							"The hostel is full. I will call another one now.",
					},
					{
						label: "Vljudna prošnja",
						pattern: "Could you + base verb?",
						example: "Could you confirm our reservation?",
					},
				],
			},
			{
				id: "travel-b1-stories",
				titleSl: "Pripovedovanje in primerjanje",
				explanationSl:
					"Past continuous opisuje dejanje, ki je potekalo ob drugem preteklem dogodku. Used to + glagol opisuje navado, ki se je spremenila. Pri daljših pridevnikih za primerjavo uporabimo more ... than. Za predlogom by uporabimo samostalnik ali obliko -ing.",
				rows: [
					{
						label: "Dejanje v poteku",
						pattern: "was/were + -ing",
						example: "We were waiting when the train arrived.",
					},
					{
						label: "Spremenjena navada",
						pattern: "used to + verb",
						example:
							"We used to drive, but now we travel by train.",
					},
					{
						label: "Primerjava",
						pattern: "more + adjective + than",
						example: "This room is more affordable than the hotel.",
					},
				],
			},
		],
		grammar: [
			{
				id: "travel-b1-grammar-1",
				sentence:
					"We have already decided that we ___ travel by train next summer.",
				options: ["are going to", "did", "have"],
				correctAnswer: "are going to",
				explanationSl:
					"We have already decided pove, da načrt obstaja pred trenutkom govora. Zato uporabimo are going to + osnovno obliko glagola.",
			},
			{
				id: "travel-b1-grammar-2",
				sentence:
					"The receptionist needs our booking number. I ___ find the email for her now.",
				options: ["was", "will", "have"],
				correctAnswer: "will",
				explanationSl:
					"Govorec se odloči poiskati sporočilo v trenutku govora. Takšno odločitev lahko izrazimo z will + osnovno obliko glagola.",
			},
			{
				id: "travel-b1-grammar-3",
				sentence: "We ___ for the bus when the guide phoned us.",
				options: ["have waited", "wait", "were waiting"],
				correctAnswer: "were waiting",
				explanationSl:
					"Čakanje je potekalo, ko je vodič poklical. Daljše dejanje v poteku izrazimo s past continuous: were waiting.",
			},
			{
				id: "travel-b1-grammar-4",
				sentence:
					"My family ___ drive everywhere, but now we usually take public transport.",
				options: ["used to", "use to", "is used to"],
				correctAnswer: "used to",
				explanationSl:
					"Used to + osnovna oblika glagola opisuje preteklo navado, ki se je spremenila. Is used to pomeni biti navajen in zahteva samostalnik ali obliko -ing.",
			},
			{
				id: "travel-b1-grammar-5",
				sentence: "Could you ___ us where the departure platform is?",
				options: ["to tell", "telling", "tell"],
				correctAnswer: "tell",
				explanationSl:
					"Modalnemu glagolu could sledi osnovna oblika brez to. Vljudno vprašanje se zato glasi Could you tell us ...?",
			},
			{
				id: "travel-b1-grammar-6",
				sentence:
					"This hostel costs less, so it is ___ than the hotel.",
				options: ["most affordable", "more affordable", "affordable"],
				correctAnswer: "more affordable",
				explanationSl:
					"Daljši pridevnik affordable primerjamo z more ... than. Most affordable je presežnik in ne ustreza primerjavi dveh možnosti s than.",
			},
			{
				id: "travel-b1-grammar-7",
				sentence:
					"If our train is delayed, we ___ the hostel to explain.",
				options: ["would called", "will call", "called"],
				correctAnswer: "will call",
				explanationSl:
					"Prvi pogojnik izraža možno prihodnjo posledico zamude: if + present simple, will + glagol. Zato je pravilno will call.",
			},
			{
				id: "travel-b1-grammar-8",
				sentence: "We reduced the cost of the trip by ___ a room.",
				options: ["sharing", "share", "to share"],
				correctAnswer: "sharing",
				explanationSl:
					"By je predlog, za katerim uporabimo samostalnik ali glagolsko obliko -ing. Pravilna zveza je by sharing a room.",
			},
		],
	},
};
