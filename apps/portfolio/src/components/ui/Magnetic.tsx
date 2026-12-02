import {
	motion,
	useMotionValue,
	useReducedMotion,
	useSpring,
} from "framer-motion";
import type { PointerEvent, ReactNode } from "react";
import { useRef } from "react";

export function Magnetic({
	children,
	strength = 0.28,
	className = "",
}: {
	readonly children: ReactNode;
	readonly strength?: number;
	readonly className?: string;
}) {
	const prefersReducedMotion = useReducedMotion() ?? false;
	const ref = useRef<HTMLDivElement>(null);
	const rawX = useMotionValue(0);
	const rawY = useMotionValue(0);
	const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.4 });
	const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.4 });

	const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
		if (prefersReducedMotion || !ref.current) return;
		const rect = ref.current.getBoundingClientRect();
		const dx = e.clientX - (rect.left + rect.width / 2);
		const dy = e.clientY - (rect.top + rect.height / 2);
		rawX.set(dx * strength);
		rawY.set(dy * strength);
	};

	const handlePointerLeave = () => {
		rawX.set(0);
		rawY.set(0);
	};

	return (
		<motion.div
			ref={ref}
			style={prefersReducedMotion ? undefined : { x, y }}
			onPointerMove={handlePointerMove}
			onPointerLeave={handlePointerLeave}
			className={className}
		>
			{children}
		</motion.div>
	);
}
