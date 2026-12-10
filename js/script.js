/* ==========================================================================
   ABHI RESTAURANT — VANILLA JAVASCRIPT INTERACTIONS
   Strict Stack: Vanilla ES6+ JavaScript + Bootstrap 5 Collapse/Modal API
========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const navbar = document.getElementById("mainNavbar");
    const navbarCollapse = document.getElementById("navbarContent");
    const navLinks = document.querySelectorAll(".nav-links-list .nav-link");
    const sections = document.querySelectorAll("main section[id]");
    const revealElements = document.querySelectorAll(".reveal-on-scroll");
    const filterButtons = document.querySelectorAll(".menu-filter-btn");
    const menuCards = document.querySelectorAll(".menu-card-col");
    const reservationForm = document.getElementById("reservationForm");
    const reservationSuccess = document.getElementById("reservationSuccess");
    const successDetailsText = document.getElementById("successDetailsText");
    const bookingRefCode = document.getElementById("bookingRefCode");
    const newReservationBtn = document.getElementById("newReservationBtn");
    const reservationDateInput = document.getElementById("reservationDate");
    const specialRequestsInput = document.getElementById("specialRequests");
    const reserveSpecialBtn = document.getElementById("reserveSpecialBtn");
    const currentYearSpan = document.getElementById("currentYear");

    /* ----------------------------------------------------------------------
       1. Footer Copyright Year
    ---------------------------------------------------------------------- */
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    /* ----------------------------------------------------------------------
       2. Sticky Navbar Scroll Transition & Active Section Highlight
    ---------------------------------------------------------------------- */
    const updateNavbarState = () => {
        if (!navbar) return;
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    };

    const updateActiveNavLink = () => {
        const scrollPosition = window.scrollY + 140;
        let currentSectionId = "home";

        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute("id");
            }
        });

        // Map Chef's Special to Experience or Menu nav item cleanly if scrolled there
        const mappedId = currentSectionId === "chefs-special" ? "menu" : currentSectionId;

        navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("active", href === `#${mappedId}`);
        });
    };

    updateNavbarState();
    updateActiveNavLink();

    window.addEventListener("scroll", () => {
        updateNavbarState();
        updateActiveNavLink();
    }, { passive: true });

    /* ----------------------------------------------------------------------
       3. Mobile Menu Auto-Close & Smooth Anchor Navigation
    ---------------------------------------------------------------------- */
    const closeMobileMenu = () => {
        if (navbarCollapse && navbarCollapse.classList.contains("show") && window.bootstrap) {
            const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
            bsCollapse.hide();
        }
    };

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const targetId = anchor.getAttribute("href");
            if (!targetId || targetId === "#") return;

            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            event.preventDefault();
            closeMobileMenu();

            targetEl.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    });

    /* ----------------------------------------------------------------------
       4. Section Reveal Animations via Intersection Observer
    ---------------------------------------------------------------------- */
    if ("IntersectionObserver" in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        });

        revealElements.forEach((el) => revealObserver.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add("is-visible"));
    }

    /* ----------------------------------------------------------------------
       5. Signature Menu Category Filtering
    ---------------------------------------------------------------------- */
    if (filterButtons.length > 0 && menuCards.length > 0) {
        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const selectedCategory = button.dataset.filter;

                filterButtons.forEach((btn) => btn.classList.remove("active"));
                button.classList.add("active");

                menuCards.forEach((cardCol) => {
                    const cardCategory = cardCol.dataset.category;
                    const matches = selectedCategory === "all" || cardCategory === selectedCategory;

                    if (matches) {
                        cardCol.classList.remove("is-filtered-out");
                        cardCol.classList.add("is-visible");
                    } else {
                        cardCol.classList.add("is-filtered-out");
                    }
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       6. Chef's Special Modal -> Pre-fill Reservation CTA
    ---------------------------------------------------------------------- */
    if (reserveSpecialBtn) {
        reserveSpecialBtn.addEventListener("click", () => {
            if (specialRequestsInput && !specialRequestsInput.value.trim()) {
                specialRequestsInput.value = "Requesting the Raan-e-Abhi Chef's Special Tasting.";
            }
            const contactSection = document.getElementById("contact");
            if (contactSection) {
                setTimeout(() => {
                    contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 220);
            }
        });
    }

    /* ----------------------------------------------------------------------
       7. Table Reservation Form Validation & Feedback
    ---------------------------------------------------------------------- */
    const getTodayISODate = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    if (reservationDateInput) {
        const todayISO = getTodayISODate();
        reservationDateInput.min = todayISO;

        reservationDateInput.addEventListener("change", () => {
            if (reservationDateInput.value && reservationDateInput.value < todayISO) {
                reservationDateInput.setCustomValidity("Please choose today or an upcoming date.");
            } else {
                reservationDateInput.setCustomValidity("");
            }
        });
    }

    const formatReadableDate = (isoDate) => {
        if (!isoDate) return "";
        const [year, month, day] = isoDate.split("-").map(Number);
        const dateObj = new Date(year, month - 1, day);
        return dateObj.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    if (reservationForm && reservationSuccess) {
        reservationForm.addEventListener("submit", (event) => {
            event.preventDefault();
            event.stopPropagation();

            // Re-validate date against today
            if (reservationDateInput) {
                const todayISO = getTodayISODate();
                if (reservationDateInput.value && reservationDateInput.value < todayISO) {
                    reservationDateInput.setCustomValidity("Please choose today or an upcoming date.");
                } else {
                    reservationDateInput.setCustomValidity("");
                }
            }

            if (!reservationForm.checkValidity()) {
                reservationForm.classList.add("was-validated");
                const firstInvalid = reservationForm.querySelector(":invalid");
                if (firstInvalid) {
                    firstInvalid.focus();
                }
                return;
            }

            const guestName = document.getElementById("guestName").value.trim();
            const guestEmail = document.getElementById("guestEmail").value.trim();
            const guestCount = document.getElementById("guestCount").value;
            const resDate = formatReadableDate(reservationDateInput.value);
            const resTime = document.getElementById("reservationTime").value;
            const randomRef = `ABHI-${Math.floor(1000 + Math.random() * 9000)}`;

            if (bookingRefCode) {
                bookingRefCode.textContent = randomRef;
            }

            if (successDetailsText) {
                successDetailsText.textContent =
                    `Thank you, ${guestName}. Your table request for ${guestCount} on ${resDate} at ${resTime} has been registered. A confirmation summary has been prepared for ${guestEmail}.`;
            }

            reservationForm.classList.add("d-none");
            reservationSuccess.classList.remove("d-none");
        });
    }

    if (newReservationBtn && reservationForm && reservationSuccess) {
        newReservationBtn.addEventListener("click", () => {
            reservationForm.reset();
            reservationForm.classList.remove("was-validated");
            if (reservationDateInput) {
                reservationDateInput.setCustomValidity("");
                reservationDateInput.min = getTodayISODate();
            }
            reservationSuccess.classList.add("d-none");
            reservationForm.classList.remove("d-none");
        });
    }
});
