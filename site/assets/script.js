/* PT Bumilang Tanjung Nusantara — interaksi website statis */
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "6289627231262";

  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }

    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.setAttribute("aria-hidden", "true");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    field.style.top = "0";
    document.body.appendChild(field);
    field.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      field.remove();
    }
    return copied;
  };

  const initialiseYear = () => {
    document.querySelectorAll("[data-current-year]").forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });
  };

  const initialiseCopyButtons = () => {
    document.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", async () => {
        const value = button.getAttribute("data-copy");
        const feedback = document.getElementById("copyFeedback");
        if (!value) return;

        try {
          const copied = await copyText(value);
          if (feedback) {
            feedback.textContent = copied
              ? "Nomor WhatsApp berhasil disalin."
              : "Penyalinan otomatis tidak tersedia. Silakan salin nomor secara manual.";
          }
        } catch (_error) {
          if (feedback) {
            feedback.textContent = "Penyalinan otomatis tidak tersedia. Silakan salin nomor secara manual.";
          }
        }
      });
    });
  };

  const initialiseWhatsAppForm = () => {
    const form = document.getElementById("whatsappContactForm");
    if (!form) return;

    const status = document.getElementById("contactFormStatus");
    const fallback = document.getElementById("whatsappFallback");
    const nameField = document.getElementById("contactName");
    const messageField = document.getElementById("contactMessage");

    [nameField, messageField].forEach((field) => {
      field.addEventListener("input", () => field.setCustomValidity(""));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameField.value.trim();
      const message = messageField.value.trim();
      nameField.setCustomValidity(name.length < 2 ? "Masukkan nama minimal dua karakter." : "");
      messageField.setCustomValidity(message.length < 10 ? "Masukkan pesan minimal sepuluh karakter." : "");
      if (!form.reportValidity()) return;

      const organisation = form.elements.organization.value.trim();
      const topic = form.elements.topic.value;

      const lines = [
        "Halo PT Bumilang Tanjung Nusantara, saya ingin menghubungi perusahaan.",
        `Nama: ${name}`,
        organisation ? `Organisasi/Perusahaan: ${organisation}` : "",
        `Topik: ${topic}`,
        "Pesan:",
        message
      ].filter(Boolean);

      const whatsappUrl =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;

      if (fallback) {
        fallback.href = whatsappUrl;
        fallback.hidden = false;
      }

      // Dipanggil langsung dari aksi submit pengguna untuk menghindari popup otomatis.
      const whatsappWindow = window.open(whatsappUrl, "_blank");
      if (whatsappWindow) {
        whatsappWindow.opener = null;
        if (status) {
          status.textContent =
            "WhatsApp dibuka dengan pesan yang sudah disiapkan. Periksa kembali isi pesan sebelum mengirim.";
        }
      } else if (status) {
        status.textContent =
          "Gunakan tautan di bawah jika WhatsApp belum terbuka.";
      }
    });
    form.hidden = false;
  };

  const initialiseNavigationFallback = () => {
    const navigation = document.getElementById("mainNavigation");
    const toggler = document.querySelector(".navbar-toggler");
    if (!navigation || !toggler) return;

    const collapse = window.bootstrap?.Collapse.getOrCreateInstance(navigation, { toggle: false });
    const isMobile = window.matchMedia("(max-width: 991.98px)");

    const setFallbackState = (open) => {
      navigation.classList.toggle("show", open);
      toggler.setAttribute("aria-expanded", String(open));
    };

    const closeMenu = () => {
      if (collapse) {
        collapse.hide();
      } else {
        setFallbackState(false);
      }
    };

    if (!collapse) {
      toggler.addEventListener("click", () => setFallbackState(!navigation.classList.contains("show")));
    }

    navigation.addEventListener("click", (event) => {
      if (isMobile.matches && event.target.closest("a.nav-link")) closeMenu();
    });

    toggler.closest("nav").addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !isMobile.matches || !navigation.classList.contains("show")) return;
      event.preventDefault();
      closeMenu();
      toggler.focus();
    });

    document.body.classList.add("navigation-ready");
  };

  const initialisePortfolio = () => {
    const grid = document.getElementById("portfolioGrid");
    const emptyState = document.getElementById("portfolioEmpty");
    const dialog = document.getElementById("projectDialog");
    if (!grid || !emptyState || !dialog) return;

    const projects = Array.isArray(window.BUMILANG_PROJECTS)
      ? window.BUMILANG_PROJECTS
      : [];

    const titleElement = document.getElementById("projectDialogTitle");
    const metaElement = document.getElementById("projectDialogMeta");
    const summaryElement = document.getElementById("projectDialogSummary");
    const mainImage = document.getElementById("projectDialogImage");
    const captionElement = document.getElementById("projectDialogCaption");
    const imageLink = document.getElementById("projectDialogImageLink");
    const imageStatus = document.getElementById("projectDialogImageStatus");
    const thumbnails = document.getElementById("projectDialogThumbnails");
    const factsElement = document.getElementById("projectDialogFacts");
    const closeButton = document.getElementById("projectDialogClose");

    let lastTrigger = null;

    const closeDialog = () => {
      if (typeof dialog.close === "function" && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
        dialog.classList.remove("is-open");
        document.body.classList.remove("dialog-open");
        lastTrigger?.focus();
      }
    };

    const setMainImage = (item, activeButton) => {
      if (!mainImage) return;
      mainImage.hidden = false;
      imageStatus.textContent = "";
      imageLink.hidden = true;
      imageLink.setAttribute("href", "#projectDialogImage");

      const showImage = () => {
        mainImage.hidden = false;
        imageStatus.textContent = "";
        imageLink.href = mainImage.currentSrc;
        imageLink.hidden = false;
      };
      const showImageError = () => {
        mainImage.hidden = true;
        imageStatus.textContent = "Foto ini belum dapat dimuat.";
      };

      mainImage.onload = showImage;
      mainImage.onerror = showImageError;
      mainImage.alt = item.alt || "Dokumentasi pekerjaan";
      captionElement.textContent = item.caption || "";
      mainImage.src = item.src;
      if (mainImage.complete && mainImage.naturalWidth > 0) showImage();

      thumbnails?.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === activeButton));
      });
    };

    const openProject = (project, trigger) => {
      lastTrigger = trigger;
      if (titleElement) titleElement.textContent = project.title || "Detail pekerjaan";
      if (metaElement) {
        metaElement.textContent = [project.category, project.year, project.location]
          .filter(Boolean)
          .join(" · ");
      }
      if (summaryElement) summaryElement.textContent = project.summary || "";

      const suppliedImages = Array.isArray(project.images)
        ? project.images.filter((item) => item && typeof item.src === "string" && item.src.trim())
        : [];
      const images = suppliedImages.length
        ? suppliedImages
        : [{ src: project.cover, alt: project.coverAlt || project.title, caption: "" }];

      if (thumbnails) {
        thumbnails.replaceChildren();
        images.forEach((item, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("aria-label", `Tampilkan dokumentasi ${index + 1}`);
          button.setAttribute("aria-pressed", String(index === 0));

          const image = document.createElement("img");
          image.src = item.thumbnail || item.src;
          image.alt = "";
          image.loading = "lazy";
          image.decoding = "async";
          image.onerror = () => { button.textContent = String(index + 1); };
          button.appendChild(image);

          button.addEventListener("click", () => setMainImage(item, button));
          thumbnails.appendChild(button);
        });
      }

      if (images[0]) setMainImage(images[0], thumbnails?.querySelector("button"));

      if (factsElement) {
        factsElement.replaceChildren();
        const facts = [
          ["Tahun", project.year],
          ["Lokasi", project.location],
          ["Mitra", project.client],
          ["Ruang lingkup", project.scope],
          ["Peran", project.role],
          ["Hasil pekerjaan", project.result]
        ];

        facts.forEach(([label, value]) => {
          if (!value) return;
          const row = document.createElement("div");
          const term = document.createElement("dt");
          const description = document.createElement("dd");
          term.textContent = label;
          description.textContent = value;
          row.append(term, description);
          factsElement.appendChild(row);
        });
      }

      document.body.classList.add("dialog-open");
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
        closeButton?.focus();
      } else {
        dialog.setAttribute("open", "");
        dialog.classList.add("is-open");
        closeButton?.focus();
      }
      dialog.querySelector(".project-dialog__panel").scrollTop = 0;
    };

    const validProjects = projects.filter((project) =>
      project &&
      typeof project.title === "string" &&
      typeof project.summary === "string" &&
      typeof project.cover === "string" &&
      project.title.trim() &&
      project.cover.trim()
    );

    if (!validProjects.length) {
      grid.hidden = true;
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    grid.hidden = false;

    validProjects.forEach((project) => {
      const article = document.createElement("article");
      article.className = "project-card";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "project-card__trigger";
      trigger.setAttribute("aria-haspopup", "dialog");

      const media = document.createElement("span");
      media.className = "project-card__media";

      const image = document.createElement("img");
      image.src = project.cover;
      image.alt = project.coverAlt || project.title;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => { media.hidden = true; }, { once: true });
      media.appendChild(image);

      const body = document.createElement("span");
      body.className = "project-card__body";

      const meta = document.createElement("span");
      meta.className = "project-card__meta";
      meta.textContent = [project.category, project.year].filter(Boolean).join(" · ");

      const heading = document.createElement("span");
      heading.className = "project-card__title";
      heading.id = `project-title-${grid.childElementCount + 1}`;
      trigger.setAttribute("aria-labelledby", heading.id);
      heading.textContent = project.title;

      const summary = document.createElement("span");
      summary.className = "project-card__summary";
      summary.textContent = project.summary;

      const action = document.createElement("span");
      action.className = "project-card__action";
      action.textContent = "Lihat detail dan dokumentasi";

      body.append(meta, heading, summary, action);
      trigger.append(media, body);
      trigger.addEventListener("click", () => openProject(project, trigger));
      article.appendChild(trigger);
      grid.appendChild(article);
    });

    closeButton?.addEventListener("click", closeDialog);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      lastTrigger?.focus();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && typeof dialog.showModal !== "function") {
        event.preventDefault();
        closeDialog();
      }
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    initialiseYear();
    initialiseCopyButtons();
    initialiseWhatsAppForm();
    initialiseNavigationFallback();
    initialisePortfolio();
  });
})();
