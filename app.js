/**
 * TRIP HELPER - LOGISTICS CORE APPLICATION CONTROLLER
 * Orchestrates views, state management, localStorage, and visual components.
 */
document.addEventListener("DOMContentLoaded", () => {
  
  // ==========================================
  // 1. APPLICATION STATE
  // ==========================================
  const state = {
    trips: [],
    activeView: "dashboard",
    apiKey: null,
    engine: "simulated" // "simulated" or "gemini"
  };

  // ==========================================
  // 2. ELEMENT SELECTORS
  // ==========================================
  // Layout views
  const views = {
    dashboard: document.getElementById("dashboard-view"),
    "add-trip": document.getElementById("add-trip-view"),
    "trips-feed": document.getElementById("trips-feed-view"),
    analytics: document.getElementById("analytics-view"),
    settings: document.getElementById("settings-view")
  };
  
  // Navigation elements
  const menuButtons = document.querySelectorAll(".menu-item");
  const viewTitle = document.getElementById("view-title");
  const viewSubtitle = document.getElementById("view-subtitle");
  const currentEngineStatus = document.getElementById("current-engine-status");
  const tripsCountBadge = document.getElementById("trips-count-badge");
  
  // Header Buttons
  const quickSeedBtn = document.getElementById("quick-seed-btn");
  const navToAddTripBtn = document.getElementById("nav-to-add-trip");
  const dashboardViewAllBtn = document.getElementById("dashboard-view-all-trips-btn");

  // KPI DOM Nodes
  const kpiTotalTrips = document.getElementById("kpi-total-trips");
  const kpiTotalDistance = document.getElementById("kpi-total-distance");
  const kpiAvgRating = document.getElementById("kpi-avg-rating");
  const kpiStarsFill = document.getElementById("kpi-stars-fill");
  const kpiSentimentSummary = document.getElementById("kpi-feedback-sentiment-summary");
  const kpiActiveIssues = document.getElementById("kpi-active-issues");

  // Dashboard Split Panels
  const dashboardChecklist = document.getElementById("dashboard-checklist");
  const pendingActionsBadge = document.getElementById("pending-actions-badge");
  const dashboardRecentTrips = document.getElementById("dashboard-recent-trips");

  // Add Trip Form Elements
  const tripForm = document.getElementById("trip-notes-form");
  const notesTextarea = document.getElementById("trip-notes");
  const charCounter = document.getElementById("char-counter");
  const templateBtns = document.querySelectorAll(".template-btn");
  const processSubmitBtn = document.getElementById("process-submit-btn");

  // Trips Feed Toolbar
  const feedSearchInput = document.getElementById("feed-search-input");
  const feedFilterTabs = document.querySelectorAll("#feed-filter-tabs .tab");
  const tripsFeedContainer = document.getElementById("trips-feed-container");

  // Analytics Elements
  const analyticsPositivePercent = document.getElementById("analytics-positive-percent");
  const barPositive = document.getElementById("bar-sentiment-positive");
  const valPositive = document.getElementById("val-sentiment-positive");
  const barNeutral = document.getElementById("bar-sentiment-neutral");
  const valNeutral = document.getElementById("val-sentiment-neutral");
  const barNegative = document.getElementById("bar-sentiment-negative");
  const valNegative = document.getElementById("val-sentiment-negative");
  const analyticsIssuesList = document.getElementById("analytics-issues-list");
  const analyticsAvgDistance = document.getElementById("analytics-avg-distance");
  const analyticsMaxDistance = document.getElementById("analytics-max-distance");
  const analyticsMinDistance = document.getElementById("analytics-min-distance");
  const longHaulPercentageText = document.getElementById("long-haul-percentage-text");
  const longHaulBarFill = document.getElementById("long-haul-bar-fill");

  // Settings Panel Removed (Purged)

  // Loader Modal & Steps
  const loadingOverlay = document.getElementById("loading-overlay");
  const loaderStatus = document.getElementById("loader-status");
  const loaderTitle = document.getElementById("loader-title");
  
  // Toast container
  const toastContainer = document.getElementById("toast-container");


  // ==========================================
  // 3. CORE ROUTER & VIEWS SWITCHER
  // ==========================================
  const viewHeaders = {
    dashboard: { title: "Dashboard Overview", subtitle: "Real-time fleet statistics and critical next action queues." },
    "add-trip": { title: "Process Trip Logs", subtitle: "Submit driver reports to extract parameters using intelligent AI pipelines." },
    "trips-feed": { title: "Completed Fleet Runs", subtitle: "Browse, filter, and review analyzed trip summaries." },
    analytics: { title: "Operational Insights", subtitle: "Fleet diagnostic patterns and customer satisfaction distributions." }
  };

  function switchView(viewName) {
    if (!views[viewName]) return;
    
    state.activeView = viewName;

    // Toggle panel visibility
    Object.keys(views).forEach(name => {
      if (name === viewName) {
        views[name].classList.add("active");
      } else {
        views[name].classList.remove("active");
      }
    });

    // Toggle menu active classes
    menuButtons.forEach(btn => {
      if (btn.getAttribute("data-view") === viewName) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update Header Text
    viewTitle.textContent = viewHeaders[viewName].title;
    viewSubtitle.textContent = viewHeaders[viewName].subtitle;

    // Scroll container to top
    views[viewName].scrollTop = 0;

    // Custom view trigger loads
    if (viewName === "dashboard") {
      renderDashboard();
    } else if (viewName === "trips-feed") {
      renderTripsFeed();
    } else if (viewName === "analytics") {
      renderAnalytics();
    }
  }


  // ==========================================
  // 4. PERSISTENCE & BOOTSTRAP
  // ==========================================
  function initApp() {
    // 1. Force Simulated Offline Engine Mode
    state.engine = "simulated";
    state.apiKey = null;

    // 2. Load trips database
    const savedTrips = localStorage.getItem("velo_trips");
    if (savedTrips) {
      try {
        state.trips = JSON.parse(savedTrips);
      } catch (e) {
        console.error("Error loading saved trips, resetting database.");
        state.trips = [...window.INITIAL_MOCK_TRIPS];
        saveTripsToStorage();
      }
    } else {
      // Seed initial mock data
      state.trips = [...window.INITIAL_MOCK_TRIPS];
      saveTripsToStorage();
    }

    // Set dynamic default date input to current date
    const dateInput = document.getElementById("trip-date");
    if (dateInput) {
      dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Sync menu counts
    updateCoreMenuWidgets();

    // Initialize Star Rating Selector event listeners
    initStarRatingSelectors();

    // Initial render
    switchView("dashboard");
    showToast("Trip Helper logistics system initialized in offline simulated mode.", "info");
  }

  function saveTripsToStorage() {
    localStorage.setItem("velo_trips", JSON.stringify(state.trips));
    updateCoreMenuWidgets();
  }

  function updateCoreMenuWidgets() {
    tripsCountBadge.textContent = state.trips.length;
  }


  // ==========================================
  // 5. TOAST COMPONENT
  // ==========================================
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let iconSvg = "";
    if (type === "success") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === "error") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-red)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <span>${message}</span>
      <button class="toast-close">&times;</button>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove toast
    const removeTimer = setTimeout(() => {
      toast.style.animation = "toast-slide-in 0.3s reverse forwards";
      toast.addEventListener("animationend", () => toast.remove());
    }, 4000);

    toast.querySelector(".toast-close").addEventListener("click", () => {
      clearTimeout(removeTimer);
      toast.remove();
    });
  }


  // ==========================================
  // 6. DASHBOARD CALCULATIONS & RENDER
  // ==========================================
  function renderDashboard() {
    const totalCount = state.trips.length;
    kpiTotalTrips.textContent = totalCount;

    // Calculate Mileage
    let totalMiles = 0;
    let totalRating = 0;
    let activeIssuesCount = 0;
    let unresolvedActionsCount = 0;
    
    const checklistItems = [];

    state.trips.forEach(trip => {
      totalMiles += trip.summary.distanceVal || 0;
      totalRating += trip.summary.rating || 0;
      
      const hasUnresolvedActions = trip.summary.nextActions.some(act => !act.completed);
      
      // If trip has pending tasks, count its issues as "active issues"
      if (hasUnresolvedActions) {
        activeIssuesCount += trip.summary.issues.length;
      }
      
      trip.summary.nextActions.forEach(action => {
        if (!action.completed) {
          unresolvedActionsCount++;
          checklistItems.push({
            action,
            driverName: trip.driverName,
            vehicleId: trip.vehicleId,
            tripId: trip.id
          });
        }
      });
    });

    kpiTotalDistance.textContent = totalMiles.toLocaleString() + " mi";
    
    // Set Target Bar Width (capped at 10,000 miles standard fleet target for view limits)
    const targetWidthPercent = Math.min(100, (totalMiles / 10000) * 100);
    const targetBar = document.querySelector(".mileage-bar-fill");
    if (targetBar) targetBar.style.width = `${targetWidthPercent}%`;

    // Rating Average
    const avgRating = totalCount > 0 ? (totalRating / totalCount) : 0;
    kpiAvgRating.textContent = avgRating.toFixed(1);
    
    // Rating star percentage width
    const starsPercent = (avgRating / 5) * 100;
    kpiStarsFill.style.width = `${starsPercent}%`;
    
    // Sentiment descriptive summary
    if (avgRating >= 4.2) {
      kpiSentimentSummary.textContent = "Excellent Satisfaction";
      kpiSentimentSummary.className = "kpi-context text-cyan";
    } else if (avgRating >= 3.5) {
      kpiSentimentSummary.textContent = "Favorable Average";
      kpiSentimentSummary.className = "kpi-context text-green";
    } else if (avgRating >= 2.5) {
      kpiSentimentSummary.textContent = "Moderate Standard";
      kpiSentimentSummary.className = "kpi-context";
    } else {
      kpiSentimentSummary.textContent = "Action Required (Low)";
      kpiSentimentSummary.className = "kpi-context text-warning";
    }

    kpiActiveIssues.textContent = activeIssuesCount;
    if (pendingActionsBadge) pendingActionsBadge.textContent = unresolvedActionsCount;

    // Render Actions Checklist (limit to 6 items to avoid dashboard clutter)
    if (dashboardChecklist) {
      dashboardChecklist.innerHTML = "";
      if (checklistItems.length === 0) {
        dashboardChecklist.innerHTML = `
          <li class="empty-state">
            <div class="empty-icon">🎉</div>
            <p class="text-sm">All clean! No pending trip next actions.</p>
          </li>
        `;
      } else {
        checklistItems.slice(0, 6).forEach(item => {
          const li = document.createElement("li");
          li.className = "action-item";
          li.innerHTML = `
            <div class="action-checkbox-wrapper">
              <input type="checkbox" class="custom-checkbox dashboard-act-check" 
                data-trip-id="${item.tripId}" 
                data-action-id="${item.action.id}">
            </div>
            <div class="action-text-block">
              <span class="action-text">${item.action.text}</span>
              <div class="action-meta">
                <span>Driver: ${item.driverName}</span>
                <span class="meta-dot"></span>
                <span>Truck: ${item.vehicleId}</span>
              </div>
            </div>
          `;
          dashboardChecklist.appendChild(li);
        });

        // Bind Checklist change events
        document.querySelectorAll(".dashboard-act-check").forEach(checkbox => {
          checkbox.addEventListener("change", handleActionToggle);
        });
      }
    }

    // Render Recent Trips Table (limit to 5)
    dashboardRecentTrips.innerHTML = "";
    if (state.trips.length === 0) {
      dashboardRecentTrips.innerHTML = `
        <div class="empty-state">
          <p class="text-sm">No trip entries processed yet. Use "Process New Trip" to begin.</p>
        </div>
      `;
    } else {
      const table = document.createElement("table");
      table.className = "logistics-table";
      table.innerHTML = `
        <thead>
          <tr>
            <th>Driver & Truck</th>
            <th>From (Origin)</th>
            <th>To (Destination)</th>
            <th>Total Distance</th>
            <th>Customer Rating</th>
            <th>Review Sentiment</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;
      
      const tbody = table.querySelector("tbody");

      state.trips.slice(0, 5).forEach(trip => {
        const tr = document.createElement("tr");
        
        let origin = trip.summary.origin || "Terminal Start";
        let dest = trip.summary.destination || "Receiver Port";
        
        if ((origin === "Terminal Start" || origin === "Unknown") && trip.routeCode) {
          const parts = trip.routeCode.split(/\s+to\s+/i);
          if (parts.length === 2) {
            origin = parts[0].trim();
            dest = parts[1].trim();
          }
        }

        const ratingVal = trip.summary.rating || 0;

        tr.innerHTML = `
          <td>
            <div class="col-driver-info">
              <span class="col-driver-name">${trip.driverName}</span>
              <span class="rt-truck" style="width: max-content; font-size: 0.68rem; padding: 0px 5px; margin-top: 2px;">${trip.vehicleId}</span>
            </div>
          </td>
          <td>
            <span class="col-place">${origin}</span>
          </td>
          <td>
            <span class="col-place">${dest}</span>
          </td>
          <td>
            <span class="col-distance-val">${trip.summary.distance}</span>
          </td>
          <td>
            <div style="display: flex; align-items: center; gap: 6px;">
              <div class="stars-outer" style="font-size: 13px;" title="${ratingVal}/5 stars">
                <div class="stars-inner" style="width: ${ratingVal * 20}%;"></div>
              </div>
              <span style="font-size: 0.78rem; font-weight: 600; color: var(--text-secondary);">(${ratingVal}/5)</span>
            </div>
          </td>
          <td>
            <span class="badge-sentiment ${trip.summary.sentiment.toLowerCase()}">${trip.summary.sentiment}</span>
          </td>
        `;
        
        // Navigation on click
        tr.addEventListener("click", () => {
          feedSearchInput.value = trip.driverName;
          switchView("trips-feed");
        });

        tbody.appendChild(tr);
      });

      dashboardRecentTrips.appendChild(table);
    }
  }

  // Handle action checklist checkbox check / toggle
  function handleActionToggle(e) {
    const checkbox = e.target;
    const tripId = checkbox.getAttribute("data-trip-id");
    const actionId = checkbox.getAttribute("data-action-id");
    const isCompleted = checkbox.checked;

    // Find trip and action item
    const trip = state.trips.find(t => t.id === tripId);
    if (!trip) return;

    const action = trip.summary.nextActions.find(act => act.id === actionId);
    if (!action) return;

    action.completed = isCompleted;
    saveTripsToStorage();

    // Trigger dynamic metrics update (re-calculates dashboard stats inline)
    renderDashboard();

    // Visual feedback
    if (isCompleted) {
      showToast(`Action completed: "${action.text.slice(0, 30)}..."`, "success");
    }
  }


  // ==========================================
  // 7. ADD TRIP FORM LOGIC
  // ==========================================
  // Helper templates buttons
  templateBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      
      // Get template dataset
      const templateType = btn.getAttribute("data-template");
      const template = window.FORM_NOTE_TEMPLATES[templateType];
      
      if (!template) return;

      // Fill Form Inputs
      document.getElementById("driver-name").value = template.driverName;
      document.getElementById("vehicle-id").value = template.vehicleId;
      document.getElementById("route-code").value = template.routeCode;
      document.getElementById("trip-date").value = template.date;
      notesTextarea.value = template.notes;

      // Update Char count
      updateCharCounter();
      
      // Visual pulse indicator on the form to represent fill
      const formCard = document.querySelector(".form-main-card");
      formCard.style.outline = "2px solid var(--accent-indigo)";
      formCard.style.outlineOffset = "2px";
      formCard.style.transform = "scale(1.01)";
      
      setTimeout(() => {
        formCard.style.outline = "none";
        formCard.style.transform = "none";
      }, 350);

      showToast(`Demo template "${btn.querySelector(".template-headline").textContent}" loaded.`, "info");
    });
  });

  // Char counter on Notes field
  notesTextarea.addEventListener("input", updateCharCounter);

  function updateCharCounter() {
    const length = notesTextarea.value.length;
    charCounter.textContent = `${length} characters`;
    if (length > 800) {
      charCounter.style.color = "var(--color-orange)";
    } else {
      charCounter.style.color = "var(--text-muted)";
    }
  }

  // Handle Form Submit (AI Orchestrator Execution)
  tripForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Collect values
    const driverName = document.getElementById("driver-name").value.trim();
    const vehicleId = document.getElementById("vehicle-id").value.trim().toUpperCase();
    const tripDate = document.getElementById("trip-date").value;
    const tripStart = document.getElementById("trip-start").value.trim();
    const tripEnd = document.getElementById("trip-end").value.trim();
    const tripDistance = parseInt(document.getElementById("trip-distance").value, 10);
    const tripRating = parseInt(document.getElementById("trip-rating").value, 10) || 5;
    const notes = notesTextarea.value.trim();

    if (!driverName || !vehicleId || !tripStart || !tripEnd || isNaN(tripDistance) || !notes) {
      showToast("Please fill in all required form values.", "error");
      return;
    }

    // Check Gemini API configurations
    let apiToUse = null;
    if (state.engine === "gemini") {
      if (!state.apiKey) {
        showToast("Gemini AI mode is selected, but no API Key is saved! Falling back to Simulated Heuristics.", "error");
      } else {
        apiToUse = state.apiKey;
      }
    }

    // Initialise loader stepper steps
    initLoaderStepper();
    
    // Toggle Loading overlay
    loadingOverlay.classList.add("active");
    processSubmitBtn.disabled = true;

    try {
      // Step 1: Lexing notes
      setLoaderStep(1, "Lexing trip logs & filtering syntax...");
      await sleep(400);

      // Step 2: Extracting metrics
      setLoaderStep(2, "Extracting mileage and parsing travel routes...");
      await sleep(400);

      // Step 3: Classifying feedback
      setLoaderStep(3, "Running sentiment analyzer and rating engine...");
      
      // Initiate async AI analysis processing
      // Heuristics has built-in artificial delays (800-1200ms) matching step 3 perfectly.
      const summaryResult = await window.AIEngine.processTripNotes(notes, apiToUse);
      
      // Override parsed values with explicit manual form inputs!
      summaryResult.distance = `${tripDistance} miles`;
      summaryResult.distanceVal = tripDistance;
      summaryResult.origin = tripStart;
      summaryResult.destination = tripEnd;
      summaryResult.rating = tripRating;
      let sentiment = "Neutral";
      if (tripRating >= 4) sentiment = "Positive";
      if (tripRating <= 2) sentiment = "Negative";
      summaryResult.sentiment = sentiment;

      // Step 4: Formulating actions
      setLoaderStep(4, "Synthesizing operation actions & maintenance queues...");
      await sleep(500);

      // Create new trip structure
      const newTrip = {
        id: "trip_" + Date.now(),
        driverName,
        vehicleId,
        routeCode: `${tripStart} to ${tripEnd}`,
        date: tripDate,
        rawNotes: notes,
        summary: summaryResult
      };

      // Unshift to place new trip at front of logs
      state.trips.unshift(newTrip);
      saveTripsToStorage();

      // Complete Loader
      setLoaderComplete();
      await sleep(300);
      
      // Clean form inputs
      tripForm.reset();
      document.getElementById("trip-rating").value = "5";
      updateStarUI("trip-rating-selector", 5);
      updateCharCounter();
      document.getElementById("trip-date").value = new Date().toISOString().split('T')[0];

      // Navigate to All Trips Feed
      feedSearchInput.value = ""; // clear search
      
      // Toggle off loader
      loadingOverlay.classList.remove("active");
      processSubmitBtn.disabled = false;

      // Show success
      showToast(`Trip analysis complete for TRK: ${newTrip.vehicleId}! Distance: ${newTrip.summary.distance}`, "success");
      switchView("trips-feed");

    } catch (err) {
      console.error(err);
      loadingOverlay.classList.remove("active");
      processSubmitBtn.disabled = false;
      showToast(`AI Processing Pipeline failed: ${err.message}`, "error");
    }
  });

  // Loader helpers
  function initLoaderStepper() {
    loaderTitle.textContent = "Orchestrating AI Pipeline";
    loaderStatus.textContent = "Initializing pipeline variables...";
    for (let i = 1; i <= 4; i++) {
      const step = document.getElementById(`step-${i}`);
      step.className = "step";
      step.querySelector(".step-dot").style.boxShadow = "none";
    }
  }

  function setLoaderStep(stepNum, statusText) {
    loaderStatus.textContent = statusText;
    
    // Complete previous steps
    for (let i = 1; i < stepNum; i++) {
      const prevStep = document.getElementById(`step-${i}`);
      prevStep.className = "step completed";
    }

    // Activate current
    const currentStep = document.getElementById(`step-${stepNum}`);
    currentStep.className = "step active";
  }

  function setLoaderComplete() {
    loaderTitle.textContent = "Pipeline Execution Successful";
    loaderStatus.textContent = "All components compiled. Saving records...";
    for (let i = 1; i <= 4; i++) {
      const step = document.getElementById(`step-${i}`);
      step.className = "step completed";
    }
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }


  // ==========================================
  // 8. TRIPS FEED SEARCH, FILTER & CARDS RENDER
  // ==========================================
  let activeFilter = "all";

  function renderTripsFeed() {
    const searchVal = feedSearchInput.value.toLowerCase().trim();
    tripsFeedContainer.innerHTML = "";

    // Filter and search logic
    const filteredTrips = state.trips.filter(trip => {
      // 1. Check Filter Tab Match
      if (activeFilter === "positive" && trip.summary.sentiment !== "Positive") return false;
      if (activeFilter === "neutral" && trip.summary.sentiment !== "Neutral") return false;
      if (activeFilter === "issues" && trip.summary.issues.length === 0) return false;

      // 2. Check Search Input Match
      if (searchVal !== "") {
        const textBlob = `
          ${trip.driverName} 
          ${trip.vehicleId} 
          ${trip.routeCode} 
          ${trip.date} 
          ${trip.rawNotes} 
          ${trip.summary.distance} 
          ${trip.summary.sentiment} 
          ${trip.summary.issues.join(" ")}
          ${trip.summary.nextActions.map(a => a.text).join(" ")}
        `.toLowerCase();
        
        return textBlob.includes(searchVal);
      }

      return true;
    });

    // Render results
    if (filteredTrips.length === 0) {
      tripsFeedContainer.innerHTML = `
        <div class="empty-state col-span-2 glass" style="width: 100%; grid-column: 1 / -1;">
          <div class="empty-icon">🔍</div>
          <h4>No Matching Trip Summaries Found</h4>
          <p class="text-sm">Try widening your search terms or adjusting the category filters above.</p>
        </div>
      `;
      return;
    }

    filteredTrips.forEach(trip => {
      const card = document.createElement("div");
      card.className = `trip-detail-card glass`;
      card.id = `card_${trip.id}`;

      // Issues badge compilation
      let issuesMarkup = "";
      if (trip.summary.issues.length > 0) {
        issuesMarkup = `
          <div class="summary-issues-section">
            <span class="sis-label">Detected Issues</span>
            <div class="sis-tags">
              ${trip.summary.issues.map(iss => `<span class="sis-tag">${iss}</span>`).join("")}
            </div>
          </div>
        `;
      } else {
        issuesMarkup = `
          <div class="summary-issues-section">
            <span class="sis-label">Detected Issues</span>
            <span class="sis-tag-none">No operational issues detected.</span>
          </div>
        `;
      }

      card.innerHTML = `
        <!-- Card Header Info -->
        <div class="trip-card-header">
          <div class="tc-top-row">
            <div class="tc-title-block">
              <span class="tc-driver">${trip.driverName}</span>
              <div class="tc-meta-row">
                <span class="rt-truck">${trip.vehicleId}</span>
                <span class="meta-dot"></span>
                <span>${trip.date}</span>
              </div>
            </div>
            <div class="tc-badge-stack">
              <span class="badge-sentiment ${trip.summary.sentiment.toLowerCase()}">${trip.summary.sentiment}</span>
              <div class="tc-card-actions">
                <button class="btn-card-action edit" data-trip-id="${trip.id}" title="Edit Trip Log">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  <span>Edit</span>
                </button>
                <button class="btn-card-action delete" data-trip-id="${trip.id}" title="Delete Trip Log">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
          <div class="tc-route-row">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
            <span>${trip.routeCode}</span>
          </div>
        </div>

        <!-- AI Core Summary Box -->
        <div class="trip-card-summary-block">
          
          <div class="summary-stat-row">
            <div class="ssr-icon purple flex-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><line x1="6" y1="9" x2="18" y2="15"/></svg>
            </div>
            <div class="ssr-text">
              <span class="ssr-label">AI Route Trace:</span>
              <span class="ssr-value">${trip.summary.origin} ➔ ${trip.summary.destination}</span>
            </div>
          </div>

          <div class="summary-stat-row">
            <div class="ssr-icon cyan flex-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            </div>
            <div class="ssr-text">
              <span class="ssr-label">Calculated Distance:</span>
              <span class="ssr-value">${trip.summary.distance}</span>
            </div>
          </div>

          <div class="summary-stat-row">
            <div class="ssr-icon yellow flex-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
            <div class="ssr-text">
              <span class="ssr-label">Customer Rating:</span>
              <div class="stars-outer" style="margin-left: 6px; top: 1px;">
                <div class="stars-inner" style="width: ${(trip.summary.rating / 5) * 100}%;"></div>
              </div>
              <span class="ssr-value" style="margin-left: 4px;">(${trip.summary.rating}/5)</span>
            </div>
          </div>

          ${issuesMarkup}

        </div>


        <!-- Collapsible Notes Field -->
        <div class="trip-card-logs-block">
          <button class="logs-collapse-trigger" data-trip-id="${trip.id}">
            <span>View Driver's Raw Log File</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          
          <div class="logs-content-wrapper" id="raw_notes_wrap_${trip.id}">
            <div class="logs-raw-text">${trip.rawNotes}</div>
          </div>
        </div>
      `;

      tripsFeedContainer.appendChild(card);
    });

    // Event Bindings
    // 1. Collapsible Notes triggers
    document.querySelectorAll(".logs-collapse-trigger").forEach(trigger => {
      trigger.addEventListener("click", () => {
        const tripId = trigger.getAttribute("data-trip-id");
        const wrapper = document.getElementById(`raw_notes_wrap_${tripId}`);
        const isCollapsed = !wrapper.classList.contains("show");
        
        if (isCollapsed) {
          wrapper.classList.add("show");
          trigger.classList.add("expanded");
        } else {
          wrapper.classList.remove("show");
          trigger.classList.remove("expanded");
        }
      });
    });

    // 2. Edit Trip buttons
    document.querySelectorAll(".btn-card-action.edit").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tripId = btn.getAttribute("data-trip-id");
        openEditModal(tripId);
      });
    });

    // 3. Delete Trip buttons
    document.querySelectorAll(".btn-card-action.delete").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tripId = btn.getAttribute("data-trip-id");
        handleDeleteTrip(tripId);
      });
    });
  }

  // Handle feed Search box inputs
  feedSearchInput.addEventListener("input", renderTripsFeed);

  // Handle feed category tab clicks
  feedFilterTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      feedFilterTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      
      activeFilter = tab.getAttribute("data-filter");
      renderTripsFeed();
    });
  });


  // ==========================================
  // 9. ANALYTICS COMPILER
  // ==========================================
  function renderAnalytics() {
    const totalTrips = state.trips.length;
    if (totalTrips === 0) {
      // Show empty notifications
      analyticsPositivePercent.textContent = "0%";
      barPositive.style.width = "0%";
      valPositive.textContent = "0";
      barNeutral.style.width = "0%";
      valNeutral.textContent = "0";
      barNegative.style.width = "0%";
      valNegative.textContent = "0";
      analyticsIssuesList.innerHTML = `<li class="empty-state text-sm">No trip logs processed.</li>`;
      analyticsAvgDistance.textContent = "0 mi";
      analyticsMaxDistance.textContent = "0 mi";
      analyticsMinDistance.textContent = "0 mi";
      longHaulPercentageText.textContent = "0%";
      longHaulBarFill.style.width = "0%";
      return;
    }

    // 1. Sentiment Breakdown
    let positive = 0;
    let neutral = 0;
    let negative = 0;

    state.trips.forEach(t => {
      if (t.summary.sentiment === "Positive") positive++;
      else if (t.summary.sentiment === "Neutral") neutral++;
      else negative++;
    });

    const positivePercentVal = Math.round((positive / totalTrips) * 100);
    analyticsPositivePercent.textContent = `${positivePercentVal}%`;

    barPositive.style.width = `${(positive / totalTrips) * 100}%`;
    valPositive.textContent = positive;
    
    barNeutral.style.width = `${(neutral / totalTrips) * 100}%`;
    valNeutral.textContent = neutral;
    
    barNegative.style.width = `${(negative / totalTrips) * 100}%`;
    valNegative.textContent = negative;

    // 2. Mileage & Performance Stats
    let totalMiles = 0;
    let maxMiles = 0;
    let minMiles = Infinity;
    let longHaulCount = 0;

    state.trips.forEach(t => {
      const m = t.summary.distanceVal || 0;
      totalMiles += m;
      if (m > maxMiles) maxMiles = m;
      if (m < minMiles && m > 0) minMiles = m;
      if (m >= 250) longHaulCount++;
    });

    if (minMiles === Infinity) minMiles = 0;

    analyticsAvgDistance.textContent = `${Math.round(totalMiles / totalTrips).toLocaleString()} mi`;
    analyticsMaxDistance.textContent = `${maxMiles.toLocaleString()} mi`;
    analyticsMinDistance.textContent = `${minMiles.toLocaleString()} mi`;

    const longHaulPercent = Math.round((longHaulCount / totalTrips) * 100);
    longHaulPercentageText.textContent = `${longHaulPercent}%`;
    longHaulBarFill.style.width = `${longHaulPercent}%`;

    // 3. Operational Issues Frequencies
    const issueCounts = {};
    state.trips.forEach(t => {
      t.summary.issues.forEach(iss => {
        issueCounts[iss] = (issueCounts[iss] || 0) + 1;
      });
    });

    // Sort issues by frequency count
    const sortedIssues = Object.keys(issueCounts).map(key => {
      return { label: key, count: issueCounts[key] };
    }).sort((a, b) => b.count - a.count);

    analyticsIssuesList.innerHTML = "";
    if (sortedIssues.length === 0) {
      analyticsIssuesList.innerHTML = `
        <li class="empty-state">
          <p class="text-sm">All operations running smoothly! No issues detected in any trip reports.</p>
        </li>
      `;
    } else {
      sortedIssues.forEach(item => {
        const li = document.createElement("li");
        li.className = "issue-freq-item";
        
        // Count relative bar filling width
        const relativeWidth = (item.count / totalTrips) * 100;
        
        li.innerHTML = `
          <span class="ifi-name">${item.label}</span>
          <div class="ifi-count-bar-wrapper">
            <span class="ifi-count-badge">${item.count} run${item.count > 1 ? 's' : ''}</span>
          </div>
        `;
        analyticsIssuesList.appendChild(li);
      });
    }
  }


  // ==========================================
  // 10. SYSTEM MANAGEMENT PANEL
  // ==========================================
  // Reset Seed Data Action
  quickSeedBtn.addEventListener("click", () => {
    if (confirm("Reset current logs database back to original preloaded seeds? All custom trips created in this session will be lost.")) {
      state.trips = [...window.INITIAL_MOCK_TRIPS];
      saveTripsToStorage();
      
      // Update UI panels
      if (state.activeView === "dashboard") renderDashboard();
      if (state.activeView === "trips-feed") renderTripsFeed();
      if (state.activeView === "analytics") renderAnalytics();
      
      showToast("Operational logs database successfully reset to factory seed.", "success");
    }
  });


  // ==========================================
  // 11. HEADER NAVIGATION TRIGGERS
  // ==========================================
  navToAddTripBtn.addEventListener("click", () => switchView("add-trip"));
  dashboardViewAllBtn.addEventListener("click", () => {
    // Clear filters
    activeFilter = "all";
    feedFilterTabs.forEach(t => {
      if (t.getAttribute("data-filter") === "all") t.classList.add("active");
      else t.classList.remove("active");
    });
    feedSearchInput.value = "";
    switchView("trips-feed");
  });

  // Bind Sidebar buttons clicks
  menuButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const viewTarget = btn.getAttribute("data-view");
      switchView(viewTarget);
    });
  });


  // ==========================================
  // 11.5 EDIT & DELETE TRIP OPERATIONAL LOGS LOGIC
  // ==========================================
  const editTripOverlay = document.getElementById("edit-trip-overlay");
  const editTripForm = document.getElementById("edit-trip-form");
  const closeEditModalBtn = document.getElementById("close-edit-modal-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  function openEditModal(tripId) {
    const trip = state.trips.find(t => t.id === tripId);
    if (!trip) return;

    document.getElementById("edit-trip-id").value = trip.id;
    document.getElementById("edit-driver-name").value = trip.driverName;
    document.getElementById("edit-vehicle-id").value = trip.vehicleId;
    document.getElementById("edit-trip-date").value = trip.date;
    
    // Populate form with existing locations and distance
    document.getElementById("edit-trip-start").value = trip.summary.origin || "";
    document.getElementById("edit-trip-end").value = trip.summary.destination || "";
    document.getElementById("edit-trip-distance").value = trip.summary.distanceVal || "";
    
    // Populate rating input
    const ratingVal = trip.summary.rating || 5;
    document.getElementById("edit-trip-rating").value = ratingVal;
    updateStarUI("edit-trip-rating-selector", ratingVal);

    document.getElementById("edit-trip-notes").value = trip.rawNotes;

    editTripOverlay.classList.add("active");
  }

  function closeEditModal() {
    if (editTripOverlay) editTripOverlay.classList.remove("active");
    if (editTripForm) editTripForm.reset();
  }

  if (closeEditModalBtn) closeEditModalBtn.addEventListener("click", closeEditModal);
  if (cancelEditBtn) cancelEditBtn.addEventListener("click", closeEditModal);

  // Close modal when clicking outside the glass card
  if (editTripOverlay) {
    editTripOverlay.addEventListener("click", (e) => {
      if (e.target === editTripOverlay) {
        closeEditModal();
      }
    });
  }

  // Handle Edit Form Submission
  if (editTripForm) {
    editTripForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const tripId = document.getElementById("edit-trip-id").value;
      const driverName = document.getElementById("edit-driver-name").value.trim();
      const vehicleId = document.getElementById("edit-vehicle-id").value.trim().toUpperCase();
      const tripDate = document.getElementById("edit-trip-date").value;
      const tripStart = document.getElementById("edit-trip-start").value.trim();
      const tripEnd = document.getElementById("edit-trip-end").value.trim();
      const tripDistance = parseInt(document.getElementById("edit-trip-distance").value, 10);
      const tripRating = parseInt(document.getElementById("edit-trip-rating").value, 10) || 5;
      const notes = document.getElementById("edit-trip-notes").value.trim();

      if (!driverName || !vehicleId || !tripStart || !tripEnd || isNaN(tripDistance) || !notes) {
        showToast("Please fill in all required form fields.", "error");
        return;
      }

      const tripIndex = state.trips.findIndex(t => t.id === tripId);
      if (tripIndex === -1) {
        showToast("Error: Trip record not found.", "error");
        return;
      }

      // Hide modal instantly before showing loader
      closeEditModal();

      // Show standard dynamic AI step-by-step loader overlay
      initLoaderStepper();
      loadingOverlay.classList.add("active");

      try {
        // Step 1: Lexing notes
        setLoaderStep(1, "Lexing revised trip logs...");
        await sleep(300);

        // Step 2: Extracting metrics
        setLoaderStep(2, "Extracting updated routes...");
        await sleep(300);

        // Step 3: Classifying feedback
        setLoaderStep(3, "Re-running heuristic AI parser...");
        
        // Re-process notes with the NLP engine
        const summaryResult = await window.AIEngine.processTripNotes(notes, null);
        
        // Override with the manual inputs
        summaryResult.distance = `${tripDistance} miles`;
        summaryResult.distanceVal = tripDistance;
        summaryResult.origin = tripStart;
        summaryResult.destination = tripEnd;
        summaryResult.rating = tripRating;
        let sentiment = "Neutral";
        if (tripRating >= 4) sentiment = "Positive";
        if (tripRating <= 2) sentiment = "Negative";
        summaryResult.sentiment = sentiment;

        // Step 4: Formulating actions
        setLoaderStep(4, "Re-synthesizing fleet tasks...");
        await sleep(400);

        // Update trip object in state (preserve the original ID & any checked next actions if relevant, 
        // but re-run generates fresh next actions tailored to the edited raw text)
        state.trips[tripIndex] = {
          ...state.trips[tripIndex],
          driverName,
          vehicleId,
          routeCode: `${tripStart} to ${tripEnd}`,
          date: tripDate,
          rawNotes: notes,
          summary: summaryResult
        };

        // Persist to localStorage
        saveTripsToStorage();
        
        // Complete loader
        setLoaderComplete();
        await sleep(300);

        loadingOverlay.classList.remove("active");
        showToast(`Trip operational logs updated successfully for ${driverName}!`, "success");

        // Re-render the active view to reflect updates instantly
        if (state.activeView === "dashboard") renderDashboard();
        else if (state.activeView === "trips-feed") renderTripsFeed();
        else if (state.activeView === "analytics") renderAnalytics();

      } catch (err) {
        console.error(err);
        loadingOverlay.classList.remove("active");
        showToast(`AI Pipeline processing failed: ${err.message}`, "error");
      }
    });
  }

  // Handle Delete Trip Action
  function handleDeleteTrip(tripId) {
    const trip = state.trips.find(t => t.id === tripId);
    if (!trip) return;

    if (confirm(`Are you sure you want to permanently delete the trip log for ${trip.driverName} (Truck ${trip.vehicleId})? This action cannot be undone.`)) {
      state.trips = state.trips.filter(t => t.id !== tripId);
      saveTripsToStorage();
      
      showToast(`Trip log for ${trip.driverName} has been deleted.`, "info");

      // Re-render the active view to reflect metrics instantly
      if (state.activeView === "dashboard") renderDashboard();
      else if (state.activeView === "trips-feed") renderTripsFeed();
      else if (state.activeView === "analytics") renderAnalytics();
    }
  }


  // ==========================================
  // 11.8 INTERACTIVE STAR RATING HELPERS
  // ==========================================
  function initStarRatingSelectors() {
    setupStars("trip-rating-selector", "trip-rating");
    setupStars("edit-trip-rating-selector", "edit-trip-rating");
  }

  function setupStars(selectorId, inputId) {
    const container = document.getElementById(selectorId);
    if (!container) return;
    const stars = container.querySelectorAll(".star-input-btn");
    const input = document.getElementById(inputId);

    stars.forEach(star => {
      star.addEventListener("click", () => {
        const val = parseInt(star.getAttribute("data-value"), 10);
        input.value = val;
        updateStarUI(selectorId, val);
      });

      // Hover effect to light up stars as mouse glides over them
      star.addEventListener("mouseenter", () => {
        const val = parseInt(star.getAttribute("data-value"), 10);
        stars.forEach(s => {
          const sVal = parseInt(s.getAttribute("data-value"), 10);
          if (sVal <= val) {
            s.classList.add("hover");
          } else {
            s.classList.remove("hover");
          }
        });
      });
    });

    container.addEventListener("mouseleave", () => {
      stars.forEach(s => s.classList.remove("hover"));
    });
  }

  function updateStarUI(selectorId, val) {
    const container = document.getElementById(selectorId);
    if (!container) return;
    const stars = container.querySelectorAll(".star-input-btn");
    stars.forEach(s => {
      const sVal = parseInt(s.getAttribute("data-value"), 10);
      if (sVal <= val) {
        s.classList.add("active");
      } else {
        s.classList.remove("active");
      }
    });
  }

  // ==========================================
  // 12. RUN INITIALIZATION
  // ==========================================
  initApp();

});
