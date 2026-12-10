import { useCallback } from "react";
import type { Word } from "../models/word";
import { getContextAudioId } from "../utils/audio";
import { useRecordedAudio } from "./useRecordedAudio";

export function useWordAudio() {
	const { play: playRecording, stop, playingId, error } = useRecordedAudio();
	const play = useCallback(
		(word: Word, onFinished?: () => void) =>
			onFinished
				? playRecording(word.id, onFinished)
				: playRecording(word.id),
		[playRecording],
	);
	const playContext = useCallback(
		(word: Word, onFinished?: () => void) =>
			onFinished
				? playRecording(getContextAudioId(word.id), onFinished)
				: playRecording(getContextAudioId(word.id)),
		[playRecording],
	);

	return {
		play,
		playContext,
		stop,
		playingWordId: playingId?.startsWith("context/")
			? playingId.slice("context/".length)
			: playingId,
		error,
	};
}
