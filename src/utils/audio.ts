export function getGrammarAudioId(lessonId: string, questionId: string) {
	return `grammar/${lessonId}/${questionId}`;
}

export function getContextAudioId(wordId: string) {
	return `context/${wordId}`;
}
