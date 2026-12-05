import { Mail, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import footerLogo from "@/assets/zerocode-horizontal-optimized.webp";

const footerLinks = [
	{ label: "Metodología", href: "/#proceso" },
	{ label: "Servicios", href: "/#servicio" },
	{ label: "Tarifas", href: "/#tarifas" },
	{ label: "Estudio", href: "/#sobre-mi" },
	{ label: "Proyectos", href: "/#projects" },
	{ label: "FAQs", href: "/#preguntas" },
	{ label: "Contacto", href: "/#contacto" },
];

const resourceLinks = [
	{ label: "Aviso legal", href: "/aviso-legal" },
	{ label: "Política de privacidad", href: "/politica-de-privacidad" },
	{ label: "Política de cookies", href: "/politica-de-cookies" },
];

export function Footer() {
	const navigate = useNavigate();

	const handleNavClick = (href: string) => {
		if (href.startsWith("/#")) {
			const hash = href.slice(1);
			const element = document.querySelector(hash);
			if (element) {
				element.scrollIntoView({ behavior: "smooth" });
			} else {
				Promise.resolve(navigate("/")).catch(() => undefined);
				setTimeout(
					() =>
						document
							.querySelector(hash)
							?.scrollIntoView({ behavior: "smooth" }),
					100,
				);
			}
			return;
		}
		Promise.resolve(navigate(href)).catch(() => undefined);
		globalThis.scrollTo({ top: 0, behavior: "smooth" });
	};

	const currentYear = new Date().getFullYear();

	return (
		<footer className="border-t border-white/10 bg-[#07182D] text-[#F7F2E9]">
			<div className="container-custom py-10">
				<div className="flex flex-col items-center justify-between gap-6 md:flex-row">
					{/* Logo y lema */}
					<div className="text-center md:text-left">
						<a
							href="/"
							onClick={(e) => {
								e.preventDefault();
								handleNavClick("/");
							}}
							className="inline-flex items-center"
						>
							<img
								src={footerLogo}
								alt="ZeroCode DevOps"
								width={422}
								height={140}
								className="aspect-[211/70] h-11 w-auto object-contain"
								loading="lazy"
								decoding="async"
							/>
						</a>
						<p className="mt-2 text-xs text-white/65">
							Tecnología al servicio de tus ideas.
						</p>
					</div>

					{/* Navegación horizontal */}
					<nav aria-label="Navegación del pie de página">
						<ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
							{footerLinks.map((link) => (
								<li key={link.href}>
									<a
										href={link.href}
										onClick={(e) => {
											e.preventDefault();
											handleNavClick(link.href);
										}}
										className="transition-colors hover:text-[#FFC629]"
									>
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</nav>

					{/* Iconos sociales */}
					<div className="flex items-center gap-3">
						<a
							href="mailto:admin@zerocode-devops.com"
							aria-label="Email"
							className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-[#FFC629] hover:text-[#FFC629]"
						>
							<Mail className="h-4 w-4" aria-hidden="true" />
						</a>
						<a
							href="https://wa.me/34912622712"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="WhatsApp"
							className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-[#FFC629] hover:text-[#FFC629]"
						>
							<MessageCircle className="h-4 w-4" aria-hidden="true" />
						</a>
					</div>
				</div>

				{/* Línea roja/dorada */}
				<div
					aria-hidden="true"
					className="my-6 h-0.5 w-full bg-gradient-to-r from-[#E50924] via-[#FFC629] to-[#E50924]"
				/>

				{/* Barra legal inferior */}
				<div className="flex flex-col items-center justify-between gap-3 text-xs text-white/65 sm:flex-row">
					<div className="flex flex-wrap items-center justify-center gap-3">
						{resourceLinks.map((item, idx) => (
							<span key={item.href} className="inline-flex items-center gap-3">
								<a
									href={item.href}
									onClick={(e) => {
										e.preventDefault();
										handleNavClick(item.href);
									}}
									className="transition-colors hover:text-[#FFC629]"
								>
									{item.label}
								</a>
								{idx < resourceLinks.length - 1 && (
									<span aria-hidden="true" className="text-white/30">
										|
									</span>
								)}
							</span>
						))}
					</div>
					<p>
						© {currentYear} ZeroCode DevOps. Todos los derechos reservados.
					</p>
				</div>
			</div>
		</footer>
	);
}
