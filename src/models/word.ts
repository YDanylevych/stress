export interface Word {
	id: string;
	en: string;
	sl: string;
	imageSrc?: string; // OpenMoji img reference, if it makes sense
	definitionEn?: string;
	exampleEn?: string;
	listeningSentence?: string;
}
