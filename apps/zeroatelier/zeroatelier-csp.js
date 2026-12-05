const projectDetails = [
  {
    title: "Camiseta Oficial Selección Española",
    category: "camisetas",
    description:
      "Montaje integral de camiseta firmada con sistema reversible sin adhesivos. Caja vitrina de 6 cm de profundidad en madera lacada en negro mate, doble passe-partout libre de ácido con remate perimetral rojo y cristal óptico antirreflejante.",
  },
  {
    title: "Pintura Abstracta Contemporánea",
    category: "arte",
    description:
      "Lienzo de 120x90 cm montado en caja americana con perfil en L de roble macizo acabado al aceite natural. La pieza flota con un huelgo perimetral de 12 mm que acentúa la volumetría del empaste.",
  },
  {
    title: "Retrato Familiar Histórico (1928)",
    category: "fotografia",
    description:
      "Restauración del soporte y montaje de conservación con passe-partout 100% algodón calidad museo de 8 cm. Moldura artesanal con pan de oro al agua patinado y cristal UV 99%.",
  },
  {
    title: "Trofeo y Dorsal Maratón",
    category: "deporte",
    description:
      "Caja tridimensional con base tapizada en lino natural. La medalla cuelga sin tensionar la cinta y el dorsal queda preservado sin adhesivos destructivos.",
  },
];

const mouldings = {
  "Roble Natural": ["roble", "#b5885c", "24px solid #b5885c", "Madera de Roble Natural"],
  "Wengué Oscuro": ["wengue", "#2d221e", "24px solid #2d221e", "Madera Oscura Wengué"],
  "Negro Mate": ["negro", "#121212", "20px solid #121212", "Negro Mate Contemporáneo"],
  "Aluminio Cepillado": ["aluminio", "#8a8d8f", "14px solid #8a8d8f", "Aluminio Cepillado"],
  "Dorado Envejecido": ["dorado", "#c2a15d", "26px solid #c2a15d", "Dorado Sutil Envejecido"],
  "Blanco Marfil": ["blanco", "#ece8e1", "22px solid #ece8e1", "Blanco Marfil Minimal"],
};

const passepartouts = {
  Marfil: ["#fbf9f5", "Blanco Marfil"],
  Crema: ["#ece3d4", "Crema Cálido"],
  Negro: ["#1e1e1e", "Negro Carbón"],
  Gris: ["#d8d4cd", "Gris Piedra"],
};

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("button, a") : null;
  if (!target) return;

  if (target.matches(".gallery-btn")) {
    const categories = {
      Todo: "todo",
      Arte: "arte",
      Camisetas: "camisetas",
      Fotografía: "fotografia",
      Deporte: "deporte",
      Espejos: "espejos",
      Objetos: "objetos",
    };
    window.filterGallery(categories[target.textContent.trim()], target);
    return;
  }

  if (target.textContent.trim() === "Ver detalle") {
    const buttons = [...document.querySelectorAll(".gallery-item .gallery-action-overlay button")];
    const project = projectDetails[buttons.indexOf(target)];
    if (project) window.openProjectModal(project.title, project.category, project.description);
    return;
  }

  if (target.matches(".moulding-opt")) {
    const name = target.textContent.trim();
    const values = mouldings[name];
    if (values) window.setMoulding(...values, target);
    return;
  }

  if (target.matches(".pp-opt")) {
    const name = target.textContent.trim();
    const values = passepartouts[name];
    if (values) window.setPassepartout(...values, target);
    return;
  }

  if (target.closest("#project-modal") && (target.textContent.trim() === "Cerrar" || target.querySelector(".material-symbols-outlined"))) {
    window.closeProjectModal();
    return;
  }

  if (target.closest("#project-modal") && target.textContent.includes("Quiero algo similar")) {
    event.preventDefault();
    window.applyProjectToQuote();
    window.closeProjectModal();
    document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (target.textContent.includes("Pedir presupuesto con estas opciones")) {
    window.transferCustomConfigToForm();
  }
});

document.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.name !== "glass" || !input.checked) return;
  const names = {
    standard: "Cristal óptico estándar",
    "anti-reflejo": "Antirreflejante de alta definición",
    museo: "Protección UV 99% Grado Museo",
  };
  window.setGlass(input.value, names[input.value]);
});

document.getElementById("quote-form")?.addEventListener("submit", (event) => {
  window.handleQuoteSubmit(event);
});
