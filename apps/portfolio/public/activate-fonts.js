const fontStylesheet = document.querySelector("[data-async-fonts]");

if (fontStylesheet) {
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			fontStylesheet.media = "all";
		});
	});
}
