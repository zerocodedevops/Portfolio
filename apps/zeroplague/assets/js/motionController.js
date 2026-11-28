/** Motion runtime for the static ZeroPlague pages. */
const initializeMotion = (doc, win, { THREE, gsap, ScrollTrigger, navigator: nav = win.navigator } = {}) => {
  if (win.__zpMotionInit) return;
  win.__zpMotionInit = true;

  const prefersReduced = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = win.matchMedia("(pointer: fine)").matches;

  const initHero3D = () => {
    const canvas = doc.getElementById("hero-particles");
    if (!canvas || prefersReduced || nav.connection?.saveData || !THREE) return;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
      camera.position.z = 5;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(win.devicePixelRatio, 2));
      renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

      const count = win.innerWidth < 768 ? 450 : 1100;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 14;
        positions[i + 1] = (Math.random() - 0.5) * 9;
        positions[i + 2] = (Math.random() - 0.5) * 8;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({
        color: 0x34d399,
        size: 0.045,
        transparent: true,
        opacity: 0.78,
      });
      const points = new THREE.Points(geometry, material);
      scene.add(points);

      let mouseX = 0;
      let mouseY = 0;
      win.addEventListener("mousemove", (event) => {
        mouseX = (event.clientX / win.innerWidth - 0.5) * 0.8;
        mouseY = (event.clientY / win.innerHeight - 0.5) * 0.8;
      }, { passive: true });

      win.addEventListener("resize", () => {
        camera.aspect = canvas.offsetWidth / canvas.offsetHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
      }, { passive: true });

      const animate = () => {
        points.rotation.y += 0.0009;
        points.rotation.x += 0.0004;
        camera.position.x += (mouseX - camera.position.x) * 0.04;
        camera.position.y += (-mouseY - camera.position.y) * 0.04;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
        win.requestAnimationFrame(animate);
      };
      win.requestAnimationFrame(animate);
    } catch {
      // If WebGL initialization fails, the decorative hero remains static.
    }
  };

  const initCursorEffects = () => {
    if (!isFinePointer || prefersReduced) return;

    const heroSection = doc.getElementById("hero-section");
    const spotlight = doc.getElementById("hero-spotlight");
    const parallaxLayers = doc.querySelectorAll("[data-parallax-depth]");

    if (heroSection && (spotlight || parallaxLayers.length)) {
      heroSection.addEventListener("mousemove", (event) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;

        if (spotlight) {
          spotlight.style.background = `radial-gradient(680px circle at ${event.clientX - rect.left}px ${event.clientY - rect.top}px, rgba(16, 185, 129, 0.22), transparent 65%)`;
        }
        parallaxLayers.forEach((layer) => {
          const depth = Number.parseFloat(layer.dataset.parallaxDepth || "0.02");
          layer.style.transform = `translate3d(${nx * depth * 140}px, ${ny * depth * 140}px, 0)`;
        });
      });
    }

    doc.querySelectorAll("[data-magnetic]").forEach((button) => {
      button.addEventListener("mousemove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
        button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      button.addEventListener("mouseleave", () => {
        button.style.transform = "translate3d(0, 0, 0)";
      });
    });

    doc.querySelectorAll("[data-tilt-img]").forEach((wrap) => {
      wrap.addEventListener("mousemove", (event) => {
        const rect = wrap.getBoundingClientRect();
        const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
        const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
        wrap.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      wrap.addEventListener("mouseleave", () => {
        wrap.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      });
    });
  };

  const initServiceShowcase = () => {
    const serviceTriggers = doc.querySelectorAll("[data-service-img]");
    const servicePreview = doc.getElementById("service-showcase-img");
    const serviceCaption = doc.getElementById("service-showcase-caption");
    if (!serviceTriggers.length || !servicePreview) return;

    serviceTriggers.forEach((item) => {
      const activate = () => {
        const src = item.dataset.serviceImg;
        const caption = item.dataset.serviceCaption || "";
        if (src && servicePreview.getAttribute("src") !== src) {
          servicePreview.setAttribute("src", src);
          if (serviceCaption) serviceCaption.textContent = caption;
        }
        serviceTriggers.forEach((trigger) => trigger.classList.remove("border-bio-emerald", "bg-forest/80"));
        item.classList.add("border-bio-emerald", "bg-forest/80");
      };
      item.addEventListener("mouseenter", activate);
      item.addEventListener("focusin", activate);
    });
  };

  const initScrollAnimations = () => {
    if (prefersReduced || !gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const progressBar = doc.createElement("div");
    progressBar.id = "gsap-progress-bar";
    progressBar.style.cssText =
      "position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#10B981,#34D399);width:0%;z-index:9999;pointer-events:none;";
    doc.body.appendChild(progressBar);
    gsap.to(progressBar, {
      width: "100%",
      ease: "none",
      scrollTrigger: { trigger: doc.body, start: "top top", end: "bottom bottom", scrub: 0.25 },
    });
    gsap.from("[data-hero-stagger]", {
      y: 34, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", clearProps: "transform",
    });

    gsap.utils.toArray("[data-mask-reveal]").forEach((element) => {
      gsap.fromTo(element, { clipPath: "inset(14% 0% 14% 0%)", opacity: 0.4 }, {
        clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.05, ease: "power3.out",
        scrollTrigger: { trigger: element, start: "top 85%", once: true },
      });
    });
    gsap.utils.toArray("[data-cinematic-zoom]").forEach((image) => {
      gsap.fromTo(image, { scale: 1.16 }, {
        scale: 1, ease: "none", scrollTrigger: { trigger: image, start: "top bottom", end: "bottom top", scrub: 0.5 },
      });
    });
    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      gsap.from(element, {
        y: 28, opacity: 0, duration: 0.8, ease: "power2.out", clearProps: "transform",
        scrollTrigger: { trigger: element, start: "top 88%", once: true },
      });
    });

    const methodLine = doc.getElementById("methodology-progress-line");
    const methodSection = doc.getElementById("pilares");
    if (methodLine && methodSection) {
      gsap.fromTo(methodLine, { scaleY: 0 }, {
        scaleY: 1, transformOrigin: "top center", ease: "none",
        scrollTrigger: { trigger: methodSection, start: "top 65%", end: "bottom 75%", scrub: 0.4 },
      });
    }
  };

  initHero3D();
  initCursorEffects();
  initServiceShowcase();
  initScrollAnimations();
};

if (typeof window !== "undefined") window.ZeroPlagueMotion = { initialize: initializeMotion };
if (typeof module !== "undefined" && module.exports) module.exports = { initializeMotion };
