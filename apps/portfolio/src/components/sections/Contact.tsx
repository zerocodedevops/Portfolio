import emailjs from "@emailjs/browser";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Magnetic } from "@/components/ui/Magnetic";
import {
	AlertCircle,
	ArrowUpRight,
	CheckCircle,
	Mail,
	Send,
} from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { sileo } from "sileo";
import { z } from "zod";
import { RecaptchaV2, type RecaptchaV2Handle } from "@/components/RecaptchaV2";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { slideInLeft, slideInRight } from "@/hooks/useScrollAnimation";

export function Contact() {
	const { t } = useTranslation();
	const [status, setStatus] = useState<
		"idle" | "loading" | "success" | "error"
	>("idle");
	const [errorMessage, setErrorMessage] = useState("");
	const [fallbackMailto, setFallbackMailto] = useState(
		"mailto:admin@zerocode-devops.com",
	);
	const [captchaToken, setCaptchaToken] = useState("");
	const [captchaRequested, setCaptchaRequested] = useState(false);
	const captchaRef = useRef<RecaptchaV2Handle>(null);
	const captchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

	const handleCaptchaError = useCallback(() => {
		setErrorMessage(
			"No se pudo cargar la protección antispam. Puedes escribirme directamente por correo.",
		);
		setStatus("error");
	}, []);

	const handleCaptchaTokenChange = useCallback((token: string) => {
		setCaptchaToken(token);
		if (token) {
			setErrorMessage("");
			setStatus("idle");
		}
	}, []);

	const contactSchema = useMemo(
		() =>
			z.object({
				name: z
					.string()
					.trim()
					.min(2, t("contact.form.validation.name"))
					.max(120),
				email: z
					.string()
					.trim()
					.max(254)
					.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
						message: t("contact.form.validation.email"),
					}),
				subject: z
					.string()
					.trim()
					.min(5, t("contact.form.validation.subject"))
					.max(120),
				message: z
					.string()
					.trim()
					.min(10, t("contact.form.validation.message"))
					.max(5000),
				companyWebsite: z.string().max(0).optional(),
			}),
		[t],
	);

	type ContactFormData = z.infer<typeof contactSchema>;

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ContactFormData>({
		resolver: zodResolver(contactSchema),
	});

	const onSubmit = async (data: ContactFormData) => {
		if (data.companyWebsite) return;
		if (!captchaSiteKey) {
			setErrorMessage(
				"El formulario está pendiente de configurar reCAPTCHA. Puedes escribirme directamente por correo.",
			);
			setStatus("error");
			return;
		}
		if (!captchaToken) {
			setCaptchaRequested(true);
			setErrorMessage(
				"La verificación de seguridad se está cargando. Complétala y vuelve a pulsar Enviar consulta.",
			);
			setStatus("error");
			return;
		}

		setStatus("loading");
		setErrorMessage("");
		setFallbackMailto(
			`mailto:admin@zerocode-devops.com?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(`Nombre: ${data.name}\nCorreo: ${data.email}\n\n${data.message}`)}`,
		);

		try {
			const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
			const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
			const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

			if (!serviceId || !templateId || !publicKey) {
				const message = t("contact.form.notConfigured");
				setStatus("error");
				setErrorMessage(message);
				sileo.error({
					title: "Formulario no configurado",
					description: message,
				});
				return;
			}

			await emailjs.send(
				serviceId,
				templateId,
				{
					name: data.name,
					from_name: data.name,
					email: data.email,
					from_email: data.email,
					reply_to: data.email,
					subject: data.subject,
					message: data.message,
					"g-recaptcha-response": captchaToken,
				},
				publicKey,
			);

			sileo.success({
				title: "Consulta enviada",
				description: "En breve me pondré en contacto contigo.",
			});
			setStatus("success");
			reset();
			captchaRef.current?.reset();
		} catch {
			sileo.error({
				title: "Error al enviar el mensaje",
				description: t("contact.form.error"),
			});
			setStatus("error");
			setErrorMessage(t("contact.form.error"));
			captchaRef.current?.reset();
		}
	};

	const inputClass =
		"w-full rounded-xl border border-white/15 bg-[#07182D] px-4 py-3.5 text-white placeholder:text-white/45 transition-colors focus:border-[#FFC629] focus:bg-[#0B2340] focus:outline-none focus:ring-2 focus:ring-[#FFC629]/25";

	return (
		<section
			id="contacto"
			className="relative isolate overflow-hidden border-b border-white/10 bg-[#07182D] py-20 text-[#F7F2E9] sm:py-24"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_30%,rgba(229,9,36,0.18),transparent_48%),radial-gradient(circle_at_85%_75%,rgba(255,198,41,0.12),transparent_45%)]"
			/>
			<div className="container-custom relative z-10">
				<div className="mb-12 border-b border-white/15 pb-6">
					<p className="font-tech mb-3 text-xs font-medium uppercase tracking-widest text-[#FFC629]">
						07 / CONTACTO
					</p>
					<h2 className="text-[clamp(2rem,3.5vw,3.25rem)] font-bold leading-[1.05] tracking-tight text-white">
						Cuéntame <span className="text-[#FFC629]">qué necesitas</span>
					</h2>
					<p className="mt-4 max-w-[58ch] text-base leading-relaxed text-white/80">
						Tanto si necesitas lanzar la web de tu negocio como si buscas
						desarrollar una aplicación a medida, cuéntame qué necesitas.
					</p>
				</div>

				<div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
					<motion.div
						variants={slideInLeft}
						initial={false}
						className="h-full"
					>
						<form
							onSubmit={handleSubmit(onSubmit)}
							className="h-full rounded-2xl border border-white/15 bg-[#0B2340] p-6 sm:p-8"
						>
							<div className="mb-6 border-b border-white/15 pb-5">
								<p className="font-tech mb-2 text-[11px] font-medium uppercase tracking-widest text-[#FFC629]">
									SOLICITAR PROPUESTA
								</p>
								<h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
									Cuéntame qué tienes en mente
								</h3>
								<p className="mt-2 text-sm leading-6 text-white/75">
									Respuesta directa sin compromiso. Tus datos se utilizan
									únicamente para atender tu solicitud.
								</p>
							</div>

							<div className="space-y-4">
								<div className="sr-only" aria-hidden="true">
									<label htmlFor="companyWebsite">Deja este campo vacío</label>
									<input
										id="companyWebsite"
										tabIndex={-1}
										autoComplete="off"
										{...register("companyWebsite")}
									/>
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="name"
										className="mb-2 text-sm font-semibold text-[#111111]"
									>
										{t("contact.form.name")}
									</label>
									<input
										id="name"
										type="text"
										className={inputClass}
										placeholder={t("contact.form.placeholders.name")}
										maxLength={120}
										{...register("name")}
										aria-invalid={errors.name ? "true" : "false"}
										aria-describedby={errors.name ? "name-error" : undefined}
										required
									/>
									{errors.name && (
										<p
											id="name-error"
											className="mt-2 text-sm font-medium text-red-700"
											role="alert"
										>
											{errors.name.message}
										</p>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="email"
										className="mb-2 text-sm font-semibold text-[#111111]"
									>
										{t("contact.form.email")}
									</label>
									<input
										id="email"
										type="email"
										className={inputClass}
										placeholder={t("contact.form.placeholders.email")}
										maxLength={254}
										{...register("email")}
										aria-invalid={errors.email ? "true" : "false"}
										aria-describedby={errors.email ? "email-error" : undefined}
										required
									/>
									{errors.email && (
										<p
											id="email-error"
											className="mt-2 text-sm font-medium text-red-700"
											role="alert"
										>
											{errors.email.message}
										</p>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="subject"
										className="mb-2 text-sm font-semibold text-[#111111]"
									>
										{t("contact.form.subject")}
									</label>
									<input
										id="subject"
										type="text"
										className={inputClass}
										placeholder={t("contact.form.placeholders.subject")}
										maxLength={120}
										{...register("subject")}
										aria-invalid={errors.subject ? "true" : "false"}
										aria-describedby={
											errors.subject ? "subject-error" : undefined
										}
										required
									/>
									{errors.subject && (
										<p
											id="subject-error"
											className="mt-2 text-sm font-medium text-red-700"
											role="alert"
										>
											{errors.subject.message}
										</p>
									)}
								</div>

								<div className="flex flex-col">
									<label
										htmlFor="message"
										className="mb-2 text-sm font-semibold text-[#111111]"
									>
										{t("contact.form.message")}
									</label>
									<textarea
										id="message"
										className={inputClass}
										placeholder={t("contact.form.placeholders.message")}
										rows={3}
										maxLength={5000}
										{...register("message")}
										aria-invalid={errors.message ? "true" : "false"}
										aria-describedby={
											errors.message ? "message-error" : undefined
										}
										required
									/>
									{errors.message && (
										<p
											id="message-error"
											className="mt-2 text-sm font-medium text-red-700"
											role="alert"
										>
											{errors.message.message}
										</p>
									)}
								</div>

								{captchaSiteKey && captchaRequested ? (
									<RecaptchaV2
										ref={captchaRef}
										siteKey={captchaSiteKey}
										onTokenChange={handleCaptchaTokenChange}
										onError={handleCaptchaError}
									/>
								) : !captchaSiteKey ? (
									<div
										className="space-y-3 rounded-xl border border-[#FFC629]/45 bg-[#07182D] p-4 text-sm text-[#F7F2E9]"
										role="status"
									>
										<p className="font-semibold text-[#FFC629]">
											El envío del formulario está pendiente de configurar la protección antispam.
										</p>
										<p className="text-white/80">
											Mientras tanto, puedes escribirme directamente:
										</p>
										<div className="flex flex-wrap gap-3">
											<a
												href="mailto:admin@zerocode-devops.com"
												className="font-semibold text-white underline decoration-[#FFC629] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
											>
												Correo electrónico
											</a>
											<a
												href="https://wa.me/34912622712"
												target="_blank"
												rel="noopener noreferrer"
												className="font-semibold text-white underline decoration-[#E50924] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
											>
												WhatsApp
											</a>
										</div>
									</div>
								) : (
									<p className="text-xs text-[#5C5B57]">
										La verificación de seguridad se carga cuando intentas enviar
										el formulario.
									</p>
								)}

								<Magnetic strength={0.18} className="w-full">
									<button
										type="submit"
										disabled={!captchaSiteKey || status === "loading"}
										className="mt-4 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-medium uppercase tracking-widest text-[#F7F6F3] transition-colors hover:bg-[#0077CC] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077CC] disabled:cursor-not-allowed disabled:opacity-50"
									>
										<span>
											{status === "loading"
												? t("contact.form.sending")
												: captchaSiteKey
													? "Enviar consulta"
													: "Formulario no disponible"}
										</span>
										<Send className="h-4 w-4" aria-hidden="true" />
									</button>
								</Magnetic>

								<div className="space-y-1 pt-2 text-xs leading-5 text-[#5C5B57]">
									<p>Responsable: David G. (ZeroCode DevOps).</p>
									<p>
										<a
											className="font-semibold text-[#111111] underline underline-offset-2 hover:text-[#0077CC]"
											href="/politica-de-privacidad"
										>
											Privacidad y derechos
										</a>
										.
									</p>
								</div>

								<AnimatePresence mode="wait">
									{status === "success" && (
										<motion.div
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -10 }}
											role="status"
											className="mt-4 flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-900"
										>
											<CheckCircle className="h-5 w-5 shrink-0" />
											<p className="text-sm font-medium">
												{t("contact.form.success")}
											</p>
										</motion.div>
									)}

									{status === "error" && (
										<motion.div
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -10 }}
											role="alert"
											className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-900"
										>
											<AlertCircle className="h-5 w-5 shrink-0" />
											<div className="text-sm font-medium">
												<div className="space-y-1">
													{errorMessage.split(/(?<=\.)\s+/).map((sentence) => (
														<p key={sentence}>{sentence}</p>
													))}
												</div>
												<a
													className="mt-2 inline-block underline underline-offset-2"
													href={fallbackMailto}
												>
													Escríbeme directamente por correo
												</a>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</form>
					</motion.div>

					<motion.div
						variants={slideInRight}
						initial={false}
						className="self-start lg:sticky lg:top-24"
					>
						<div className="rounded-2xl border border-white/10 bg-[#09090B] p-6 text-[#F7F6F3] sm:p-8">
							<p className="font-tech mb-3 text-[11px] font-medium uppercase tracking-widest text-[#0077CC]">
								CONTACTO DIRECTO
							</p>
							<h4 className="mb-3 text-2xl font-semibold tracking-tight text-[#F7F6F3]">
								¿Prefieres una conversación rápida?
							</h4>
							<p className="mb-7 text-sm leading-relaxed text-white/70">
								Escríbeme directamente por correo electrónico o WhatsApp.
							</p>
							<div className="space-y-3.5">
								<a
									href="mailto:admin@zerocode-devops.com"
									className="group flex min-w-0 items-center gap-4 rounded-xl border border-white/12 bg-[#141418] p-4 transition-colors hover:border-[#0077CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077CC]"
								>
									<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0077CC]/15 text-[#0077CC] transition-colors group-hover:bg-[#0077CC] group-hover:text-white">
										<Mail className="h-5 w-5" aria-hidden="true" />
									</div>
									<div className="min-w-0 flex-1">
										<p className="font-tech mb-0.5 text-[10px] uppercase tracking-widest text-white/55">
											Email
										</p>
										<p className="wrap-break-word text-sm font-semibold text-[#F7F6F3] sm:text-base">
											admin@zerocode-devops.com
										</p>
									</div>
									<ArrowUpRight
										className="h-4 w-4 shrink-0 text-white/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0077CC]"
										aria-hidden="true"
									/>
								</a>

								<a
									href="https://wa.me/34912622712"
									target="_blank"
									rel="noopener noreferrer"
									className="group flex min-w-0 items-center gap-4 rounded-xl border border-white/12 bg-[#141418] p-4 transition-colors hover:border-[#0077CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077CC]"
								>
									<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0077CC]/15 text-[#0077CC] transition-colors group-hover:bg-[#0077CC] group-hover:text-white">
										<WhatsAppIcon className="h-5 w-5" />
									</div>
									<div className="min-w-0 flex-1">
										<p className="font-tech mb-0.5 text-[10px] uppercase tracking-widest text-white/55">
											WhatsApp
										</p>
										<p className="text-sm font-semibold text-[#F7F6F3] sm:text-base">
											Enviar un mensaje
										</p>
									</div>
									<ArrowUpRight
										className="h-4 w-4 shrink-0 text-white/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0077CC]"
										aria-hidden="true"
									/>
								</a>
							</div>
						</div>
					</motion.div>
				</div>
			</div>
		</section>
	);
}
