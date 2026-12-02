import { motion, useReducedMotion } from "framer-motion";

const NODES = [
	{ cx: 215, cy: 190, r: 5.5, primary: true }, // Madrid
	{ cx: 368, cy: 132, r: 4.5, primary: true }, // Barcelona
	{ cx: 318, cy: 235, r: 4, primary: true }, // Valencia
	{ cx: 145, cy: 315, r: 4.5, primary: true }, // Sevilla
	{ cx: 245, cy: 60, r: 4, primary: true }, // Bilbao
	{ cx: 88, cy: 55, r: 4, primary: true }, // A Coruña
	{ cx: 185, cy: 350, r: 3.5, primary: false }, // Málaga
	{ cx: 295, cy: 128, r: 3.5, primary: false }, // Zaragoza
	{ cx: 425, cy: 225, r: 3.5, primary: true }, // Palma
	{ cx: 88, cy: 405, r: 4, primary: true }, // Canarias
	{ cx: 175, cy: 115, r: 3, primary: false }, // Valladolid
	{ cx: 135, cy: 175, r: 2.5, primary: false }, // Salamanca
	{ cx: 265, cy: 260, r: 2.5, primary: false }, // Albacete
	{ cx: 295, cy: 300, r: 3, primary: false }, // Murcia
	{ cx: 235, cy: 335, r: 2.5, primary: false }, // Granada
	{ cx: 125, cy: 255, r: 2.5, primary: false }, // Badajoz
	{ cx: 205, cy: 245, r: 2.5, primary: false }, // Toledo / C.Real
	{ cx: 195, cy: 70, r: 2.5, primary: false }, // Santander
	{ cx: 140, cy: 62, r: 2.5, primary: false }, // Oviedo
	{ cx: 340, cy: 95, r: 2.5, primary: false }, // Lleida
	{ cx: 278, cy: 82, r: 2.5, primary: false }, // Pamplona
	{ cx: 325, cy: 185, r: 2.5, primary: false }, // Castellón
];

const LINKS: Array<[number, number]> = [
	[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 7], [0, 10], [0, 11], [0, 12], [0, 15], [0, 16],
	[1, 7], [1, 8], [1, 19], [1, 21],
	[2, 8], [2, 12], [2, 13], [2, 21],
	[3, 6], [3, 9], [3, 14], [3, 15],
	[4, 5], [4, 17], [4, 20],
	[5, 10], [5, 18],
	[6, 14],
	[7, 19], [7, 20], [7, 21],
	[10, 11], [10, 17], [10, 18],
	[11, 15],
	[12, 13], [12, 16],
	[13, 14],
	[17, 18],
];

export function SpainNetworkMap() {
	const prefersReducedMotion = useReducedMotion() ?? false;

	return (
		<div
			className="relative mx-auto w-full max-w-[540px] select-none"
			aria-hidden="true"
		>
			<div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(255,198,41,0.24),rgba(229,9,36,0.16)_45%,transparent_72%)] blur-2xl" />

			<svg
				viewBox="0 0 480 440"
				className="relative z-10 h-auto w-full drop-shadow-[0_0_28px_rgba(255,198,41,0.28)]"
			>
				<defs>
					<linearGradient id="spainBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stopColor="#FFC629" />
						<stop offset="55%" stopColor="#FF9E1B" />
						<stop offset="100%" stopColor="#E50924" />
					</linearGradient>
					<linearGradient id="spainFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stopColor="#0B2340" stopOpacity="0.92" />
						<stop offset="100%" stopColor="#07182D" stopOpacity="0.96" />
					</linearGradient>
				</defs>

				{/* Península Ibérica */}
				<path
					d="M 65 45 L 118 32 L 175 40 L 245 48 L 315 68 L 392 98 L 385 135 L 352 172 L 326 220 L 320 265 L 285 310 L 235 352 L 185 370 L 145 362 L 112 335 L 105 288 L 92 245 L 78 195 L 62 145 L 55 95 Z"
					fill="url(#spainFillGrad)"
					stroke="url(#spainBorderGrad)"
					strokeWidth="2.5"
					strokeLinejoin="round"
				/>

				{/* Islas Baleares */}
				<path
					d="M 410 218 L 435 212 L 444 226 L 422 238 Z"
					fill="url(#spainFillGrad)"
					stroke="url(#spainBorderGrad)"
					strokeWidth="2"
				/>

				{/* Islas Canarias */}
				<g>
					<rect
						x="42"
						y="382"
						width="92"
						height="44"
						rx="6"
						fill="rgba(7, 24, 45, 0.78)"
						stroke="rgba(255, 198, 41, 0.4)"
						strokeWidth="1"
						strokeDasharray="4 3"
					/>
					<circle cx="66" cy="405" r="3" fill="#FFC629" />
					<circle cx="88" cy="405" r="4" fill="#FFC629" />
					<circle cx="112" cy="401" r="3" fill="#FFC629" />
				</g>

				{/* Malla de conexiones */}
				{LINKS.map(([a, b], idx) => (
					<line
						key={`${a}-${b}`}
						x1={NODES[a].cx}
						y1={NODES[a].cy}
						x2={NODES[b].cx}
						y2={NODES[b].cy}
						stroke={idx % 3 === 0 ? "rgba(229, 9, 36, 0.48)" : "rgba(255, 198, 41, 0.45)"}
						strokeWidth={idx < 6 ? "1.35" : "0.9"}
					/>
				))}

				{/* Nodos de red */}
				{NODES.map((node, i) => (
					<g key={`${node.cx}-${node.cy}`}>
						{!prefersReducedMotion && node.primary && (
							<motion.circle
								cx={node.cx}
								cy={node.cy}
								r={node.r + 4}
								fill="none"
								stroke="#FFC629"
								strokeWidth="1"
								initial={{ opacity: 0.55, scale: 0.9 }}
								animate={{ opacity: [0.55, 0, 0.55], scale: [0.9, 1.5, 0.9] }}
								transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.25 }}
							/>
						)}
						<circle
							cx={node.cx}
							cy={node.cy}
							r={node.r}
							fill={node.primary ? "#FFC629" : "#E50924"}
						/>
					</g>
				))}
			</svg>
		</div>
	);
}
