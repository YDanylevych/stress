import { Navigate, Outlet, useParams } from "react-router";
import { lessons, legacyLessons, lessonsById } from "../../data/lessons";
import { getLessonAvailability } from "../../game/progression";
import { useProgress } from "../../hooks/useProgress";

export default function LessonAccess() {
	const { lessonId } = useParams();
	const { user } = useProgress();
	if (!user) return null;
	const lesson = lessonId ? lessonsById.get(lessonId) : undefined;
	const course = lesson?.cefr ? lessons : legacyLessons;
	if (
		getLessonAvailability(course, user.lessonProgress, lessonId ?? "") ===
		"locked"
	) {
		return (
			<Navigate
				to={lesson && !lesson.cefr ? "/lekcije/osnove" : "/lekcije"}
				replace
			/>
		);
	}
	return <Outlet key={`${user.id}:${lessonId}`} />;
}
