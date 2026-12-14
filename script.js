/* ------------------------------------------------
   THEME TOGGLE
------------------------------------------------ */


const themeToggle =
    document.querySelector("#theme-toggle");


const savedTheme =
    localStorage.getItem("theme");


if (savedTheme === "dark") {

    document.body.classList.add(
        "dark-mode"
    );

}


function updateThemeButton() {

    const darkMode =
        document.body.classList.contains(
            "dark-mode"
        );


    if (darkMode) {

        themeToggle.textContent =
            "DISPLAY // DARK";


        themeToggle.setAttribute(
            "aria-pressed",
            "true"
        );

    } else {

        themeToggle.textContent =
            "DISPLAY // LIGHT";


        themeToggle.setAttribute(
            "aria-pressed",
            "false"
        );

    }

}


themeToggle.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "dark-mode"
        );


        const darkMode =
            document.body.classList.contains(
                "dark-mode"
            );


        localStorage.setItem(
            "theme",
            darkMode
                ? "dark"
                : "light"
        );


        updateThemeButton();

    }
);


updateThemeButton();



/* ------------------------------------------------
   SCROLL HUD
------------------------------------------------ */

/*
 * AI Prompt — December 13, 2026 (Condensed from original conversation).
 * Prompt 1 — Wheel design and animation
 * Design assistance: ChatGPT. Implementation: Codex.
 *
 * I want to make the scroll wheel in the bottom-left corner feel smaller and
 * more polished. Reduce its size by around 35%, make the rings thinner, and add
 * small measurement markings so it looks more like a precision instrument.
 * Make sure the section number stays centered.
 *
 * Right now, the wheel rotates at different speeds depending on the length of
 * the section, which is especially noticeable in Projects. I'd like the outer
 * ring to rotate consistently based on scroll distance, while the section
 * labels only transition when approaching the next section.
 *
 * There is also an issue where the wheel overshoots its position and snaps
 * back when scrolling quickly near the footer or changing scroll direction.
 * Fix this so the movement feels smooth and consistent.
 *
 * Keep the existing colors and overall Y2K aesthetic, and make sure it works
 * in both light and dark mode.
 */


const measurementRing = document.querySelector(".section-measurement-ring");
const sectionLabels = document.querySelector(".callout-labels");
const sectionNumber = document.querySelector("#section-number");
const currentSectionStatus = document.querySelector("#current-section-status");
const sectionHeadings = document.querySelectorAll(
    "#intro-heading, #about-heading, #projects-heading, #contact-heading"
);
const sectionTitles = document.querySelectorAll(".callout-title");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const degreesPerPixel = 0.16;
const transitionHalfWidth = 48;
let sectionBoundaries = [];
let activeSectionIndex = -1;

const ticks = document.createDocumentFragment();

for (let angle = 0; angle < 360; angle += 6) {
    const tick = document.createElement("span");
    tick.className = "section-tick";
    tick.style.setProperty("--tick-angle", angle + "deg");
    ticks.append(tick);
}

measurementRing.append(ticks);

function updateHud() {
    const scroll = Math.max(0, window.scrollY);
    let activeIndex = 0;
    let labelPosition = 0;

    sectionBoundaries.forEach(function (boundary, index) {
        if (scroll >= boundary) {
            activeIndex = index + 1;
        }

        // Smoothstep changes the label only within 48 px of the boundary.
        const progress = Math.min(1, Math.max(0,
            (scroll - boundary + transitionHalfWidth) / (2 * transitionHalfWidth)
        ));
        labelPosition += progress * progress * (3 - 2 * progress);
    });

    const rotation = reducedMotion.matches ? 0 : -(scroll * degreesPerPixel) % 360;
    measurementRing.style.transform = "rotate(" + rotation + "deg)";
    sectionLabels.style.setProperty("--label-offset", reducedMotion.matches ? -activeIndex : -labelPosition);

    if (activeIndex !== activeSectionIndex) {
        activeSectionIndex = activeIndex;
        sectionNumber.textContent = "//" + String(activeIndex + 1).padStart(2, "0");
        currentSectionStatus.textContent = sectionTitles[activeIndex].textContent;
    }
}

function measureSections() {
    const viewportCenter = window.innerHeight / 2;

    sectionBoundaries = Array.from(sectionHeadings).slice(1).map(function (heading) {
        return Math.max(0, heading.getBoundingClientRect().top + window.scrollY - viewportCenter);
    });

    updateHud();
}

window.addEventListener("scroll", updateHud, { passive: true });
window.addEventListener("resize", measureSections);
reducedMotion.addEventListener("change", updateHud);

const hudLayoutObserver = new ResizeObserver(measureSections);
hudLayoutObserver.observe(document.querySelector("header"));
hudLayoutObserver.observe(document.querySelector("main"));

measureSections();
