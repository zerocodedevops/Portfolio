(() => {
  const storageKey = "zerocode:demo-origin";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function demoId(path) {
    return path.match(/^\/proyectos\/([a-z0-9-]+)(?:\.html)?(?:\/|$)/)?.[1];
  }

  function getOrigin() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      return null;
    }
  }

  function sameTabClick(event, link) {
    return link && !event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  function returnToPortfolio(event) {
    const id = demoId(location.pathname);
    if (!id) return;
    const target = `/#demo-${id}`;
    const origin = getOrigin();
    const nav = window.navigation;
    const entry = nav?.entries().find(({ key }) => key === origin?.key);
    event.preventDefault();
    if (origin?.id === id && entry && entry.index < nav.currentEntry.index) {
      nav.traverseTo(entry.key).finished.catch(() => location.assign(target));
    } else {
      location.assign(target);
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element &&
      event.target.closest('[data-demo-entry], [data-demo-external], .zc-demo-return, a[href="/#projects"]');
    if (!sameTabClick(event, link)) return;
    if (link.matches('.zc-demo-return, a[href="/#projects"]')) {
      returnToPortfolio(event);
      return;
    }
    const image = (link.closest("article") ?? link).querySelector("[data-demo-art]");
    if (link.hasAttribute("data-demo-external")) {
      if (!reducedMotion.matches) {
        image?.animate([
          { transform: getComputedStyle(image).transform },
          { transform: "scale(1.13)", offset: 0.4 },
          { transform: "scale(1.055)" },
        ], { duration: 440, easing: "cubic-bezier(.22, .72, .24, 1)" });
      }
      return;
    }

    const id = demoId(new URL(link.href).pathname);
    if (!image || !id) return;

    const { left, top, width, height } = image.getBoundingClientRect();
    const origin = {
      id,
      image: image.currentSrc || image.src,
      crop: getComputedStyle(image).objectPosition,
      left, top, width, height,
      viewportWidth: innerWidth,
      viewportHeight: innerHeight,
      scrollY: window.scrollY,
      key: window.navigation?.currentEntry?.key,
    };
    history.replaceState({ ...history.state, zeroCodeDemoOrigin: origin }, "");
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(origin));
    } catch {
      // The links still work when browser storage is disabled.
    }
  });

  function setSnapshot(transition, origin, isCard, type) {
    const url = new URL(origin.image, location.origin);
    if (url.origin !== location.origin ||
      !url.pathname.startsWith("/assets/projects/thumbnails/")) {
      transition.skipTransition();
      return;
    }

    transition.types?.add(type);
    const snapshot = document.createElement("div");
    snapshot.className = "zc-demo-snapshot";
    snapshot.setAttribute("aria-hidden", "true");
    snapshot.style.backgroundImage = `url("${url.href}")`;
    snapshot.style.backgroundPosition = origin.crop;
    if (isCard) {
      const card = document.getElementById(`demo-${origin.id}`)?.querySelector("[data-demo-art]");
      if (!card && (origin.viewportWidth !== innerWidth || origin.viewportHeight !== innerHeight)) {
        transition.skipTransition();
        return;
      }
      const position = card?.getBoundingClientRect();
      const visible = position && position.bottom > 0 && position.top < innerHeight;
      const { left, top, width, height } = visible ? position : origin;
      Object.assign(snapshot.style, {
        inset: "auto",
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: "10px",
      });
    }
    document.documentElement.append(snapshot);
    transition.finished.then(() => snapshot.remove(), () => snapshot.remove());
  }

  function animateNavigation(transition, activation, isIncoming) {
    if (!transition) return;
    const origin = getOrigin();
    const from = activation?.from?.url && new URL(activation.from.url);
    const to = activation?.entry?.url && new URL(activation.entry.url);
    const enters = origin && from?.pathname === "/" && to && demoId(to.pathname) === origin.id &&
      origin.key === activation.from.key;
    const returns = origin && from && demoId(from.pathname) === origin.id &&
      to?.pathname === "/" && origin.key === activation.entry.key;

    if (reducedMotion.matches || (!enters && !returns)) {
      transition.skipTransition();
      return;
    }

    setSnapshot(transition, origin, enters ? !isIncoming : isIncoming, enters ? "zc-enter" : "zc-return");
  }

  window.addEventListener("pageswap", (event) => {
    animateNavigation(event.viewTransition, event.activation, false);
  });
  window.addEventListener("pagereveal", (event) => {
    animateNavigation(event.viewTransition, window.navigation?.activation, true);
  });

  function syncReturnLink() {
    const id = demoId(location.pathname);
    const existing = document.querySelector(".zc-demo-return");
    if (!id) {
      existing?.remove();
      return;
    }
    const link = existing ?? document.createElement("a");
    link.className = "zc-demo-return";
    link.href = `/#demo-${id}`;
    if (existing) return;
    link.textContent = "← Volver al portfolio";
    document.body.append(link);

    const origin = getOrigin();
    if (origin?.id === id && !reducedMotion.matches) {
      new Image().src = origin.image;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncReturnLink();
    if (window.navigation) window.navigation.addEventListener("currententrychange", syncReturnLink);
    else window.addEventListener("popstate", syncReturnLink);
  });
})();
