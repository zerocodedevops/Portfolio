
document.querySelectorAll("[data-async-fonts]").forEach((fontStylesheet) => {
	const enableFonts = () => {
		fontStylesheet.media = "all";
	};

	const stylesheetAlreadyLoaded = performance
		.getEntriesByName(fontStylesheet.href)
		.some((entry) => entry.responseEnd > 0);

	if (stylesheetAlreadyLoaded) {
		enableFonts();
	} else {
		fontStylesheet.addEventListener("load", enableFonts, { once: true });
	}
});
