class Footer extends HTMLElement {
	FOOTER_TEXT = "© 2026 CodingFactoryL - Alle Rechte vorbehalten";

	async connectedCallback() {
		const footer = document.createElement("footer");
		const copyright = document.createElement("span");
		const nav = document.createElement("nav");

		copyright.textContent = this.FOOTER_TEXT;
		nav.setAttribute("aria-label", "Rechtliche Informationen");
		nav.style.display = "flex";
		nav.style.flexWrap = "wrap";
		nav.style.justifyContent = "center";
		nav.style.gap = "16px";

		for (const [label, page] of [
			["Impressum", "impressum.html"],
			["Nutzungsbedingungen", "tos.html"],
			["SLA", "sla.html"],
			["Datenschutz", "datenschutz.html"],
		]) {
			const link = document.createElement("a");
			link.textContent = label;
			link.href = new URL(`/${page}`, window.location.origin).href;
			link.style.color = "inherit";
			link.style.textDecoration = "underline";
			nav.appendChild(link);
		}

		footer.append(copyright, nav);
		footer.style.display = "grid";
		footer.style.justifyItems = "center";
		footer.style.gap = "12px";
		footer.style.textAlign = "center";
		footer.style.padding = "20px";
		footer.style.marginTop = "60px";
		footer.style.color = "#aaa";

		this.appendChild(footer);
	}
}

customElements.define("custom-footer", Footer);
