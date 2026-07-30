const body = document.body;
const themeToggle = document.querySelector("#theme-toggle");
const menuToggle = document.querySelector("#menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const pdfButton = document.querySelector("#download-pdf");
const navLinks = document.querySelectorAll('.desktop-nav a, .mobile-nav a');

function setTheme(theme) {
    const dark = theme === "dark";
    body.classList.toggle("dark-theme", dark);
    themeToggle.innerHTML = dark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    themeToggle.setAttribute("aria-label", dark ? "밝은 테마로 전환" : "어두운 테마로 전환");
}

const savedTheme = localStorage.getItem("portfolio-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
setTheme(savedTheme || preferredTheme);

themeToggle.addEventListener("click", () => {
    const nextTheme = body.classList.contains("dark-theme") ? "light" : "dark";
    localStorage.setItem("portfolio-theme", nextTheme);
    setTheme(nextTheme);
});

function closeMobileMenu() {
    mobileNav.classList.remove("open");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    menuToggle.setAttribute("aria-label", "메뉴 열기");
}

menuToggle.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuToggle.innerHTML = open
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    menuToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
});

navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
});

const observedSections = [...document.querySelectorAll("main section[id]")];
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) {
            return;
        }

        document.querySelectorAll(".desktop-nav a").forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
    });
}, {
    rootMargin: "-25% 0px -65% 0px",
});

observedSections.forEach((section) => sectionObserver.observe(section));

pdfButton.addEventListener("click", async () => {
    const originalContent = pdfButton.innerHTML;
    pdfButton.disabled = true;
    pdfButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 생성 중';

    try {
        await html2pdf()
            .set({
                margin: 0,
                filename: "backend-engineering-portfolio.pdf",
                image: { type: "jpeg", quality: 0.96 },
                html2canvas: { scale: 1.5, useCORS: true },
                jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
                pagebreak: { mode: ["css", "legacy"] },
            })
            .from(document.querySelector("#portfolio"))
            .save();
    } finally {
        pdfButton.disabled = false;
        pdfButton.innerHTML = originalContent;
    }
});
