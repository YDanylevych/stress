export type StudyIconName =
	| "book"
	| "reading"
	| "review"
	| "chart"
	| "check"
	| "lock"
	| "search"
	| "headphones";

export default function StudyIcon({
	name,
	className = "",
}: {
	name: StudyIconName;
	className?: string;
}) {
	return (
		<svg
			className={`study-icon ${className}`}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{name === "book" && (
				<>
					<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15" />
				</>
			)}
			{name === "reading" && (
				<>
					<rect x="5" y="3" width="14" height="18" rx="2" />
					<path d="M9 8h6M9 12h6M9 16h4" />
				</>
			)}
			{name === "review" && (
				<>
					<path d="M20 8A8 8 0 1 0 20 16M20 3v5h-5" />
					<path d="M12 8v4l3 2" />
				</>
			)}
			{name === "chart" && (
				<>
					<path d="M4 3v17h17M9 15v-4M14 15V7M19 15v-7" />
				</>
			)}
			{name === "check" && <path d="m5 12 4 4L19 6" />}
			{name === "lock" && (
				<>
					<rect x="5" y="10" width="14" height="11" rx="2" />
					<path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
				</>
			)}
			{name === "search" && (
				<>
					<circle cx="10.5" cy="10.5" r="6.5" />
					<path d="m16 16 4 4" />
				</>
			)}
			{name === "headphones" && (
				<>
					<path d="M4 14V10a8 8 0 0 1 16 0v4" />
					<rect x="3" y="11" width="4" height="9" rx="2" />
					<rect x="17" y="11" width="4" height="9" rx="2" />
				</>
			)}
		</svg>
	);
}
