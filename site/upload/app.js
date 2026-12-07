(() => {
  'use strict';
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/upload/sw.js").catch(() => {}));

  const cfg = window.MILA_SUPABASE_CONFIG || {};
  const loginPanel = document.getElementById("login");
  const uploaderPanel = document.getElementById("uploader");
  const destinationPanel = document.getElementById("destination-panel");
  const loginForm = document.getElementById("login-form");
  const loginMessage = document.getElementById("login-message");
  const uploadMessage = document.getElementById("upload-message");
  const fileInput = document.getElementById("files");
  const preview = document.getElementById("preview");
  const uploadButton = document.getElementById("upload-button");
  const destinationChoices = Array.from(document.querySelectorAll('input[name="upload-destination"]'));
  const destination = {
    get value() {
      return document.querySelector('input[name="upload-destination"]:checked')?.value || "public";
    }
  };
  const destinationNote = document.getElementById("destination-note");
  const blogOptions = document.getElementById("blog-options");
  const darkRomanceOptions = document.getElementById("dark-romance-options");
  const siteImagesOptions = document.getElementById("site-images-options");
  const darkRomanceAudioOptions = document.getElementById("dark-romance-audio-options");
  const iplTask2Options = document.getElementById("ipl-task2-options");
  const iplTask2Idea = document.getElementById("ipl-task2-idea");
  const iplTask2Title = document.getElementById("ipl-task2-title");
  const darkRomanceAudioDay = document.getElementById("dark-romance-audio-day");
  const darkRomanceAudioTitle = document.getElementById("dark-romance-audio-title");
  const siteImageSlot = document.getElementById("site-image-slot");
  const siteImageCurrentPreview = document.getElementById("site-image-current-preview");
  const darkRomanceDay = document.getElementById("dark-romance-day");
  const darkRomancePosition = document.getElementById("dark-romance-position");
  const darkRomanceTitle = document.getElementById("dark-romance-title");
  const darkRomanceAlt = document.getElementById("dark-romance-alt");
  const darkRomanceNewNumber = document.getElementById("dark-romance-new-number");
  const darkRomanceNewTitle = document.getElementById("dark-romance-new-title");
  const darkRomanceNewExcerpt = document.getElementById("dark-romance-new-excerpt");
  const darkRomanceCreateButton = document.getElementById("dark-romance-create-day");
  const darkRomanceCreateMessage = document.getElementById("dark-romance-create-message");
  let darkRomanceDays = [];
  let darkRomanceDaysLoaded = false;
  const darkRomanceNote = document.getElementById("dark-romance-note");
  const blogPostSelect = document.getElementById("blog-post-select");
  const blogPostStatus = document.getElementById("blog-post-status");
  const blogImageKind = document.getElementById("blog-image-kind");
  const blogAltText = document.getElementById("blog-alt-text");
  const fileSelectionHint = document.getElementById("file-selection-hint");
  const blogNote = document.getElementById("blog-note");
  const logoutButton = document.getElementById("logout");

  const bolognesePostSlug = "einfache-bolognese-rezept";
  const bologneseAltTexts = {
    cover: "Mila steht in ihrer Küche mit einer Tomate in der Hand. Vor ihr liegen Hackfleisch, Karotten, Knoblauch, passierte Tomaten, Tomatenmark und Kräuter für ihre einfache Bolognese.",
    inline: [
      "Mila brät krümeliges Hackfleisch in einem großen Topf an. Daneben stehen vorbereitete Karottenwürfel, gehackter Knoblauch und passierte Tomaten.",
      "Mila probiert die köchelnde Bolognese aus Hackfleisch, Karotten und Tomaten. Die Soße simmert im Topf und ist mit Kräutern gewürzt.",
      "Mila serviert die fertige Bolognese mit Spaghetti, Parmesan und frischem Basilikum auf einem Teller."
    ]
  };

  function automaticAltText(file, post) {
    const stem = String(file?.name || "").replace(/\.[^.]+$/, "");
    const marker = stem.match(/--alt--(.+)$/i);
    let description = "";

    if (marker?.[1]) {
      // Mila-generated files carry the exact, natural-language alt text after --alt--.
      description = marker[1].replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    } else {
      // Fallback for older or externally named files: use the descriptive filename.
      description = stem
        .replace(/^\d{10,}(?:-\d+)?-/, "")
        .replace(/--alt--.*$/i, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b(?:titelbild|cover|inline|bild|foto|image|final|export|webp|jpg|jpeg|png)\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    if (!description) return `Bild zum Beitrag „${post?.title || "Mila"}“.`;
    // Preserve the exact casing of the alt-text marker; normalize fallback names gently.
    if (!marker) {
      const properNames = {
        mila: "Mila", airfryer: "Airfryer", bolognese: "Bolognese",
        spaghetti: "Spaghetti", parmesan: "Parmesan", basilikum: "Basilikum",
        hackfleisch: "Hackfleisch", mandeln: "Mandeln", weihnachtsmarkt: "Weihnachtsmarkt",
        vanille: "Vanille", vanillezucker: "Vanillezucker", tomaten: "Tomaten",
        karotten: "Karotten", kueche: "Küche", küche: "Küche"
      };
      description = description.split(" ").map((word, index) => {
        const lower = word.toLocaleLowerCase("de-DE");
        if (properNames[lower]) return properNames[lower];
        if (index === 0) return lower.charAt(0).toLocaleUpperCase("de-DE") + lower.slice(1);
        return lower;
      }).join(" ");
    }
    description = description.replace(/[.!?]+$/, "").trim().slice(0, 298);
    return description ? description + "." : `Bild zum Beitrag „${post?.title || "Mila"}“.`;
  }

  async function updateSuggestedBlogAltText() {
    const post = blogPosts.find((item) => item.id === blogPostSelect.value);
    if (!post) {
      blogAltText.value = "";
      return;
    }

    if (post.slug !== bolognesePostSlug) {
      fileInput.multiple = false;
      blogImageKind.disabled = false;
      const selectedFile = selectedFiles[0];
      blogAltText.value = selectedFile ? automaticAltText(selectedFile, post) : "";
      blogNote.textContent = selectedFile
        ? "Alt-Text wurde automatisch aus dem Bilddateinamen übernommen. Du kannst ihn bei Bedarf anpassen."
        : "Beim Auswählen eines Bildes wird der Alt-Text automatisch aus dem beschreibenden Dateinamen übernommen. Bei Mila-Bildern kommt die fertige Bildbeschreibung direkt von ChatGPT mit.";
      return;
    }

    fileInput.multiple = true;
    blogImageKind.disabled = true;

    const { data, error } = await client.from("blog_post_images")
      .select("image_kind")
      .eq("post_id", post.id);

    if (error) {
      blogNote.textContent = "Der nächste Bildschritt konnte nicht erkannt werden. Bitte Alt-Text vor dem Upload prüfen.";
      blogAltText.value = "";
      return;
    }

    const rows = data || [];
    const hasCover = rows.some((row) => row.image_kind === "cover");
    const inlineCount = rows.filter((row) => row.image_kind === "inline").length;

    if (!hasCover) {
      blogImageKind.value = "cover";
      blogAltText.value = bologneseAltTexts.cover;
      blogNote.textContent = "Du kannst alle 4 Bolognese-Bilder auf einmal auswählen. Reihenfolge: 1. Titelbild, 2. Hackfleisch anbraten, 3. Soße köcheln, 4. fertiges Gericht. Die Alt-Texte werden automatisch zugeordnet.";
    } else if (inlineCount < bologneseAltTexts.inline.length) {
      blogImageKind.value = "inline";
      blogAltText.value = bologneseAltTexts.inline[inlineCount];
      blogNote.textContent = "Mehrfachupload ist aktiv. Bitte die noch fehlenden Bilder in dieser Reihenfolge auswählen: Anbraten, Köcheln, fertige Pasta. Alt-Texte werden automatisch zugeordnet.";
    } else {
      blogImageKind.value = "inline";
      blogAltText.value = "";
      blogNote.textContent = "Alle vier vorgesehenen Bolognese-Bilder sind bereits zugeordnet.";
    }
  }

  const maxFileSize = 50 * 1024 * 1024;
  const maxIplFileSize = 150 * 1024 * 1024;
  const allowedIplTypes = new Set(["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime"]);
  const iplExtensions = new Set(["jpg","jpeg","png","webp","gif","mp4","webm","mov"]);
  function getIplMimeType(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    return file.type || ({mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif"}[ext] || "application/octet-stream");
  }
  function isIplFileAllowed(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    return (allowedIplTypes.has(file.type) || (!file.type && iplExtensions.has(ext))) && file.size <= maxIplFileSize;
  }
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  const allowedAudioTypes = new Set(["audio/mpeg", "audio/mp4", "audio/wav", "audio/x-wav", "audio/ogg", "audio/aac"]);
  let selectedFiles = [];
  let selectedPreviewUrls = [];
  let client;
  let verifiedToken = null;
  let blogPosts = [];
  let blogPostsLoaded = false;

  function message(el, text, type = "") {
    el.textContent = text;
    el.className = "message " + type;
  }
  function clearSelection() {
    selectedPreviewUrls.forEach(URL.revokeObjectURL);
    selectedPreviewUrls = [];
    selectedFiles = [];
    preview.replaceChildren();
    fileInput.value = "";
    uploadButton.disabled = true;
  }
  function showLogin(text = "Bitte mit dem freigeschalteten Administratorkonto anmelden.", type = "") {
    // Storage destination choices are admin-only and stay hidden until admin verification succeeds.
    destinationPanel.hidden = true;
    loginPanel.hidden = false;
    uploaderPanel.hidden = true;
    message(loginMessage, text, type);
  }
  function showUploader() {
    loginPanel.hidden = true;
    uploaderPanel.hidden = false;
    destinationPanel.hidden = false;
    message(loginMessage, "");
  }
  function updateDestinationNote() {
    const target = destination.value;
    const isBlog = target === "blog";
    const isDarkRomance = target === "dark-romance";
    const isSiteImages = target === "site-images";
    const isDarkRomanceAudio = target === "dark-romance-audio";
    const isIplTask2 = target === "ipl-task-2";
    blogOptions.hidden = !isBlog;
    darkRomanceOptions.hidden = !isDarkRomance;
    siteImagesOptions.hidden = !isSiteImages;
    darkRomanceAudioOptions.hidden = !isDarkRomanceAudio;
    iplTask2Options.hidden = !isIplTask2;
    fileInput.multiple = true;
    fileInput.accept = isDarkRomanceAudio ? "audio/mpeg,audio/mp4,audio/wav,audio/x-wav,audio/ogg,audio/aac,.mp3,.m4a,.wav,.ogg,.aac" : isIplTask2 ? "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov" : "image/jpeg,image/png,image/webp,image/gif";
    fileSelectionHint.textContent = isDarkRomanceAudio
      ? "Eine Audiodatei · MP3, M4A, WAV oder OGG · max. 150 MB"
      : isIplTask2
        ? "Mehrere Videos und Bilder · MP4, WebM, MOV, JPG, PNG, WebP, GIF · max. 150 MB je Datei"
        : isBlog
          ? "Bolognese: bis zu 4 Bilder auf einmal · andere Beiträge: 1 Bild · Alt-Text automatisch"
          : "Mehrere Bilder möglich · JPG, PNG, WebP, GIF · max. 50 MB pro Bild";

    if (isIplTask2) {
      destinationNote.textContent = "IPL Aufgabe 2: Videos und Bilder werden privat gespeichert und einer der fünf Content-Ideen zugeordnet.";
      uploadButton.textContent = "Dateien der IPL-Aufgabe hinzufügen";
    } else if (isBlog) {
      destinationNote.textContent = "Blog: Wähle einen Beitrag und ein Bild. Der Alt-Text wird automatisch aus der Bildbeschreibung im Dateinamen übernommen und mitgespeichert. Du kannst ihn vor dem Upload noch bearbeiten.";
      uploadButton.textContent = "Bild dem Blogbeitrag hinzufügen";
      if (selectedFiles.length > 1) {
        clearSelection();
        message(uploadMessage, "Für Blogbilder bitte jeweils ein Bild auswählen, damit jeder Alt-Text einzeln gespeichert wird.", "error");
      }
      if (!blogPostsLoaded) {
        loadBlogPosts().catch((error) => {
          blogNote.textContent = `Blogbeiträge konnten nicht geladen werden: ${error.message || "Bitte erneut anmelden."}`;
        });
      } else {
        updateSuggestedBlogAltText().catch((error) => console.warn("Alt-Text konnte nicht vorgeschlagen werden:", error));
      }
    } else if (target === "dark-romance") {
      destinationNote.textContent = "Dark Romance: Wähle einen bereits angelegten Tag aus und ordne ihm Titelbilder oder Szenen zu. Neue Tage werden in der Dark-Romance-Verwaltung angelegt.";
      uploadButton.textContent = "Bild für Dark Romance hochladen";
      fileInput.multiple = false;
      if (selectedFiles.length > 1) clearSelection();
    } else if (isDarkRomanceAudio) {
      destinationNote.textContent = "Dark Romance · Hörgeschichten: Lade die fertige Sprachaufnahme hoch und ordne sie einem Tag zu. Sie erscheint danach mit Player auf der öffentlichen Geschichtenseite.";
      uploadButton.textContent = "Hörgeschichte hochladen";
      fileInput.multiple = false;
      if (selectedFiles.length > 1) clearSelection();
      if (!darkRomanceDaysLoaded) loadDarkRomanceDays().catch(error => message(uploadMessage, "Tage konnten nicht geladen werden: " + error.message, "error"));
    } else if (isSiteImages) {
      destinationNote.textContent = "Website-Bilder: Wähle einen festen Bildplatz. Der Upload ersetzt die bisherige Datei, die auf der Website eingebunden ist.";
      uploadButton.textContent = "Website-Bild ersetzen";
      fileInput.multiple = false;
      if (selectedFiles.length > 1) clearSelection();
      updateSiteImagePreview();
    } else if (target === "private") {
      destinationNote.textContent = "Privates Archiv: Upload in den geschützten Supabase-Speicher „mila-private-vault“. Die Bilder sind nur nach Admin-Anmeldung unter /mila-k7/ sichtbar.";
      uploadButton.textContent = "Bilder privat speichern";
    } else {
      destinationNote.textContent = "Öffentliche Galerie: Upload in den öffentlichen Supabase-Speicher „portfolio-media/galerie“. Die Bilder erscheinen anschließend auf /galerie/ und sind für alle Besucher sichtbar.";
      uploadButton.textContent = "Bilder in die öffentliche Galerie hochladen";
    }
  }

  async function loadDarkRomanceDays() {
    darkRomanceDay.disabled = true;
    darkRomanceDay.replaceChildren(new Option("Tage werden geladen …", ""));
    const { data, error } = await client.from("dark_romance_days")
      .select("id,day_number,title,excerpt,status")
      .order("day_number", { ascending: true });
    if (error) throw error;
    darkRomanceDays = data || [];
    darkRomanceDay.replaceChildren(new Option(
      darkRomanceDays.length ? "Bitte Tag auswählen" : "Noch keine Tage angelegt",
      ""
    ));
    darkRomanceDays.forEach(day => {
      const state = day.status === "published" ? "veröffentlicht" : "Entwurf";
      darkRomanceDay.add(new Option("Tag " + day.day_number + " – " + day.title + " · " + state, day.id));
      darkRomanceAudioDay?.add(new Option("Tag " + day.day_number + " – " + day.title + " · " + state, day.id));
    });
    darkRomanceDay.disabled = darkRomanceDays.length === 0;
    if (darkRomanceAudioDay) darkRomanceAudioDay.disabled = darkRomanceDays.length === 0;
    darkRomanceDaysLoaded = true;
    const firstDraft = darkRomanceDays.find(day => day.status === "draft");
    if (firstDraft) darkRomanceDay.value = firstDraft.id;
    updateDarkRomanceTitle();
  }

  function updateDarkRomanceTitle() {
    const day = darkRomanceDays.find(item => item.id === darkRomanceDay.value);
    if (day && darkRomancePosition.value === "cover") darkRomanceTitle.value = "Titelbild – Tag " + day.day_number;
  }

  function blogStatusLabel(post) {
    if (post.status === "published") return "Veröffentlicht";
    if (post.status === "scheduled") return "Geplant";
    return "Entwurf";
  }

  function updateBlogPostStatus() {
    if (!blogPostStatus) return;
    const post = blogPosts.find((item) => item.id === blogPostSelect.value);
    blogPostStatus.className = "upload-status";
    if (!post) {
      blogPostStatus.textContent = "Kein Beitrag ausgewählt";
      blogPostStatus.hidden = true;
      return;
    }
    const status = post.status === "published" ? "published" : post.status === "scheduled" ? "scheduled" : "draft";
    blogPostStatus.classList.add(status);
    let label = blogStatusLabel(post);
    if (post.status === "scheduled" && post.scheduled_at) {
      const date = new Intl.DateTimeFormat("de-DE", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin"
      }).format(new Date(post.scheduled_at));
      label += " · " + date;
    }
    blogPostStatus.textContent = label;
    blogPostStatus.hidden = false;
  }

  async function loadBlogPosts() {
    if (blogPostsLoaded) return;
    blogPostSelect.disabled = true;
    blogPostSelect.replaceChildren(new Option("Blogbeiträge werden geladen …", ""));
    const { data, error } = await client.from("blog_posts")
      .select("id,title,slug,category,media_folder,status,scheduled_at,updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    blogPosts = data || [];
    blogPostSelect.replaceChildren(new Option(
      blogPosts.length ? "Bitte Blogbeitrag auswählen" : "Noch keine Blogbeiträge vorhanden",
      ""
    ));
    blogPosts.forEach((post) => {
      const status = post.status === "published" ? "published" : post.status === "scheduled" ? "scheduled" : "draft";
      let label = blogStatusLabel(post);
      if (post.status === "scheduled" && post.scheduled_at) {
        const date = new Intl.DateTimeFormat("de-DE", {
          day: "2-digit", month: "2-digit", year: "numeric",
          hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin"
        }).format(new Date(post.scheduled_at));
        label += " · " + date;
      }
      const option = new Option(`${post.title} · ${label}`, post.id);
      option.className = "blog-option-" + status;
      if (status === "draft") {
        option.style.color = "#8a5a08";
        option.style.backgroundColor = "#fff4d8";
      } else if (status === "scheduled") {
        option.style.color = "#175a98";
        option.style.backgroundColor = "#e8f4ff";
      } else {
        option.style.color = "#176b43";
        option.style.backgroundColor = "#e7f7ed";
      }
      blogPostSelect.add(option);
    });
    const recipePosts = blogPosts.filter((post) => post.category === "Rezepte");
    if (recipePosts.length === 1) blogPostSelect.value = recipePosts[0].id;
    else if (blogPosts.length === 1) blogPostSelect.value = blogPosts[0].id;
    blogPostSelect.disabled = blogPosts.length === 0;
    blogPostsLoaded = true;
    blogNote.textContent = blogPosts.length
      ? "Blogbilder werden im Bucket „mila-blog-media“ gespeichert. Alt-Texte werden bei der Bildauswahl automatisch übernommen. Für Bolognese bleibt der vorbereitete Mehrfachupload aktiv."
      : "Es gibt noch keine gespeicherten Blogbeiträge. Lege zuerst in der Blogverwaltung einen Entwurf an.";
    updateBlogPostStatus();
    await updateSuggestedBlogAltText();
  }

  const siteImageSlots = {
    "digitales-marketing-hero": {
      path: "site-assets/digitales-marketing-hero.webp",
      alt: "Mila sitzt an ihrem Arbeitsplatz vor Monitoren mit digitalen Marketing- und Analyseansichten."
    },
    "home-gaming": {
      path: "site-assets/home-gaming.webp",
      alt: "Mila in ihrem gemütlichen Gaming-Zimmer."
    },
    "home-blog": {
      path: "site-assets/home-blog.webp",
      alt: "Mila arbeitet am Laptop an digitalen Themen."
    },
    "home-alltag": {
      path: "site-assets/home-alltag.webp",
      alt: "Mila entspannt mit einer Tasse auf dem Sofa."
    },
    "home-fan-fiction": {
      path: "site-assets/home-fan-fiction.webp",
      alt: "Ein stimmungsvolles Bild für Milas Fan-Fiction-Geschichten."
    },
    "home-galerie": {
      path: "site-assets/home-galerie.webp",
      alt: "Mila in einem gemütlichen Café."
    },
    "blog-hub-hero": {
      path: "site-assets/blog-hub-hero.webp",
      alt: "Mila plant Blogbeiträge an ihrem Laptop im Homeoffice."
    },
    "blog-hub-marketing": {
      path: "site-assets/blog-hub-marketing.webp",
      alt: "Mila an ihrem Arbeitsplatz mit digitalen Marketing- und Analyseansichten."
    },
    "blog-hub-alltag": {
      path: "site-assets/blog-hub-alltag.webp",
      alt: "Mila entspannt mit einer Tasse auf dem Sofa."
    },
    "blog-hub-dark-romance": {
      path: "site-assets/blog-hub-dark-romance.webp",
      alt: "Mila schreibt in einem dunklen, kerzenbeleuchteten Arbeitszimmer an einer Dark-Romance-Geschichte."
    }
  };

  function updateSiteImagePreview() {
    const slot = siteImageSlots[siteImageSlot?.value];
    if (!slot || !siteImageCurrentPreview) return;
    const bucket = cfg.blogBucket || "mila-blog-media";
    const { data } = client.storage.from(bucket).getPublicUrl(slot.path);
    siteImageCurrentPreview.src = data?.publicUrl ? data.publicUrl + "?preview=" + Date.now() : "";
    siteImageCurrentPreview.hidden = !data?.publicUrl;
  }

  function slugifyFilename(value) {
    return String(value || "bild").toLowerCase().trim()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100) || "bild";
  }

  async function optimizeBlogImage(file) {
    if (!file || file.type === "image/gif" || !("createImageBitmap" in window)) return file;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
    try {
      const bitmap = await createImageBitmap(file);
      const maxEdge = 1800;
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d", { alpha: true });
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
      if (!blob || blob.size >= file.size) return file;
      const base = file.name.replace(/\.[^.]+$/, "") || "bild";
      return new File([blob], `${base}.webp`, { type: "image/webp", lastModified: Date.now() });
    } catch (error) {
      console.warn("Blogbild-Optimierung übersprungen:", error);
      return file;
    }
  }

  if (!window.supabase || !cfg.url || !cfg.anonKey) {
    showLogin("Die Supabase-Verbindung ist derzeit nicht verfügbar. Bitte später erneut versuchen.", "error");
    loginForm.hidden = true;
    return;
  }
  client = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  async function authorize(session) {
    if (!session) {
      verifiedToken = null;
      clearSelection();
      showLogin();
      return;
    }
    if (session.access_token === verifiedToken) return;
    verifiedToken = session.access_token;
    showLogin("Administrator-Zugriff wird geprüft …");
    const { data: isAdmin, error } = await client.rpc("is_portfolio_admin");
    if (error || isAdmin !== true) {
      verifiedToken = null;
      await client.auth.signOut();
      showLogin("Kein Zugriff. Dieses Konto ist nicht als Administrator freigeschaltet.", "error");
      return;
    }
    showUploader();
    loadDarkRomanceDays().catch((loadError) => {
      message(darkRomanceCreateMessage, "Tage konnten nicht geladen werden: " + loadError.message, "error");
    });
    loadBlogPosts().catch((loadError) => {
      blogNote.textContent = `Blogbeiträge konnten nicht geladen werden: ${loadError.message || "Bitte erneut versuchen."}`;
    });
  }

  client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => { authorize(session); }, 0);
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) showLogin("Sitzung konnte nicht geprüft werden. Bitte neu anmelden.", "error");
    else authorize(data.session);
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector("button[type=submit]");
    button.disabled = true;
    message(loginMessage, "Anmeldung läuft …");
    const { data, error } = await client.auth.signInWithPassword({
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value
    });
    if (error) message(loginMessage, "Anmeldung fehlgeschlagen. Bitte E-Mail-Adresse und Passwort prüfen.", "error");
    else await authorize(data.session);
    button.disabled = false;
  });

  logoutButton.addEventListener("click", async () => {
    await client.auth.signOut();
    verifiedToken = null;
    clearSelection();
    showLogin("Du wurdest abgemeldet.");
  });

  destinationChoices.forEach((choice) => choice.addEventListener("change", updateDestinationNote));
  darkRomanceDay.addEventListener("change", updateDarkRomanceTitle);
  darkRomanceAudioDay?.addEventListener("change", () => { const day = darkRomanceDays.find(item => item.id === darkRomanceAudioDay.value); if (day) darkRomanceAudioTitle.value = "Die Geschichte anhören · Tag " + day.day_number; });
  darkRomancePosition.addEventListener("change", () => {
    const selected = darkRomancePosition.options[darkRomancePosition.selectedIndex];
    darkRomanceTitle.value = selected.text.replace(/^Szene \\d+ – /, "").replace(/^Titelbild für den Tag$/, "Titelbild – Tag " + darkRomanceDay.value);
    darkRomanceAlt.value = "";
  });
  darkRomanceDay.addEventListener("change", () => {
    if (darkRomancePosition.value === "cover") darkRomanceTitle.value = "Titelbild – Tag " + darkRomanceDay.value;
  });
  siteImageSlot?.addEventListener("change", updateSiteImagePreview);
  blogPostSelect.addEventListener("change", () => {
    updateBlogPostStatus();
    updateSuggestedBlogAltText().catch((error) => console.warn("Alt-Text konnte nicht vorgeschlagen werden:", error));
  });
  blogImageKind.addEventListener("change", () => {
    updateSuggestedBlogAltText().catch((error) => console.warn("Alt-Text konnte nicht vorgeschlagen werden:", error));
  });
  updateDestinationNote();

  fileInput.addEventListener("change", () => {
    const incomingFiles = Array.from(fileInput.files || []);
    clearSelection();
    selectedFiles = incomingFiles;
    const isAudioTarget = destination.value === "dark-romance-audio";
    const isIplTarget = destination.value === "ipl-task-2";
    const invalid = selectedFiles.find(file => isIplTarget ? !isIplFileAllowed(file) : !(isAudioTarget ? allowedAudioTypes.has(file.type) : allowedTypes.has(file.type)) || file.size > (isAudioTarget ? 150 * 1024 * 1024 : maxFileSize));
    if (invalid) {
      clearSelection();
      message(uploadMessage, isIplTarget ? "Bitte nur MP4, WebM, MOV oder unterstützte Bilder bis 150 MB je Datei auswählen." : isAudioTarget ? "Bitte eine MP3-, M4A-, WAV- oder OGG-Datei bis 150 MB auswählen." : "Bitte nur JPG, PNG, WebP oder GIF bis 50 MB je Bild auswählen.", "error");
      return;
    }
    selectedFiles.forEach(file => {
      if (isIplTarget && (file.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(file.name))) {
        const video = document.createElement("video");
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.src = URL.createObjectURL(file);
        selectedPreviewUrls.push(video.src);
        preview.appendChild(video);
        return;
      }
      if (isAudioTarget) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "metadata";
        audio.src = URL.createObjectURL(file);
        selectedPreviewUrls.push(audio.src);
        const status = document.createElement("p");
        status.className = "audio-preview-status";
        status.textContent = "Prüfe Audiodatei …";
        audio.addEventListener("loadedmetadata", () => {
          const duration = Number.isFinite(audio.duration) ? Math.round(audio.duration) : null;
          status.textContent = duration
            ? "Datei lesbar · " + Math.floor(duration / 60) + ":" + String(duration % 60).padStart(2, "0") + " Minuten"
            : "Datei erkannt, Spieldauer konnte nicht ermittelt werden.";
        }, { once: true });
        audio.addEventListener("canplay", () => {
          status.textContent = "Audiodatei ist abspielbereit.";
        }, { once: true });
        audio.addEventListener("error", () => {
          const code = audio.error?.code || 0;
          const reasons = {
            1: "Ladevorgang abgebrochen",
            2: "Datei konnte nicht gelesen werden",
            3: "Audioformat oder Codec wird nicht unterstützt",
            4: "Dateiformat wird vom Browser nicht erkannt"
          };
          status.textContent = "Audio-Prüfung fehlgeschlagen: " + (reasons[code] || "Unbekannter Audiofehler") + " (Code " + code + "). Bitte die Datei als MP3 (MPEG Layer III) neu exportieren.";
        }, { once: true });
        preview.append(audio, status);
        audio.load();
        return;
      }
      const img = document.createElement("img");
      img.alt = "Ausgewähltes Bild";
      const url = URL.createObjectURL(file);
      selectedPreviewUrls.push(url);
      img.src = url;
      preview.appendChild(img);
    });
    uploadButton.disabled = selectedFiles.length === 0;
    if (destination.value === "dark-romance-audio" && selectedFiles.length === 1) {
      const day = darkRomanceDays.find(item => item.id === darkRomanceAudioDay.value);
      if (day) darkRomanceAudioTitle.value = "Die Geschichte anhören · Tag " + day.day_number;
    }
    if (destination.value === "dark-romance" && selectedFiles.length === 1) {
      const base = selectedFiles[0].name.replace(/\\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      if (!darkRomanceAlt.value) darkRomanceAlt.value = base ? "Szene aus Dark Romance: " + base + "." : "Szene aus Milas Dark-Romance-Geschichte.";
    }
    if (destination.value === "blog" && selectedFiles.length === 1) {
      const post = blogPosts.find((item) => item.id === blogPostSelect.value);
      if (post && post.slug !== bolognesePostSlug) {
        blogAltText.value = automaticAltText(selectedFiles[0], post);
        blogNote.textContent = "Alt-Text automatisch aus dem Dateinamen übernommen. Bitte nur kurz prüfen, ob er das Bild treffend beschreibt.";
      }
    }
    message(uploadMessage, selectedFiles.length ? `${selectedFiles.length} Datei(en) ausgewählt.` : "Noch keine Dateien ausgewählt.");
  });

  uploadButton.addEventListener("click", async () => {
    if (!selectedFiles.length || uploadButton.disabled) return;
    uploadButton.disabled = true;
    const target = destination.value;
    if (!["public", "private", "blog", "dark-romance", "dark-romance-audio", "site-images", "ipl-task-2"].includes(target)) {
      message(uploadMessage, "Bitte zuerst einen gültigen Speicherort auswählen.", "error");
      uploadButton.disabled = false;
      return;
    }

    if (target === "ipl-task-2") {
      const ideaNumber = Number(iplTask2Idea.value);
      if (!Number.isInteger(ideaNumber) || ideaNumber < 1 || ideaNumber > 5 || selectedFiles.some(file => !isIplFileAllowed(file))) {
        message(uploadMessage, "Bitte eine der fünf Ideen und gültige Dateien bis 150 MB auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      const bucket = cfg.privateBucket || "mila-private-vault";
      let uploadedCount = 0;
      for (const file of selectedFiles) {
        const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
        const safeBase = slugifyFilename(file.name.replace(/\.[^.]+$/, ""));
        const storagePath = "ipl-task-2/idee-" + ideaNumber + "/" + Date.now() + "-" + crypto.randomUUID() + "-" + safeBase + "." + ext;
        message(uploadMessage, "Speichere private Datei " + (uploadedCount + 1) + " von " + selectedFiles.length + " …");
        const { error: uploadError } = await client.storage.from(bucket).upload(storagePath, file, {
          contentType: getIplMimeType(file),
          upsert: false, cacheControl: "0"
        });
        if (uploadError) {
          message(uploadMessage, "Upload fehlgeschlagen: " + uploadError.message, "error");
          uploadButton.disabled = false;
          return;
        }
        const { error: rowError } = await client.from("ipl_task2_media").insert({
          idea_number: ideaNumber,
          title: iplTask2Title.value.trim() || file.name,
          storage_path: storagePath,
          original_name: file.name,
          content_type: getIplMimeType(file),
          file_size: file.size
        });
        if (rowError) {
          await client.storage.from(bucket).remove([storagePath]);
          message(uploadMessage, "Datei wurde nicht zugeordnet: " + rowError.message, "error");
          uploadButton.disabled = false;
          return;
        }
        uploadedCount += 1;
      }
      clearSelection();
      iplTask2Title.value = "";
      message(uploadMessage, uploadedCount + " Datei(en) wurden privat gespeichert und der Content-Idee " + ideaNumber + " zugeordnet.", "success");
      return;
    }

    if (target === "blog") {
      const post = blogPosts.find((item) => item.id === blogPostSelect.value);
      const kind = blogImageKind.value;
      const altText = blogAltText.value.trim();
      if (!post) {
        message(uploadMessage, "Bitte zuerst einen Blogbeitrag auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      if (!["cover", "inline"].includes(kind)) {
        message(uploadMessage, "Bitte einen gültigen Bildtyp auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      if (post.slug === bolognesePostSlug) {
        const { data: existingRows, error: existingError } = await client.from("blog_post_images")
          .select("image_kind")
          .eq("post_id", post.id);
        if (existingError) {
          message(uploadMessage, "Der vorhandene Bildstand konnte nicht geprüft werden: " + existingError.message, "error");
          uploadButton.disabled = false;
          return;
        }

        const rows = existingRows || [];
        let coverExists = rows.some((row) => row.image_kind === "cover");
        let inlineCount = rows.filter((row) => row.image_kind === "inline").length;
        const remaining = (coverExists ? 0 : 1) + Math.max(0, bologneseAltTexts.inline.length - inlineCount);

        if (selectedFiles.length > remaining) {
          message(uploadMessage, "Es sind nur noch " + remaining + " Bild(er) offen. Bitte wähle nur die fehlenden Rezeptbilder aus.", "error");
          uploadButton.disabled = false;
          return;
        }
        if (!remaining) {
          message(uploadMessage, "Alle vier Bolognese-Bilder sind bereits zugeordnet.", "error");
          uploadButton.disabled = false;
          return;
        }

        const bucket = cfg.blogBucket || "mila-blog-media";
        const mediaFolder = post.media_folder || "blog-posts/" + post.slug;
        let uploadedCount = 0;

        for (let index = 0; index < selectedFiles.length; index += 1) {
          const originalFile = selectedFiles[index];
          const file = await optimizeBlogImage(originalFile);
          let kind;
          let altTextForFile;

          if (!coverExists) {
            kind = "cover";
            altTextForFile = bologneseAltTexts.cover;
            coverExists = true;
          } else {
            kind = "inline";
            altTextForFile = bologneseAltTexts.inline[inlineCount];
            inlineCount += 1;
          }

          if (!altTextForFile) {
            message(uploadMessage, "Für dieses Bild ist kein vorbereiteter Alt-Text mehr vorhanden. Bitte den Rest einzeln mit eigenem Alt-Text hochladen.", "error");
            uploadButton.disabled = false;
            return;
          }

          const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
          const baseName = slugifyFilename(file.name.replace(/\.[^.]+$/, "").split("--alt--")[0]);
          const folder = kind === "cover" ? "cover" : "inline";
          const storagePath = mediaFolder + "/" + folder + "/" + Date.now() + "-" + (index + 1) + "-" + baseName + "." + extension;

          message(uploadMessage, "Lade Bolognese-Bild " + (uploadedCount + 1) + " von " + selectedFiles.length + " hoch …");
          const { error: uploadError } = await client.storage.from(bucket).upload(storagePath, file, {
            contentType: file.type, upsert: false, cacheControl: "31536000"
          });
          if (uploadError) {
            message(uploadMessage, uploadedCount
              ? uploadedCount + " Bild(er) wurden gespeichert. Das nächste Bild ist fehlgeschlagen: " + uploadError.message + ". Bitte nur die fehlenden Bilder erneut auswählen."
              : "Bolognese-Upload fehlgeschlagen: " + uploadError.message, "error");
            uploadButton.disabled = false;
            return;
          }

          const { data: publicData } = client.storage.from(bucket).getPublicUrl(storagePath);
          const publicUrl = publicData?.publicUrl;
          if (!publicUrl) {
            await client.storage.from(bucket).remove([storagePath]);
            message(uploadMessage, "Die öffentliche Bildadresse konnte nicht erstellt werden. Bitte erneut versuchen.", "error");
            uploadButton.disabled = false;
            return;
          }

          const { data: imageRow, error: rowError } = await client.from("blog_post_images").insert({
            post_id: post.id,
            storage_path: storagePath,
            public_url: publicUrl,
            alt_text: altTextForFile,
            image_kind: kind
          }).select("id").single();
          if (rowError) {
            await client.storage.from(bucket).remove([storagePath]);
            message(uploadMessage, "Bilddatei wurde hochgeladen, aber nicht dem Beitrag zugeordnet: " + rowError.message, "error");
            uploadButton.disabled = false;
            return;
          }

          if (kind === "cover") {
            const { error: coverError } = await client.from("blog_posts")
              .update({ cover_image: publicUrl }).eq("id", post.id);
            if (coverError) {
              await client.from("blog_post_images").delete().eq("id", imageRow.id);
              await client.storage.from(bucket).remove([storagePath]);
              message(uploadMessage, "Das Titelbild konnte nicht im Beitrag gesetzt werden: " + coverError.message, "error");
              uploadButton.disabled = false;
              return;
            }
          }
          uploadedCount += 1;
        }

        clearSelection();
        await updateSuggestedBlogAltText();
        message(uploadMessage, uploadedCount + " Bolognese-Bild(er) wurden erfolgreich hochgeladen und automatisch zugeordnet.", "success");
        return;
      }

      if (selectedFiles.length !== 1) {
        message(uploadMessage, "Für andere Blogbeiträge bitte weiterhin ein Bild pro Upload auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      if (!altText) {
        message(uploadMessage, "Bitte einen passenden Alt-Text für das Bild eintragen.", "error");
        uploadButton.disabled = false;
        blogAltText.focus();
        return;
      }
      const originalFile = selectedFiles[0];
      const file = await optimizeBlogImage(originalFile);
      const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const baseName = slugifyFilename(file.name.replace(/\.[^.]+$/, "").split("--alt--")[0]);
      const mediaFolder = post.media_folder || `blog-posts/${post.slug}`;
      const folder = kind === "cover" ? "cover" : "inline";
      const storagePath = `${mediaFolder}/${folder}/${Date.now()}-${baseName}.${extension}`;
      const bucket = cfg.blogBucket || "mila-blog-media";
      message(uploadMessage, `Lade Blogbild für „${post.title}“ hoch …`);
      const { error: uploadError } = await client.storage.from(bucket).upload(storagePath, file, {
        contentType: file.type, upsert: false, cacheControl: "31536000"
      });
      if (uploadError) {
        message(uploadMessage, `Blog-Upload fehlgeschlagen: ${uploadError.message}`, "error");
        uploadButton.disabled = false;
        return;
      }

      const { data: publicData } = client.storage.from(bucket).getPublicUrl(storagePath);
      const publicUrl = publicData?.publicUrl;
      if (!publicUrl) {
        await client.storage.from(bucket).remove([storagePath]);
        message(uploadMessage, "Die öffentliche Bildadresse konnte nicht erstellt werden.", "error");
        uploadButton.disabled = false;
        return;
      }

      const { data: imageRow, error: rowError } = await client.from("blog_post_images").insert({
        post_id: post.id,
        storage_path: storagePath,
        public_url: publicUrl,
        alt_text: altText,
        image_kind: kind
      }).select("id").single();
      if (rowError) {
        await client.storage.from(bucket).remove([storagePath]);
        message(uploadMessage, `Bilddatei wurde hochgeladen, aber nicht dem Beitrag zugeordnet: ${rowError.message}`, "error");
        uploadButton.disabled = false;
        return;
      }

      if (kind === "cover") {
        const { error: coverError } = await client.from("blog_posts")
          .update({ cover_image: publicUrl }).eq("id", post.id);
        if (coverError) {
          await client.from("blog_post_images").delete().eq("id", imageRow.id);
          await client.storage.from(bucket).remove([storagePath]);
          message(uploadMessage, `Das Titelbild konnte nicht im Beitrag gesetzt werden: ${coverError.message}`, "error");
          uploadButton.disabled = false;
          return;
        }
      }

      clearSelection();
      if (kind === "cover") blogImageKind.value = "inline";
      await updateSuggestedBlogAltText();
      message(uploadMessage, kind === "cover"
        ? `Titelbild wurde „${post.title}“ zugeordnet und gespeichert.`
        : `Bild wurde „${post.title}“ als Beitragsbild zugeordnet. Es erscheint im Bereich „Weitere Bilder“ des Artikels.`, "success");
      return;
    }

    if (target === "site-images") {
      if (selectedFiles.length !== 1) {
        message(uploadMessage, "Bitte genau ein Bild für den ausgewählten Website-Platz auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      const slot = siteImageSlots[siteImageSlot.value];
      if (!slot) {
        message(uploadMessage, "Bitte einen gültigen Website-Bildplatz auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      const file = await optimizeBlogImage(selectedFiles[0]);
      const bucket = cfg.blogBucket || "mila-blog-media";
      message(uploadMessage, "Ersetze das Website-Bild …");
      const { error } = await client.storage.from(bucket).upload(slot.path, file, {
        contentType: file.type, upsert: true, cacheControl: "60"
      });
      if (error) {
        message(uploadMessage, "Website-Bild konnte nicht ersetzt werden: " + error.message, "error");
        uploadButton.disabled = false;
        return;
      }
      clearSelection();
      updateSiteImagePreview();
      message(uploadMessage, "Website-Bild erfolgreich ersetzt. Die feste Bildadresse bleibt erhalten. Bitte die Website nach kurzer Cache-Aktualisierung neu laden.", "success");
      return;
    }

    if (target === "dark-romance-audio") {
      if (selectedFiles.length !== 1) { message(uploadMessage, "Bitte genau eine Audiodatei auswählen.", "error"); uploadButton.disabled = false; return; }
      const day = darkRomanceDays.find(item => item.id === darkRomanceAudioDay.value);
      const file = selectedFiles[0];
      const title = darkRomanceAudioTitle.value.trim() || "Die Geschichte anhören";
      if (!day || !allowedAudioTypes.has(file.type) || file.size > 150 * 1024 * 1024) {
        message(uploadMessage, "Bitte Tag und eine gültige Audiodatei bis 150 MB auswählen.", "error"); uploadButton.disabled = false; return;
      }
      const bucket = cfg.blogBucket || "mila-blog-media";
      const ext = (file.name.split(".").pop() || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp3";
      const storagePath = "dark-romance/audio/tag-" + day.day_number + "/" + Date.now() + "-" + crypto.randomUUID() + "." + ext;
      message(uploadMessage, "Lade Hörgeschichte für Tag " + day.day_number + " hoch …");
      const { error: uploadError } = await client.storage.from(bucket).upload(storagePath, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
      if (uploadError) { message(uploadMessage, "Audio-Upload fehlgeschlagen: " + uploadError.message, "error"); uploadButton.disabled = false; return; }
      const { data: publicData } = client.storage.from(bucket).getPublicUrl(storagePath);
      const publicUrl = publicData?.publicUrl;
      if (!publicUrl) { await client.storage.from(bucket).remove([storagePath]); message(uploadMessage, "Die öffentliche Audio-Adresse konnte nicht erstellt werden.", "error"); uploadButton.disabled = false; return; }
      let durationSeconds = null;
      try {
        durationSeconds = await new Promise(resolve => {
          const probe = new Audio();
          const objectUrl = URL.createObjectURL(file);
          let settled = false;
          const finish = value => {
            if (settled) return;
            settled = true;
            clearTimeout(timeout);
            probe.removeAttribute("src");
            probe.load();
            URL.revokeObjectURL(objectUrl);
            resolve(value);
          };
          const timeout = setTimeout(() => finish(null), 10000);
          probe.preload = "metadata";
          probe.addEventListener("loadedmetadata", () => {
            finish(Number.isFinite(probe.duration) && probe.duration > 0 ? Math.round(probe.duration) : null);
          }, { once: true });
          probe.addEventListener("error", () => finish(null), { once: true });
          probe.src = objectUrl;
          probe.load();
        });
      } catch (_) {}
      const { data: oldRow } = await client.from("dark_romance_audio").select("storage_path").eq("day_id", day.id).maybeSingle();
      const { error: rowError } = await client.from("dark_romance_audio").upsert({
        day_id: day.id, day_number: day.day_number, title, storage_path: storagePath,
        public_url: publicUrl, content_type: file.type, file_size: file.size, duration_seconds: durationSeconds,
        updated_at: new Date().toISOString()
      }, { onConflict: "day_id" });
      if (rowError) { await client.storage.from(bucket).remove([storagePath]); message(uploadMessage, "Audio wurde hochgeladen, aber Tag " + day.day_number + " konnte nicht zugeordnet werden: " + rowError.message, "error"); uploadButton.disabled = false; return; }
      if (oldRow?.storage_path && oldRow.storage_path !== storagePath) await client.storage.from(bucket).remove([oldRow.storage_path]);
      clearSelection();
      message(uploadMessage, "Hörgeschichte für Tag " + day.day_number + " wurde gespeichert. Sie erscheint auf der öffentlichen Geschichtenseite.", "success");
      return;
    }

    if (target === "dark-romance") {
      if (selectedFiles.length !== 1) {
        message(uploadMessage, "Bitte für Dark Romance jeweils ein Bild auswählen.", "error");
        uploadButton.disabled = false;
        return;
      }
      const selectedDay = darkRomanceDays.find(day => day.id === darkRomanceDay.value);
      const dayNumber = selectedDay ? selectedDay.day_number : 0;
      const dayId = selectedDay ? selectedDay.id : null;
      const sceneKey = darkRomancePosition.value;
      const title = darkRomanceTitle.value.trim();
      const altText = darkRomanceAlt.value.trim();
      if (!selectedDay || !Number.isInteger(dayNumber) || dayNumber < 1 || !sceneKey || !title || !altText) {
        message(uploadMessage, "Bitte Tag, Bildposition, Bildtitel und Alt-Text vollständig ausfüllen.", "error");
        uploadButton.disabled = false;
        return;
      }
      const bucket = cfg.blogBucket || "mila-blog-media";
      const uploadedUrls = [];
      for (const file of selectedFiles) {
        const safeName = slugifyFilename(file.name.replace(/\\.[^.]+$/, ""));
        const optimized = await optimizeBlogImage(file);
        const extension = (optimized.name.split(".").pop() || "webp").toLowerCase().replace(/[^a-z0-9]/g, "") || "webp";
        const storagePath = "dark-romance/" + Date.now() + "-" + crypto.randomUUID() + "-" + safeName + "." + extension;
        message(uploadMessage, "Lade Dark-Romance-Bild hoch (" + (uploadedUrls.length + 1) + "/" + selectedFiles.length + ") …");
        const { error } = await client.storage.from(bucket).upload(storagePath, optimized, {
          contentType: optimized.type, upsert: false, cacheControl: "31536000"
        });
        if (error) {
          message(uploadMessage, "Dark-Romance-Upload fehlgeschlagen: " + error.message, "error");
          uploadButton.disabled = false;
          return;
        }
        const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
        const publicUrl = data?.publicUrl;
        if (!publicUrl) {
          await client.storage.from(bucket).remove([storagePath]);
          message(uploadMessage, "Die Bildadresse konnte nicht erstellt werden.", "error");
          uploadButton.disabled = false;
          return;
        }
        const { error: rowError } = await client.from("dark_romance_images").insert({
          day_id: dayId,
          day_number: dayNumber,
          image_position: sceneKey === "cover" ? "cover" : "scene",
          scene_key: sceneKey,
          title,
          storage_path: storagePath,
          public_url: publicUrl,
          alt_text: altText,
          sort_order: sceneKey === "cover" ? 0 : Number(sceneKey.replace("scene-", "")) || 0
        });
        if (rowError) {
          await client.storage.from(bucket).remove([storagePath]);
          message(uploadMessage, "Bild hochgeladen, aber die Zuordnung ist fehlgeschlagen: " + rowError.message, "error");
          uploadButton.disabled = false;
          return;
        }
        uploadedUrls.push(publicUrl);
      }
      clearSelection();
      message(uploadMessage, "Bild wurde erfolgreich hochgeladen und Tag " + dayNumber + " · " + title + " zugeordnet. Bildadresse: " + uploadedUrls[0], "success");
      return;
    }

    const bucket = target === "private" ? (cfg.privateBucket || "mila-private-vault") : (cfg.bucket || "portfolio-media");
    let uploaded = 0;
    message(uploadMessage, target === "private" ? "Ziel: Privates Archiv (nur Admin)." : "Ziel: Öffentliche Galerie (für alle sichtbar).");
    for (const file of selectedFiles) {
      const safeName = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-90);
      const path = target === "private"
        ? `${crypto.randomUUID()}.${file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]}`
        : `galerie/${Date.now()}-${crypto.randomUUID()}-${safeName || "bild"}`;
      message(uploadMessage, `Lade hoch (${uploaded + 1}/${selectedFiles.length}): ${file.name}`);
      const { error } = await client.storage.from(bucket).upload(path, file, {
        cacheControl: target === "private" ? "0" : "3600",
        upsert: false,
        contentType: file.type
      });
      if (error) {
        message(uploadMessage, `Upload fehlgeschlagen: ${error.message}`, "error");
        uploadButton.disabled = false;
        return;
      }
      uploaded += 1;
    }
    clearSelection();
    if (target === "private") {
      message(uploadMessage, `${uploaded} Bild(er) wurden privat im Archiv gespeichert. Öffne „Privates Archiv“, um sie anzusehen.`, "success");
    } else {
      message(uploadMessage, `${uploaded} Bild(er) wurden in der öffentlichen Galerie gespeichert. Sie erscheinen unter „Öffentliche Galerie“.`, "success");
    }
  });
})();
