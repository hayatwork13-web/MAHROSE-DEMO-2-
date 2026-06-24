/**
 * MahRose Beauty Parlour - Premium Interactive Script
 * Handles custom animations, services filtering, review management, 
 * and direct WhatsApp appointment generation.
 */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide Icons via CDN
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // --- Dynamic State ---
  let appState = {
    totalReviews: 182,
    averageRating: 3.5,
    sumOfRatings: 182 * 3.5, // 637
    userReviews: []
  };

  // --- Header Scroll Effect ---
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.classList.add("nav-scrolled");
    } else {
      navbar.classList.remove("nav-scrolled");
    }
  });

  // --- Mobile Menu Toggle ---
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileMenuIconOpen = document.getElementById("menu-icon-open");
  const mobileMenuIconClose = document.getElementById("menu-icon-close");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.contains("hidden");
      if (isOpen) {
        mobileMenu.classList.remove("hidden");
        mobileMenu.classList.add("flex");
        mobileMenuIconOpen.classList.add("hidden");
        mobileMenuIconClose.classList.remove("hidden");
      } else {
        mobileMenu.classList.add("hidden");
        mobileMenu.classList.remove("flex");
        mobileMenuIconOpen.classList.remove("hidden");
        mobileMenuIconClose.classList.add("hidden");
      }
    });

    // Close menu on link click
    const mobileLinks = mobileMenu.querySelectorAll("a");
    mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
        mobileMenu.classList.remove("flex");
        mobileMenuIconOpen.classList.remove("hidden");
        mobileMenuIconClose.classList.add("hidden");
      });
    });
  }

  // --- Services Dynamic Filtering ---
  const tabBtns = document.querySelectorAll(".service-tab-btn");
  const serviceCards = document.querySelectorAll(".service-card");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active class from all buttons
      tabBtns.forEach(b => b.classList.remove("active"));
      // Add active class to clicked button
      btn.classList.add("active");

      const category = btn.getAttribute("data-category");

      // Filter cards
      serviceCards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
          card.classList.remove("hidden");
          card.classList.add("show");
        } else {
          card.classList.add("hidden");
          card.classList.remove("show");
        }
      });
    });
  });

  // Trigger default filter 'all' on load
  const activeTab = document.querySelector(".service-tab-btn.active");
  if (activeTab) {
    activeTab.click();
  }

  // --- Interactive Booking System (Multi-Step Wizard) ---
  let currentStep = 1;
  const totalSteps = 4;
  const stepIndicators = document.querySelectorAll(".step-dot");
  const stepPanels = document.querySelectorAll(".step-panel");
  const nextBtn = document.getElementById("btn-next-step");
  const prevBtn = document.getElementById("btn-prev-step");
  const submitBtn = document.getElementById("btn-submit-booking");

  // Booking Form Fields
  const serviceSelect = document.getElementById("booking-service");
  const dateInput = document.getElementById("booking-date");
  const timeSelect = document.getElementById("booking-time");
  const nameInput = document.getElementById("booking-name");
  const phoneInput = document.getElementById("booking-phone");
  const noteInput = document.getElementById("booking-notes");

  // Summary Fields
  const summaryService = document.getElementById("summary-service");
  const summaryDateTime = document.getElementById("summary-datetime");
  const summaryName = document.getElementById("summary-name");
  const summaryPhone = document.getElementById("summary-phone");

  // Set minimum date to today
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  function updateBookingWizard() {
    // Update panels
    stepPanels.forEach(panel => {
      const panelStep = parseInt(panel.getAttribute("data-step"));
      if (panelStep === currentStep) {
        panel.classList.remove("hidden");
      } else {
        panel.classList.add("hidden");
      }
    });

    // Update dots
    stepIndicators.forEach(dot => {
      const dotStep = parseInt(dot.getAttribute("data-step"));
      dot.classList.remove("active", "completed");
      if (dotStep === currentStep) {
        dot.classList.add("active");
      } else if (dotStep < currentStep) {
        dot.classList.add("completed");
      }
    });

    // Update controls
    if (currentStep === 1) {
      prevBtn.classList.add("invisible");
      nextBtn.classList.remove("hidden");
      submitBtn.classList.add("hidden");
    } else if (currentStep === totalSteps) {
      prevBtn.classList.remove("invisible");
      nextBtn.classList.add("hidden");
      submitBtn.classList.remove("hidden");
      populateSummary();
    } else {
      prevBtn.classList.remove("invisible");
      nextBtn.classList.remove("hidden");
      submitBtn.classList.add("hidden");
    }
  }

  function validateStep(step) {
    if (step === 1) {
      if (!serviceSelect.value) {
        showToast("Please select a service first");
        return false;
      }
    } else if (step === 2) {
      if (!dateInput.value) {
        showToast("Please choose a date");
        return false;
      }
      if (!timeSelect.value) {
        showToast("Please choose a time slot");
        return false;
      }
    } else if (step === 3) {
      if (!nameInput.value.trim()) {
        showToast("Please enter your name");
        return false;
      }
      if (!phoneInput.value.trim()) {
        showToast("Please enter your phone number");
        return false;
      }
    }
    return true;
  }

  function populateSummary() {
    if (summaryService) summaryService.textContent = serviceSelect.options[serviceSelect.selectedIndex].text;
    if (summaryDateTime) summaryDateTime.textContent = `${dateInput.value} at ${timeSelect.options[timeSelect.selectedIndex].text}`;
    if (summaryName) summaryName.textContent = nameInput.value.trim();
    if (summaryPhone) summaryPhone.textContent = phoneInput.value.trim();
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (validateStep(currentStep)) {
        if (currentStep < totalSteps) {
          currentStep++;
          updateBookingWizard();
        }
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (currentStep > 1) {
        currentStep--;
        updateBookingWizard();
      }
    });
  }

  // Pre-fill service from homepage links
  window.selectService = function(serviceValue) {
    if (serviceSelect) {
      serviceSelect.value = serviceValue;
      currentStep = 1;
      updateBookingWizard();
      
      const bookingSection = document.getElementById("booking-section");
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  // Compile booking & trigger WhatsApp dispatch
  const bookingForm = document.getElementById("appointment-wizard-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const serviceText = serviceSelect.options[serviceSelect.selectedIndex].text;
      const dateVal = dateInput.value;
      const timeVal = timeSelect.options[timeSelect.selectedIndex].text;
      const nameVal = nameInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const noteVal = noteInput.value.trim() || "No additional notes";

      const baseMessage = "Hello MahRose Beauty Parlour, I would like to book an appointment.";
      const formattedMessage = `${baseMessage}\n\n*APPOINTMENT DETAILS*\n• *Service:* ${serviceText}\n• *Date:* ${dateVal}\n• *Time:* ${timeVal}\n\n*CLIENT CONTACT*\n• *Name:* ${nameVal}\n• *Phone:* ${phoneVal}\n• *Notes:* ${noteVal}`;
      
      // WhatsApp phone number
      const whatsappNumber = "92222720286";
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(formattedMessage)}`;

      showToast("Preparing WhatsApp booking... Redirecting");
      
      setTimeout(() => {
        window.open(whatsappUrl, "_blank");
      }, 1000);
    });
  }

  // --- Live Testimonial / Review Submission Manager ---
  const reviewForm = document.getElementById("salon-review-form");
  const reviewStarsContainer = document.getElementById("rating-stars-select");
  const reviewsContainer = document.getElementById("testimonials-grid");
  const ratingStatsCount = document.getElementById("stats-review-count");
  const ratingHeroCount = document.getElementById("hero-review-count");
  const ratingAverageBadge = document.getElementById("average-rating-badge");
  const ratingAverageStars = document.getElementById("average-rating-stars");

  let selectedRating = 5;

  if (reviewStarsContainer) {
    const starIcons = reviewStarsContainer.querySelectorAll("i");
    starIcons.forEach(star => {
      star.addEventListener("click", () => {
        const value = parseInt(star.getAttribute("data-value"));
        selectedRating = value;

        // Update active stars UI
        starIcons.forEach((s, idx) => {
          if (idx < value) {
            s.classList.add("text-yellow-400", "fill-yellow-400");
            s.classList.remove("text-gray-300");
          } else {
            s.classList.remove("text-yellow-400", "fill-yellow-400");
            s.classList.add("text-gray-300");
          }
        });
      });
    });
  }

  if (reviewForm && reviewsContainer) {
    reviewForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const reviewerName = document.getElementById("review-name").value.trim();
      const reviewerText = document.getElementById("review-text").value.trim();
      const reviewerService = document.getElementById("review-service").value;

      if (!reviewerName || !reviewerText) {
        showToast("Please fill in your name and comment");
        return;
      }

      // Generate Initials
      const initials = reviewerName
        .split(" ")
        .map(n => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase() || "C";

      // Increment stats
      appState.totalReviews += 1;
      appState.sumOfRatings += selectedRating;
      appState.averageRating = (appState.sumOfRatings / appState.totalReviews).toFixed(1);

      // Create new review card
      const reviewCard = document.createElement("div");
      reviewCard.className = "luxury-card p-6 rounded-2xl flex flex-col justify-between opacity-0 translate-y-4 transition-all duration-500 animate-fade-in-up";
      
      let starsHtml = "";
      for (let i = 1; i <= 5; i++) {
        if (i <= selectedRating) {
          starsHtml += `<i data-lucide="star" class="w-4 h-4 text-yellow-400 fill-yellow-400"></i>`;
        } else {
          starsHtml += `<i data-lucide="star" class="w-4 h-4 text-gray-200"></i>`;
        }
      }

      reviewCard.innerHTML = `
        <div>
          <div class="flex items-center gap-1 mb-4">
            ${starsHtml}
          </div>
          <p class="text-textDark italic mb-6">"${reviewerText}"</p>
        </div>
        <div class="flex items-center gap-4 pt-4 border-t border-borderRose">
          <div class="w-10 h-10 rounded-full rose-gold-gradient text-white flex items-center justify-center font-bold text-sm">
            ${initials}
          </div>
          <div>
            <h4 class="font-bold text-sm text-textDark">${reviewerName}</h4>
            <p class="text-xs text-accentRose font-medium">${reviewerService}</p>
          </div>
        </div>
      `;

      // Prepend review to grid
      reviewsContainer.insertBefore(reviewCard, reviewsContainer.firstChild);

      // Re-trigger Lucide icons for the new card
      if (typeof lucide !== "undefined") {
        lucide.createIcons();
      }

      // Update displayed counts
      if (ratingStatsCount) ratingStatsCount.textContent = `${appState.totalReviews} reviews`;
      if (ratingHeroCount) ratingHeroCount.textContent = `${appState.totalReviews} Client Reviews`;
      if (ratingAverageBadge) ratingAverageBadge.textContent = appState.averageRating;
      
      // Update average stars in ratings summary
      if (ratingAverageStars) {
        let avgStarsHtml = "";
        const roundedAvg = Math.round(appState.averageRating * 2) / 2; // round to nearest 0.5
        for (let i = 1; i <= 5; i++) {
          if (i <= roundedAvg) {
            avgStarsHtml += `<i data-lucide="star" class="w-5 h-5 text-yellow-400 fill-yellow-400"></i>`;
          } else if (i - 0.5 === roundedAvg) {
            avgStarsHtml += `<i data-lucide="star-half" class="w-5 h-5 text-yellow-400 fill-yellow-400"></i>`;
          } else {
            avgStarsHtml += `<i data-lucide="star" class="w-5 h-5 text-gray-200"></i>`;
          }
        }
        ratingAverageStars.innerHTML = avgStarsHtml;
        if (typeof lucide !== "undefined") {
          lucide.createIcons();
        }
      }

      // Reset form & UI
      reviewForm.reset();
      selectedRating = 5;
      if (reviewStarsContainer) {
        reviewStarsContainer.querySelectorAll("i").forEach(s => {
          s.classList.add("text-yellow-400", "fill-yellow-400");
          s.classList.remove("text-gray-300");
        });
      }

      showToast("Thank you! Your luxury salon review was posted.");
    });
  }

  // --- Collapsible Details (FAQ Accordion) ---
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach(item => {
    const header = item.querySelector(".faq-header");
    header.addEventListener("click", () => {
      const isActive = item.classList.contains("active");
      
      // Collapse all first for clean single open accordion look
      faqItems.forEach(i => i.classList.remove("active"));
      
      if (!isActive) {
        item.classList.add("active");
      }
    });
  });

  // --- Custom Toast / Banner Notifier ---
  const toastNotification = document.getElementById("toast-notification");
  const toastMessage = document.getElementById("toast-message");

  function showToast(message) {
    if (toastNotification && toastMessage) {
      toastMessage.textContent = message;
      toastNotification.classList.add("show");
      
      setTimeout(() => {
        toastNotification.classList.remove("show");
      }, 4000);
    } else {
      alert(message);
    }
  }
});
