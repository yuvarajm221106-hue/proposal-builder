(() => {
  "use strict";

  const STORAGE_KEY = "ux003_proposals_data_v1";
  const INIT_KEY = "ux003_proposals_initialized_v1";

  // Fictional demo proposals (only fictional businesses and contacts)
  const FICTIONAL_SEED_PROPOSALS = [
    {
      id: "prop-seed-1",
      proposalNumber: "PROP-2026-101",
      title: "Cloud Freight Portal & UX Modernization",
      status: "Approved",
      issueDate: "2026-11-18",
      validUntil: "2026-12-31",
      executiveSummary:
        "End-to-end redesign of the Vanguard Logistics shipment tracking portal, including responsive fleet dashboards, real-time route alerts, and an accessible design system.",
      terms:
        "40% deposit upon signature, 40% at staging milestone, and 20% upon production launch. Invoices payable Net 15.",
      senderCompany: "Northstar Digital Co.",
      senderEmail: "hello@northstardigital.example",
      client: {
        name: "Elena Vance",
        company: "Vanguard Logistics Group",
        email: "elena.vance@vanguard-logistics.example",
        phone: "+1 (555) 234-8910",
        address: "450 Harbor View Blvd, Suite 800, Seattle, WA 98101"
      },
      discountType: "percent",
      discountValue: 5,
      taxRate: 8.5,
      items: [
        {
          id: "item-101-1",
          name: "UX Research & Journey Mapping",
          description: "Stakeholder interviews, dispatch workflow audit, and interactive wireframes.",
          qty: 1,
          unitPrice: 4200
        },
        {
          id: "item-101-2",
          name: "Frontend Engineering & Design System",
          description: "Modular white-label component library and responsive portal pages.",
          qty: 2,
          unitPrice: 3800
        },
        {
          id: "item-101-3",
          name: "QA Testing & Accessibility Audit",
          description: "WCAG 2.1 AA compliance checks and cross-browser verification.",
          qty: 1,
          unitPrice: 1950
        }
      ],
      updatedAt: "2026-12-08T14:20:00.000Z"
    },
    {
      id: "prop-seed-2",
      proposalNumber: "PROP-2026-102",
      title: "Patient Intake Mobile Experience",
      status: "Sent",
      issueDate: "2026-12-01",
      validUntil: "2027-01-15",
      executiveSummary:
        "Streamlined mobile check-in flow and appointment reminder interface tailored for outpatient clinics under Evergreen MedTech.",
      terms:
        "50% upon project kickoff, 50% upon completion. Valid for 45 days from issue date.",
      senderCompany: "Northstar Digital Co.",
      senderEmail: "hello@northstardigital.example",
      client: {
        name: "Marcus Sterling",
        company: "Evergreen MedTech Solutions",
        email: "m.sterling@evergreen-med.example",
        phone: "+1 (555) 782-4409",
        address: "1200 Cedar Ridge Pkwy, Austin, TX 78701"
      },
      discountType: "fixed",
      discountValue: 500,
      taxRate: 7.0,
      items: [
        {
          id: "item-102-1",
          name: "Mobile UX Prototyping",
          description: "High-fidelity Figma prototypes and usability testing sessions.",
          qty: 1,
          unitPrice: 3400
        },
        {
          id: "item-102-2",
          name: "Interactive Check-In UI Build",
          description: "Responsive forms, validation states, and clinic tablet optimization.",
          qty: 1,
          unitPrice: 4900
        }
      ],
      updatedAt: "2026-12-09T10:15:00.000Z"
    },
    {
      id: "prop-seed-3",
      proposalNumber: "PROP-2026-103",
      title: "Architectural Portfolio & Client Hub",
      status: "Draft",
      issueDate: "2026-12-10",
      validUntil: "2027-01-20",
      executiveSummary:
        "Modern editorial showcase and private blueprint review workspace for Crestline Architecture Studio.",
      terms:
        "Three equal milestone payments at Discovery, Design Sign-off, and Launch.",
      senderCompany: "Northstar Digital Co.",
      senderEmail: "hello@northstardigital.example",
      client: {
        name: "Clara Lindqvist",
        company: "Crestline Architecture Studio",
        email: "clara@crestline-arch.example",
        phone: "+1 (555) 619-3022",
        address: "880 Mercer Street, Portland, OR 97205"
      },
      discountType: "percent",
      discountValue: 0,
      taxRate: 8.5,
      items: [
        {
          id: "item-103-1",
          name: "Brand & Editorial Web Design",
          description: "Custom typography, case-study layouts, and mobile breakpoints.",
          qty: 1,
          unitPrice: 3200
        },
        {
          id: "item-103-2",
          name: "Client Document Portal",
          description: "Interactive approval checklist and print-ready project briefs.",
          qty: 1,
          unitPrice: 2400
        }
      ],
      updatedAt: "2026-12-10T16:45:00.000Z"
    }
  ];

  // Application State
  const state = {
    proposals: [],
    currentView: "dashboard",
    editingProposalId: null,
    draftItems: [],
    editingItemId: null,
    activePreviewId: null,
    draftPreviewOverride: null
  };

  // DOM References
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    mobileNewProposalBtn: document.getElementById("mobileNewProposalBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),

    navItems: document.querySelectorAll(".nav-item"),
    navEditorLabel: document.getElementById("navEditorLabel"),
    views: {
      dashboard: document.getElementById("view-dashboard"),
      editor: document.getElementById("view-editor"),
      preview: document.getElementById("view-preview")
    },

    // Dashboard
    dashboardNewProposalBtn: document.getElementById("dashboardNewProposalBtn"),
    emptyCreateBtn: document.getElementById("emptyCreateBtn"),
    kpiTotalCount: document.getElementById("kpiTotalCount"),
    kpiDraftCount: document.getElementById("kpiDraftCount"),
    kpiTotalValue: document.getElementById("kpiTotalValue"),
    kpiApprovedValue: document.getElementById("kpiApprovedValue"),
    kpiApprovedCount: document.getElementById("kpiApprovedCount"),
    kpiAvgValue: document.getElementById("kpiAvgValue"),
    kpiPendingCount: document.getElementById("kpiPendingCount"),
    searchInput: document.getElementById("searchInput"),
    statusFilter: document.getElementById("statusFilter"),
    sortSelect: document.getElementById("sortSelect"),
    proposalsTableBody: document.getElementById("proposalsTableBody"),
    emptyState: document.getElementById("emptyState"),
    emptyStateTitle: document.getElementById("emptyStateTitle"),
    emptyStateSubtitle: document.getElementById("emptyStateSubtitle"),

    // Editor Form
    proposalForm: document.getElementById("proposalForm"),
    editorEyebrow: document.getElementById("editorEyebrow"),
    editorHeading: document.getElementById("editorHeading"),
    editorCancelBtn: document.getElementById("editorCancelBtn"),
    editorPreviewBtn: document.getElementById("editorPreviewBtn"),
    saveProposalBtn: document.getElementById("saveProposalBtn"),
    submitSaveProposalBtn: document.getElementById("submitSaveProposalBtn"),
    sidebarPreviewBtn: document.getElementById("sidebarPreviewBtn"),
    formValidationError: document.getElementById("formValidationError"),

    proposalTitle: document.getElementById("proposalTitle"),
    proposalNumber: document.getElementById("proposalNumber"),
    proposalStatus: document.getElementById("proposalStatus"),
    issueDate: document.getElementById("issueDate"),
    validUntil: document.getElementById("validUntil"),
    executiveSummary: document.getElementById("executiveSummary"),

    clientName: document.getElementById("clientName"),
    clientCompany: document.getElementById("clientCompany"),
    clientEmail: document.getElementById("clientEmail"),
    clientPhone: document.getElementById("clientPhone"),
    clientAddress: document.getElementById("clientAddress"),

    senderCompany: document.getElementById("senderCompany"),
    senderEmail: document.getElementById("senderEmail"),
    proposalTerms: document.getElementById("proposalTerms"),

    // Line items
    toggleAddItemBtn: document.getElementById("toggleAddItemBtn"),
    lineItemFormBox: document.getElementById("lineItemFormBox"),
    lineItemFormTitle: document.getElementById("lineItemFormTitle"),
    itemName: document.getElementById("itemName"),
    itemDescription: document.getElementById("itemDescription"),
    itemQty: document.getElementById("itemQty"),
    itemPrice: document.getElementById("itemPrice"),
    itemLiveTotal: document.getElementById("itemLiveTotal"),
    commitItemBtn: document.getElementById("commitItemBtn"),
    cancelEditItemBtn: document.getElementById("cancelEditItemBtn"),
    lineItemsBody: document.getElementById("lineItemsBody"),
    noItemsBanner: document.getElementById("noItemsBanner"),

    // Financial controls
    discountType: document.getElementById("discountType"),
    discountValue: document.getElementById("discountValue"),
    taxRate: document.getElementById("taxRate"),
    summaryItemCount: document.getElementById("summaryItemCount"),
    summarySubtotal: document.getElementById("summarySubtotal"),
    summaryDiscountLabel: document.getElementById("summaryDiscountLabel"),
    summaryDiscount: document.getElementById("summaryDiscount"),
    summaryTaxLabel: document.getElementById("summaryTaxLabel"),
    summaryTax: document.getElementById("summaryTax"),
    summaryGrandTotal: document.getElementById("summaryGrandTotal"),

    // Preview
    previewBackDashboardBtn: document.getElementById("previewBackDashboardBtn"),
    previewEditBtn: document.getElementById("previewEditBtn"),
    previewSwitcher: document.getElementById("previewSwitcher"),
    printProposalBtn: document.getElementById("printProposalBtn"),
    pvSenderCompany: document.getElementById("pvSenderCompany"),
    pvSenderEmail: document.getElementById("pvSenderEmail"),
    pvNumber: document.getElementById("pvNumber"),
    pvStatusBadge: document.getElementById("pvStatusBadge"),
    previewDocTitle: document.getElementById("previewDocTitle"),
    pvIssueDate: document.getElementById("pvIssueDate"),
    pvValidUntil: document.getElementById("pvValidUntil"),
    pvClientCompany: document.getElementById("pvClientCompany"),
    pvClientName: document.getElementById("pvClientName"),
    pvClientEmail: document.getElementById("pvClientEmail"),
    pvClientPhone: document.getElementById("pvClientPhone"),
    pvClientAddress: document.getElementById("pvClientAddress"),
    pvSummary: document.getElementById("pvSummary"),
    pvItemsBody: document.getElementById("pvItemsBody"),
    pvTerms: document.getElementById("pvTerms"),
    pvSubtotal: document.getElementById("pvSubtotal"),
    pvDiscountRow: document.getElementById("pvDiscountRow"),
    pvDiscountLabel: document.getElementById("pvDiscountLabel"),
    pvDiscount: document.getElementById("pvDiscount"),
    pvTaxLabel: document.getElementById("pvTaxLabel"),
    pvTax: document.getElementById("pvTax"),
    pvGrandTotal: document.getElementById("pvGrandTotal"),
    pvPreparedByCaption: document.getElementById("pvPreparedByCaption"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  // Utilities
  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(amount) {
    const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(safe);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "—";
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function todayIso(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().slice(0, 10);
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2800);
  }

  // Price Calculation Engine
  function calculateTotals(proposalLike) {
    const items = Array.isArray(proposalLike.items) ? proposalLike.items : [];
    const subtotal = items.reduce((sum, item) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      return sum + qty * price;
    }, 0);

    const discountType = proposalLike.discountType === "fixed" ? "fixed" : "percent";
    const rawDiscount = Math.max(0, Number(proposalLike.discountValue) || 0);
    let discountAmount = 0;

    if (discountType === "percent") {
      const boundedPct = Math.min(100, rawDiscount);
      discountAmount = subtotal * (boundedPct / 100);
    } else {
      discountAmount = Math.min(subtotal, rawDiscount);
    }

    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxRate = Math.max(0, Math.min(100, Number(proposalLike.taxRate) || 0));
    const taxAmount = taxableAmount * (taxRate / 100);
    const grandTotal = taxableAmount + taxAmount;

    return {
      subtotal,
      discountType,
      discountValue: rawDiscount,
      discountAmount,
      taxRate,
      taxAmount,
      grandTotal
    };
  }

  // LocalStorage Persistence
  function loadProposals() {
    try {
      const initialized = localStorage.getItem(INIT_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);

      if (!initialized && !raw) {
        state.proposals = structuredClone(FICTIONAL_SEED_PROPOSALS);
        saveProposalsToStorage();
        localStorage.setItem(INIT_KEY, "true");
        return;
      }

      const parsed = raw ? JSON.parse(raw) : [];
      state.proposals = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error("Failed to read LocalStorage:", err);
      state.proposals = structuredClone(FICTIONAL_SEED_PROPOSALS);
    }
  }

  function saveProposalsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.proposals));
      localStorage.setItem(INIT_KEY, "true");
    } catch (err) {
      console.error("Failed to save to LocalStorage:", err);
      showToast("Unable to save changes to browser storage.");
    }
  }

  function resetSampleData() {
    state.proposals = structuredClone(FICTIONAL_SEED_PROPOSALS);
    saveProposalsToStorage();
    state.activePreviewId = state.proposals[0]?.id || null;
    state.draftPreviewOverride = null;
    renderDashboard();
    if (state.currentView === "preview") {
      renderPreview();
    }
    showToast("Sample fictional proposals restored.");
  }

  // Navigation & Responsive Sidebar
  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.hidden = true;
    el.mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.hidden = false;
    el.mobileMenuBtn.setAttribute("aria-expanded", "true");
  }

  function switchView(viewName) {
    state.currentView = viewName;
    Object.entries(el.views).forEach(([key, section]) => {
      section.hidden = key !== viewName;
    });

    el.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    closeMobileSidebar();

    if (viewName === "dashboard") {
      renderDashboard();
    } else if (viewName === "preview") {
      renderPreview();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Dashboard Rendering
  function renderDashboard() {
    const proposals = state.proposals;
    const totalCount = proposals.length;
    let totalValue = 0;
    let approvedValue = 0;
    let approvedCount = 0;
    let draftCount = 0;
    let pendingCount = 0;

    proposals.forEach((p) => {
      const { grandTotal } = calculateTotals(p);
      totalValue += grandTotal;
      if (p.status === "Approved") {
        approvedValue += grandTotal;
        approvedCount += 1;
      } else if (p.status === "Draft") {
        draftCount += 1;
      } else if (p.status === "Sent") {
        pendingCount += 1;
      }
    });

    const avgValue = totalCount > 0 ? totalValue / totalCount : 0;

    el.kpiTotalCount.textContent = String(totalCount);
    el.kpiDraftCount.textContent = `${draftCount} draft${draftCount === 1 ? "" : "s"} in progress`;
    el.kpiTotalValue.textContent = formatCurrency(totalValue);
    el.kpiApprovedValue.textContent = formatCurrency(approvedValue);
    el.kpiApprovedCount.textContent = `${approvedCount} approved proposal${approvedCount === 1 ? "" : "s"}`;
    el.kpiAvgValue.textContent = formatCurrency(avgValue);
    el.kpiPendingCount.textContent = `${pendingCount} awaiting client review`;

    // Filter & Sort
    const query = el.searchInput.value.trim().toLowerCase();
    const status = el.statusFilter.value;
    const sortBy = el.sortSelect.value;

    const filtered = proposals
      .filter((p) => {
        const matchesStatus = status === "all" || p.status === status;
        if (!matchesStatus) return false;
        if (!query) return true;
        const haystack = [
          p.title,
          p.proposalNumber,
          p.client?.name,
          p.client?.company,
          p.client?.email
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
      .sort((a, b) => {
        if (sortBy === "total-desc") {
          return calculateTotals(b).grandTotal - calculateTotals(a).grandTotal;
        }
        if (sortBy === "total-asc") {
          return calculateTotals(a).grandTotal - calculateTotals(b).grandTotal;
        }
        if (sortBy === "title-asc") {
          return (a.title || "").localeCompare(b.title || "");
        }
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      });

    el.proposalsTableBody.innerHTML = "";

    if (filtered.length === 0) {
      el.emptyState.hidden = false;
      if (proposals.length === 0) {
        el.emptyStateTitle.textContent = "No proposals saved yet";
        el.emptyStateSubtitle.textContent = "Create a new proposal to start building client quotes.";
      } else {
        el.emptyStateTitle.textContent = "No matching proposals";
        el.emptyStateSubtitle.textContent = "Try clearing your search term or status filter.";
      }
      return;
    }

    el.emptyState.hidden = true;

    filtered.forEach((proposal) => {
      const totals = calculateTotals(proposal);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="prop-title-cell">${escapeHtml(proposal.title)}</div>
          <div class="prop-sub-cell">${escapeHtml(proposal.proposalNumber)} · ${proposal.items.length} item${proposal.items.length === 1 ? "" : "s"}</div>
        </td>
        <td>
          <div class="prop-title-cell">${escapeHtml(proposal.client?.company || "—")}</div>
          <div class="prop-sub-cell">${escapeHtml(proposal.client?.name || "")}</div>
        </td>
        <td>
          <div>Issued: ${escapeHtml(formatDate(proposal.issueDate))}</div>
          <div class="prop-sub-cell">Valid: ${escapeHtml(formatDate(proposal.validUntil))}</div>
        </td>
        <td>
          <span class="status-badge status-${escapeHtml(proposal.status)}">${escapeHtml(proposal.status)}</span>
        </td>
        <td class="text-right">
          <strong>${escapeHtml(formatCurrency(totals.grandTotal))}</strong>
        </td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="action-chip" data-action="preview" data-id="${escapeHtml(proposal.id)}">Preview</button>
            <button type="button" class="action-chip" data-action="edit" data-id="${escapeHtml(proposal.id)}">Edit</button>
            <button type="button" class="action-chip" data-action="duplicate" data-id="${escapeHtml(proposal.id)}">Duplicate</button>
            <button type="button" class="action-chip" data-action="print" data-id="${escapeHtml(proposal.id)}">Print</button>
            <button type="button" class="action-chip danger" data-action="delete" data-id="${escapeHtml(proposal.id)}">Delete</button>
          </div>
        </td>
      `;
      el.proposalsTableBody.appendChild(tr);
    });
  }

  // Editor Setup & State Management
  function generateNextProposalNumber() {
    const nextNum = 101 + state.proposals.length;
    return `PROP-2026-${String(nextNum).padStart(3, "0")}`;
  }

  function startNewProposal() {
    state.editingProposalId = null;
    state.editingItemId = null;
    state.draftPreviewOverride = null;

    el.editorEyebrow.textContent = "New Document";
    el.editorHeading.textContent = "Create Proposal";
    el.navEditorLabel.textContent = "Create Proposal";
    el.formValidationError.hidden = true;

    el.proposalTitle.value = "";
    el.proposalNumber.value = generateNextProposalNumber();
    el.proposalStatus.value = "Draft";
    el.issueDate.value = todayIso(0);
    el.validUntil.value = todayIso(30);
    el.executiveSummary.value = "";

    el.clientName.value = "";
    el.clientCompany.value = "";
    el.clientEmail.value = "";
    el.clientPhone.value = "";
    el.clientAddress.value = "";

    el.senderCompany.value = "Northstar Digital Co.";
    el.senderEmail.value = "hello@northstardigital.example";
    el.proposalTerms.value =
      "50% deposit upon approval, 50% upon final delivery. Payment due within 15 days of invoice.";

    el.discountType.value = "percent";
    el.discountValue.value = "0";
    el.taxRate.value = "8.5";

    state.draftItems = [
      {
        id: generateId("item"),
        name: "Discovery & UX Strategy",
        description: "Initial stakeholder alignment and user flow specification.",
        qty: 1,
        unitPrice: 1500
      }
    ];

    resetLineItemEditor();
    renderLineItems();
    updateEditorFinancialSummary();
    switchView("editor");
    el.proposalTitle.focus();
  }

  function startEditProposal(id) {
    const target = state.proposals.find((p) => p.id === id);
    if (!target) {
      showToast("Proposal not found.");
      return;
    }

    state.editingProposalId = target.id;
    state.editingItemId = null;
    state.draftPreviewOverride = null;

    el.editorEyebrow.textContent = `Editing ${target.proposalNumber}`;
    el.editorHeading.textContent = "Edit Proposal";
    el.navEditorLabel.textContent = "Edit Proposal";
    el.formValidationError.hidden = true;

    el.proposalTitle.value = target.title || "";
    el.proposalNumber.value = target.proposalNumber || "";
    el.proposalStatus.value = target.status || "Draft";
    el.issueDate.value = target.issueDate || todayIso(0);
    el.validUntil.value = target.validUntil || todayIso(30);
    el.executiveSummary.value = target.executiveSummary || "";

    el.clientName.value = target.client?.name || "";
    el.clientCompany.value = target.client?.company || "";
    el.clientEmail.value = target.client?.email || "";
    el.clientPhone.value = target.client?.phone || "";
    el.clientAddress.value = target.client?.address || "";

    el.senderCompany.value = target.senderCompany || "Northstar Digital Co.";
    el.senderEmail.value = target.senderEmail || "hello@northstardigital.example";
    el.proposalTerms.value = target.terms || "";

    el.discountType.value = target.discountType || "percent";
    el.discountValue.value = String(target.discountValue ?? 0);
    el.taxRate.value = String(target.taxRate ?? 8.5);

    state.draftItems = (target.items || []).map((item) => ({ ...item }));

    resetLineItemEditor();
    renderLineItems();
    updateEditorFinancialSummary();
    switchView("editor");
  }

  function duplicateProposal(id) {
    const source = state.proposals.find((p) => p.id === id);
    if (!source) return;

    const copy = structuredClone(source);
    copy.id = generateId("prop");
    copy.proposalNumber = generateNextProposalNumber();
    copy.title = `${source.title} (Copy)`;
    copy.status = "Draft";
    copy.updatedAt = new Date().toISOString();
    copy.items = copy.items.map((item) => ({ ...item, id: generateId("item") }));

    state.proposals.unshift(copy);
    saveProposalsToStorage();
    renderDashboard();
    showToast(`Duplicated "${source.title}".`);
  }

  function deleteProposal(id) {
    const target = state.proposals.find((p) => p.id === id);
    if (!target) return;

    state.proposals = state.proposals.filter((p) => p.id !== id);
    if (state.activePreviewId === id) {
      state.activePreviewId = state.proposals[0]?.id || null;
    }
    if (state.editingProposalId === id) {
      state.editingProposalId = null;
    }
    saveProposalsToStorage();
    renderDashboard();
    showToast(`Deleted "${target.title}".`);
  }

  // Line Item Management (Add / Edit / Delete)
  function updateLiveItemTotal() {
    const qty = Math.max(0, Number(el.itemQty.value) || 0);
    const price = Math.max(0, Number(el.itemPrice.value) || 0);
    el.itemLiveTotal.textContent = formatCurrency(qty * price);
  }

  function resetLineItemEditor() {
    state.editingItemId = null;
    el.lineItemFormTitle.textContent = "Add New Line Item";
    el.commitItemBtn.textContent = "Add Item";
    el.cancelEditItemBtn.hidden = true;
    el.itemName.value = "";
    el.itemDescription.value = "";
    el.itemQty.value = "1";
    el.itemPrice.value = "0";
    updateLiveItemTotal();
  }

  function commitLineItem() {
    const name = el.itemName.value.trim();
    const description = el.itemDescription.value.trim();
    const qty = Number(el.itemQty.value);
    const unitPrice = Number(el.itemPrice.value);

    if (!name) {
      showToast("Please enter a service or deliverable name.");
      el.itemName.focus();
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      showToast("Quantity must be greater than 0.");
      el.itemQty.focus();
      return;
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      showToast("Unit price cannot be negative.");
      el.itemPrice.focus();
      return;
    }

    if (state.editingItemId) {
      state.draftItems = state.draftItems.map((item) =>
        item.id === state.editingItemId
          ? { ...item, name, description, qty, unitPrice }
          : item
      );
      showToast("Line item updated.");
    } else {
      state.draftItems.push({
        id: generateId("item"),
        name,
        description,
        qty,
        unitPrice
      });
      showToast("Line item added.");
    }

    resetLineItemEditor();
    renderLineItems();
    updateEditorFinancialSummary();
  }

  function beginEditLineItem(itemId) {
    const target = state.draftItems.find((item) => item.id === itemId);
    if (!target) return;

    state.editingItemId = itemId;
    el.lineItemFormTitle.textContent = "Edit Line Item";
    el.commitItemBtn.textContent = "Update Item";
    el.cancelEditItemBtn.hidden = false;

    el.itemName.value = target.name;
    el.itemDescription.value = target.description || "";
    el.itemQty.value = String(target.qty);
    el.itemPrice.value = String(target.unitPrice);
    updateLiveItemTotal();
    el.itemName.focus();
  }

  function deleteLineItem(itemId) {
    state.draftItems = state.draftItems.filter((item) => item.id !== itemId);
    if (state.editingItemId === itemId) {
      resetLineItemEditor();
    }
    renderLineItems();
    updateEditorFinancialSummary();
    showToast("Line item removed.");
  }

  function renderLineItems() {
    el.lineItemsBody.innerHTML = "";
    if (state.draftItems.length === 0) {
      el.noItemsBanner.hidden = false;
      return;
    }
    el.noItemsBanner.hidden = true;

    state.draftItems.forEach((item) => {
      const lineTotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="prop-title-cell">${escapeHtml(item.name)}</div>
          ${item.description ? `<div class="prop-sub-cell">${escapeHtml(item.description)}</div>` : ""}
        </td>
        <td class="text-right">${escapeHtml(item.qty)}</td>
        <td class="text-right">${escapeHtml(formatCurrency(item.unitPrice))}</td>
        <td class="text-right"><strong>${escapeHtml(formatCurrency(lineTotal))}</strong></td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="action-chip" data-item-action="edit" data-item-id="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="action-chip danger" data-item-action="delete" data-item-id="${escapeHtml(item.id)}">Delete</button>
          </div>
        </td>
      `;
      el.lineItemsBody.appendChild(tr);
    });
  }

  function collectFormProposalData() {
    return {
      id: state.editingProposalId || generateId("prop"),
      proposalNumber: el.proposalNumber.value.trim(),
      title: el.proposalTitle.value.trim(),
      status: el.proposalStatus.value,
      issueDate: el.issueDate.value,
      validUntil: el.validUntil.value,
      executiveSummary: el.executiveSummary.value.trim(),
      terms: el.proposalTerms.value.trim(),
      senderCompany: el.senderCompany.value.trim() || "Northstar Digital Co.",
      senderEmail: el.senderEmail.value.trim() || "hello@northstardigital.example",
      client: {
        name: el.clientName.value.trim(),
        company: el.clientCompany.value.trim(),
        email: el.clientEmail.value.trim(),
        phone: el.clientPhone.value.trim(),
        address: el.clientAddress.value.trim()
      },
      discountType: el.discountType.value,
      discountValue: Math.max(0, Number(el.discountValue.value) || 0),
      taxRate: Math.max(0, Math.min(100, Number(el.taxRate.value) || 0)),
      items: state.draftItems.map((item) => ({ ...item })),
      updatedAt: new Date().toISOString()
    };
  }

  function updateEditorFinancialSummary() {
    const draft = collectFormProposalData();
    const totals = calculateTotals(draft);

    el.summaryItemCount.textContent = String(draft.items.length);
    el.summarySubtotal.textContent = formatCurrency(totals.subtotal);
    el.summaryDiscountLabel.textContent =
      totals.discountType === "percent" && totals.discountValue > 0
        ? `Discount (${totals.discountValue}%)`
        : "Discount";
    el.summaryDiscount.textContent = `-${formatCurrency(totals.discountAmount)}`;
    el.summaryTaxLabel.textContent = `Tax (${totals.taxRate}%)`;
    el.summaryTax.textContent = formatCurrency(totals.taxAmount);
    el.summaryGrandTotal.textContent = formatCurrency(totals.grandTotal);
  }

  function validateProposal(data) {
    if (!data.title) return "Proposal title is required.";
    if (!data.proposalNumber) return "Proposal number is required.";
    if (!data.issueDate || !data.validUntil) return "Issue date and Valid Until date are required.";
    if (data.validUntil < data.issueDate) return "Valid Until date cannot be earlier than the Issue Date.";
    if (!data.client.name) return "Client contact name is required.";
    if (!data.client.company) return "Client company name is required.";
    if (!data.client.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.client.email)) {
      return "Please provide a valid client email address.";
    }
    if (data.items.length === 0) return "Add at least one line item before saving.";
    return null;
  }

  function saveCurrentProposal({ openPreviewAfter = false } = {}) {
    const data = collectFormProposalData();
    const error = validateProposal(data);

    if (error) {
      el.formValidationError.textContent = error;
      el.formValidationError.hidden = false;
      showToast(error);
      return false;
    }

    el.formValidationError.hidden = true;

    const existingIndex = state.proposals.findIndex((p) => p.id === data.id);
    if (existingIndex >= 0) {
      state.proposals[existingIndex] = data;
    } else {
      state.proposals.unshift(data);
    }

    state.editingProposalId = data.id;
    state.activePreviewId = data.id;
    state.draftPreviewOverride = null;

    saveProposalsToStorage();

    if (openPreviewAfter) {
      showToast("Proposal saved. Opening preview...");
      switchView("preview");
    } else {
      showToast("Proposal saved to LocalStorage.");
      switchView("dashboard");
    }
    return true;
  }

  // Preview & Print Page
  function populatePreviewSwitcher(selectedId, overrideProposal = null) {
    el.previewSwitcher.innerHTML = "";
    const hasSavedMatch = state.proposals.some((p) => p.id === selectedId);
    if (overrideProposal && !hasSavedMatch) {
      const draftOpt = document.createElement("option");
      draftOpt.value = overrideProposal.id;
      draftOpt.textContent = `Unsaved Draft — ${overrideProposal.title || "Untitled Proposal"}`;
      draftOpt.selected = true;
      el.previewSwitcher.appendChild(draftOpt);
    }
    state.proposals.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.proposalNumber} — ${p.title}`;
      opt.selected = p.id === selectedId;
      el.previewSwitcher.appendChild(opt);
    });
  }

  function renderPreview() {
    let target = state.draftPreviewOverride;

    if (!target) {
      if (state.activePreviewId) {
        target = state.proposals.find((p) => p.id === state.activePreviewId);
      }
      if (!target && state.proposals.length > 0) {
        target = state.proposals[0];
        state.activePreviewId = target.id;
      }
    }

    if (!target) {
      el.previewSwitcher.innerHTML = `<option value="">No saved proposals</option>`;
      el.pvSenderCompany.textContent = "Northstar Digital Co.";
      el.pvSenderEmail.textContent = "hello@northstardigital.example";
      el.pvNumber.textContent = "—";
      el.pvStatusBadge.textContent = "Empty";
      el.pvStatusBadge.className = "status-badge status-Draft";
      el.previewDocTitle.textContent = "No Proposal Selected";
      el.pvIssueDate.textContent = "—";
      el.pvValidUntil.textContent = "—";
      el.pvClientCompany.textContent = "—";
      el.pvClientName.textContent = "";
      el.pvClientEmail.textContent = "";
      el.pvClientPhone.textContent = "";
      el.pvClientAddress.textContent = "";
      el.pvSummary.textContent = "Create a proposal from the Dashboard to preview and print it.";
      el.pvTerms.textContent = "—";
      el.pvPreparedByCaption.textContent = "Prepared by Northstar Digital Co.";
      el.pvItemsBody.innerHTML = "";
      el.pvSubtotal.textContent = "$0.00";
      el.pvDiscountRow.hidden = true;
      el.pvDiscount.textContent = "-$0.00";
      el.pvTaxLabel.textContent = "Tax";
      el.pvTax.textContent = "$0.00";
      el.pvGrandTotal.textContent = "$0.00";
      el.printProposalBtn.disabled = true;
      return;
    }

    el.printProposalBtn.disabled = false;
    populatePreviewSwitcher(target.id, state.draftPreviewOverride);

    const totals = calculateTotals(target);

    el.pvSenderCompany.textContent = target.senderCompany || "Northstar Digital Co.";
    el.pvSenderEmail.textContent = target.senderEmail || "hello@northstardigital.example";
    el.pvNumber.textContent = target.proposalNumber || "PROP-DRAFT";
    el.pvStatusBadge.textContent = target.status || "Draft";
    el.pvStatusBadge.className = `status-badge status-${target.status || "Draft"}`;

    el.previewDocTitle.textContent = target.title || "Untitled Proposal";
    el.pvIssueDate.textContent = formatDate(target.issueDate);
    el.pvValidUntil.textContent = formatDate(target.validUntil);

    el.pvClientCompany.textContent = target.client?.company || "Client Company";
    el.pvClientName.textContent = target.client?.name ? `Attn: ${target.client.name}` : "";
    el.pvClientEmail.textContent = target.client?.email || "";
    el.pvClientPhone.textContent = target.client?.phone || "";
    el.pvClientAddress.textContent = target.client?.address || "";

    el.pvSummary.textContent =
      target.executiveSummary || "No executive summary provided for this proposal.";
    el.pvTerms.textContent = target.terms || "Standard Net 15 payment terms apply.";
    el.pvPreparedByCaption.textContent = `Prepared by ${target.senderCompany || "Northstar Digital Co."}`;

    el.pvItemsBody.innerHTML = "";
    if (target.items.length === 0) {
      const emptyRow = document.createElement("tr");
      emptyRow.innerHTML = `<td colspan="4" style="text-align:center;color:#64748b;">No line items added.</td>`;
      el.pvItemsBody.appendChild(emptyRow);
    } else {
      target.items.forEach((item) => {
        const amount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>
            <div class="sheet-item-name">${escapeHtml(item.name)}</div>
            ${item.description ? `<div class="sheet-item-desc">${escapeHtml(item.description)}</div>` : ""}
          </td>
          <td class="text-right">${escapeHtml(item.qty)}</td>
          <td class="text-right">${escapeHtml(formatCurrency(item.unitPrice))}</td>
          <td class="text-right"><strong>${escapeHtml(formatCurrency(amount))}</strong></td>
        `;
        el.pvItemsBody.appendChild(tr);
      });
    }

    el.pvSubtotal.textContent = formatCurrency(totals.subtotal);
    el.pvDiscountRow.hidden = totals.discountAmount <= 0;
    el.pvDiscountLabel.textContent =
      totals.discountType === "percent"
        ? `Discount (${totals.discountValue}%)`
        : "Discount";
    el.pvDiscount.textContent = `-${formatCurrency(totals.discountAmount)}`;
    el.pvTaxLabel.textContent = `Tax (${totals.taxRate}%)`;
    el.pvTax.textContent = formatCurrency(totals.taxAmount);
    el.pvGrandTotal.textContent = formatCurrency(totals.grandTotal);
  }

  function previewProposalById(id, { triggerPrint = false } = {}) {
    state.activePreviewId = id;
    state.draftPreviewOverride = null;
    switchView("preview");
    if (triggerPrint) {
      setTimeout(() => window.print(), 120);
    }
  }

  // Event Listeners
  function bindEvents() {
    // Mobile sidebar
    el.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    el.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMobileSidebar();
    });

    // Primary sidebar navigation
    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetView = btn.dataset.view;
        if (targetView === "editor") {
          if (state.currentView !== "editor") {
            startNewProposal();
          }
          return;
        }
        state.draftPreviewOverride = null;
        switchView(targetView);
      });
    });

    el.mobileNewProposalBtn.addEventListener("click", startNewProposal);
    el.dashboardNewProposalBtn.addEventListener("click", startNewProposal);
    el.emptyCreateBtn.addEventListener("click", startNewProposal);
    el.resetDemoBtn.addEventListener("click", resetSampleData);

    // Dashboard search, filter, sort
    el.searchInput.addEventListener("input", renderDashboard);
    el.statusFilter.addEventListener("change", renderDashboard);
    el.sortSelect.addEventListener("change", renderDashboard);

    // Dashboard row actions (event delegation)
    el.proposalsTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "preview") previewProposalById(id);
      else if (action === "edit") startEditProposal(id);
      else if (action === "duplicate") duplicateProposal(id);
      else if (action === "print") previewProposalById(id, { triggerPrint: true });
      else if (action === "delete") deleteProposal(id);
    });

    // Editor controls
    el.editorCancelBtn.addEventListener("click", () => {
      state.draftPreviewOverride = null;
      switchView("dashboard");
    });

    el.saveProposalBtn.addEventListener("click", () => {
      saveCurrentProposal({ openPreviewAfter: false });
    });

    el.proposalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      saveCurrentProposal({ openPreviewAfter: false });
    });

    el.sidebarPreviewBtn.addEventListener("click", () => {
      saveCurrentProposal({ openPreviewAfter: true });
    });

    el.editorPreviewBtn.addEventListener("click", () => {
      state.draftPreviewOverride = collectFormProposalData();
      switchView("preview");
    });

    // Line items editor
    el.toggleAddItemBtn.addEventListener("click", () => {
      resetLineItemEditor();
      el.itemName.focus();
    });
    el.itemQty.addEventListener("input", updateLiveItemTotal);
    el.itemPrice.addEventListener("input", updateLiveItemTotal);
    el.commitItemBtn.addEventListener("click", commitLineItem);
    el.cancelEditItemBtn.addEventListener("click", resetLineItemEditor);

    [el.itemName, el.itemDescription, el.itemQty, el.itemPrice].forEach((input) => {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitLineItem();
        }
      });
    });

    el.lineItemsBody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-item-action]");
      if (!btn) return;
      const action = btn.dataset.itemAction;
      const itemId = btn.dataset.itemId;
      if (action === "edit") beginEditLineItem(itemId);
      else if (action === "delete") deleteLineItem(itemId);
    });

    // Automatic price recalculation listeners
    el.discountType.addEventListener("change", updateEditorFinancialSummary);
    el.discountValue.addEventListener("input", updateEditorFinancialSummary);
    el.taxRate.addEventListener("input", updateEditorFinancialSummary);

    // Preview toolbar
    el.previewBackDashboardBtn.addEventListener("click", () => {
      state.draftPreviewOverride = null;
      switchView("dashboard");
    });

    el.previewEditBtn.addEventListener("click", () => {
      if (state.draftPreviewOverride) {
        state.draftPreviewOverride = null;
        switchView("editor");
        return;
      }
      if (state.activePreviewId) {
        startEditProposal(state.activePreviewId);
      } else {
        startNewProposal();
      }
    });

    el.previewSwitcher.addEventListener("change", (e) => {
      const chosenId = e.target.value;
      if (!chosenId) return;
      state.draftPreviewOverride = null;
      state.activePreviewId = chosenId;
      renderPreview();
    });

    el.printProposalBtn.addEventListener("click", () => {
      window.print();
    });
  }

  // Initialization
  function init() {
    loadProposals();
    state.activePreviewId = state.proposals[0]?.id || null;
    bindEvents();
    renderDashboard();
  }

  init();
})();
