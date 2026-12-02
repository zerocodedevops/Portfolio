import {
	motion,
	useReducedMotion,
	useScroll,
	useSpring,
	useTransform,
} from "framer-motion";
import { useEffect, useState } from "react";

export function ScrollJourneyOverlay() {
	const prefersReducedMotion = useReducedMotion();
	const { scrollYProgress } = useScroll();
	const progress = useSpring(scrollYProgress, {
		stiffness: 120,
		damping: 30,
		restDelta: 0.001,
	});
	const [travelDistance, setTravelDistance] = useState(0);
	const markerY = useTransform(progress, [0, 1], [0, travelDistance]);
	const markerRotation = useTransform(
		progress,
		[0, 1],
		["rotateX(-22deg) rotateY(0deg)", "rotateX(-22deg) rotateY(720deg)"],
	);
	const orbitRotation = useTransform(progress, [0, 1], ["-32deg", "328deg"]);
	useEffect(() => {
		const updateViewport = () => {
			setTravelDistance(Math.max(window.innerHeight - 142, 120));
		};
		updateViewport();
		window.addEventListener("resize", updateViewport, { passive: true });
		return () => window.removeEventListener("resize", updateViewport);
	}, []);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed bottom-6 right-0 top-[88px] z-30 w-3 sm:right-3 sm:w-8"
		>
			<div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-white/10" />
			{prefersReducedMotion ? (
				<div
					className="absolute left-1/2 top-0 h-full w-0.5 origin-top -translate-x-1/2"
					style={{
						backgroundImage:
							"linear-gradient(to bottom, #E50924 0 25%, #FFC629 25% 75%, #E50924 75% 100%)",
					}}
				/>
			) : (
				<motion.div
					className="absolute left-1/2 top-0 h-full w-0.5 origin-top -translate-x-1/2"
					style={{
						scaleY: progress,
						backgroundImage:
							"linear-gradient(to bottom, #E50924 0 25%, #FFC629 25% 75%, #E50924 75% 100%)",
					}}
				/>
			)}

			{[25, 50, 75].map((point) => (
				<span
					key={point}
					className="absolute left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#FFC629] shadow-[0_0_3px_rgba(7,24,45,0.8)]"
					style={{ top: `${point}%` }}
				/>
			))}

			{!prefersReducedMotion && (
				<motion.div
					className="absolute left-1/2 top-0 grid h-7 w-7 -translate-x-1/2 place-items-center sm:h-8 sm:w-8"
					style={{ y: markerY, perspective: 140 }}
				>
					<motion.svg
						viewBox="0 0 36 18"
						fill="none"
						className="absolute hidden h-8 w-8 sm:block sm:h-9 sm:w-9"
						style={{ rotate: orbitRotation }}
					>
						<ellipse
							cx="18"
							cy="9"
							rx="15.5"
							ry="5.5"
							stroke="#FFC629"
							strokeOpacity=".9"
							strokeWidth="1"
						/>
						<circle cx="31.5" cy="7" r="1.5" fill="#E50924" />
					</motion.svg>

					<motion.span
						className="relative block h-[17px] w-[17px] sm:h-[19px] sm:w-[19px]"
						style={{
							transform: markerRotation,
							transformStyle: "preserve-3d",
						}}
					>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/70 bg-[linear-gradient(to_bottom,#E50924_0_25%,#FFC629_25%_75%,#E50924_75%_100%)] shadow-[0_0_14px_rgba(229,9,36,0.42)]"
							style={{
								transform: "translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/40 bg-[#07182D]"
							style={{
								transform: "rotateY(180deg) translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/45 bg-[#FFC629]"
							style={{
								transform: "rotateY(90deg) translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/45 bg-[#E50924]"
							style={{
								transform: "rotateY(-90deg) translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/45 bg-[#FFC629]"
							style={{
								transform: "rotateX(90deg) translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
						<span
							className="absolute inset-0 rounded-[3px] border border-white/40 bg-[#9E0B17]"
							style={{
								transform: "rotateX(-90deg) translateZ(8.5px)",
								backfaceVisibility: "hidden",
							}}
						/>
					</motion.span>
				</motion.div>
			)}
		</div>
	);
}
