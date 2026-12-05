import emailjs from "@emailjs/browser";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Magnetic } from "@/components/ui/Magnetic";
import { AlertCircle, CheckCircle, Mail } from "lucide-react";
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
				budget: z.string().max(80).optional(),
				message: z
					.string()
					.trim()
					.min(10, t("contact.form.validation.message"))
					.max(5000),
				companyWebsite: z.string().max(0).optional(),
				privacyAccepted: z.boolean().refine(Boolean, {
					message: "Debes aceptar la política de privacidad.",
				}),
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
					budget: data.budget ?? "",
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
		"w-full min-w-0 rounded-md border border-white/10 bg-[#1C3A64] px-4 py-3 text-base leading-6 text-white placeholder:text-white/75 transition-colors focus:border-[#FFC629] focus:bg-[#234673] focus:outline-none focus:ring-2 focus:ring-[#FFC629]/30 sm:text-[calc(1.125rem_-_1pt)]";

	return (
		<section
			id="contacto"
			className="relative isolate scroll-mt-16 overflow-hidden border-b border-white/10 bg-[#061B35] py-8 text-[calc(1rem_-_1pt)] text-[#F7F2E9] sm:py-10"
		>
			<img
				src="/assets/redesign/contact-background.webp"
				alt=""
				aria-hidden="true"
				loading="lazy"
				decoding="async"
				className="pointer-events-none absolute inset-0 h-full w-full object-contain object-left"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-[#061B35]/45"
			/>
			<div className="container-custom relative z-10">
				<div className="grid items-start gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-12">
					<motion.div
						variants={slideInLeft}
						initial={false}
						className="flex h-full flex-col justify-center py-1 lg:-translate-y-6 lg:border-r-2 lg:border-[#FFC629] lg:pr-10"
					>
						<h2 className="text-[clamp(calc(2rem_-_1pt),calc(3vw_-_1pt),calc(3rem_-_1pt))] font-bold leading-[1.05] tracking-tight text-white lg:whitespace-nowrap">
							Cuéntame <span className="text-[#FFC629]">qué necesitas</span>
						</h2>
						<p className="mt-4 max-w-[40ch] text-[calc(1.125rem_-_1pt)] leading-relaxed text-white/85 sm:text-[calc(1.25rem_-_1pt)]">
							Estoy aquí para ayudarte. Escríbeme y hablemos sobre tu proyecto.
						</p>
						<div className="mt-6 flex flex-col gap-4">
							<a
								href="https://wa.me/34912622712"
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-3 text-[calc(1.25rem_-_1pt)] font-semibold text-white transition-colors hover:text-[#FFC629] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC629] sm:text-[calc(1.5rem_-_1pt)]"
							>
								<WhatsAppIcon className="h-10 w-10 shrink-0" /> WhatsApp
							</a>
							<a
								href="mailto:admin@zerocode-devops.com"
								className="inline-flex min-w-0 items-center gap-3 text-[calc(1.125rem_-_1pt)] font-semibold text-white transition-colors hover:text-[#FFC629] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFC629] sm:text-[calc(1.5rem_-_1pt)]"
							>
								<Mail className="h-10 w-10 shrink-0" aria-hidden="true" />{" "}
								<span className="break-all">admin@zerocode-devops.com</span>
							</a>
						</div>
					</motion.div>

					<motion.div variants={slideInRight} initial={false}>
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									<div className="flex flex-col">
										<label htmlFor="name" className="sr-only">
											{t("contact.form.name")}
										</label>
										<input
											id="name"
											type="text"
											className={inputClass}
											placeholder="Nombre *"
											autoComplete="name"
											maxLength={120}
											{...register("name")}
											aria-invalid={errors.name ? "true" : "false"}
											aria-describedby={errors.name ? "name-error" : undefined}
											required
										/>
										{errors.name && (
											<p
												id="name-error"
												className="mt-2 text-[calc(0.875rem_-_1pt)] font-medium text-red-700"
												role="alert"
											>
												{errors.name.message}
											</p>
										)}
									</div>

									<div className="flex flex-col">
										<label htmlFor="email" className="sr-only">
											{t("contact.form.email")}
										</label>
										<input
											id="email"
											type="email"
											className={inputClass}
											placeholder="Email *"
											autoComplete="email"
											maxLength={254}
											{...register("email")}
											aria-invalid={errors.email ? "true" : "false"}
											aria-describedby={
												errors.email ? "email-error" : undefined
											}
											required
										/>
										{errors.email && (
											<p
												id="email-error"
												className="mt-2 text-[calc(0.875rem_-_1pt)] font-medium text-red-700"
												role="alert"
											>
												{errors.email.message}
											</p>
										)}
									</div>
								</div>

								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									<div className="flex flex-col">
										<label htmlFor="subject" className="sr-only">
											{t("contact.form.subject")}
										</label>
										<input
											id="subject"
											type="text"
											className={inputClass}
											placeholder="Asunto *"
											autoComplete="off"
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
												className="mt-2 text-[calc(0.875rem_-_1pt)] font-medium text-red-700"
												role="alert"
											>
												{errors.subject.message}
											</p>
										)}
									</div>
									<div className="flex flex-col">
										<label htmlFor="budget" className="sr-only">
											Presupuesto (opcional)
										</label>
										<input
											id="budget"
											type="text"
											className={inputClass}
											placeholder="Presupuesto (opcional)"
											autoComplete="off"
											maxLength={80}
											{...register("budget")}
										/>
									</div>
								</div>

								<div className="flex flex-col">
									<label htmlFor="message" className="sr-only">
										{t("contact.form.message")}
									</label>
									<textarea
										id="message"
										className={`${inputClass} h-[88px] resize-y`}
										placeholder="Mensaje *"
										autoComplete="off"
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
											className="mt-2 text-[calc(0.875rem_-_1pt)] font-medium text-red-700"
											role="alert"
										>
											{errors.message.message}
										</p>
									)}
								</div>
								<label className="flex items-start gap-2 text-[calc(0.875rem_-_1pt)] text-white/90">
									<input
										type="checkbox"
										className="mt-1 h-4 w-4 shrink-0 accent-[#E50924] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629]"
										{...register("privacyAccepted")}
										aria-invalid={errors.privacyAccepted ? "true" : "false"}
										aria-describedby={
											errors.privacyAccepted ? "privacy-error" : undefined
										}
									/>
									<span>
										Acepto la{" "}
										<a
											className="font-semibold text-[#FFC629] underline underline-offset-2"
											href="/politica-de-privacidad"
										>
											política de privacidad
										</a>{" "}
										*
									</span>
								</label>
								{errors.privacyAccepted && (
									<p
										id="privacy-error"
									className="text-[calc(0.875rem_-_1pt)] font-medium text-[#FFC629]"
										role="alert"
									>
										{errors.privacyAccepted.message}
									</p>
								)}

								{captchaSiteKey && captchaRequested ? (
									<RecaptchaV2
										ref={captchaRef}
										siteKey={captchaSiteKey}
										onTokenChange={handleCaptchaTokenChange}
										onError={handleCaptchaError}
									/>
								) : !captchaSiteKey ? (
									<div
										className="space-y-3 rounded-xl border border-[#FFC629]/45 bg-[#07182D] p-4 text-[calc(0.875rem_-_1pt)] text-[#F7F2E9]"
										role="status"
									>
										<p className="font-semibold text-[#FFC629]">
											El envío del formulario está pendiente de configurar la
											protección antispam.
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
								) : null}

								<Magnetic strength={0.18} className="w-full">
									<button
										type="submit"
										disabled={!captchaSiteKey || status === "loading"}
										className="mt-1 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-[#E50924] px-6 text-[calc(1rem_-_1pt)] font-semibold text-white transition-colors hover:bg-[#C90820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC629] disabled:cursor-not-allowed disabled:opacity-50"
									>
										<span>
											{status === "loading"
												? t("contact.form.sending")
												: captchaSiteKey
													? "Enviar mensaje"
													: "Formulario no disponible"}
										</span>
										<Mail className="h-4 w-4" aria-hidden="true" />
									</button>
								</Magnetic>

								<AnimatePresence mode="wait">
									{status === "success" && (
										<motion.div
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -10 }}
											role="status"
											className="mt-4 flex items-center gap-2 rounded-lg border border-green-300/30 bg-green-500/10 p-4 text-white"
										>
											<CheckCircle className="h-5 w-5 shrink-0" />
										<p className="text-[calc(0.875rem_-_1pt)] font-medium">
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
											className="mt-4 flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-500/10 p-4 text-white"
										>
											<AlertCircle className="h-5 w-5 shrink-0" />
										<div className="text-[calc(0.875rem_-_1pt)] font-medium">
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
				</div>
			</div>
		</section>
	);
}
