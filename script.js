/* ============================================================================
   Resume Website & Admin Dashboard Logic (Vanilla JavaScript + localStorage)
   ----------------------------------------------------------------------------
   NOTE: The admin login check below uses simple frontend JavaScript validation
   for local demonstration only. Do not use frontend-only password checks as
   real security on a public production website.
   ============================================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "siva_resume_data_v1";
  const SESSION_KEY = "siva_admin_logged_in";

  // Demo credentials for local frontend demonstration
  const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "siva2026"
  };

  // Default resume details (M. Sivaprakash)
  const DEFAULT_RESUME_DATA = {
    personal: {
      name: "M. Sivaprakash",
      role: "Aspiring Front-End Developer",
      location: "Tamil Nadu, India",
      heroIntro:
        "Engineering student passionate about designing clean, responsive, and user-friendly web interfaces. Combining solid fundamentals in HTML, CSS, Bootstrap, and core programming languages to build reliable web experiences for modern users.",
      aboutLead:
        "I am M. Sivaprakash, an engineering student from Tamil Nadu, India, with a strong interest in front-end web development and software engineering. I enjoy translating ideas into clean, structured, and responsive web pages using HTML, CSS, and Bootstrap.",
      aboutSecondary:
        "Alongside front-end design, I am strengthening my problem-solving and application development skills with Java, C, C++, JavaScript, MongoDB, and Express.js."
    },
    education: [
      {
        degree: "B.Tech – Computer Science and Business Systems (CSBS)",
        institution: "Thiagarajar College of Engineering, Madurai",
        location: "",
        scoreLabel: "CGPA",
        score: "7.71",
        academicYear: "Currently Pursuing",
        isPrimary: true
      },
      {
        degree: "Higher Secondary Education (HSC)",
        institution: "Vivekananda Higher Secondary School",
        location: "Thiruvedagam West, Madurai",
        scoreLabel: "Percentage",
        score: "88.88%",
        academicYear: "",
        isPrimary: false
      }
    ],
    skills: [
      {
        name: "HTML",
        category: "Web Structure",
        description: "Semantic markup, accessible forms, and well-structured page layouts."
      },
      {
        name: "CSS",
        category: "Styling & Layout",
        description: "Flexbox, Grid, responsive media queries, and clean visual styling."
      },
      {
        name: "Bootstrap",
        category: "UI Framework",
        description: "Responsive 12-column grid, utility classes, and reusable UI components."
      },
      {
        name: "JavaScript",
        category: "Web Scripting",
        description: "DOM interaction, client-side logic, and dynamic web functionality."
      },
      {
        name: "Java",
        category: "Programming",
        description: "Object-oriented programming concepts, classes, and core logic."
      },
      {
        name: "C",
        category: "Programming",
        description: "Structured programming, memory fundamentals, and algorithmic thinking."
      },
      {
        name: "C++",
        category: "Programming",
        description: "Object-oriented design, standard library basics, and problem solving."
      },
      {
        name: "MongoDB",
        category: "Database",
        description: "NoSQL document data modeling, collections, and CRUD operations."
      },
      {
        name: "Express.js",
        category: "Back-End Framework",
        description: "RESTful routing, middleware handling, and server-side web APIs."
      }
    ],
    projects: [
      {
        title: "ScrapLink – Online Second-Hand Product Marketplace",
        description:
          "ScrapLink is a web-based platform designed to help users buy and sell old and second-hand products. It provides a convenient online marketplace where users can list used products and explore available pre-owned items.",
        technologies: ["HTML", "CSS", "JavaScript", "MongoDB", "Express.js"]
      },
      {
        title: "IoT-Based Gas Detection and Automatic Shutoff System",
        description:
          "An IoT-based safety project designed to detect gas leakage using sensors. When gas leakage is detected, the system automatically activates a shutoff valve to prevent further gas flow. It also sends automatic alert messages to Telegram to notify users about potential gas leakage.",
        technologies: [
          "IoT Sensors",
          "Arduino IDE",
          "Automatic Shutoff Valve",
          "Telegram Messaging Integration"
        ]
      }
    ],
    certifications: [
      {
        title: "[Edit: Certification Title 1 — e.g., Responsive Web Design]",
        issuer: "[Edit: Issuing Organization — e.g., Coursera / freeCodeCamp / NPTEL]",
        year: "[Edit: Year]",
        summary: "[Edit: Brief summary of topics covered or credential ID.]"
      },
      {
        title: "[Edit: Certification Title 2 — e.g., Programming in Java]",
        issuer: "[Edit: Issuing Organization]",
        year: "[Edit: Year]",
        summary: "[Edit: Brief summary of certification focus.]"
      }
    ],
    achievements: [
      {
        title: "[Edit: Achievement Title 1 — e.g., Hackathon / Coding Event]",
        issuer: "[Edit: Event / College / Platform Name]",
        year: "[Edit: Year]",
        summary: "[Edit: Describe your participation, placement, or contribution.]"
      },
      {
        title: "[Edit: Achievement Title 2 — e.g., Academic or Technical Milestone]",
        issuer: "[Edit: Organization / Institution]",
        year: "[Edit: Year]",
        summary: "[Edit: Describe the recognition, workshop leadership, or problem-solving milestone.]"
      }
    ],
    contact: {
      email: "sp8296080@gmail.com",
      phone: "9791585168",
      linkedin: "https://www.linkedin.com/in/siva-prakash-71131738a",
      github: "https://github.com/siva-2146"
    }
  };

  // Working copy of resume data inside the Admin Dashboard
  let draftData = null;

  // --------------------------------------------------------------------------
  // Helper Utilities
  // --------------------------------------------------------------------------
  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  function sanitizeUrl(url, fallback) {
    const value = (url || "").trim();
    if (/^(https?:\/\/|mailto:|tel:|#)/i.test(value)) {
      return value;
    }
    if (value && !value.includes(":")) {
      return "https://" + value;
    }
    return fallback || "#";
  }

  function formatDisplayUrl(url) {
    return (url || "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  }

  function getInitials(fullName) {
    const parts = (fullName || "MS")
      .replace(/\./g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "MS";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function getSkillIconClass(skillName) {
    const key = (skillName || "").trim().toLowerCase();
    const map = {
      html: "bi-filetype-html",
      css: "bi-filetype-css",
      bootstrap: "bi-bootstrap-fill",
      javascript: "bi-filetype-js",
      js: "bi-filetype-js",
      java: "bi-cup-hot-fill",
      c: "bi-terminal-fill",
      "c++": "bi-code-square",
      mongodb: "bi-database-fill",
      "express.js": "bi-server",
      express: "bi-server"
    };
    return map[key] || "bi-code-slash";
  }

  // --------------------------------------------------------------------------
  // LocalStorage & Session Helpers
  // --------------------------------------------------------------------------
  function loadResumeData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return cloneData(DEFAULT_RESUME_DATA);
      const parsed = JSON.parse(saved);
      return {
        personal: Object.assign({}, DEFAULT_RESUME_DATA.personal, parsed.personal || {}),
        education: Array.isArray(parsed.education) ? parsed.education : cloneData(DEFAULT_RESUME_DATA.education),
        skills: Array.isArray(parsed.skills) ? parsed.skills : cloneData(DEFAULT_RESUME_DATA.skills),
        projects: Array.isArray(parsed.projects) ? parsed.projects : cloneData(DEFAULT_RESUME_DATA.projects),
        certifications: Array.isArray(parsed.certifications)
          ? parsed.certifications
          : cloneData(DEFAULT_RESUME_DATA.certifications),
        achievements: Array.isArray(parsed.achievements)
          ? parsed.achievements
          : cloneData(DEFAULT_RESUME_DATA.achievements),
        contact: Object.assign({}, DEFAULT_RESUME_DATA.contact, parsed.contact || {})
      };
    } catch (err) {
      return cloneData(DEFAULT_RESUME_DATA);
    }
  }

  function saveResumeData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function isAdminLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === "true";
  }

  function setAdminLoggedIn(loggedIn) {
    if (loggedIn) {
      sessionStorage.setItem(SESSION_KEY, "true");
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  // --------------------------------------------------------------------------
  // Public Resume Rendering
  // --------------------------------------------------------------------------
  function renderPublicResume(data) {
    const initials = getInitials(data.personal.name);

    // Navbar & Footer Name
    document.getElementById("nav-brand-name").textContent = data.personal.name;
    document.getElementById("nav-monogram").textContent = initials;
    document.getElementById("footer-name").textContent = data.personal.name;
    document.getElementById("footer-copy-name").textContent = data.personal.name;

    // Hero Section
    document.getElementById("hero-location").textContent = data.personal.location;
    document.getElementById("hero-name").textContent = data.personal.name;
    document.getElementById("hero-role").textContent = data.personal.role;
    document.getElementById("hero-intro").textContent = data.personal.heroIntro;

    // Hero Social Links
    const githubUrl = sanitizeUrl(data.contact.github, DEFAULT_RESUME_DATA.contact.github);
    const linkedinUrl = sanitizeUrl(data.contact.linkedin, DEFAULT_RESUME_DATA.contact.linkedin);

    const heroGithub = document.getElementById("hero-github-link");
    const heroLinkedin = document.getElementById("hero-linkedin-link");
    heroGithub.href = githubUrl;
    heroLinkedin.href = linkedinUrl;

    // Hero Snapshot Card
    document.getElementById("snapshot-monogram").textContent = initials;
    document.getElementById("snapshot-role").textContent = data.personal.role.replace(/^Aspiring\s+/i, "") || data.personal.role;

    const skillNames = data.skills.map((s) => s.name).filter(Boolean);
    document.getElementById("snapshot-web-focus").textContent =
      skillNames.slice(0, 4).join(", ") || "HTML, CSS, Bootstrap";
    document.getElementById("snapshot-core-stack").textContent =
      skillNames.slice(4).join(", ") || skillNames.join(", ") || "Java, C, C++";

    const snapshotEmail = document.getElementById("snapshot-email");
    snapshotEmail.textContent = data.contact.email;
    snapshotEmail.href = "mailto:" + data.contact.email;

    const snapshotPhone = document.getElementById("snapshot-phone");
    snapshotPhone.textContent = data.contact.phone;
    snapshotPhone.href = "tel:" + data.contact.phone;

    // About Section
    document.getElementById("about-lead").textContent = data.personal.aboutLead;
    document.getElementById("about-secondary").textContent = data.personal.aboutSecondary;

    // Education Timeline
    const eduContainer = document.getElementById("education-timeline");
    if (data.education.length === 0) {
      eduContainer.innerHTML =
        '<div class="resume-card text-center text-muted-custom">No education entries added yet.</div>';
    } else {
      eduContainer.innerHTML = data.education
        .map((item, idx) => {
          const isPrimary = idx === 0 || item.isPrimary;
          const markerClass = isPrimary ? "timeline-marker" : "timeline-marker timeline-marker-soft";
          const iconBoxClass = isPrimary ? "icon-badge-navy" : "icon-badge-soft";
          const iconClass = isPrimary ? "bi-mortarboard-fill" : "bi-book-half";
          const pillText = item.academicYear || (item.score ? item.score : "Completed");
          const pillIcon = item.academicYear ? "bi-calendar3" : "bi-award";

          return `
            <div class="timeline-item">
              <div class="${markerClass}" aria-hidden="true"></div>
              <div class="resume-card education-card">
                <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-start gap-3 mb-3">
                  <div class="d-flex align-items-start gap-3">
                    <div class="${iconBoxClass} flex-shrink-0" aria-hidden="true">
                      <i class="bi ${iconClass}"></i>
                    </div>
                    <div>
                      <h3 class="h5 fw-bold text-navy mb-1">${escapeHtml(item.degree)}</h3>
                      <p class="fw-semibold text-accent-dark mb-1">${escapeHtml(item.institution)}</p>
                      ${
                        item.location
                          ? `<p class="small text-muted-custom mb-0"><i class="bi bi-geo-alt me-1" aria-hidden="true"></i>${escapeHtml(item.location)}</p>`
                          : ""
                      }
                    </div>
                  </div>
                  <span class="year-pill">
                    <i class="bi ${pillIcon} me-1" aria-hidden="true"></i>${escapeHtml(pillText)}
                  </span>
                </div>
                <div class="d-flex flex-wrap gap-2">
                  ${
                    item.score
                      ? `<span class="meta-tag"><i class="bi bi-award me-1 text-accent-dark" aria-hidden="true"></i>${escapeHtml(item.scoreLabel || "Score")}: ${escapeHtml(item.score)}</span>`
                      : ""
                  }
                  ${
                    item.academicYear
                      ? `<span class="meta-tag">Academic Status / Year: ${escapeHtml(item.academicYear)}</span>`
                      : ""
                  }
                  ${
                    item.location
                      ? `<span class="meta-tag">${escapeHtml(item.location)}</span>`
                      : ""
                  }
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Technical Skills Grid
    const skillsGrid = document.getElementById("skills-grid");
    if (data.skills.length === 0) {
      skillsGrid.innerHTML =
        '<div class="col-12 text-center text-muted-custom">No technical skills added yet.</div>';
    } else {
      skillsGrid.innerHTML = data.skills
        .map((skill) => {
          const icon = getSkillIconClass(skill.name);
          return `
            <div class="col-12 col-sm-6 col-lg-4">
              <div class="skill-card h-100">
                <div class="skill-icon-wrap" aria-hidden="true">
                  <i class="bi ${icon}"></i>
                </div>
                <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
                <span class="skill-category">${escapeHtml(skill.category || "Technical Skill")}</span>
                <p class="skill-desc mb-0">${escapeHtml(skill.description || "")}</p>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Projects Grid
    const projectsGrid = document.getElementById("projects-grid");
    if (data.projects.length === 0) {
      projectsGrid.innerHTML =
        '<div class="col-12 text-center text-light-muted">No projects added yet.</div>';
    } else {
      projectsGrid.innerHTML = data.projects
        .map((project, index) => {
          const numberLabel = String(index + 1).padStart(2, "0");
          const iconClass = index % 2 === 0 ? "bi-shop" : "bi-shield-exclamation";
          const techBadges = (project.technologies || [])
            .map((tech) => `<span class="tech-badge">${escapeHtml(tech)}</span>`)
            .join("");

          return `
            <div class="col-md-6 col-lg-6">
              <article class="project-card h-100 d-flex flex-column">
                <div class="project-accent-bar" aria-hidden="true"></div>
                <div class="project-card-body d-flex flex-column flex-grow-1">
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="project-icon-box" aria-hidden="true">
                      <i class="bi ${iconClass}"></i>
                    </div>
                    <span class="project-number">${numberLabel}</span>
                  </div>
                  <h3 class="h5 fw-bold text-navy mb-2">${escapeHtml(project.title)}</h3>
                  <p class="text-muted-custom flex-grow-1 mb-4">${escapeHtml(project.description)}</p>
                  <div>
                    <div class="tech-label mb-2">Technologies Used</div>
                    <div class="d-flex flex-wrap gap-2">${techBadges}</div>
                  </div>
                </div>
              </article>
            </div>
          `;
        })
        .join("");
    }

    // Certifications & Achievements
    renderCredentialList("certifications-list", data.certifications, "No certifications listed yet.");
    renderCredentialList("achievements-list", data.achievements, "No achievements listed yet.");

    // Contact & Social Section
    const contactEmailLink = document.getElementById("contact-email-link");
    contactEmailLink.href = "mailto:" + data.contact.email;
    document.getElementById("contact-email-text").textContent = data.contact.email;

    const contactPhoneLink = document.getElementById("contact-phone-link");
    contactPhoneLink.href = "tel:" + data.contact.phone;
    document.getElementById("contact-phone-text").textContent = data.contact.phone;

    const contactLinkedinLink = document.getElementById("contact-linkedin-link");
    contactLinkedinLink.href = linkedinUrl;
    document.getElementById("contact-linkedin-text").textContent = formatDisplayUrl(linkedinUrl);

    const contactGithubLink = document.getElementById("contact-github-link");
    contactGithubLink.href = githubUrl;
    document.getElementById("contact-github-text").textContent = formatDisplayUrl(githubUrl);

    document.getElementById("contact-location-text").textContent = data.personal.location;
  }

  function renderCredentialList(elementId, items, emptyMessage) {
    const container = document.getElementById(elementId);
    if (!items || items.length === 0) {
      container.innerHTML = `<p class="small text-muted-custom mb-0">${escapeHtml(emptyMessage)}</p>`;
      return;
    }

    container.innerHTML = items
      .map((item) => {
        return `
          <div class="credential-item">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <h4 class="h6 fw-bold text-navy mb-0">${escapeHtml(item.title)}</h4>
              ${item.year ? `<span class="year-pill-sm">${escapeHtml(item.year)}</span>` : ""}
            </div>
            ${item.issuer ? `<p class="small text-accent-dark fw-semibold mb-1">${escapeHtml(item.issuer)}</p>` : ""}
            ${item.summary ? `<p class="small text-muted-custom mb-0">${escapeHtml(item.summary)}</p>` : ""}
          </div>
        `;
      })
      .join("");
  }

  // --------------------------------------------------------------------------
  // View Switching & Status Messages
  // --------------------------------------------------------------------------
  function updateAuthNavButtons() {
    const loggedIn = isAdminLoggedIn();
    document.getElementById("open-admin-login-btn").classList.toggle("d-none", loggedIn);
    document.getElementById("nav-dashboard-btn").classList.toggle("d-none", !loggedIn);
    document.getElementById("nav-logout-btn").classList.toggle("d-none", !loggedIn);
  }

  function showPublicBanner(message, type) {
    const banner = document.getElementById("public-status-banner");
    const text = document.getElementById("public-status-text");
    banner.className = `alert alert-${type || "success"} status-toast mb-0`;
    text.innerHTML = `<i class="bi bi-check-circle-fill me-2" aria-hidden="true"></i>${escapeHtml(message)}`;
    banner.classList.remove("d-none");
  }

  function hidePublicBanner() {
    document.getElementById("public-status-banner").classList.add("d-none");
  }

  function showDashboardAlert(message, type) {
    const alertBox = document.getElementById("dashboard-alert");
    alertBox.className = `alert alert-${type || "info"} mb-4`;
    alertBox.textContent = message;
    alertBox.classList.remove("d-none");
  }

  function hideDashboardAlert() {
    document.getElementById("dashboard-alert").classList.add("d-none");
  }

  function openDashboardView() {
    if (!isAdminLoggedIn()) return;
    draftData = loadResumeData();
    populateDashboardForm(draftData);
    hideDashboardAlert();
    hidePublicBanner();
    document.getElementById("public-resume-view").classList.add("d-none");
    document.getElementById("admin-dashboard-view").classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showPublicResumeView() {
    document.getElementById("admin-dashboard-view").classList.add("d-none");
    document.getElementById("public-resume-view").classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --------------------------------------------------------------------------
  // Admin Dashboard Form Population & CRUD Controls
  // --------------------------------------------------------------------------
  function populateDashboardForm(data) {
    document.getElementById("edit-name").value = data.personal.name || "";
    document.getElementById("edit-role").value = data.personal.role || "";
    document.getElementById("edit-location").value = data.personal.location || "";
    document.getElementById("edit-hero-intro").value = data.personal.heroIntro || "";
    document.getElementById("edit-about-lead").value = data.personal.aboutLead || "";
    document.getElementById("edit-about-secondary").value = data.personal.aboutSecondary || "";

    document.getElementById("edit-email").value = data.contact.email || "";
    document.getElementById("edit-phone").value = data.contact.phone || "";
    document.getElementById("edit-linkedin").value = data.contact.linkedin || "";
    document.getElementById("edit-github").value = data.contact.github || "";

    renderAdminEducationList();
    renderAdminSkillsList();
    renderAdminProjectsList();
    renderAdminCredentialsList("admin-certifications-list", draftData.certifications, "certification");
    renderAdminCredentialsList("admin-achievements-list", draftData.achievements, "achievement");
  }

  function renderAdminEducationList() {
    const container = document.getElementById("admin-education-list");
    container.innerHTML = draftData.education
      .map((item, idx) => {
        return `
          <div class="dashboard-item-card" data-edu-index="${idx}">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="fw-bold text-navy small">Education Entry #${idx + 1}</span>
              <button type="button" class="btn btn-outline-danger btn-sm remove-edu-btn" data-index="${idx}">
                <i class="bi bi-trash me-1" aria-hidden="true"></i>Remove
              </button>
            </div>
            <div class="row g-2">
              <div class="col-md-6">
                <label class="form-label small fw-semibold">Degree / Level</label>
                <input type="text" class="form-control form-control-sm edu-degree" value="${escapeHtml(item.degree)}">
              </div>
              <div class="col-md-6">
                <label class="form-label small fw-semibold">College / School Name</label>
                <input type="text" class="form-control form-control-sm edu-institution" value="${escapeHtml(item.institution)}">
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Location</label>
                <input type="text" class="form-control form-control-sm edu-location" value="${escapeHtml(item.location || "")}" placeholder="e.g., Madurai">
              </div>
              <div class="col-md-2">
                <label class="form-label small fw-semibold">Score Type</label>
                <select class="form-select form-select-sm edu-score-label">
                  <option value="CGPA" ${item.scoreLabel === "CGPA" ? "selected" : ""}>CGPA</option>
                  <option value="Percentage" ${item.scoreLabel === "Percentage" ? "selected" : ""}>Percentage</option>
                </select>
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold">CGPA / Percentage</label>
                <input type="text" class="form-control form-control-sm edu-score" value="${escapeHtml(item.score || "")}" placeholder="e.g., 7.71 or 88.88%">
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold">Academic Year / Status</label>
                <input type="text" class="form-control form-control-sm edu-year" value="${escapeHtml(item.academicYear || "")}" placeholder="e.g., Currently Pursuing">
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAdminSkillsList() {
    const container = document.getElementById("admin-skills-list");
    container.innerHTML = draftData.skills
      .map((skill, idx) => {
        return `
          <div class="col-md-6 col-lg-4">
            <div class="dashboard-item-card h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                  <strong class="text-navy">${escapeHtml(skill.name)}</strong>
                  <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 remove-skill-btn" data-index="${idx}" aria-label="Remove ${escapeHtml(skill.name)}">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
                <span class="badge bg-info-subtle text-dark mb-2">${escapeHtml(skill.category || "Skill")}</span>
                <p class="small text-muted-custom mb-0">${escapeHtml(skill.description || "")}</p>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAdminProjectsList() {
    const container = document.getElementById("admin-projects-list");
    container.innerHTML = draftData.projects
      .map((project, idx) => {
        const techText = (project.technologies || []).join(", ");
        return `
          <div class="dashboard-item-card" data-proj-index="${idx}">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="fw-bold text-navy small">Project #${idx + 1}</span>
              <button type="button" class="btn btn-outline-danger btn-sm remove-project-btn" data-index="${idx}">
                <i class="bi bi-trash me-1" aria-hidden="true"></i>Remove
              </button>
            </div>
            <div class="row g-2">
              <div class="col-12">
                <label class="form-label small fw-semibold">Project Title</label>
                <input type="text" class="form-control form-control-sm proj-title" value="${escapeHtml(project.title)}">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Project Description</label>
                <textarea class="form-control form-control-sm proj-description" rows="2">${escapeHtml(project.description)}</textarea>
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Technologies Used (comma-separated)</label>
                <input type="text" class="form-control form-control-sm proj-technologies" value="${escapeHtml(techText)}" placeholder="HTML, CSS, JavaScript">
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAdminCredentialsList(containerId, list, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = list
      .map((item, idx) => {
        return `
          <div class="dashboard-item-card" data-cred-type="${type}" data-cred-index="${idx}">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="fw-bold text-navy small text-capitalize">${escapeHtml(type)} #${idx + 1}</span>
              <button type="button" class="btn btn-outline-danger btn-sm remove-cred-btn" data-type="${type}" data-index="${idx}">
                <i class="bi bi-trash me-1" aria-hidden="true"></i>Remove
              </button>
            </div>
            <div class="row g-2">
              <div class="col-md-8">
                <label class="form-label small fw-semibold">Title</label>
                <input type="text" class="form-control form-control-sm cred-title" value="${escapeHtml(item.title)}">
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold">Year</label>
                <input type="text" class="form-control form-control-sm cred-year" value="${escapeHtml(item.year || "")}">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Issuer / Organization</label>
                <input type="text" class="form-control form-control-sm cred-issuer" value="${escapeHtml(item.issuer || "")}">
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold">Summary</label>
                <textarea class="form-control form-control-sm cred-summary" rows="2">${escapeHtml(item.summary || "")}</textarea>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function syncDraftFromInputs() {
    // Personal
    draftData.personal.name = document.getElementById("edit-name").value.trim();
    draftData.personal.role = document.getElementById("edit-role").value.trim();
    draftData.personal.location = document.getElementById("edit-location").value.trim();
    draftData.personal.heroIntro = document.getElementById("edit-hero-intro").value.trim();
    draftData.personal.aboutLead = document.getElementById("edit-about-lead").value.trim();
    draftData.personal.aboutSecondary = document.getElementById("edit-about-secondary").value.trim();

    // Contact & Social
    draftData.contact.email = document.getElementById("edit-email").value.trim();
    draftData.contact.phone = document.getElementById("edit-phone").value.trim();
    draftData.contact.linkedin = document.getElementById("edit-linkedin").value.trim();
    draftData.contact.github = document.getElementById("edit-github").value.trim();

    // Education
    const eduCards = document.querySelectorAll("#admin-education-list [data-edu-index]");
    draftData.education = Array.from(eduCards).map((card, idx) => ({
      degree: card.querySelector(".edu-degree").value.trim(),
      institution: card.querySelector(".edu-institution").value.trim(),
      location: card.querySelector(".edu-location").value.trim(),
      scoreLabel: card.querySelector(".edu-score-label").value,
      score: card.querySelector(".edu-score").value.trim(),
      academicYear: card.querySelector(".edu-year").value.trim(),
      isPrimary: idx === 0
    }));

    // Projects
    const projCards = document.querySelectorAll("#admin-projects-list [data-proj-index]");
    draftData.projects = Array.from(projCards).map((card) => {
      const rawTech = card.querySelector(".proj-technologies").value;
      return {
        title: card.querySelector(".proj-title").value.trim(),
        description: card.querySelector(".proj-description").value.trim(),
        technologies: rawTech
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      };
    });

    // Certifications & Achievements
    draftData.certifications = readCredentialsFromDom("admin-certifications-list");
    draftData.achievements = readCredentialsFromDom("admin-achievements-list");
  }

  function readCredentialsFromDom(containerId) {
    const cards = document.querySelectorAll(`#${containerId} [data-cred-index]`);
    return Array.from(cards).map((card) => ({
      title: card.querySelector(".cred-title").value.trim(),
      year: card.querySelector(".cred-year").value.trim(),
      issuer: card.querySelector(".cred-issuer").value.trim(),
      summary: card.querySelector(".cred-summary").value.trim()
    }));
  }

  // --------------------------------------------------------------------------
  // Action Handlers
  // --------------------------------------------------------------------------
  function handleSaveChanges(event) {
    if (event) event.preventDefault();
    syncDraftFromInputs();

    if (!draftData.personal.name || !draftData.personal.role || !draftData.contact.email) {
      showDashboardAlert("Name, Professional Title, and Email are required.", "danger");
      return;
    }

    saveResumeData(draftData);
    renderPublicResume(draftData);
    showPublicResumeView();
    showPublicBanner("Changes saved! Your public resume page has been updated.", "success");
  }

  function handleCancelDashboard() {
    draftData = null;
    showPublicResumeView();
  }

  function handleResetToDefault() {
    if (!window.confirm("Reset all resume details back to the original default values?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    const freshDefaults = cloneData(DEFAULT_RESUME_DATA);
    draftData = cloneData(freshDefaults);
    renderPublicResume(freshDefaults);
    populateDashboardForm(draftData);
    showDashboardAlert("Resume reset to original default details.", "warning");
  }

  function handleLogout() {
    setAdminLoggedIn(false);
    draftData = null;
    updateAuthNavButtons();
    showPublicResumeView();
    showPublicBanner("You have been logged out of Admin Mode.", "info");
  }

  // --------------------------------------------------------------------------
  // Initialize Event Listeners on Page Load
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    const initialData = loadResumeData();
    renderPublicResume(initialData);
    updateAuthNavButtons();

    const loginModalEl = document.getElementById("adminLoginModal");
    const loginModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(loginModalEl) : null;
    const loginForm = document.getElementById("admin-login-form");
    const loginError = document.getElementById("login-error-alert");

    // Reset login error & fields whenever modal opens
    loginModalEl.addEventListener("show.bs.modal", function () {
      loginError.classList.add("d-none");
      loginForm.reset();
    });

    // Login Form Submit
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;

      if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        setAdminLoggedIn(true);
        updateAuthNavButtons();
        if (loginModal) loginModal.hide();
        openDashboardView();
      } else {
        loginError.classList.remove("d-none");
      }
    });

    // Navbar Buttons
    document.getElementById("nav-dashboard-btn").addEventListener("click", openDashboardView);
    document.getElementById("nav-logout-btn").addEventListener("click", handleLogout);
    document.getElementById("close-status-banner").addEventListener("click", hidePublicBanner);

    // If user clicks a public section link while viewing dashboard, switch back to public view
    document.querySelectorAll('.navbar-nav a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () {
        const navToggle = document.getElementById("nav-toggle");
        if (navToggle) navToggle.checked = false;
        if (!document.getElementById("admin-dashboard-view").classList.contains("d-none")) {
          document.getElementById("admin-dashboard-view").classList.add("d-none");
          document.getElementById("public-resume-view").classList.remove("d-none");
        }
      });
    });

    // Dashboard Top & Bottom Action Buttons
    document.getElementById("admin-resume-form").addEventListener("submit", handleSaveChanges);
    document.getElementById("dashboard-save-top-btn").addEventListener("click", handleSaveChanges);
    document.getElementById("dashboard-cancel-top-btn").addEventListener("click", handleCancelDashboard);
    document.getElementById("dashboard-cancel-btn").addEventListener("click", handleCancelDashboard);
    document.getElementById("dashboard-reset-top-btn").addEventListener("click", handleResetToDefault);
    document.getElementById("dashboard-reset-btn").addEventListener("click", handleResetToDefault);
    document.getElementById("dashboard-logout-top-btn").addEventListener("click", handleLogout);
    document.getElementById("dashboard-logout-btn").addEventListener("click", handleLogout);

    // Add Education
    document.getElementById("add-education-btn").addEventListener("click", function () {
      syncDraftFromInputs();
      draftData.education.push({
        degree: "",
        institution: "",
        location: "",
        scoreLabel: "CGPA",
        score: "",
        academicYear: "",
        isPrimary: false
      });
      renderAdminEducationList();
    });

    // Add Skill
    document.getElementById("add-skill-btn").addEventListener("click", function () {
      const nameInput = document.getElementById("new-skill-name");
      const catInput = document.getElementById("new-skill-category");
      const descInput = document.getElementById("new-skill-desc");
      const name = nameInput.value.trim();

      if (!name) {
        showDashboardAlert("Please enter a skill name before adding.", "warning");
        return;
      }

      hideDashboardAlert();
      draftData.skills.push({
        name: name,
        category: catInput.value.trim() || "Technical Skill",
        description: descInput.value.trim() || "Applied in academic and web development projects."
      });
      nameInput.value = "";
      catInput.value = "";
      descInput.value = "";
      renderAdminSkillsList();
    });

    // Add Project
    document.getElementById("add-project-btn").addEventListener("click", function () {
      syncDraftFromInputs();
      draftData.projects.push({
        title: "",
        description: "",
        technologies: []
      });
      renderAdminProjectsList();
    });

    // Add Certification & Achievement
    document.getElementById("add-certification-btn").addEventListener("click", function () {
      syncDraftFromInputs();
      draftData.certifications.push({
        title: "",
        issuer: "",
        year: "",
        summary: ""
      });
      renderAdminCredentialsList("admin-certifications-list", draftData.certifications, "certification");
    });

    document.getElementById("add-achievement-btn").addEventListener("click", function () {
      syncDraftFromInputs();
      draftData.achievements.push({
        title: "",
        issuer: "",
        year: "",
        summary: ""
      });
      renderAdminCredentialsList("admin-achievements-list", draftData.achievements, "achievement");
    });

    // Delegated Remove Buttons inside Dashboard Lists
    document.getElementById("admin-resume-form").addEventListener("click", function (event) {
      const removeEdu = event.target.closest(".remove-edu-btn");
      if (removeEdu) {
        syncDraftFromInputs();
        draftData.education.splice(Number(removeEdu.dataset.index), 1);
        renderAdminEducationList();
        return;
      }

      const removeSkill = event.target.closest(".remove-skill-btn");
      if (removeSkill) {
        draftData.skills.splice(Number(removeSkill.dataset.index), 1);
        renderAdminSkillsList();
        return;
      }

      const removeProject = event.target.closest(".remove-project-btn");
      if (removeProject) {
        syncDraftFromInputs();
        draftData.projects.splice(Number(removeProject.dataset.index), 1);
        renderAdminProjectsList();
        return;
      }

      const removeCred = event.target.closest(".remove-cred-btn");
      if (removeCred) {
        syncDraftFromInputs();
        const type = removeCred.dataset.type;
        const idx = Number(removeCred.dataset.index);
        if (type === "certification") {
          draftData.certifications.splice(idx, 1);
          renderAdminCredentialsList("admin-certifications-list", draftData.certifications, "certification");
        } else {
          draftData.achievements.splice(idx, 1);
          renderAdminCredentialsList("admin-achievements-list", draftData.achievements, "achievement");
        }
      }
    });
  });
})();
