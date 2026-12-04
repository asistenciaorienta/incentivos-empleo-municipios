(() => {
  "use strict";

  const config = window.INCENTIVOS_CONFIG ?? {};
  const url = String(config.SUPABASE_URL ?? "").trim();
  const publishableKey = String(config.SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  const PAYLOAD_SCHEMA = "incentivos-empleo.participant.v1";
  const AES_ADDITIONAL_DATA = new TextEncoder().encode(PAYLOAD_SCHEMA);
  const ANNEX_APP_START_DATE = "2026-10-01";

  function annexIsManagedInApp(session) {
    return Boolean(
      session?.session_date
      && (
        String(session.session_date) >= ANNEX_APP_START_DATE
        || String(session?.trainer || "") === "PRUEBA_CARGA_20260917"
      )
    );
  }

  const DOCUMENT_SCHEMA = "incentivos-empleo.signed-annex.v1";
  const MAX_SIGNED_ANNEX_BYTES = 12 * 1024 * 1024;
  const GENERATED_ANNEX_SCHEMA = "incentivos-empleo.generated-annex.v1";
  const ANNEX_KEY_STORAGE_PREFIX = "incentivos-generated-annex-key";
  const ANNEX_DOCUMENT_DOWNLOAD_SCHEMA = "incentivos-empleo.annex-document-download.v1";
  const ANNEX_DOCUMENT_DOWNLOAD_KEY_PREFIX = "incentivos-annex-document-download-key";
  const SESSION_MATERIALS = Object.freeze({
    initial: [
      { label: "Material de la sesión", href: "./assets/materiales/sesion-inicial-material.pdf" },
      { label: "Presentación", href: "./assets/materiales/sesion-inicial-presentacion.pdf" },
    ],
    final: [
      { label: "Material de la sesión", href: "./assets/materiales/sesion-final-material.pdf" },
      { label: "Presentación", href: "./assets/materiales/sesion-final-presentacion.pdf" },
      { label: "Enlaces y bibliografía", href: "./assets/materiales/sesion-final-enlaces-bibliografia.pdf" },
    ],
  });

  const elements = {
    notice: document.querySelector("#appNotice"),
    portalToast: document.querySelector("#portalToast"),
    municipalNoticesDialog: document.querySelector("#municipalNoticesDialog"),
    municipalNoticesList: document.querySelector("#municipalNoticesList"),
    municipalNoticesRemember: document.querySelector("#municipalNoticesRemember"),
    closeMunicipalNoticesDialog: document.querySelector("#closeMunicipalNoticesDialog"),
    acceptMunicipalNotices: document.querySelector("#acceptMunicipalNotices"),
    loginView: document.querySelector("#loginView"),
    closedView: document.querySelector("#closedView"),
    portalView: document.querySelector("#portalView"),
    loginForm: document.querySelector("#loginForm"),
    loginButton: document.querySelector("#loginButton"),
    email: document.querySelector("#email"),
    password: document.querySelector("#password"),

    initialPasswordChangeDialog: document.querySelector("#initialPasswordChangeDialog"),
    initialPasswordChangeForm: document.querySelector("#initialPasswordChangeForm"),
    initialPasswordChangeNotice: document.querySelector("#initialPasswordChangeNotice"),
    newPassword: document.querySelector("#newPassword"),
    confirmNewPassword: document.querySelector("#confirmNewPassword"),
    initialPasswordChangeSubmit: document.querySelector("#initialPasswordChangeSubmit"),
    initialPasswordChangeLogout: document.querySelector("#initialPasswordChangeLogout"),

    forgotPasswordButton: document.querySelector("#forgotPasswordButton"),
    passwordResetRequestDialog: document.querySelector("#passwordResetRequestDialog"),
    passwordResetRequestForm: document.querySelector("#passwordResetRequestForm"),
    passwordResetRequestEmail: document.querySelector("#passwordResetRequestEmail"),
    passwordResetRequestNotice: document.querySelector("#passwordResetRequestNotice"),
    passwordResetRequestSubmit: document.querySelector("#passwordResetRequestSubmit"),
    closePasswordResetRequestDialog: document.querySelector("#closePasswordResetRequestDialog"),

    changePasswordButton: document.querySelector("#changePasswordButton"),
    changePasswordDialog: document.querySelector("#changePasswordDialog"),
    changePasswordForm: document.querySelector("#changePasswordForm"),
    changePasswordNotice: document.querySelector("#changePasswordNotice"),
    currentPassword: document.querySelector("#currentPassword"),
    voluntaryNewPassword: document.querySelector("#voluntaryNewPassword"),
    voluntaryConfirmPassword: document.querySelector("#voluntaryConfirmPassword"),
    closeChangePasswordDialog: document.querySelector("#closeChangePasswordDialog"),
    submitChangePassword: document.querySelector("#submitChangePassword"),

    logoutButton: document.querySelector("#logoutButton"),
    globalBackToMenu: document.querySelector("#globalBackToMenu"),
    refreshButton: document.querySelector("#refreshButton"),
    refreshRegistrationsButton: document.querySelector("#refreshRegistrationsButton"),
    municipalityName: document.querySelector("#municipalityName"),
    userSummary: document.querySelector("#userSummary"),
    sessionCount: document.querySelector("#sessionCount"),
    sessionSearch: document.querySelector("#sessionSearch"),
    sessionsTitle: document.querySelector("#sessionsTitle"),
    sessionBrowserPanel: document.querySelector("#sessionBrowserPanel"),
    sessionsDescription: document.querySelector("#sessionsDescription"),
    sessionDateFromFilter: document.querySelector("#sessionDateFromFilter"),
    sessionDateToFilter: document.querySelector("#sessionDateToFilter"),
    clearSessionFilters: document.querySelector("#clearSessionFilters"),
    sessionsFilterResult: document.querySelector("#sessionsFilterResult"),
    registrationsTotalCount: document.querySelector("#registrationsTotalCount"),
    registrationsWaitingCount: document.querySelector("#registrationsWaitingCount"),
    registrationsAttendedCount: document.querySelector("#registrationsAttendedCount"),
    registrationsReviewCount: document.querySelector("#registrationsReviewCount"),
    registrationSearch: document.querySelector("#registrationSearch"),
    participantTrackingSection: document.querySelector("#participantTrackingSection"),
    participantTrackingSearch: document.querySelector("#participantTrackingSearch"),
    participantTrackingFilterResult: document.querySelector("#participantTrackingFilterResult"),
    participantTrackingEmpty: document.querySelector("#participantTrackingEmpty"),
    participantTrackingList: document.querySelector("#participantTrackingList"),
    refreshParticipantTrackingButton: document.querySelector("#refreshParticipantTrackingButton"),
    registrationDateFilter: document.querySelector("#registrationDateFilter"),
    registrationPhaseFilter: document.querySelector("#registrationPhaseFilter"),
    registrationStatusFilter: document.querySelector("#registrationStatusFilter"),
    clearRegistrationFilters: document.querySelector("#clearRegistrationFilters"),
    registrationsFilterResult: document.querySelector("#registrationsFilterResult"),
    registrationTabCount: document.querySelector("#registrationTabCount"),
    incidentMenuCount: document.querySelector("#incidentMenuCount"),

    /* v1.9.8 · Pendientes por gestionar */
    pendingManagementTotal: document.querySelector("#pendingManagementTotal"),
    pendingManagementMessage: document.querySelector("#pendingManagementMessage"),
    pendingManagementGrid: document.querySelector("#pendingManagementGrid"),
    pendingManagementClear: document.querySelector("#pendingManagementClear"),
    pendingAnnexCreate: document.querySelector("#pendingAnnexCreate"),
    pendingAnnexCreateCount: document.querySelector("#pendingAnnexCreateCount"),
    pendingAnnexUpload: document.querySelector("#pendingAnnexUpload"),
    pendingAnnexUploadCount: document.querySelector("#pendingAnnexUploadCount"),
    pendingAnnexDownload: document.querySelector("#pendingAnnexDownload"),
    pendingAnnexDownloadCount: document.querySelector("#pendingAnnexDownloadCount"),
    pendingIncidents: document.querySelector("#pendingIncidents"),
    pendingIncidentCount: document.querySelector("#pendingIncidentCount"),
    pendingContractFinal: document.querySelector("#pendingContractFinal"),
    pendingContractFinalCount: document.querySelector("#pendingContractFinalCount"),
    pendingContractFinalDialog: document.querySelector("#pendingContractFinalDialog"),
    pendingContractFinalList: document.querySelector("#pendingContractFinalList"),
    closePendingContractFinalDialog: document.querySelector("#closePendingContractFinalDialog"),
    closePendingContractFinalButton: document.querySelector("#closePendingContractFinalButton"),
    incidentTotalCount: document.querySelector("#incidentTotalCount"),
    incidentRegistrationCount: document.querySelector("#incidentRegistrationCount"),
    incidentAnnexCount: document.querySelector("#incidentAnnexCount"),
    refreshIncidentsButton: document.querySelector("#refreshIncidentsButton"),
    incidentsLoading: document.querySelector("#incidentsLoading"),
    incidentsEmpty: document.querySelector("#incidentsEmpty"),
    incidentsList: document.querySelector("#incidentsList"),
    sessionsLoading: document.querySelector("#sessionsLoading"),
    sessionsEmpty: document.querySelector("#sessionsEmpty"),
    sessionsGrid: document.querySelector("#sessionsGrid"),
    registrationsLoading: document.querySelector("#registrationsLoading"),
    registrationsEmpty: document.querySelector("#registrationsEmpty"),
    registrationsList: document.querySelector("#registrationsList"),
    initialDialog: document.querySelector("#initialRegistrationDialog"),
    initialForm: document.querySelector("#initialRegistrationForm"),
    registrationNotice: document.querySelector("#registrationNotice"),
    initialSessionId: document.querySelector("#initialSessionId"),
    initialSessionSummary: document.querySelector("#initialSessionSummary"),
    closeInitialDialog: document.querySelector("#closeInitialDialog"),
    cancelInitialRegistration: document.querySelector("#cancelInitialRegistration"),
    submitInitialRegistration: document.querySelector("#submitInitialRegistration"),
    firstName: document.querySelector("#firstName"),
    firstSurname: document.querySelector("#firstSurname"),
    secondSurname: document.querySelector("#secondSurname"),
    documentType: document.querySelector("#documentType"),
    documentNumber: document.querySelector("#documentNumber"),
    informationConfirmed: document.querySelector("#informationConfirmed"),
    initialMaterialConfirmed: document.querySelector("#initialMaterialConfirmed"),
    initialProgram: document.querySelector("#initialProgram"),
    initialProgramHelp: document.querySelector("#initialProgramHelp"),
    contractStartDate: document.querySelector("#contractStartDate"),
    contractEndDate: document.querySelector("#contractEndDate"),
    safePreview: document.querySelector("#safePreview"),
    finalDialog: document.querySelector("#finalRegistrationDialog"),
    finalForm: document.querySelector("#finalRegistrationForm"),
    finalRegistrationNotice: document.querySelector("#finalRegistrationNotice"),
    finalSessionId: document.querySelector("#finalSessionId"),
    finalSessionSummary: document.querySelector("#finalSessionSummary"),
    eligibleParticipant: document.querySelector("#eligibleParticipant"),
    finalHistoricalContractNotice: document.querySelector("#finalHistoricalContractNotice"),
    finalReverseOrderNotice: document.querySelector("#finalReverseOrderNotice"),
    finalReverseOrderDates: document.querySelector("#finalReverseOrderDates"),
    finalReverseOrderConfirmed: document.querySelector("#finalReverseOrderConfirmed"),
    finalHistoricalIdentityMode: document.querySelector("#finalHistoricalIdentityMode"),
    finalHistoricalIdentityFields: document.querySelector("#finalHistoricalIdentityFields"),
    finalHistoricalFirstName: document.querySelector("#finalHistoricalFirstName"),
    finalHistoricalFirstSurname: document.querySelector("#finalHistoricalFirstSurname"),
    finalHistoricalSecondSurname: document.querySelector("#finalHistoricalSecondSurname"),
    finalHistoricalDocumentType: document.querySelector("#finalHistoricalDocumentType"),
    finalHistoricalDocumentNumber: document.querySelector("#finalHistoricalDocumentNumber"),
    finalHistoricalInformationConfirmed: document.querySelector("#finalHistoricalInformationConfirmed"),
    finalHistoricalSafePreview: document.querySelector("#finalHistoricalSafePreview"),
    finalProgram: document.querySelector("#finalProgram"),
    finalMaterialConfirmed: document.querySelector("#finalMaterialConfirmed"),
    closeFinalDialog: document.querySelector("#closeFinalDialog"),
    cancelFinalRegistration: document.querySelector("#cancelFinalRegistration"),
    submitFinalRegistration: document.querySelector("#submitFinalRegistration"),
    registrationSuccessDialog: document.querySelector("#registrationSuccessDialog"),
    registrationSuccessTitle: document.querySelector("#registrationSuccessTitle"),
    registrationSuccessSessionSummary: document.querySelector("#registrationSuccessSessionSummary"),
    registrationSuccessContractNotice: document.querySelector("#registrationSuccessContractNotice"),
    registrationValidationSpinner: document.querySelector("#registrationValidationSpinner"),
    registrationIdentityChoiceBox: document.querySelector("#registrationIdentityChoiceBox"),
    registrationIdentityRegistered: document.querySelector("#registrationIdentityRegistered"),
    registrationIdentityEntered: document.querySelector("#registrationIdentityEntered"),
    keepRegisteredIdentity: document.querySelector("#keepRegisteredIdentity"),
    useEnteredIdentity: document.querySelector("#useEnteredIdentity"),
    cancelIdentityRegistration: document.querySelector("#cancelIdentityRegistration"),
    registrationSuccessLinkBox: document.querySelector("#registrationSuccessLinkBox"),
    registrationSuccessLink: document.querySelector("#registrationSuccessLink"),
    registrationSuccessNoLink: document.querySelector("#registrationSuccessNoLink"),
    copyRegistrationSuccessLink: document.querySelector("#copyRegistrationSuccessLink"),
    closeRegistrationSuccessDialog: document.querySelector("#closeRegistrationSuccessDialog"),
    closeRegistrationSuccessButton: document.querySelector("#closeRegistrationSuccessButton"),
    changeSessionDialog: document.querySelector("#changeSessionDialog"),
    changeSessionForm: document.querySelector("#changeSessionForm"),
    changeSessionNotice: document.querySelector("#changeSessionNotice"),
    changeRegistrationId: document.querySelector("#changeRegistrationId"),
    changeParticipantSummary: document.querySelector("#changeParticipantSummary"),
    changeProgramSummary: document.querySelector("#changeProgramSummary"),
    changeCurrentSessionSummary: document.querySelector("#changeCurrentSessionSummary"),
    changeTargetSession: document.querySelector("#changeTargetSession"),
    closeChangeSessionDialog: document.querySelector("#closeChangeSessionDialog"),
    cancelChangeSession: document.querySelector("#cancelChangeSession"),
    confirmChangeSession: document.querySelector("#confirmChangeSession"),
    cancelDialog: document.querySelector("#cancelDialog"),
    cancelDialogText: document.querySelector("#cancelDialogText"),
    closeCancelDialog: document.querySelector("#closeCancelDialog"),
    keepRegistrationButton: document.querySelector("#keepRegistrationButton"),
    confirmCancelButton: document.querySelector("#confirmCancelButton"),

    contractTerminationDialog: document.querySelector("#contractTerminationDialog"),
    contractTerminationForm: document.querySelector("#contractTerminationForm"),
    contractTerminationNotice: document.querySelector("#contractTerminationNotice"),
    contractTerminationParticipantSummary: document.querySelector("#contractTerminationParticipantSummary"),
    contractTerminationDate: document.querySelector("#contractTerminationDate"),
    contractTerminationReason: document.querySelector("#contractTerminationReason"),
    contractTerminationFutureFinal: document.querySelector("#contractTerminationFutureFinal"),
    closeContractTerminationDialog: document.querySelector("#closeContractTerminationDialog"),
    cancelContractTermination: document.querySelector("#cancelContractTermination"),
    submitContractTermination: document.querySelector("#submitContractTermination"),

    contractEditDialog: document.querySelector("#contractEditDialog"),
    contractEditForm: document.querySelector("#contractEditForm"),
    contractEditNotice: document.querySelector("#contractEditNotice"),
    contractEditParticipantSummary: document.querySelector("#contractEditParticipantSummary"),
    contractEditStartDate: document.querySelector("#contractEditStartDate"),
    contractEditEndDate: document.querySelector("#contractEditEndDate"),
    closeContractEditDialog: document.querySelector("#closeContractEditDialog"),
    cancelContractEdit: document.querySelector("#cancelContractEdit"),
    submitContractEdit: document.querySelector("#submitContractEdit"),

    documentTabCount: document.querySelector("#documentTabCount"),
    refreshDocumentsButton: document.querySelector("#refreshDocumentsButton"),
    documentsAutoRefreshStatus: document.querySelector("#documentsAutoRefreshStatus"),
    documentsSection: document.querySelector("#documentsSection"),
    documentsModeHeading: document.querySelector("#documentsModeHeading"),
    documentsKicker: document.querySelector("#documentsKicker"),
    documentsTitle: document.querySelector("#documentsTitle"),
    documentsDescription: document.querySelector("#documentsDescription"),
    documentsLoading: document.querySelector("#documentsLoading"),
    documentsEmpty: document.querySelector("#documentsEmpty"),
    documentsList: document.querySelector("#documentsList"),
    documentQuickFilters: document.querySelector("#documentQuickFilters"),
    documentPhaseFilter: document.querySelector("#documentPhaseFilter"),
    documentDateFilter: document.querySelector("#documentDateFilter"),
    clearDocumentFilters: document.querySelector("#clearDocumentFilters"),
    documentsFilterResult: document.querySelector("#documentsFilterResult"),
    documentUploadDialog: document.querySelector("#documentUploadDialog"),
    documentUploadForm: document.querySelector("#documentUploadForm"),
    documentUploadNotice: document.querySelector("#documentUploadNotice"),
    documentSessionId: document.querySelector("#documentSessionId"),
    documentSessionSummary: document.querySelector("#documentSessionSummary"),
    signedAnnexFile: document.querySelector("#signedAnnexFile"),
    closeDocumentUploadDialog: document.querySelector("#closeDocumentUploadDialog"),
    cancelDocumentUpload: document.querySelector("#cancelDocumentUpload"),
    submitDocumentUpload: document.querySelector("#submitDocumentUpload"),
    annexGenerationDialog: document.querySelector("#annexGenerationDialog"),
    annexGenerationForm: document.querySelector("#annexGenerationForm"),
    annexGenerationNotice: document.querySelector("#annexGenerationNotice"),
    annexGenerationSessionId: document.querySelector("#annexGenerationSessionId"),
    annexGenerationSummary: document.querySelector("#annexGenerationSummary"),
    annexModality: document.querySelector("#annexModality"),
    annexRepresentativeName: document.querySelector("#annexRepresentativeName"),
    annexRepresentativePosition: document.querySelector("#annexRepresentativePosition"),
    annexParticipantCount: document.querySelector("#annexParticipantCount"),
    annexParticipantsList: document.querySelector("#annexParticipantsList"),
    closeAnnexGenerationDialog: document.querySelector("#closeAnnexGenerationDialog"),
    cancelAnnexGeneration: document.querySelector("#cancelAnnexGeneration"),
    submitAnnexGeneration: document.querySelector("#submitAnnexGeneration"),
    annexGenerationInfoDialog: document.querySelector("#annexGenerationInfoDialog"),
    closeAnnexGenerationInfoDialog: document.querySelector("#closeAnnexGenerationInfoDialog"),
    backAnnexGenerationInfo: document.querySelector("#backAnnexGenerationInfo"),
    confirmAnnexGenerationInfo: document.querySelector("#confirmAnnexGenerationInfo")
  };

  let client = null;
  let currentUser = null;
  let currentProfile = null;
  let availableMunicipalities = [];
  let sessions = [];
  let registrations = [];
  let eligibleParticipants = [];
  let programs = [];
  let activeEncryptionKey = null;
  let registrationToCancel = null;
  let registrationToChange = null;
  let participantToTerminate = null;
  let participantToEditContract = null;
  let municipalDocuments = [];
  let annexGenerationRequests = [];
  let annexDocumentDownloadRequests = [];
  let documentViewMode = "create";
  let incidentFilter = "all";
  let sessionSummaryFilter = null;
  let registrationSummaryFilter = "all";
  let documentQuickFilter = "all";
  let documentAutoRefreshTimer = null;
  let documentAutoRefreshBusy = false;
  let portalToastTimer = null;
  let pendingAnnexGeneration = null;
  let municipalBusinessHoursTimer = null;
  let lastMunicipalBusinessHoursOpen = null;

  function showNotice(type, message, target = elements.notice) {
    target.className = `notice ${type}`;
    target.textContent = message;
    target.hidden = false;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearNotice(target = elements.notice) {
    target.hidden = true;
    target.textContent = "";
    target.className = "notice";
  }

  function showPortalToast(message, type = "success") {
    if (!elements.portalToast) return;
    if (portalToastTimer) window.clearTimeout(portalToastTimer);
    elements.portalToast.className = `portal-toast ${type}`;
    elements.portalToast.textContent = message;
    elements.portalToast.hidden = false;
    portalToastTimer = window.setTimeout(() => {
      elements.portalToast.hidden = true;
      elements.portalToast.textContent = "";
      elements.portalToast.className = "portal-toast";
    }, 2600);
  }

  function normalizeSearchText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function localToday() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Madrid",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function activeMunicipalNotices() {
    const today = localToday();
    const municipalityCode = String(currentProfile?.municipality?.code || "").trim();
    const notices = Array.isArray(window.SAE_MUNICIPAL_NOTICES)
      ? window.SAE_MUNICIPAL_NOTICES
      : [];

    return notices
      .filter((notice) => {
        if (!notice || notice.active === false) return false;
        if (!notice.id || !notice.message) return false;
        if (notice.startDate && String(notice.startDate) > today) return false;
        if (notice.endDate && String(notice.endDate) < today) return false;

        const municipalities = Array.isArray(notice.municipalities)
          ? notice.municipalities.map((value) => String(value).trim()).filter(Boolean)
          : [];
        if (municipalities.length > 0 && !municipalities.includes(municipalityCode)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priority = { important: 0, warning: 1, info: 2 };
        const byPriority = (priority[a.level] ?? 3) - (priority[b.level] ?? 3);
        if (byPriority !== 0) return byPriority;
        return String(b.startDate || "").localeCompare(String(a.startDate || ""));
      });
  }

  function municipalNoticesStorageKey() {
    const municipalityId = currentProfile?.municipality?.id || "general";
    return `incentivos-empleo:avisos:${municipalityId}`;
  }

  function municipalNoticesSignature(notices) {
    return notices
      .map((notice) => `${String(notice.id)}:${String(notice.version ?? 1)}`)
      .sort()
      .join("|");
  }

  function noticeLevelLabel(level) {
    if (level === "important") return "IMPORTANTE";
    if (level === "warning") return "ATENCIÓN";
    return "INFORMACIÓN";
  }

  function renderMunicipalNotices(notices) {
    if (!elements.municipalNoticesList) return;
    elements.municipalNoticesList.innerHTML = notices.map((notice) => `
      <article class="municipal-notice-item ${escapeHtml(notice.level || "info")}">
        <div class="municipal-notice-meta">
          <span class="municipal-notice-level">${escapeHtml(noticeLevelLabel(notice.level))}</span>
          ${notice.startDate ? `<time datetime="${escapeHtml(notice.startDate)}">${escapeHtml(formatDate(notice.startDate))}</time>` : ""}
        </div>
        ${notice.title ? `<h3>${escapeHtml(notice.title)}</h3>` : ""}
        <p>${escapeHtml(notice.message)}</p>
      </article>
    `).join("");
  }

  function maybeShowMunicipalNotices() {
    const notices = activeMunicipalNotices();
    if (!elements.municipalNoticesDialog || notices.length === 0) return;

    const signature = municipalNoticesSignature(notices);
    let acknowledgedSignature = "";
    try {
      acknowledgedSignature = window.localStorage.getItem(municipalNoticesStorageKey()) || "";
    } catch {
      acknowledgedSignature = "";
    }
    if (acknowledgedSignature === signature) return;

    renderMunicipalNotices(notices);
    if (elements.municipalNoticesRemember) {
      elements.municipalNoticesRemember.checked = true;
      elements.municipalNoticesRemember.dataset.signature = signature;
    }
    elements.municipalNoticesDialog.showModal();
  }

  function closeMunicipalNoticesDialog() {
    if (elements.municipalNoticesDialog?.open) {
      elements.municipalNoticesDialog.close();
    }
  }

  function acceptMunicipalNotices() {
    const signature = elements.municipalNoticesRemember?.dataset.signature || "";
    if (elements.municipalNoticesRemember?.checked && signature) {
      try {
        window.localStorage.setItem(municipalNoticesStorageKey(), signature);
      } catch {
        // Si el navegador bloquea localStorage, los avisos volverán a mostrarse.
      }
    }
    closeMunicipalNoticesDialog();
  }

  function updateSummaryButtons(selector, activeValue, dataKey) {
    document.querySelectorAll(selector).forEach((button) => {
      button.classList.toggle("active", button.dataset[dataKey] === activeValue);
    });
  }

  function registrationNeedsReview(registration) {
    return registration.sync_status === "error"
      || registration.status === "incident"
      || Boolean(registration.incident_message);
  }

  function registrationIsWaiting(registration) {
    const sessionDate = registration.session?.session_date || "";
    return ["pending", "confirmed"].includes(registration.status)
      && sessionDate >= localToday();
  }

  function registrationMatchesStatus(registration, filter) {
    if (filter === "all") return true;
    if (filter === "waiting") return registrationIsWaiting(registration);
    if (filter === "attended") return registration.status === "attended";
    if (filter === "absent") return registration.status === "absent";
    if (filter === "cancelled") return registration.status === "cancelled";
    if (filter === "review") return registrationNeedsReview(registration);
    return true;
  }

  function registrationsForSession(sessionId) {
    return registrations.filter((registration) =>
      String(registration.session?.id || "") === String(sessionId)
      && registration.status !== "cancelled"
    );
  }

  function sessionParticipantRow(registration) {
    const participant = registration.participant ?? {};
    const session = registration.session ?? {};
    const today = localToday();
    const syncReady = registration.sync_status === "synced"
      && participant.sync_status === "synced";
    const syncProcessing = registration.sync_status === "processing"
      || participant.sync_status === "processing";
    const syncError = registration.sync_status === "error"
      || participant.sync_status === "error";
    const canChange = ["pending", "confirmed"].includes(registration.status)
      && syncReady
      && !sessionHasStarted(session);
    const canCancel = ["pending", "confirmed", "incident", "attended", "absent"].includes(registration.status)
      && !syncProcessing;
    const changeHelp = !canChange && !syncReady
      ? (syncError
        ? "La inscripción requiere revisión antes de poder cambiarla de sesión."
        : "Espera unos instantes mientras la inscripción se sincroniza con el servidor SAE. Después podrás cambiarla de sesión.")
      : "";
    const cancelHelp = !canCancel && syncProcessing
      ? "Espera unos instantes mientras termina la sincronización con el servidor SAE."
      : "";
    const statusText = statusLabel(registration.status);
    const incident = registration.incident_message || participant.incident_message || "";
    return `
      <div class="session-participant-row">
        <div class="session-participant-identity">
          <strong>${escapeHtml(participant.display_name || "Persona")}</strong>
          <small>${escapeHtml(participant.masked_document || "Documento protegido")}</small>
          ${incident ? `<small class="danger-text">${escapeHtml(incident)}</small>` : ""}
        </div>
        <div class="session-participant-status">
          <span class="badge ${registration.status}">${escapeHtml(statusText)}</span>
          <small>${escapeHtml(registration.program_name_snapshot || "Sin programa")}</small>
        </div>
        <div class="session-participant-actions">
          <span class="disabled-action-help" ${changeHelp ? `title="${escapeHtml(changeHelp)}"` : ""}>
            <button class="button secondary small js-change-session" type="button" data-registration-id="${registration.id}" ${canChange ? "" : "disabled"}>Cambiar sesión</button>
          </span>
          <span class="disabled-action-help" ${cancelHelp ? `title="${escapeHtml(cancelHelp)}"` : ""}>
            <button class="button danger-outline small js-cancel-registration" type="button" data-registration-id="${registration.id}" ${canCancel ? "" : "disabled"}>Cancelar</button>
          </span>
        </div>
      </div>`;
  }

  function materialLinksForSessionType(sessionType) {
    const materials = SESSION_MATERIALS[sessionType] || [];
    return materials.map((material) => `
      <a class="button secondary small session-material-download" href="${escapeHtml(material.href)}" download>
        ${escapeHtml(material.label)}
      </a>`).join("");
  }

  function printSessionParticipants(sessionId) {
    const session = findSession(sessionId);
    if (!session) return;

    const sessionRegistrations = [...registrationsForSession(sessionId)].sort((a, b) =>
      String(a.participant?.display_name || "").localeCompare(String(b.participant?.display_name || ""), "es", { sensitivity: "base" })
    );

    if (!sessionRegistrations.length) {
      showNotice("warning", "Esta sesión todavía no tiene personas inscritas para imprimir.");
      return;
    }

    const municipality = currentProfile?.municipality?.name || "Ayuntamiento";
    const phaseLabel = session.session_type === "initial" ? "Inicial" : "Final";
    const rows = sessionRegistrations.map((registration, index) => {
      const participant = registration.participant ?? {};
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(participant.display_name || "Persona")}</td>
          <td>${escapeHtml(participant.masked_document || "Documento protegido")}</td>
          <td>${escapeHtml(registration.program_name_snapshot || "Sin programa")}</td>
          <td>${escapeHtml(statusLabel(registration.status))}</td>
        </tr>`;
    }).join("");

    const printWindow = window.open("", "_blank", "width=980,height=720");
    if (!printWindow) {
      showNotice("warning", "El navegador ha bloqueado la ventana de impresión. Permite las ventanas emergentes para este portal e inténtalo de nuevo.");
      return;
    }
    try { printWindow.opener = null; } catch {}

    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Personas inscritas · ${escapeHtml(session.title || "Sesión")}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #17231d; font-size: 11pt; }
    h1 { margin: 0 0 5px; font-size: 18pt; }
    .meta { margin: 0 0 16px; color: #46564e; line-height: 1.45; }
    .summary { margin: 0 0 12px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 7px 6px; border: 1px solid #b9c7c0; text-align: left; vertical-align: top; }
    th { background: #edf4f0; font-size: 9.5pt; }
    td:first-child { width: 34px; text-align: center; }
    footer { margin-top: 14px; color: #68766f; font-size: 9pt; }
    @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
  </style>
</head>
<body>
  <h1>Personas inscritas</h1>
  <p class="meta"><strong>${escapeHtml(municipality)}</strong><br>
    Sesión ${phaseLabel.toLowerCase()}: ${escapeHtml(session.title || "Sesión")}<br>
    ${escapeHtml(formatDate(session.session_date))} · ${escapeHtml(formatTime(session.start_time))}–${escapeHtml(formatTime(session.end_time))}
  </p>
  <p class="summary">Total: ${sessionRegistrations.length} persona${sessionRegistrations.length === 1 ? "" : "s"}</p>
  <table>
    <thead><tr><th>N.º</th><th>Persona</th><th>Documento</th><th>Programa</th><th>Estado</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <footer>Listado generado desde el portal municipal de Incentivos al empleo.</footer>
  <script>window.addEventListener('load', () => { window.focus(); window.print(); });<\/script>
</body>
</html>`);
    printWindow.document.close();
  }

  function resetSessionTypeSelection() {
    sessionSummaryFilter = null;
    document.querySelectorAll("[data-session-type]").forEach((button) => button.classList.remove("active"));
    if (elements.sessionBrowserPanel) elements.sessionBrowserPanel.hidden = true;
    if (elements.sessionSearch) elements.sessionSearch.value = "";
    if (elements.sessionDateFromFilter) elements.sessionDateFromFilter.value = "";
    if (elements.sessionDateToFilter) elements.sessionDateToFilter.value = "";
  }

  function setSessionType(type) {
    sessionSummaryFilter = type === "final" ? "final" : "initial";
    document.querySelectorAll("[data-session-type]").forEach((button) => {
      button.classList.toggle("active", button.dataset.sessionType === sessionSummaryFilter);
    });
    if (elements.sessionBrowserPanel) elements.sessionBrowserPanel.hidden = false;
    if (elements.sessionsTitle) elements.sessionsTitle.textContent = sessionSummaryFilter === "initial" ? "Sesiones iniciales" : "Sesiones finales";
    if (elements.sessionsDescription) {
      elements.sessionsDescription.textContent = sessionSummaryFilter === "initial"
        ? "Consulta las sesiones iniciales, inscribe personas y accede al enlace de conexión."
        : "Consulta las sesiones finales, inscribe personas habilitadas y accede al enlace de conexión.";
    }
    renderSessions();
    elements.sessionBrowserPanel?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderSessions() {
    if (!sessionSummaryFilter) {
      if (elements.sessionBrowserPanel) elements.sessionBrowserPanel.hidden = true;
      return;
    }

    const rawSearch = String(elements.sessionSearch?.value ?? "").trim();
    const search = normalizeSearchText(rawSearch);
    const dateFrom = elements.sessionDateFromFilter?.value || "";
    const dateTo = elements.sessionDateToFilter?.value || "";

    // Si el texto coincide con una persona inscrita, el buscador pasa
    // automáticamente a modo persona y muestra sus sesiones iniciales y finales.
    const matchingPersonSessionIds = new Set();
    if (search) {
      registrations.forEach((registration) => {
        if (registration.status === "cancelled") return;
        const participant = registration.participant ?? {};
        const personSearchable = normalizeSearchText([
          participant.display_name,
          participant.masked_document,
        ].join(" "));
        if (personSearchable.includes(search) && registration.session?.id) {
          matchingPersonSessionIds.add(String(registration.session.id));
        }
      });
    }

    const personSearchActive = matchingPersonSessionIds.size > 0;

    const registrationPortalSessions = sessions.filter(
      sessionVisibleInRegistrationPortal,
    );

    const phaseSessions = registrationPortalSessions.filter(
      (session) => session.session_type === sessionSummaryFilter,
    );

    const sourceSessions = personSearchActive
      ? registrationPortalSessions.filter(
          (session) =>
            matchingPersonSessionIds.has(String(session.id)),
        )
      : phaseSessions;

    const visible = sourceSessions.filter((session) => {
      if (dateFrom && session.session_date < dateFrom) return false;
      if (dateTo && session.session_date > dateTo) return false;

      if (search && !personSearchActive) {
        const sessionRegistrations = registrationsForSession(session.id);
        const participantSearchText = sessionRegistrations.flatMap((registration) => {
          const participant = registration.participant ?? {};
          return [
            participant.display_name,
            participant.masked_document,
            registration.program_name_snapshot,
          ];
        });

        const searchable = normalizeSearchText([
          session.title,
          session.session_date,
          formatDate(session.session_date),
          session.trainer,
          formatTime(session.start_time),
          formatTime(session.end_time),
          ...participantSearchText,
        ].join(" "));

        if (!searchable.includes(search)) return false;
      }
      return true;
    }).sort((a, b) =>
      String(a.session_date).localeCompare(String(b.session_date))
      || String(a.start_time).localeCompare(String(b.start_time))
    );

    document.querySelectorAll("[data-session-type]").forEach((button) => {
      button.classList.toggle(
        "active",
        personSearchActive || button.dataset.sessionType === sessionSummaryFilter
      );
    });

    if (personSearchActive) {
      if (elements.sessionsTitle) {
        elements.sessionsTitle.textContent = "Resultados en sesiones iniciales y finales";
      }
      if (elements.sessionsDescription) {
        elements.sessionsDescription.textContent =
          `Se muestran todas las sesiones en las que hay una persona inscrita que coincide con «${rawSearch}».`;
      }
      if (elements.sessionsFilterResult) {
        const initialMatches = visible.filter((session) => session.session_type === "initial").length;
        const finalMatches = visible.filter((session) => session.session_type === "final").length;
        elements.sessionsFilterResult.textContent =
          `${visible.length} sesiones encontradas · ${initialMatches} iniciales · ${finalMatches} finales`;
      }
    } else {
      if (elements.sessionsTitle) {
        elements.sessionsTitle.textContent =
          sessionSummaryFilter === "initial" ? "Sesiones iniciales" : "Sesiones finales";
      }
      if (elements.sessionsDescription) {
        elements.sessionsDescription.textContent = sessionSummaryFilter === "initial"
          ? "Consulta las sesiones iniciales, inscribe personas y accede al enlace de conexión."
          : "Consulta las sesiones finales, inscribe personas habilitadas y accede al enlace de conexión.";
      }
      if (elements.sessionsFilterResult) {
        elements.sessionsFilterResult.textContent =
          `${visible.length} de ${phaseSessions.length} sesiones ${sessionSummaryFilter === "initial" ? "iniciales" : "finales"}`;
      }
    }

    elements.sessionsEmpty.hidden = visible.length > 0;
    elements.sessionsGrid.hidden = visible.length === 0;
    elements.sessionsEmpty.textContent = personSearchActive
      ? `No hay sesiones dentro del intervalo de fechas seleccionado para «${rawSearch}».`
      : phaseSessions.length === 0
        ? `No hay sesiones ${sessionSummaryFilter === "initial" ? "iniciales" : "finales"} disponibles actualmente.`
        : "No hay sesiones que coincidan con los filtros seleccionados.";
    elements.sessionsGrid.innerHTML = visible.map(sessionCard).join("");
  }

  function updateRegistrationSummary() {
    const waiting = registrations.filter(registrationIsWaiting).length;
    const attended = registrations.filter((item) => item.status === "attended").length;
    const review = registrations.filter(registrationNeedsReview).length;
    elements.registrationsTotalCount.textContent = String(registrations.length);
    elements.registrationsWaitingCount.textContent = String(waiting);
    elements.registrationsAttendedCount.textContent = String(attended);
    elements.registrationsReviewCount.textContent = String(review);
  }

  function renderRegistrations() {
    updateRegistrationSummary();
    const search = normalizeSearchText(elements.registrationSearch?.value);
    const date = elements.registrationDateFilter?.value || "";
    const phase = elements.registrationPhaseFilter?.value || "all";
    const selectStatus = elements.registrationStatusFilter?.value || "all";
    const effectiveStatus = selectStatus !== "all" ? selectStatus : registrationSummaryFilter;

    const visible = registrations.filter((registration) => {
      const participant = registration.participant ?? {};
      const session = registration.session ?? {};
      if (search && !normalizeSearchText(participant.display_name).includes(search)) return false;
      if (date && session.session_date !== date) return false;
      if (phase !== "all" && registration.phase !== phase) return false;
      if (!registrationMatchesStatus(registration, effectiveStatus)) return false;
      return true;
    });

    updateSummaryButtons("[data-registration-summary-filter]", registrationSummaryFilter, "registrationSummaryFilter");
    elements.registrationsFilterResult.textContent = `${visible.length} de ${registrations.length} inscripciones`;
    elements.registrationsEmpty.hidden = visible.length > 0;
    elements.registrationsList.hidden = visible.length === 0;
    elements.registrationsEmpty.textContent = registrations.length === 0
      ? "No hay inscripciones realizadas por este ayuntamiento."
      : "No hay inscripciones que coincidan con los filtros seleccionados.";
    elements.registrationsList.innerHTML = visible.map(registrationItem).join("");
  }

  function documentFilterOptions() {
    if (documentViewMode === "create") {
      return [
        ["all", "Todas"],
        ["ready", "Listas para generar"],
        ["generated", "Ya generadas"],
      ];
    }
    if (documentViewMode === "upload") {
      return [];
    }
    return [
      ["all", "Todas"],
      ["available", "Disponibles para descargar"],
      ["pending", "Pendientes de validación"],
      ["missing", "Sin Anexo I firmado"],
    ];
  }

  function renderDocumentQuickFilters() {
    const options = documentFilterOptions();
    if (!options.some(([key]) => key === documentQuickFilter)) documentQuickFilter = "all";
    elements.documentQuickFilters.hidden = options.length === 0;
    elements.documentQuickFilters.innerHTML = options.map(([key, label]) =>
      `<button class="quick-filter-button ${key === documentQuickFilter ? "active" : ""}" type="button" data-document-quick-filter="${key}">${escapeHtml(label)}</button>`
    ).join("");
  }

  // SAE-GRANADA-ANEXO-SIN-ASISTENTES-V2
  function annexWithoutAttendees(group) {
    return Boolean(
      group && sessionHasFinished(group.session)
      && group.total > 0
      && group.attended === 0
      && group.absent === group.total
      && group.pendingAttendance === 0
    );
  }

  function documentMatchesQuickFilter(group, filter) {
    if (filter === "all") return true;
    const document = latestDocumentForSession(group.session.id);
    const generation = latestGenerationForSession(group.session.id);
    const started = sessionHasStarted(group.session);
    const finished = sessionHasFinished(group.session);
    const canCreate = started && group.total > 0 && !annexWithoutAttendees(group);
    const downloadedForSignatures = hasDownloadedGeneration(group.session.id);
    const correction = document?.validation_status === "incident" || document?.sync_status === "error";
    const canUpload = !annexWithoutAttendees(group) && (correction || (finished && group.total > 0 && downloadedForSignatures && !document));

    if (documentViewMode === "create") {
      if (filter === "ready") return !document && canCreate;
      if (filter === "generated") return ["ready", "downloaded"].includes(generation?.status);
    } else if (documentViewMode === "upload") {
      if (filter === "ready") return canUpload;
      if (filter === "review") return document?.validation_status === "pending_validation";
      if (filter === "incident") return correction;
      if (filter === "validated") return document?.validation_status === "validated";
    } else {
      if (filter === "available") return document?.validation_status === "validated";
      if (filter === "pending") return Boolean(document) && document.validation_status !== "validated";
      if (filter === "missing") return !document && !annexWithoutAttendees(group);
    }
    return true;
  }

  function configurationIsValid() {
    return url.startsWith("https://") && !url.includes("PEGA_AQUI") && publishableKey.length >= 20 && !publishableKey.includes("PEGA_AQUI");
  }

  function setLoginBusy(isBusy) {
    elements.loginButton.disabled = isBusy;
    elements.email.disabled = isBusy;
    elements.password.disabled = isBusy;
    elements.loginButton.textContent = isBusy ? "Comprobando…" : "Entrar";
  }

  function setPortalVisible(visible) {
    if (elements.closedView) {
      elements.closedView.hidden = true;
    }

    elements.loginView.hidden = visible;
    elements.portalView.hidden = !visible;
  }

  function setPortalClosedVisible(visible) {
    if (!elements.closedView) return;

    elements.closedView.hidden = !visible;

    if (visible) {
      elements.loginView.hidden = true;
      elements.portalView.hidden = true;
    }
  }

  function enforceMunicipalBusinessHoursUi() {
    const open = municipalPortalIsOpen();

    if (!open) {
      if (lastMunicipalBusinessHoursOpen !== false) {
        stopDocumentAutoRefresh();

        document
          .querySelectorAll("dialog[open]")
          .forEach((dialog) => {
            try {
              dialog.close();
            } catch (_) {
              // El cierre visual no debe interrumpir el control horario.
            }
          });

        try {
          client?.auth?.stopAutoRefresh?.();
        } catch (_) {
          // La protección real del horario está también en Supabase.
        }
      }

      setPortalClosedVisible(true);
    } else if (lastMunicipalBusinessHoursOpen === false) {
      // Si la página permaneció abierta durante el cierre,
      // reiniciamos el flujo normal al comenzar el siguiente horario.
      window.location.reload();
      return true;
    }

    lastMunicipalBusinessHoursOpen = open;
    return open;
  }

  function startMunicipalBusinessHoursGuard() {
    const open = enforceMunicipalBusinessHoursUi();

    if (municipalBusinessHoursTimer === null) {
      municipalBusinessHoursTimer = window.setInterval(
        enforceMunicipalBusinessHoursUi,
        5_000,
      );
    }

    return open;
  }

  function setActiveSection(sectionId) {
    document.querySelectorAll(".portal-section").forEach((section) => {
      section.hidden = section.id !== sectionId;
    });
    if (elements.globalBackToMenu) {
      elements.globalBackToMenu.hidden = sectionId === "dashboardSection";
    }
    if (sectionId !== "documentsSection") stopDocumentAutoRefresh();
  }

  function openDashboard() {
    clearNotice();
    setActiveSection("dashboardSection");
  }

  function configureDocumentView(mode) {
    documentViewMode = ["create", "upload", "download"].includes(mode) ? mode : "create";
    elements.documentsSection.dataset.mode = documentViewMode;
    const copy = {
      create: {
        heading: "Generación de Anexos I",
        kicker: "Preparación para firmas",
        title: "Generar Anexo I",
        description: "Desde la hora de inicio de la sesión puedes generar el Anexo I con las personas actualmente inscritas. Si la asistencia todavía no está cerrada, se generará de forma anticipada.",
        empty: "No hay sesiones iniciadas con inscripciones disponibles para generar el Anexo I."
      },
      upload: {
        heading: "Subida de Anexos I",
        kicker: "Entrega segura",
        title: "Subir Anexo I firmado",
        description: "Solo se muestran sesiones finalizadas. Sube el PDF con firma manuscrita de asistentes y firma digital municipal.",
        empty: "No hay sesiones finalizadas disponibles para incorporar documentación firmada."
      },
      download: {
        heading: "Descarga de Anexos I",
        kicker: "Documentos generados",
        title: "Descargar Anexo I",
        description: "El listado generado para firmas puede descargarse desde 15 minutos antes de finalizar la sesión. Los documentos validados por la Dirección Provincial permanecen disponibles en esta sección.",
        empty: "No hay Anexos I disponibles para descargar."
      }
    }[documentViewMode];
    elements.documentsModeHeading.textContent = copy.heading;
    elements.documentsKicker.textContent = copy.kicker;
    elements.documentsTitle.textContent = copy.title;
    elements.documentsDescription.textContent = copy.description;
    elements.documentsEmpty.textContent = copy.empty;
    documentQuickFilter = "all";
    if (elements.documentPhaseFilter) elements.documentPhaseFilter.value = "all";
    if (elements.documentDateFilter) elements.documentDateFilter.value = "";
    renderDocumentQuickFilters();
  }

  function openDocumentSection(mode) {
    clearNotice();
    configureDocumentView(mode);
    renderDocuments();
    setActiveSection("documentsSection");
    if (documentViewMode === "create") startDocumentAutoRefresh();
    else stopDocumentAutoRefresh();
  }

  function formatDate(value) {
    if (!value) return "—";
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(date);
  }

  function formatTime(value) {
    return value ? String(value).slice(0, 5) : "—";
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizePersonText(value) {
    return String(value ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
  }

  function initialOf(value) {
    const normalized = normalizePersonText(value);
    return normalized ? normalized.charAt(0).toLocaleUpperCase("es-ES") : "";
  }

  function displayName(firstName, firstSurname, secondSurname) {
    const name = normalizePersonText(firstName);
    const firstInitial = initialOf(firstSurname);
    const secondInitial = initialOf(secondSurname);

    return secondInitial
      ? `${name} ${firstInitial}. ${secondInitial}.`
      : `${name} ${firstInitial}.`;
  }

  function normalizeDocument(value) {
    return String(value ?? "").toUpperCase().replace(/[\s.-]/g, "");
  }

  function validateDocument(type, value) {
    const normalized = normalizeDocument(value);
    const letters = "TRWAGMYFPDXBNJZSQVHLCKE";

    if (type === "DNI") {
      if (!/^\d{8}[A-Z]$/.test(normalized)) return false;
      return letters[Number(normalized.slice(0, 8)) % 23] === normalized.at(-1);
    }

    if (!/^[XYZ]\d{7}[A-Z]$/.test(normalized)) return false;
    const prefix = { X: "0", Y: "1", Z: "2" }[normalized.charAt(0)];
    const number = Number(prefix + normalized.slice(1, 8));
    return letters[number % 23] === normalized.at(-1);
  }

  function maskedDocument(value) {
    const digits = normalizeDocument(value).replace(/\D/g, "");
    return `***${digits.slice(-4).padStart(4, "0")}**`;
  }

  function updateSafePreview() {
    elements.safePreview.textContent = `${displayName(elements.firstName.value, elements.firstSurname.value, elements.secondSurname.value)} · ${maskedDocument(elements.documentNumber.value)}`;
  }

  function bytesToBase64(bytes) {
    const array = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let binary = "";
    const chunkSize = 0x8000;
    for (let index = 0; index < array.length; index += chunkSize) {
      binary += String.fromCharCode(...array.subarray(index, index + chunkSize));
    }
    return btoa(binary);
  }


  function base64ToBytes(value) {
    const binary = atob(String(value || ""));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }

  function annexKeyStorageName(requestId) {
    return `${ANNEX_KEY_STORAGE_PREFIX}:${currentUser?.id || "user"}:${requestId}`;
  }


  function annexDocumentDownloadKeyStorageName(requestId) {
    return `${ANNEX_DOCUMENT_DOWNLOAD_KEY_PREFIX}:${currentUser?.id || "user"}:${requestId}`;
  }

  function annexDocumentDownloadAdditionalData(request) {
    return JSON.stringify({
      schema: ANNEX_DOCUMENT_DOWNLOAD_SCHEMA,
      version: 1,
      request_id: String(request.id),
      municipality_id: String(request.municipality_id),
      session_id: String(request.session_id),
      document_id: String(request.municipal_document_id),
      variant: String(request.variant),
    });
  }

  function generatedAnnexAdditionalData(request) {
    return JSON.stringify({
      schema: GENERATED_ANNEX_SCHEMA,
      version: 1,
      request_id: String(request.id),
      municipality_id: String(request.municipality_id),
      session_id: String(request.session_id),
    });
  }

  async function createAnnexDownloadKey(publicKeyPem) {
    const rsaKey = await crypto.subtle.importKey(
      "spki",
      pemToArrayBuffer(publicKeyPem),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"]
    );
    const aesKey = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
    const rawKey = await crypto.subtle.exportKey("raw", aesKey);
    const encryptedKey = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, rsaKey, rawKey);
    return {
      rawKey: bytesToBase64(rawKey),
      encryptedKey: bytesToBase64(encryptedKey),
    };
  }

  function pemToArrayBuffer(pem) {
    const base64 = String(pem)
      .trim()
      .replace("-----BEGIN PUBLIC KEY-----", "")
      .replace("-----END PUBLIC KEY-----", "")
      .replace(/\s/g, "");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  async function encryptIdentity(identity, context, publicKeyPem) {
    if (!window.isSecureContext || !window.crypto?.subtle) {
      throw new Error("El navegador no dispone de un contexto seguro para cifrar los datos.");
    }

    const rsaKey = await crypto.subtle.importKey(
      "spki",
      pemToArrayBuffer(publicKeyPem),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"]
    );

    const aesKey = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt"]
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const payload = {
      schema: PAYLOAD_SCHEMA,
      version: 1,
      generated_at: new Date().toISOString(),
      context,
      identity,
      declarations: {
        information_provided: true,
        confirmed_at: new Date().toISOString()
      }
    };

    const plaintext = new TextEncoder().encode(JSON.stringify(payload));
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: AES_ADDITIONAL_DATA, tagLength: 128 },
      aesKey,
      plaintext
    );
    const rawAesKey = await crypto.subtle.exportKey("raw", aesKey);
    const encryptedKey = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, rsaKey, rawAesKey);

    return {
      encryptedKey: bytesToBase64(encryptedKey),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(ciphertext)
    };
  }


  function bytesToHex(bytes) {
    return [...new Uint8Array(bytes)].map((value) => value.toString(16).padStart(2, "0")).join("");
  }

  function documentAdditionalData(documentId, sessionId) {
    return JSON.stringify({
      schema: DOCUMENT_SCHEMA,
      version: 1,
      document_id: String(documentId),
      municipality_id: String(currentProfile.municipality.id),
      session_id: String(sessionId),
    });
  }

  async function validateAndReadPdf(file) {
    if (!file) throw new Error("Selecciona un archivo PDF.");
    if (file.size < 5 || file.size > MAX_SIGNED_ANNEX_BYTES) {
      throw new Error("El PDF debe ocupar como máximo 12 MB.");
    }
    const buffer = await file.arrayBuffer();
    const header = new TextDecoder("ascii").decode(buffer.slice(0, 5));
    if (header !== "%PDF-") throw new Error("El archivo seleccionado no es un PDF válido.");
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return { buffer, sha256: bytesToHex(digest) };
  }

  async function encryptSignedAnnex(buffer, documentId, sessionId, publicKeyPem) {
    const rsaKey = await crypto.subtle.importKey(
      "spki",
      pemToArrayBuffer(publicKeyPem),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"]
    );
    const aesKey = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt"]
    );
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const additionalData = new TextEncoder().encode(documentAdditionalData(documentId, sessionId));
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData, tagLength: 128 },
      aesKey,
      buffer
    );
    const rawAesKey = await crypto.subtle.exportKey("raw", aesKey);
    const encryptedKey = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, rsaKey, rawAesKey);
    return {
      encryptedKey: bytesToBase64(encryptedKey),
      iv: bytesToBase64(iv),
      ciphertext,
    };
  }

  function documentSyncLabel(status) {
    return ({
      pending: "Pendiente de incorporar al SAE",
      processing: "Incorporando al SAE",
      synced: "Incorporado al SAE",
      error: "Error de sincronización",
    })[status] ?? status;
  }

  function documentValidationLabel(status) {
    return ({
      pending_validation: "Pendiente de validación",
      validated: "Validado",
      incident: "Con incidencia",
      superseded: "Versión sustituida",
    })[status] ?? status;
  }


  function annexGenerationStatusLabel(status) {
    return ({
      pending: "Pendiente de generar",
      processing: "Generando en el SAE",
      ready: "Preparado para descargar",
      downloaded: "Descargado",
      error: "Error de generación",
      expired: "Descarga caducada",
    })[status] ?? status;
  }

  function statusLabel(status) {
    return ({ pending: "Pendiente", confirmed: "Confirmada", incident: "Incidencia", cancelled: "Cancelada", attended: "Realizada", absent: "No asistió" })[status] ?? status;
  }

  function syncLabel(status) {
    return ({ pending: "Pendiente de incorporar al SAE", processing: "Procesando", synced: "Incorporada al SAE", error: "Requiere revisión" })[status] ?? status;
  }

  /* v1.11 · Periodo contractual */

  function participantHasKnownContract(participant) {
    return Boolean(
      participant?.contract_start_date
      && participant?.contract_end_date
    );
  }

  function participantFitsSessionContract(participant, session) {
    if (!participant || !session?.session_date) return false;
    if (participant.contract_termination_date) return false;

    const start = String(participant.contract_start_date || "");
    const end = String(participant.contract_end_date || "");

    /* Histórico sin fechas conocidas: no bloqueamos. */
    if (!start && !end) return true;

    /* Estado incoherente: solo existe una de las fechas. */
    if (!start || !end) return false;

    const sessionDate = String(session.session_date);

    return sessionDate >= start && sessionDate <= end;
  }

  const ACTIVA_T_JOVEN_PROGRAM_ID =
    "b6b50a81-df54-4400-b693-8267af0c8f19";

  function reverseInitialForFinal(participant, session, programId = "") {
    if (!participant || !session || session.session_type !== "final") return null;
    const date = String(session.session_date || "");
    return (participant.pending_initials || []).find((initial) =>
      initial.sync_status === "synced"
      && initial.program_id === ACTIVA_T_JOVEN_PROGRAM_ID
      && (!programId || initial.program_id === String(programId))
      && String(initial.session_date || "") > date
      && participantFitsSessionContract(participant, {session_date: initial.session_date})
    ) || null;
  }

  function eligibleParticipantsForSession(session) {
    return eligibleParticipants.filter((participant) =>
      participantFitsSessionContract(participant, session)
      && (!participant.cancelled_historical_final_only
        || programsForSession(session).some((program) =>
          String(program.id) === ACTIVA_T_JOVEN_PROGRAM_ID))
      && (
        participant.normal_final_eligible
        || Boolean(reverseInitialForFinal(participant, session))
      )
    );
  }

  let lastReverseOrderContext = "";
  function updateFinalReverseOrderNotice() {
    if (!elements.finalReverseOrderNotice) return;
    const session = findSession(elements.finalSessionId.value);
    const participant = eligibleParticipantsForSession(session).find(
      (item) => String(item.id) === String(elements.eligibleParticipant.value)
    );
    const reverse = !elements.finalHistoricalIdentityMode.checked
      ? reverseInitialForFinal(participant, session, elements.finalProgram.value)
      : null;
    const context = reverse
      ? `${participant.id}|${session.id}|${elements.finalProgram.value}`
      : "";
    if (context !== lastReverseOrderContext) {
      elements.finalReverseOrderConfirmed.checked = false;
    }
    lastReverseOrderContext = context;
    elements.finalReverseOrderNotice.hidden = !reverse;
    elements.finalReverseOrderDates.textContent = reverse
      ? `Final: ${formatDate(session.session_date)}. Inicial pendiente: ${formatDate(reverse.session_date)}.`
      : "";
  }

  function updateFinalContractNotice(selectedParticipant = null) {
    if (!elements.finalHistoricalContractNotice) return;

    let participant = selectedParticipant;

    if (!participant) {
      const session = findSession(
        elements.finalSessionId.value
      );

      participant =
        eligibleParticipantsForSession(session)
          .find(
            (item) =>
              String(item.id)
              === String(elements.eligibleParticipant.value)
          );
    }

    const historical =
      Boolean(participant)
      && !participant.contract_start_date
      && !participant.contract_end_date;

    if (historical) {
      elements.finalHistoricalContractNotice.textContent =
        "Las sesiones grupales se impartirán durante el periodo de contratación de las personas participantes, con anterioridad a su finalización.\n\nDurante su participación en el programa la persona desempleada participante recibirá al menos dos sesiones de orientación, individuales o colectivas, desarrolladas de acuerdo con los Protocolos del Servicio Andaluz de Empleo.";

      elements.finalHistoricalContractNotice.hidden = false;
      elements.finalHistoricalContractNotice.removeAttribute("hidden");
    } else {
      elements.finalHistoricalContractNotice.textContent = "";
      elements.finalHistoricalContractNotice.hidden = true;
    }
  }

  function registrationFitsParticipantContract(registration) {
    const participant = registration?.participant;
    const session = registration?.session;

    if (!participant || !session?.session_date) return false;

    const start = String(participant.contract_start_date || "");
    const end = String(participant.contract_end_date || "");

    if (!start && !end) return true;
    if (!start || !end) return false;

    const sessionDate = String(session.session_date);

    return sessionDate >= start && sessionDate <= end;
  }

  function dateDifferenceInDays(fromDate, toDate) {
    const from = String(fromDate || "").split("-").map(Number);
    const to = String(toDate || "").split("-").map(Number);

    if (
      from.length !== 3
      || to.length !== 3
      || from.some((value) => !Number.isFinite(value))
      || to.some((value) => !Number.isFinite(value))
    ) {
      return null;
    }

    const fromUtc = Date.UTC(from[0], from[1] - 1, from[2]);
    const toUtc = Date.UTC(to[0], to[1] - 1, to[2]);

    return Math.round((toUtc - fromUtc) / 86400000);
  }

  function participantHasAttendedFinal(participantId) {
    return registrations.some(
      (item) =>
        item.participant?.id === participantId
        && item.phase === "final"
        && item.status === "attended"
    );
  }

  function finalRegistrationIsFuture(registration) {
    if (
      registration?.phase !== "final"
      || !registration?.session?.session_date
    ) return false;

    const today = localToday();
    const date = String(registration.session.session_date);

    if (date > today) return true;
    if (date < today) return false;

    return !sessionHasStarted(registration.session);
  }

  function validFutureFinalRegistration(participantId) {
    return registrations.find(
      (item) =>
        item.participant?.id === participantId
        && item.phase === "final"
        && ["pending", "confirmed", "incident"].includes(item.status)
        && finalRegistrationIsFuture(item)
        && registrationFitsParticipantContract(item)
    ) ?? null;
  }

  function anyFutureFinalRegistration(participantId) {
    return registrations.find(
      (item) =>
        item.participant?.id === participantId
        && item.phase === "final"
        && ["pending", "confirmed", "incident"].includes(item.status)
        && finalRegistrationIsFuture(item)
    ) ?? null;
  }

  function contractFinalPendingParticipants() {
    const today = localToday();

    const participants =
      registrations
        .filter(
          (item) =>
            item.phase === "initial"
            && item.status === "attended"
            && item.participant?.id
        )
        .map((item) => item.participant)
        .filter(
          (participant, index, all) =>
            all.findIndex(
              (other) => other?.id === participant?.id
            ) === index
        );

    return participants.filter((participant) => {
      if (
        !participantHasKnownContract(participant)
        || participant.contract_termination_date
      ) return false;

      if (participantHasAttendedFinal(participant.id)) return false;

      const days =
        dateDifferenceInDays(
          today,
          participant.contract_end_date
        );

      if (days === null || days < 1 || days > 30) return false;

      /*
       * Solo una final futura celebrada dentro del contrato
       * elimina el aviso.
       */
      if (validFutureFinalRegistration(participant.id)) return false;

      return true;
    });
  }

  function pendingFinalSessionsForParticipant(participant) {
    if (!participant?.id) return [];

    return sessions
      .filter(
        (session) =>
          session.session_type === "final"
          && session.status === "scheduled"
          && session.registration_open
          && !sessionHasStarted(session)
          && Number(session.regular_available ?? 0) > 0
          && participantFitsSessionContract(
            participant,
            session
          )
          && programsForSession(session).length > 0
      )
      .sort((a, b) => {
        const aKey =
          `${a.session_date || ""} ${a.start_time || ""}`;

        const bKey =
          `${b.session_date || ""} ${b.start_time || ""}`;

        return aKey.localeCompare(bKey);
      });
  }


  function pendingFinalParticipantItem(participant) {
    const remainingDays =
      dateDifferenceInDays(
        localToday(),
        participant.contract_end_date
      );

    const availableSessions =
      pendingFinalSessionsForParticipant(participant);

    const daysText =
      remainingDays === 1
        ? "Queda 1 día"
        : `Quedan ${remainingDays} días`;

    const sessionOptions =
      availableSessions
        .map(
          (session) => `
            <option value="${escapeHtml(session.id)}">
              ${escapeHtml(session.title || "Sesión final")}
              · ${escapeHtml(formatDate(session.session_date))}
              · ${escapeHtml(formatTime(session.start_time))}
              – ${escapeHtml(formatTime(session.end_time))}
            </option>
          `
        )
        .join("");

    const sessionControl =
      availableSessions.length > 0
        ? `
          <div class="contract-final-pending-action">
            <label>
              <span>Sesión final</span>
              <select
                class="js-pending-final-session-select"
                aria-label="Selecciona la sesión final"
              >
                ${sessionOptions}
              </select>
            </label>

            <button
              type="button"
              class="button primary small js-pending-final-register"
              data-participant-id="${escapeHtml(participant.id)}"
            >
              Inscribir
            </button>
          </div>
        `
        : `
          <div class="contract-final-pending-no-session">
            No hay actualmente ninguna sesión final abierta,
            con plaza y dentro del periodo de contratación.
          </div>
        `;

    return `
      <article
        class="contract-final-pending-item"
        data-participant-id="${escapeHtml(participant.id)}"
      >
        <div class="contract-final-pending-person">
          <div>
            <span class="section-kicker">
              Sesión final pendiente
            </span>

            <h3>
              ${escapeHtml(
                participant.display_name || "Participante"
              )}
            </h3>

            <p class="muted">
              ${escapeHtml(
                participant.masked_document || ""
              )}
            </p>
          </div>

          <span class="contract-final-days">
            ${escapeHtml(daysText)}
          </span>
        </div>

        <div class="contract-final-pending-dates">
          <span>
            <strong>Contrato:</strong>
            ${escapeHtml(
              formatDate(participant.contract_start_date)
            )}
            –
            ${escapeHtml(
              formatDate(participant.contract_end_date)
            )}
          </span>

          <span>
            <strong>Finaliza:</strong>
            ${escapeHtml(
              formatDate(participant.contract_end_date)
            )}
          </span>
        </div>

        ${sessionControl}
      </article>
    `;
  }


  function renderPendingContractFinalDialog() {
    if (!elements.pendingContractFinalList) return;

    const participants =
      contractFinalPendingParticipants()
        .slice()
        .sort((a, b) => {
          const byEnd =
            String(a.contract_end_date || "")
              .localeCompare(
                String(b.contract_end_date || "")
              );

          if (byEnd !== 0) return byEnd;

          return String(a.display_name || "")
            .localeCompare(
              String(b.display_name || ""),
              "es"
            );
        });

    if (participants.length === 0) {
      elements.pendingContractFinalList.innerHTML = `
        <div class="empty-state">
          No hay personas pendientes de sesión final
          por proximidad del fin de contrato.
        </div>
      `;

      return;
    }

    elements.pendingContractFinalList.innerHTML =
      participants
        .map(pendingFinalParticipantItem)
        .join("");
  }


  function openPendingContractFinalDialog() {
    if (!elements.pendingContractFinalDialog) return;

    renderPendingContractFinalDialog();
    elements.pendingContractFinalDialog.showModal();
  }


  function closePendingContractFinalDialog() {
    if (elements.pendingContractFinalDialog?.open) {
      elements.pendingContractFinalDialog.close();
    }
  }


  function openPendingFinalRegistration(
    participantId,
    sessionId
  ) {
    const participant =
      contractFinalPendingParticipants()
        .find(
          (item) =>
            String(item.id)
            === String(participantId)
        );

    const session =
      pendingFinalSessionsForParticipant(participant)
        .find(
          (item) =>
            String(item.id)
            === String(sessionId)
        );

    if (!participant || !session) {
      renderPendingContractFinalDialog();

      showPortalToast(
        "La persona o la sesión ya no están disponibles."
      );

      return;
    }

    closePendingContractFinalDialog();

    openFinalDialog(
      session.id,
      participant.id
    );
  }


  function participantTrackingContractPanel(group) {
    const participant = group?.participant;
    if (!participant?.id) return "";

    const hasKnownContract =
      participantHasKnownContract(participant);

    let periodText =
      "Periodo contractual no disponible para este participante histórico.";

    if (hasKnownContract) {
      periodText =
        `Contrato: ${formatDate(participant.contract_start_date)} – ${formatDate(participant.contract_end_date)}`;
    }

    const editButton = hasKnownContract
      ? `
        <button
          class="button secondary small js-edit-contract-dates"
          type="button"
          data-participant-id="${escapeHtml(participant.id)}"
        >Editar fechas</button>
      `
      : "";

    if (participant.contract_termination_date) {
      return `
        <div class="participant-contract-panel terminated">
          <div>
            <span class="participant-contract-label">Programa / contrato</span>
            <strong>Baja registrada el ${escapeHtml(formatDate(participant.contract_termination_date))}</strong>
            <small>${escapeHtml(participant.contract_termination_reason || "")}</small>
            ${hasKnownContract
              ? `<small>${escapeHtml(periodText)}</small>`
              : ""}
          </div>

          ${editButton
            ? `<div class="participant-contract-actions">${editButton}</div>`
            : ""}
        </div>
      `;
    }

    if (participantHasAttendedFinal(participant.id)) {
      return `
        <div class="participant-contract-panel">
          <div>
            <span class="participant-contract-label">Periodo de contratación</span>
            <strong>${escapeHtml(periodText)}</strong>
          </div>

          <div class="participant-contract-actions">
            <span class="badge synced">Sesión final realizada</span>
            ${editButton}
          </div>
        </div>
      `;
    }

    return `
      <div class="participant-contract-panel">
        <div>
          <span class="participant-contract-label">Periodo de contratación</span>
          <strong>${escapeHtml(periodText)}</strong>
        </div>

        <div class="participant-contract-actions">
          ${editButton}

          <button
            class="button secondary small js-terminate-contract"
            type="button"
            data-participant-id="${escapeHtml(participant.id)}"
          >Registrar baja del programa/contrato</button>
        </div>
      </div>
    `;
  }


  function participantFromRegistrations(participantId) {
    return registrations
      .map((item) => item.participant)
      .find(
        (participant) => participant?.id === participantId
      ) ?? null;
  }

  function openContractEditDialog(participantId) {
    const participant =
      participantFromRegistrations(participantId);

    if (
      !participant
      || !participantHasKnownContract(participant)
    ) {
      return;
    }

    participantToEditContract = participant;

    clearNotice(elements.contractEditNotice);

    elements.contractEditParticipantSummary.textContent =
      `${participant.display_name || "Participante"} · ${participant.masked_document || ""}`;

    elements.contractEditStartDate.value =
      participant.contract_start_date || "";

    elements.contractEditEndDate.value =
      participant.contract_end_date || "";

    elements.contractEditDialog.showModal();
  }


  function closeContractEditDialog() {
    participantToEditContract = null;

    if (elements.contractEditDialog?.open) {
      elements.contractEditDialog.close();
    }
  }


  async function handleContractEdit(event) {
    event.preventDefault();

    clearNotice(elements.contractEditNotice);

    if (!participantToEditContract) {
      showNotice(
        "error",
        "No se ha localizado la persona participante.",
        elements.contractEditNotice
      );
      return;
    }

    const startDate =
      String(elements.contractEditStartDate.value || "").trim();

    const endDate =
      String(elements.contractEditEndDate.value || "").trim();

    if (!startDate || !endDate) {
      showNotice(
        "error",
        "Debes indicar la fecha de inicio y la fecha de fin del contrato.",
        elements.contractEditNotice
      );
      return;
    }

    if (startDate > endDate) {
      showNotice(
        "error",
        "La fecha de inicio del contrato no puede ser posterior a la fecha de fin.",
        elements.contractEditNotice
      );
      return;
    }

    const participantId =
      participantToEditContract.id;

    elements.submitContractEdit.disabled = true;
    elements.submitContractEdit.textContent = "Guardando…";

    try {
      const { data, error } =
        await municipalRpc(
          "update_participant_contract_dates",
          {
            p_participant_id: participantId,
            p_contract_start_date: startDate,
            p_contract_end_date: endDate,
          }
        );

      if (error) {
        throw new Error(error.message);
      }

      if (data !== true) {
        throw new Error(
          "No se pudo confirmar la actualización del periodo de contratación."
        );
      }

      closeContractEditDialog();

      await loadRegistrations();
      await loadSessions();

      renderParticipantTracking();
      updatePendingManagementSummary();

      showPortalToast(
        "✓ Fechas de contrato actualizadas."
      );
    } catch (error) {
      showNotice(
        "error",
        error.message
          || "No se pudieron actualizar las fechas del contrato.",
        elements.contractEditNotice
      );
    } finally {
      elements.submitContractEdit.disabled = false;
      elements.submitContractEdit.textContent = "Guardar fechas";
    }
  }


  function openContractTerminationDialog(participantId) {
    const participant =
      participantFromRegistrations(participantId);

    if (!participant || participant.contract_termination_date) return;

    participantToTerminate = participant;

    clearNotice(elements.contractTerminationNotice);

    elements.contractTerminationParticipantSummary.textContent =
      `${participant.display_name || "Participante"} · ${participant.masked_document || ""}`;

    const today = localToday();

    let maximumDate = today;

    if (
      participant.contract_end_date
      && participant.contract_end_date < maximumDate
    ) {
      maximumDate = participant.contract_end_date;
    }

    elements.contractTerminationDate.min =
      participant.contract_start_date || "";

    elements.contractTerminationDate.max = maximumDate;
    elements.contractTerminationDate.value = maximumDate;
    elements.contractTerminationReason.value = "";

    const futureFinal =
      anyFutureFinalRegistration(participant.id);

    if (futureFinal) {
      elements.contractTerminationFutureFinal.hidden = false;
      elements.contractTerminationFutureFinal.textContent =
        `Esta persona está inscrita en la sesión final “${futureFinal.session?.title || "Sesión final"}” del ${formatDate(futureFinal.session?.session_date)}. Al registrar la baja, esa inscripción se cancelará automáticamente y la plaza quedará libre.`;

      elements.submitContractTermination.textContent =
        "Registrar baja y cancelar sesión final";
    } else {
      elements.contractTerminationFutureFinal.hidden = true;
      elements.contractTerminationFutureFinal.textContent = "";
      elements.submitContractTermination.textContent =
        "Registrar baja";
    }

    elements.contractTerminationDialog.showModal();
  }

  function closeContractTerminationDialog() {
    participantToTerminate = null;

    if (elements.contractTerminationDialog?.open) {
      elements.contractTerminationDialog.close();
    }
  }

  async function handleContractTermination(event) {
    event.preventDefault();

    clearNotice(elements.contractTerminationNotice);

    if (!participantToTerminate) {
      showNotice(
        "error",
        "No se ha localizado la persona participante.",
        elements.contractTerminationNotice
      );
      return;
    }

    const terminationDate =
      elements.contractTerminationDate.value;

    const reason =
      String(elements.contractTerminationReason.value || "").trim();

    if (!terminationDate) {
      showNotice(
        "warning",
        "Indica la fecha de baja.",
        elements.contractTerminationNotice
      );
      return;
    }

    if (reason.length < 2) {
      showNotice(
        "warning",
        "Indica el motivo de la baja.",
        elements.contractTerminationNotice
      );
      return;
    }

    const participantId = participantToTerminate.id;

    elements.submitContractTermination.disabled = true;
    elements.submitContractTermination.textContent = "Registrando…";

    try {
      const { data, error } =
        await municipalRpc(
          "terminate_participant_contract",
          {
            p_participant_id: participantId,
            p_termination_date: terminationDate,
            p_reason: reason,
          }
        );

      if (error) throw new Error(error.message);
      if (!data) throw new Error("No se pudo registrar la baja.");

      closeContractTerminationDialog();

      await loadRegistrations();
      await loadSessions();

      renderParticipantTracking();
      updatePendingManagementSummary();

      showPortalToast(
        "✓ Baja del programa/contrato registrada."
      );
    } catch (error) {
      showNotice(
        "error",
        error.message || "No se pudo registrar la baja.",
        elements.contractTerminationNotice
      );
    } finally {
      elements.submitContractTermination.disabled = false;
      elements.submitContractTermination.textContent = "Registrar baja";
    }
  }


  function sessionCard(session) {
    const isInitial = session.session_type === "initial";
    const phaseLabel = isInitial ? "Inicial" : "Final";
    const available = Number(session.regular_available ?? 0);
    const isFull = available <= 0;
    const sessionRegistrations = registrationsForSession(session.id);
    const participantCount = sessionRegistrations.length;
    const registrationStarted = sessionHasStarted(session);
    const registrationAvailable =
      session.registration_open
      && !registrationStarted
      && !isFull;

    const eligibleForFinal =
      isInitial
        ? []
        : eligibleParticipantsForSession(session);

    const canRegisterInitial =
      isInitial && registrationAvailable;

    /*
     * TEMPORAL HISTÓRICO 2026:
     *
     * Una sesión Final puede admitir inscripción aunque el
     * Ayuntamiento no tenga todavía ninguna persona procedente
     * de una Inicial mecanizada.
     *
     * Si no hay personas elegibles, openFinalDialog() activa
     * automáticamente "La persona no aparece en la lista".
     */
    const canRegisterFinal =
      !isInitial
      && registrationAvailable;

    let actionLabel = registrationStarted
      ? "Sesión iniciada"
      : (isFull ? "Sesión completa" : "Inscripción cerrada");
    let actionClass = "";
    let registrationNote = "";

    if (registrationStarted) {
      registrationNote =
        "La sesión ya ha comenzado. No se admiten nuevas inscripciones ni cambios. El enlace permanecerá disponible durante 40 minutos.";
    } else if (canRegisterInitial) {
      actionLabel = "Inscribir";
      actionClass = "js-register-initial";
    } else if (canRegisterFinal) {
      actionLabel = "Inscribir";
      actionClass = "js-register-final";
    } else if (!isFull && !isInitial && session.registration_open) {
      registrationNote = "Puedes inscribir una persona ya registrada o añadirla directamente si todavía no aparece en el histórico.";
    } else if (isFull) {
      registrationNote = "La sesión está completa. Puedes consultar las personas participantes y copiar el enlace, pero no realizar nuevas inscripciones.";
    }

    const meetingUrl = String(session.meeting_url || "").trim();
    const hasMeetingUrl = Boolean(meetingUrl);
    const materials = SESSION_MATERIALS[session.session_type] || [];
    const materialLinksHtml = materialLinksForSessionType(session.session_type);
    const participantsHtml = participantCount
      ? sessionRegistrations.map(sessionParticipantRow).join("")
      : '<p class="session-panel-empty">Todavía no hay participantes inscritos en esta sesión.</p>';

    return `
      <article class="session-browser-row" data-session-id="${session.id}">
        <div class="session-browser-main">
          <div class="session-date-block ${isInitial ? "initial" : "final"}">
            <span>${phaseLabel}</span>
            <strong>${escapeHtml(formatDate(session.session_date))}</strong>
          </div>
          <div class="session-browser-copy">
            <h3>${escapeHtml(session.title)}</h3>
            <p>${escapeHtml(formatTime(session.start_time))}–${escapeHtml(formatTime(session.end_time))} · ${escapeHtml(session.trainer || "Personal formador pendiente")}</p>
            <div class="session-browser-meta">
              <span class="badge ${registrationAvailable ? "open" : "closed"}">${registrationStarted ? "Inscripción finalizada" : (isFull ? "Sesión completa" : (session.registration_open ? "Inscripción abierta" : "Inscripción cerrada"))}</span>
              <span>${isFull ? "Sin plazas disponibles" : `${available} plazas disponibles`}</span>
              <span>${participantCount} participante${participantCount === 1 ? "" : "s"}</span>
            </div>
          </div>
        </div>
        <div class="session-browser-actions">
          <button class="button ${actionClass ? "primary" : "secondary"} small ${actionClass}" type="button" data-session-id="${session.id}" ${actionClass ? "" : "disabled"}>${actionLabel}</button>
          <button class="button secondary small js-toggle-link" type="button" data-session-id="${session.id}" ${hasMeetingUrl ? "" : "disabled"}>${hasMeetingUrl ? "Ver enlace" : "Sin enlace"}</button>
          <button class="button secondary small js-toggle-materials" type="button" data-session-id="${session.id}">Materiales (${materials.length})</button>
          <button class="button secondary small js-toggle-participants" type="button" data-session-id="${session.id}" ${participantCount ? "" : "disabled"}>Participantes (${participantCount})</button>
        </div>
        ${registrationNote ? `<p class="session-row-note">${escapeHtml(registrationNote)}</p>` : ""}
        <div class="session-materials-panel" data-session-materials-panel="${session.id}" hidden>
          <div class="session-panel-heading">
            <div><strong>Material de la sesión ${isInitial ? "inicial" : "final"}</strong><small>Descarga los documentos que deben facilitarse a las personas participantes.</small></div>
            <span>${materials.length}</span>
          </div>
          <div class="session-material-links">${materialLinksHtml}</div>
        </div>
        <div class="session-link-panel" data-session-link-panel="${session.id}" hidden>
          <span>Enlace de la sesión</span>
          <div class="session-link-value">
            <a href="${escapeHtml(meetingUrl)}" target="_blank" rel="noreferrer">${escapeHtml(meetingUrl)}</a>
            <button class="button secondary small js-copy-link" type="button" data-link="${escapeHtml(meetingUrl)}">Copiar</button>
          </div>

          <p class="session-connection-reminder">
            Se recuerda que la conexión debe ser <strong>INDIVIDUAL</strong> y debe constar: Nombre y apellidos + Ayuntamiento.
          </p>
        </div>
        <div class="session-participants-panel" data-session-participants-panel="${session.id}" hidden>
          <div class="session-panel-heading session-participants-heading">
            <div><strong>Participantes inscritos</strong><small>Listado de la sesión correspondiente.</small></div>
            <div class="session-panel-heading-actions">
              <span>${participantCount}</span>
              <button class="button secondary small js-print-participants" type="button" data-session-id="${session.id}" ${participantCount ? "" : "disabled"}>Imprimir listado</button>
            </div>
          </div>
          ${participantsHtml}
        </div>
      </article>`;
  }

  function isBusinessRejectedRegistration(registration) {
    return registration.status === "cancelled"
      && registration.sync_status === "synced"
      && !registration.transferred_to_session_id
      && Boolean(
        String(registration.incident_message || "").trim()
      );
  }


  // Mostrar el motivo solo en inscripciones no asistidas.
  // El texto procede de Supabase y se escapa antes de insertarlo.
  function registrationAbsenceReasonHtml(registration) {
    if (registration?.status !== "absent") return "";

    const reason = String(
      registration.absence_reason ?? ""
    ).trim();

    if (!reason) return "";

    return `<p class="registration-absence-reason"><strong>Motivo de no asistencia:</strong> ${escapeHtml(reason)}</p>`;
  }

  function registrationItem(registration) {
    const participant = registration.participant ?? {};
    const session = registration.session ?? {};
    const transferred = registration.status === "cancelled" && Boolean(registration.transferred_to_session_id);
    const businessRejected = isBusinessRejectedRegistration(registration);
    const today = localToday();
    const syncReady = registration.sync_status === "synced"
      && participant.sync_status === "synced";
    const syncProcessing = registration.sync_status === "processing"
      || participant.sync_status === "processing";
    const syncError = registration.sync_status === "error"
      || participant.sync_status === "error";
    const canChange = ["pending", "confirmed"].includes(registration.status)
      && syncReady
      && !sessionHasStarted(session)
      && !transferred;
    const canCancel = ["pending", "confirmed", "incident", "attended", "absent"].includes(registration.status)
      && !syncProcessing
      && !transferred;
    const changeHelp = canChange
      ? ""
      : transferred
        ? "Esta inscripción ya ha sido trasladada."
        : session.session_date < today
          ? "No se puede cambiar una inscripción de una sesión pasada."
          : syncError
            ? "La inscripción requiere revisión antes de poder cambiarla de sesión."
            : !syncReady
              ? "Espera unos instantes mientras la inscripción se sincroniza con el servidor SAE. Después podrás cambiarla de sesión."
              : "";
    const cancelHelp = !canCancel && syncProcessing
      ? "Espera unos instantes mientras termina la sincronización con el servidor SAE."
      : "";
    const statusText = businessRejected
      ? "No inscrita"
      : transferred
        ? "Trasladada"
        : statusLabel(registration.status);

    const statusClass = businessRejected
      ? "cancelled"
      : transferred
        ? "transferred"
        : registration.status;
    const transferredTo = registration.transferred_to_session;
    const registrationIncident =
      registration.incident_message
      || (
        ["error"].includes(registration.sync_status)
        || ["incident"].includes(registration.status)
          ? participant.incident_message
          : ""
      );

    return `
      <article class="registration-item" data-registration-id="${registration.id}">
        <div class="registration-person">
          <strong>${escapeHtml(participant.display_name || "Persona")}</strong>
          <small>${escapeHtml(participant.masked_document || "Documento protegido")}</small>
          ${registrationIncident ? `<small class="danger-text">${escapeHtml(registrationIncident)}</small>` : ""}
        </div>
        <div class="registration-session">
          <strong>${escapeHtml(session.title || "Sesión")}</strong>
          <small>${escapeHtml(formatDate(session.session_date))} · ${registration.phase === "initial" ? "Inicial" : "Final"}</small>
          <small>Programa: ${escapeHtml(registration.program_name_snapshot || "Sin programa")}</small>
          ${transferred && transferredTo
            ? `<small class="transfer-note">Trasladada a: ${escapeHtml(transferredTo.title)} · ${escapeHtml(formatDate(transferredTo.session_date))}</small>`
            : ""}
          <div class="status-row">
            <span class="badge ${statusClass}">${escapeHtml(statusText)}</span>
            <span class="badge ${registration.sync_status}">${escapeHtml(syncLabel(registration.sync_status))}</span>
          </div>
          ${registrationAbsenceReasonHtml(registration)}
        </div>
        <div class="registration-actions">
          <span class="disabled-action-help" ${changeHelp ? `title="${escapeHtml(changeHelp)}"` : ""}>
            <button class="button primary small js-change-session" type="button" data-registration-id="${registration.id}" ${canChange ? "" : "disabled"}>${canChange ? "Cambiar de sesión" : "Cambio no disponible"}</button>
          </span>
          <span class="disabled-action-help" ${cancelHelp ? `title="${escapeHtml(cancelHelp)}"` : ""}>
            <button class="button secondary small js-cancel-registration" type="button" data-registration-id="${registration.id}" ${canCancel ? "" : "disabled"}>${canCancel ? "Cancelar inscripción" : "Sin cancelación"}</button>
          </span>
        </div>
      </article>`;
  }

  function latestDocumentForSession(sessionId) {
    return municipalDocuments
      .filter((item) => item.session_id === sessionId && item.validation_status !== "superseded")
      .sort((a, b) => Number(b.version) - Number(a.version))[0] ?? null;
  }

  function latestGenerationForSession(sessionId) {
    return annexGenerationRequests
      .filter((item) => item.session_id === sessionId)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0] ?? null;
  }

  function hasDownloadedGeneration(sessionId) {
    return annexGenerationRequests.some(
      (item) => item.session_id === sessionId && item.status === "downloaded",
    );
  }

  function latestAnnexDocumentDownload(documentId, variant) {
    return annexDocumentDownloadRequests
      .filter((item) => item.municipal_document_id === documentId && item.variant === variant)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0] ?? null;
  }

  function madridNowParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Madrid",
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);

    return Object.fromEntries(
      parts.map((part) => [part.type, part.value]),
    );
  }

  const MUNICIPAL_PORTAL_WEEKDAYS =
    new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]);

  const MUNICIPAL_PORTAL_OPEN_MINUTE =
    6 * 60;

  const MUNICIPAL_PORTAL_CLOSE_MINUTE =
    20 * 60;

  function municipalPortalIsOpen(date = new Date()) {
    const now = madridNowParts(date);

    const minuteOfDay =
      (Number(now.hour) * 60)
      + Number(now.minute);

    return (
      MUNICIPAL_PORTAL_WEEKDAYS.has(now.weekday)
      && minuteOfDay >= MUNICIPAL_PORTAL_OPEN_MINUTE
      && minuteOfDay < MUNICIPAL_PORTAL_CLOSE_MINUTE
    );
  }

  const SESSION_REGISTRATION_GRACE_MINUTES = 40;

  function madridWallClockMs() {
    const now = madridNowParts();

    return Date.UTC(
      Number(now.year),
      Number(now.month) - 1,
      Number(now.day),
      Number(now.hour),
      Number(now.minute),
      Number(now.second),
    );
  }

  function sessionStartWallClockMs(session) {
    if (!session?.session_date || !session?.start_time) return null;

    const [year, month, day] = String(session.session_date)
      .split("-")
      .map(Number);

    const [hour = 0, minute = 0, second = 0] =
      String(session.start_time)
        .split(":")
        .map(Number);

    if (
      !Number.isFinite(year)
      || !Number.isFinite(month)
      || !Number.isFinite(day)
      || !Number.isFinite(hour)
      || !Number.isFinite(minute)
      || !Number.isFinite(second)
    ) {
      return null;
    }

    return Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second,
    );
  }

  function sessionHasStarted(session) {
    const start = sessionStartWallClockMs(session);
    if (start === null) return false;

    return madridWallClockMs() >= start;
  }

  function sessionRegistrationWindowExpired(session) {
    const start = sessionStartWallClockMs(session);
    if (start === null) return false;

    return madridWallClockMs()
      > start + (SESSION_REGISTRATION_GRACE_MINUTES * 60 * 1000);
  }

  function municipalityHasRegistrationForSession(session) {
    return registrations.some((registration) =>
      String(registration.session?.id || "") === String(session?.id || "")
      && registration.status !== "cancelled"
    );
  }

  function sessionVisibleInRegistrationPortal(session) {
    if (sessionRegistrationWindowExpired(session)) return false;

    // Antes de la hora de inicio: visible con normalidad.
    if (!sessionHasStarted(session)) return true;

    // Desde el inicio hasta +40 min:
    // solo permanece para ayuntamientos ya inscritos.
    return municipalityHasRegistrationForSession(session);
  }

  function sessionHasFinished(session) {
    if (!session?.session_date || !session?.end_time) return false;
    const now = madridNowParts();
    const today = `${now.year}-${now.month}-${now.day}`;
    if (session.session_date < today) return true;
    if (session.session_date > today) return false;
    const currentTime = `${now.hour}:${now.minute}:${now.second}`;
    return String(session.end_time).slice(0, 8).padEnd(8, "0") <= currentTime;
  }

  function sessionAnnexDownloadWallClockMs(session) {
    if (!session?.session_date || !session?.end_time) return null;

    const [year, month, day] = String(session.session_date)
      .split("-")
      .map(Number);

    const [hour = 0, minute = 0, second = 0] =
      String(session.end_time)
        .split(":")
        .map(Number);

    if (
      !Number.isFinite(year)
      || !Number.isFinite(month)
      || !Number.isFinite(day)
      || !Number.isFinite(hour)
      || !Number.isFinite(minute)
      || !Number.isFinite(second)
    ) {
      return null;
    }

    return Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second,
    ) - (15 * 60 * 1000);
  }

  function sessionAnnexDownloadAvailable(session) {
    const availableAt = sessionAnnexDownloadWallClockMs(session);
    if (availableAt === null) return false;
    return madridWallClockMs() >= availableAt;
  }

  function annexDownloadTimeLabel(session) {
    const availableAt = sessionAnnexDownloadWallClockMs(session);
    if (availableAt === null) return "—";

    const date = new Date(availableAt);
    return `${String(date.getUTCHours()).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}`;
  }

  function participantTrackingRegistrationState(registration) {
    const states = {
      pending: {
        label: "Pendiente",
        className: "validation-pending",
      },
      confirmed: {
        label: "Inscrita",
        className: "validation-pending",
      },
      incident: {
        label: "Incidencia",
        className: "incident",
      },
      attended: {
        label: "Asistió",
        className: "synced",
      },
      absent: {
        label: "No asistió",
        className: "validation-pending",
      },
      cancelled: {
        label: "Cancelada",
        className: "incident",
      },
    };

    return states[registration.status] || {
      label: registration.status || "Sin estado",
      className: "validation-pending",
    };
  }


  function participantTrackingAnnexState(registration) {
    const session = registration.session;

    if (!session) {
      return {
        label: "Sin sesión",
        detail: "No existe información de la sesión.",
        className: "incident",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (registration.status === "cancelled") {
      return {
        label: "No aplicable",
        detail: "La inscripción fue cancelada y no forma parte del Anexo I.",
        className: "validation-pending",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (!annexIsManagedInApp(session)) {
      return {
        label: "Gestionado fuera de la aplicación",
        detail:
          "Sesión anterior al 01/10/2026. El Anexo I se gestionó por el procedimiento anterior y no requiere actuación en este aplicativo.",
        className: "synced",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (!sessionHasFinished(session)) {
      return {
        label: "Sesión pendiente",
        detail: "El Anexo I se gestiona después de finalizar la sesión y cerrar la asistencia.",
        className: "validation-pending",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (!["attended", "absent"].includes(registration.status)) {
      return {
        label: "Asistencia pendiente",
        detail: "Todavía no consta cerrada la asistencia de esta persona.",
        className: registration.status === "incident" ? "incident" : "validation-pending",
        actionMode: "",
        actionLabel: "",
      };
    }

    const group = documentGroups()
      .find((item) => item.session.id === session.id);

    const document = latestDocumentForSession(session.id);
    const generation = latestGenerationForSession(session.id);
    const downloadedForSignatures = hasDownloadedGeneration(session.id);

    if (document) {
      if (
        document.validation_status === "incident"
        || document.sync_status === "error"
      ) {
        return {
          label: "Anexo firmado con incidencia",
          detail:
            document.incident_message
            || "La Dirección Provincial requiere una nueva versión o existe un error en el envío.",
          className: "incident",
          actionMode: "upload",
          actionLabel: "Ir a subida",
        };
      }

      if (document.validation_status === "pending_validation") {
        return {
          label: "Firmado y subido",
          detail: "Pendiente de validación por la Dirección Provincial.",
          className: "validation-pending",
          actionMode: "",
          actionLabel: "",
        };
      }

      if (document.validation_status === "validated") {
        const validatedDownload =
          latestAnnexDocumentDownload(
            document.id,
            "provincial_validated",
          );

        if (
          validatedDownload?.downloaded_at
          || validatedDownload?.status === "downloaded"
        ) {
          return {
            label: "Validado por DP · descargado",
            detail: "La versión final validada por la Dirección Provincial ya fue descargada.",
            className: "synced",
            actionMode: "download",
            actionLabel: "Ir a descargas",
          };
        }

        if (
          validatedDownload?.status === "error"
          || validatedDownload?.incident_message
        ) {
          return {
            label: "Validado por DP · incidencia de descarga",
            detail:
              validatedDownload.incident_message
              || "No se pudo preparar la descarga del documento validado.",
            className: "incident",
            actionMode: "download",
            actionLabel: "Revisar descarga",
          };
        }

        if (
          validatedDownload?.prepared_at
          || validatedDownload?.status === "ready"
        ) {
          return {
            label: "Validado por DP · pendiente de descargar",
            detail: "La versión final está preparada y pendiente de descarga por el Ayuntamiento.",
            className: "validation-pending",
            actionMode: "download",
            actionLabel: "Descargar validado",
          };
        }

        return {
          label: "Validado por DP · pendiente de descargar",
          detail: "La Dirección Provincial ha validado el Anexo I. El Ayuntamiento puede preparar su descarga.",
          className: "validation-pending",
          actionMode: "download",
          actionLabel: "Ir a descargas",
        };
      }

      return {
        label: "Anexo firmado subido",
        detail: "El documento firmado consta remitido al SAE.",
        className: "validation-pending",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (group?.pendingAttendance > 0) {
      return {
        label: "Pendiente de cierre de asistencia",
        detail: `Quedan ${group.pendingAttendance} persona${group.pendingAttendance === 1 ? "" : "s"} de la sesión con la asistencia pendiente.`,
        className: "validation-pending",
        actionMode: "",
        actionLabel: "",
      };
    }

    if (generation?.status === "error") {
      return {
        label: "Error al generar Anexo I",
        detail:
          generation.incident_message
          || "La última generación del Anexo I terminó con una incidencia.",
        className: "incident",
        actionMode: "create",
        actionLabel: "Revisar generación",
      };
    }

    if (downloadedForSignatures) {
      return {
        label: "Descargado para firmas",
        detail: "Pendiente de subir el Anexo I firmado por asistentes y responsable municipal.",
        className: "validation-pending",
        actionMode: "upload",
        actionLabel: "Subir firmado",
      };
    }

    if (generation?.status === "ready") {
      return {
        label: "Generado · pendiente de descargar",
        detail: "El listado para firmas ya está generado y pendiente de descarga.",
        className: "validation-pending",
        actionMode: "create",
        actionLabel: "Ir a generación",
      };
    }

    if (
      generation
      && ["pending", "processing"].includes(generation.status)
    ) {
      return {
        label: "Generación en curso",
        detail: "El SAE está preparando el listado para firmas.",
        className: "validation-pending",
        actionMode: "create",
        actionLabel: "Ver generación",
      };
    }

    if (annexWithoutAttendees(group) && !generation) {
      return {
        label: "Anexo I no necesario",
        detail: "Todas las personas del ayuntamiento faltaron a la sesión. No es necesario generar ni presentar el Anexo I.",
        className: "synced",
        actionMode: "",
        actionLabel: "",
      };
    }

    return {
      label: "Pendiente de generar",
      detail: "La asistencia está cerrada y todavía no se ha generado el Anexo I de esta sesión.",
      className: "validation-pending",
      actionMode: "create",
      actionLabel: "Generar Anexo I",
    };
  }


  function participantTrackingGroups() {
    const groups = new Map();

    for (const registration of registrations) {
      const participant = registration.participant;

      if (!participant?.id) continue;

      if (!groups.has(participant.id)) {
        groups.set(participant.id, {
          participant,
          registrations: [],
        });
      }

      groups.get(participant.id).registrations.push(registration);
    }

    return [...groups.values()]
      .map((group) => ({
        ...group,
        registrations: group.registrations
          .slice()
          .sort((a, b) => {
            const dateA = a.session?.session_date || "";
            const dateB = b.session?.session_date || "";

            if (dateA !== dateB) {
              return dateB.localeCompare(dateA);
            }

            return String(b.created_at || "")
              .localeCompare(String(a.created_at || ""));
          }),
      }))
      .sort((a, b) =>
        String(a.participant.display_name || "")
          .localeCompare(
            String(b.participant.display_name || ""),
            "es",
            { sensitivity: "base" },
          )
      );
  }


  function participantTrackingSessionItem(registration) {
    const session = registration.session;
    const registrationState =
      participantTrackingRegistrationState(registration);
    const annexState =
      participantTrackingAnnexState(registration);

    const phase =
      registration.phase === "initial"
        ? "Inicial"
        : "Final";

    const program =
      registration.program_name_snapshot
      || "Programa no indicado";

    const actionHtml =
      annexState.actionMode && session?.id
        ? `
          <button
            class="button secondary small js-tracking-annex-action"
            type="button"
            data-mode="${escapeHtml(annexState.actionMode)}"
            data-session-id="${escapeHtml(session.id)}"
          >
            ${escapeHtml(annexState.actionLabel)}
          </button>
        `
        : "";

    return `
      <article class="participant-tracking-session">
        <div class="participant-tracking-session-main">
          <div class="participant-tracking-session-heading">
            <div>
              <strong>${escapeHtml(session?.title || "Sesión")}</strong>
              <small>
                ${escapeHtml(formatDate(session?.session_date))}
                · ${escapeHtml(phase)}
                ${session?.start_time ? ` · ${escapeHtml(formatTime(session.start_time))}` : ""}
              </small>
            </div>

            <span class="badge ${escapeHtml(registrationState.className)}">
              ${escapeHtml(registrationState.label)}
            </span>
          </div>

          <div class="participant-tracking-program">
            <span>Programa</span>
            <strong>${escapeHtml(program)}</strong>
          </div>
          ${registrationAbsenceReasonHtml(registration)}
        </div>

        <div class="participant-tracking-annex">
          <div>
            <small>Anexo I de la sesión</small>
            <div class="status-row">
              <span class="badge ${escapeHtml(annexState.className)}">
                ${escapeHtml(annexState.label)}
              </span>
            </div>
            <p>${escapeHtml(annexState.detail)}</p>
          </div>

          ${actionHtml}
        </div>
      </article>
    `;
  }


  function renderParticipantTracking() {
    if (
      !elements.participantTrackingSearch
      || !elements.participantTrackingList
      || !elements.participantTrackingEmpty
    ) return;

    const query =
      normalizeSearchText(
        elements.participantTrackingSearch.value,
      );

    elements.participantTrackingList.hidden = true;

    if (query.length < 2) {
      elements.participantTrackingFilterResult.textContent = "";
      elements.participantTrackingList.innerHTML = "";
      elements.participantTrackingEmpty.hidden = false;
      elements.participantTrackingEmpty.textContent =
        "Escribe al menos 2 caracteres para buscar una persona de este Ayuntamiento.";
      return;
    }

    const groups =
      participantTrackingGroups()
        .filter((group) => {
          const participant = group.participant;

          const haystack = normalizeSearchText([
            participant.display_name || "",
            participant.masked_document || "",
            ...group.registrations.map(
              (item) => item.program_name_snapshot || "",
            ),
          ].join(" "));

          return haystack.includes(query);
        });

    elements.participantTrackingFilterResult.textContent =
      `${groups.length} persona${groups.length === 1 ? "" : "s"} encontrada${groups.length === 1 ? "" : "s"}.`;

    if (groups.length === 0) {
      elements.participantTrackingList.innerHTML = "";
      elements.participantTrackingEmpty.hidden = false;
      elements.participantTrackingEmpty.textContent =
        "No se ha encontrado ninguna persona de este Ayuntamiento con ese criterio.";
      return;
    }

    elements.participantTrackingEmpty.hidden = true;

    elements.participantTrackingList.innerHTML =
      groups.map((group) => {
        const participant = group.participant;

        return `
          <article class="participant-tracking-person">
            <header class="participant-tracking-person-header">
              <div>
                <p class="section-kicker">Participante</p>
                <h3>${escapeHtml(participant.display_name || "Persona participante")}</h3>
                <span>${escapeHtml(participant.masked_document || "Documento protegido")}</span>
              </div>

              <strong class="participant-tracking-session-count">
                ${group.registrations.length}
                ${group.registrations.length === 1 ? "sesión" : "sesiones"}
              </strong>
            </header>

            ${participantTrackingContractPanel(group)}

            <div class="participant-tracking-history">
              ${group.registrations
                .map(participantTrackingSessionItem)
                .join("")}
            </div>
          </article>
        `;
      }).join("");

    elements.participantTrackingList.hidden = false;
  }


  function allDocumentGroups() {
    const grouped = new Map();
    for (const registration of registrations) {
      if (!registration.session || registration.status === "cancelled") continue;
      const key = registration.session.id;
      const current = grouped.get(key) ?? {
        session: registration.session,
        total: 0,
        attended: 0,
        absent: 0,
        pendingAttendance: 0,
      };
      current.total += 1;
      if (registration.status === "attended") current.attended += 1;
      else if (registration.status === "absent") current.absent += 1;
      else current.pendingAttendance += 1;
      grouped.set(key, current);
    }
    return [...grouped.values()].sort((a, b) =>
      b.session.session_date.localeCompare(a.session.session_date)
    );
  }

  function annexDocumentDownloadAction(document, variant) {
    const isProvincialValidated = variant === "provincial_validated";
    const label = isProvincialValidated
      ? "Validado por Dirección Provincial"
      : "Firmado por asistentes + responsable";
    const available = variant === "municipal_signed"
      ? Boolean(document.internal_document_id)
      : Boolean(document.validated_internal_document_id);

    const variantClass = isProvincialValidated
      ? "download-variant provincial-final-download"
      : "download-variant municipal-source-download";

    const helperText = isProvincialValidated
      ? `<span class="download-variant-help">Documento final validado por la Dirección Provincial.</span>`
      : `<span class="download-variant-help">Documento remitido inicialmente por el ayuntamiento.</span>`;

    if (!available) {
      return `<div class="${variantClass}"><div class="download-variant-heading"><strong>${escapeHtml(label)}</strong>${isProvincialValidated ? '<span class="final-document-badge">Documento final</span>' : ''}</div>${helperText}<button class="button secondary small" type="button" disabled>No disponible</button></div>`;
    }

    const request = latestAnnexDocumentDownload(document.id, variant);
    const localKey = request
      ? localStorage.getItem(annexDocumentDownloadKeyStorageName(request.id))
      : null;

    const expiresAtMs = Date.parse(request?.expires_at ?? "");
    const requestExpired = Boolean(request)
      && (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now());
    let action = "";
    if (!requestExpired && (request?.status === "pending" || request?.status === "processing")) {
      action = `<button class="button ${isProvincialValidated ? "primary" : "secondary"} ${isProvincialValidated ? "important-download-button" : ""} small" type="button" disabled>Preparando…</button>`;
    } else if (!requestExpired && request?.status === "ready" && localKey && request.storage_path) {
      action = `<button class="button ${isProvincialValidated ? "primary important-download-button" : "secondary"} small js-download-annex-document" type="button" data-request-id="${request.id}">${isProvincialValidated ? "Descargar validado por DP" : "Descargar PDF municipal"}</button>`;
    } else {
      action = `<button class="button ${isProvincialValidated ? "primary important-download-button" : "secondary"} small js-prepare-annex-document-download" type="button" data-document-id="${document.id}" data-session-id="${document.session_id}" data-variant="${variant}">${isProvincialValidated ? "Preparar descarga del validado por DP" : "Preparar descarga"}</button>`;
    }

    const incident = request?.status === "error" && request.incident_message
      ? `<small class="danger-text">${escapeHtml(request.incident_message)}</small>`
      : "";

    return `<div class="${variantClass}"><div class="download-variant-heading"><strong>${escapeHtml(label)}</strong>${isProvincialValidated ? '<span class="final-document-badge">Documento final</span>' : ''}</div>${helperText}${action}${incident}</div>`;
  }

  function documentSessionItem(group) {
    const document = latestDocumentForSession(group.session.id);
    const generation = latestGenerationForSession(group.session.id);
    const started = sessionHasStarted(group.session);
    const finished = sessionHasFinished(group.session);
    const downloadAvailable = sessionAnnexDownloadAvailable(group.session);
    const canCreate = started && group.total > 0 && !annexWithoutAttendees(group);
    const downloadedForSignatures = hasDownloadedGeneration(group.session.id);

    const generationStatusClass = generation
      ? (["ready", "downloaded"].includes(generation.status)
          ? "synced"
          : generation.status === "error"
            ? "incident"
            : "pending")
      : "pending";

    const generationStateClass = !generation
      ? "annex-not-generated"
      : ["ready", "downloaded"].includes(generation.status)
        ? "annex-generated"
        : ["pending", "processing"].includes(generation.status)
          ? "annex-generating"
          : generation.status === "error"
            ? "annex-generation-error"
            : "annex-not-generated";

    const generationStatusHtml = generation
      ? `<div class="status-row"><span class="badge ${generationStatusClass}">${escapeHtml(annexGenerationStatusLabel(generation.status))}</span></div><small>${generation.page_count ? `${generation.page_count} página${generation.page_count === 1 ? "" : "s"} · ` : ""}${generation.generated_at ? "generado por el SAE" : "solicitud en curso"}</small>${generation.incident_message ? `<small class="danger-text">${escapeHtml(generation.incident_message)}</small>` : ""}`
      : `<span class="badge pending">No generado</span>`;

    const localGenerationKey = generation
      ? Boolean(localStorage.getItem(annexKeyStorageName(generation.id)))
      : false;

    let contentHtml = "";
    let actionHtml = "";

    if (documentViewMode === "create") {
      if (document) {
        let documentStateClass = "validation-pending";
        let documentStateLabel = "Pendiente de validación";
        let documentStateText = "El Anexo I firmado ya fue remitido. Puedes generar una nueva copia si lo necesitas.";

        if (document.validation_status === "validated") {
          documentStateClass = "synced";
          documentStateLabel = "Validado por Dirección Provincial";
          documentStateText = "El documento está validado. Puedes generar otra copia sin alterar la validación.";
        } else if (document.validation_status === "incident") {
          documentStateClass = "incident";
          documentStateLabel = "Con incidencia";
          documentStateText = "Puedes regenerar el listado actualizado y enviar la versión corregida desde Subida de Anexos I.";
        } else if (document.sync_status === "error") {
          documentStateClass = "incident";
          documentStateLabel = "Error en el envío";
          documentStateText = "Revisa la incidencia desde Subida de Anexos I.";
        }

        contentHtml = `<div class="document-status-column"><strong>Anexo I firmado</strong><div class="status-row"><span class="badge ${documentStateClass}">${escapeHtml(documentStateLabel)}</span></div><small>Versión ${document.version}</small></div><div class="document-status-column"><strong>Situación</strong><span>${escapeHtml(documentStateText)}</span></div>`;
        contentHtml += `<div class="document-status-column"><strong>Listado para firmas</strong>${generationStatusHtml}</div>`;
      } else {
        let availability = "";
        if (!started) {
          availability = group.session.start_time
            ? `Disponible desde las ${formatTime(group.session.start_time)} del ${formatDate(group.session.session_date)}.`
            : "La sesión no tiene hora de inicio definida.";
        } else if (group.pendingAttendance > 0) {
          availability = `${group.total} persona${group.total === 1 ? "" : "s"} inscrita${group.total === 1 ? "" : "s"}. La asistencia de ${group.pendingAttendance} persona${group.pendingAttendance === 1 ? "" : "s"} todavía está pendiente de comprobación por la Dirección Provincial.`;
        } else {
          availability = `${group.total} persona${group.total === 1 ? "" : "s"} inscrita${group.total === 1 ? "" : "s"}: ${group.attended} asistieron y ${group.absent} no asistieron.`;
        }

        contentHtml = `<div class="document-status-column"><strong>Asistencia</strong><span>${escapeHtml(availability)}</span></div><div class="document-status-column"><strong>Listado para firmas</strong>${generationStatusHtml}</div>`;

      }


        const previouslyDownloaded = annexGenerationRequests.some(
          (item) =>
            item.session_id === group.session.id
            && (
              item.status === "downloaded"
              || Boolean(item.downloaded_at)
            )
        );

        if (previouslyDownloaded) {
          contentHtml += `<div class="document-status-column"><strong>Historial de descarga</strong><div class="status-row"><span class="badge synced">Descargado anteriormente</span></div></div>`;
        }

        if (generation?.status === "pending" || generation?.status === "processing") {
          actionHtml = `<button class="button secondary small" type="button" disabled>Generando…</button>`;
        } else if (generation?.status === "ready" && localGenerationKey && generation.storage_path && downloadAvailable) {
          actionHtml = `<button class="button small download-signatures-button js-download-generated" type="button" data-request-id="${generation.id}">Descargar para firmas</button>`;
        } else if (generation?.status === "ready" && localGenerationKey && generation.storage_path) {
          actionHtml = `<button class="button secondary small" type="button" disabled>Descargar desde las ${escapeHtml(annexDownloadTimeLabel(group.session))}</button>`;
        } else if (canCreate) {
          const generateLabel = document || generation?.status === "downloaded"
            ? "Volver a generar Anexo I"
            : generation?.status === "error"
              ? "Volver a generar Anexo I"
              : generation?.status === "ready" && !localGenerationKey
                ? "Generar nueva copia en este dispositivo"
                : "Generar Anexo I";

          const generateButtonClass = generation?.status === "downloaded"
            ? "button secondary small regenerate-annex-button"
            : "button primary small";

          actionHtml = `<button class="${generateButtonClass} js-generate-annex" type="button" data-session-id="${group.session.id}">${generateLabel}</button>`;
        } else {
          actionHtml = `<button class="button secondary small" type="button" disabled>No disponible todavía</button>`;
        }
    } else if (documentViewMode === "upload") {
      const isCorrection =
        document?.validation_status === "incident"
        || document?.sync_status === "error";

      const canUpload = !annexWithoutAttendees(group)
        && (
          isCorrection
          || (
            finished
            && group.total > 0
            && downloadedForSignatures
            && !document
          )
        );
      let uploadStatus = `<span class="badge upload-pending">Pendiente de subida</span>`;

      if (document) {
        let visibleStatusClass = "validation-pending";
        let visibleStatusLabel = "Pendiente de validación";

        if (document.validation_status === "validated") {
          visibleStatusClass = "synced";
          visibleStatusLabel = "Validado";
        } else if (document.validation_status === "incident") {
          visibleStatusClass = "incident";
          visibleStatusLabel = "Con incidencia";
        } else if (document.sync_status === "error") {
          visibleStatusClass = "incident";
          visibleStatusLabel = "Error en el envío";
        }

        uploadStatus = `<div class="status-row"><span class="badge ${visibleStatusClass}">${escapeHtml(visibleStatusLabel)}</span></div><small>Versión ${document.version}</small>${document.incident_message ? `<small class="danger-text">${escapeHtml(document.incident_message)}</small>` : ""}`;
      }

      let secondaryTitle = "Requisito";
      let secondaryText = downloadedForSignatures
        ? "Listado para firmas descargado."
        : "Primero debes generar y descargar el listado para firmas.";

      if (isCorrection) {
        secondaryTitle = "Subsanación";
        secondaryText = "La Dirección Provincial ha solicitado una corrección. Puedes enviar directamente una nueva versión.";
      } else if (document?.validation_status === "pending_validation") {
        secondaryTitle = "Siguiente paso";
        secondaryText = "Documento enviado. No tienes que realizar ninguna actuación mientras la Dirección Provincial lo revisa.";
      } else if (document?.validation_status === "validated") {
        secondaryTitle = "Proceso";
        secondaryText = "Documento validado por la Dirección Provincial.";
      }

      contentHtml = `<div class="document-status-column"><strong>PDF firmado por asistentes + responsable</strong>${uploadStatus}</div><div class="document-status-column"><strong>${escapeHtml(secondaryTitle)}</strong><span>${escapeHtml(secondaryText)}</span></div>`;

      if (canUpload) {
        actionHtml = `<button class="button primary small js-upload-document" type="button" data-session-id="${group.session.id}">${isCorrection ? "Enviar versión corregida" : "Subir Anexo I firmado"}</button>`;
      } else if (document?.validation_status === "validated") {
        actionHtml = `<button class="button secondary small" type="button" disabled>Validado</button>`;
      } else if (document?.validation_status === "pending_validation") {
        actionHtml = `<span class="workflow-waiting-note">En revisión por la Dirección Provincial</span>`;
      } else {
        actionHtml = `<button class="button secondary small" type="button" disabled>No disponible todavía</button>`;
      }
    } else {
      const validated = document?.validation_status === "validated";
      contentHtml = validated
        ? `<div class="download-status-summary"><div class="document-status-column"><strong>Estado</strong><span class="badge synced">Validado por Dirección Provincial</span><small>Versión ${document.version}</small></div><div class="signed-file-warning"><strong>Documento con firma digital</strong><span>Conserva el archivo PDF electrónico. La impresión no permite verificar las firmas digitales.</span></div></div>`
        : `<div class="download-status-summary"><div class="document-status-column"><strong>Estado</strong><span class="badge ${document ? "validation-pending" : "upload-pending"}">${document ? "Pendiente de validación" : "Pendiente de subida"}</span><small>${document ? "El documento está pendiente de revisión por la Dirección Provincial." : "Todavía no se ha recibido el Anexo I firmado."}</small></div></div>`;

      actionHtml = validated
        ? `<div class="download-actions">${annexDocumentDownloadAction(document, "provincial_validated")}${annexDocumentDownloadAction(document, "municipal_signed")}</div>`
        : `<button class="button secondary small" type="button" disabled>No disponible para descarga</button>`;
    }

    // Tras el cierre de asistencia, cero asistentes: trámite no necesario.
    // Los documentos y solicitudes previos conservan sus circuitos originales.
    if ((documentViewMode === "create" || documentViewMode === "upload")
        && annexWithoutAttendees(group) && !document && !generation) {
      contentHtml = `<div class="document-status-column"><strong>Estado del Anexo I</strong>
        <div class="status-row"><span class="badge synced">Anexo I no necesario</span></div></div>
        <div class="document-status-column"><strong>Motivo</strong>
        <span>Ninguna de las personas inscritas por este ayuntamiento asistió a la sesión. No es necesario generar ni presentar el Anexo I.</span></div>`;
      actionHtml = "";
    }

    const visualStateClass = documentViewMode === "create"
      ? (document
          ? document.validation_status === "validated"
            ? "annex-already-validated"
            : document.validation_status === "incident" || document.sync_status === "error"
              ? "annex-already-incident"
              : "annex-already-submitted"
          : generationStateClass)
      : "";

    const viewStateClass = documentViewMode === "download"
      ? "document-download-item"
      : "";

    return `<article class="document-item document-mode-item ${visualStateClass} ${viewStateClass}" data-session-id="${group.session.id}">
      <div>
        <h3>${escapeHtml(group.session.title || "Sesión")}</h3>
        <p>${escapeHtml(formatDate(group.session.session_date))} · ${escapeHtml(formatTime(group.session.start_time))}–${escapeHtml(formatTime(group.session.end_time))} · ${group.session.session_type === "initial" ? "Inicial" : "Final"}</p>
        <small>${group.total} inscritas · ${group.attended} asistieron · ${group.absent} no asistieron${group.pendingAttendance ? ` · ${group.pendingAttendance} pendientes de asistencia` : ""}</small>
      </div>
      ${contentHtml}
      <div class="document-actions-stack">${actionHtml}</div>
    </article>`;
  }

  function documentGroups() {
    return allDocumentGroups().filter(
      (group) => annexIsManagedInApp(group.session)
    );
  }

  function renderDocuments() {
    const allGroups = documentGroups();
    const today = localToday();
    const groups = documentViewMode === "create"
      ? allGroups.filter((group) => sessionHasStarted(group.session))
      : allGroups.filter((group) => sessionHasFinished(group.session));
    const phase = elements.documentPhaseFilter?.value || "all";
    const date = elements.documentDateFilter?.value || "";
    const visible = groups.filter((group) => {
      if (phase !== "all" && group.session.session_type !== phase) return false;
      if (date && group.session.session_date !== date) return false;
      return documentMatchesQuickFilter(group, documentQuickFilter);
    });
    renderDocumentQuickFilters();
    elements.documentsFilterResult.textContent = `${visible.length} de ${groups.length} sesiones`;
    elements.documentsEmpty.hidden = visible.length > 0;
    elements.documentsList.hidden = visible.length === 0;
    if (visible.length > 0) {
      elements.documentsList.innerHTML = visible.map(documentSessionItem).join("");
    } else {
      elements.documentsList.innerHTML = "";
      elements.documentsEmpty.textContent = groups.length === 0
        ? "No hay sesiones con inscripciones disponibles."
        : "No hay sesiones que coincidan con los filtros seleccionados.";
    }
  }

  /* v1.9.8 · Pendientes por gestionar */
  function pendingManagementSummary() {
    const incidents = incidentItems();

    const contractFinal =
      contractFinalPendingParticipants().length;

    const annexIncidentSessionIds = new Set(
      incidents
        .filter((item) => item.group === "annex" && item.sessionId)
        .map((item) => String(item.sessionId)),
    );

    let annexCreate = 0;
    let annexUpload = 0;
    let annexDownload = 0;

    for (const group of documentGroups()) {
      const sessionId = String(group.session?.id || "");
      const document = latestDocumentForSession(group.session.id);

      /*
       * Una vez validado por la Dirección Provincial,
       * existe una actuación municipal pendiente hasta que
       * se descargue realmente el PDF validado.
       */
      if (document?.validation_status === "validated") {
        const validatedDownloaded =
          annexDocumentDownloadRequests.some(
            (item) =>
              item.municipal_document_id === document.id
              && item.variant === "provincial_validated"
              && item.status === "downloaded",
          );

        if (!validatedDownloaded) {
          annexDownload += 1;
        }

        continue;
      }

      const started = sessionHasStarted(group.session);
      const finished = sessionHasFinished(group.session);
      const downloadAvailable =
        sessionAnnexDownloadAvailable(group.session);
      const generation =
        latestGenerationForSession(group.session.id);

      if (!started || group.total < 1 || document) continue;
      // Sin asistentes y sin solicitud previa, no se contabiliza tarea pendiente.
      if (annexWithoutAttendees(group) && !generation) continue;

      /*
       * Si esta sesión tiene una incidencia de Anexo I,
       * se contabiliza exclusivamente como incidencia para
       * evitar mostrar dos pendientes por la misma actuación.
       */
      if (annexIncidentSessionIds.has(sessionId)) continue;

      if (hasDownloadedGeneration(group.session.id)) {
        if (finished) {
          annexUpload += 1;
        }
        continue;
      }

      if (
        generation?.status === "pending"
        || generation?.status === "processing"
      ) {
        continue;
      }

      if (
        generation?.status === "ready"
        && !downloadAvailable
      ) {
        continue;
      }

      /*
       * Tanto una sesión aún sin generar como una generación
       * ya preparada y descargable se gestionan desde la sección
       * "Generar Anexos I".
       */
      annexCreate += 1;
    }

    return {
      annexCreate,
      annexUpload,
      annexDownload,
      contractFinal,
      incidents: incidents.length,
      total:
        annexCreate
        + annexUpload
        + annexDownload
        + contractFinal
        + incidents.length,
    };
  }


  function updatePendingManagementSummary() {
    if (!elements.pendingManagementTotal) return;

    const summary = pendingManagementSummary();

    const pendingManagementPanel =
      document.querySelector("#pendingManagementPanel");

    if (pendingManagementPanel) {
      pendingManagementPanel.hidden =
        summary.total === 0;
    }

    elements.pendingManagementTotal.textContent =
      String(summary.total);

    elements.pendingAnnexCreateCount.textContent =
      String(summary.annexCreate);

    elements.pendingAnnexUploadCount.textContent =
      String(summary.annexUpload);

    elements.pendingAnnexDownloadCount.textContent =
      String(summary.annexDownload);

    elements.pendingIncidentCount.textContent =
      String(summary.incidents);

    if (elements.pendingContractFinalCount) {
      elements.pendingContractFinalCount.textContent =
        String(summary.contractFinal);
    }

    elements.pendingAnnexCreate.hidden =
      summary.annexCreate === 0;

    elements.pendingAnnexUpload.hidden =
      summary.annexUpload === 0;

    elements.pendingAnnexDownload.hidden =
      summary.annexDownload === 0;

    elements.pendingIncidents.hidden =
      summary.incidents === 0;

    if (elements.pendingContractFinal) {
      elements.pendingContractFinal.hidden =
        summary.contractFinal === 0;
    }

    elements.pendingManagementGrid.hidden =
      summary.total === 0;

    elements.pendingManagementClear.hidden =
      summary.total !== 0;

    elements.pendingManagementMessage.textContent =
      summary.total === 0
        ? "No hay actuaciones municipales pendientes en este momento."
        : summary.total === 1
          ? "1 actuación requiere atención."
          : `${summary.total} actuaciones requieren atención.`;
  }


  function incidentItems() {
    const items = [];

    for (const registration of registrations) {
      if (isBusinessRejectedRegistration(registration)) {
        continue;
      }

      const participant = registration.participant ?? {};
      const registrationHasIncident =
        registration.status === "incident"
        || registration.sync_status === "error";

      const message =
        registration.incident_message
        || (
          registrationHasIncident
            ? participant.incident_message
            : ""
        )
        || (registration.sync_status === "error"
          ? "La inscripción requiere revisión."
          : "");

      if (registrationHasIncident || registration.incident_message) {
        items.push({
          group: "registration",
          scope: "PERSONA",
          scopeClass: "person",
          type: "Inscripción",
          title: participant.display_name || "Persona participante",
          subtitle:
            `${registration.session?.title || "Sesión"} · `
            + `${participant.masked_document || "Documento protegido"}`,
          message: message || "La inscripción requiere revisión.",
          actionLabel: "Ver inscripción",
          action: "registration",
          registrationId: registration.id,
          sessionId: registration.session?.id || "",
        });
      }
    }

    for (const document of municipalDocuments) {
      if (
        document.validation_status !== "incident"
        && document.sync_status !== "error"
        && !document.incident_message
      ) continue;

      // SAE-GRANADA-INCIDENCIAS-ANEXOS-VALIDADOS-V1
      // Una version anterior con incidencia deja de estar
      // pendiente cuando otra posterior ya esta validada.
      // El historico de documentos no se modifica.
      const hasLaterValidatedVersion = municipalDocuments.some(
        (candidate) =>
          candidate.session_id === document.session_id
          && Number(candidate.version) > Number(document.version)
          && candidate.validation_status === "validated"
      );

      if (hasLaterValidatedVersion) continue;

      const session = findRegistrationSession(document.session_id);
      items.push({
        group: "annex",
        scope: "ANEXO I",
        scopeClass: "annex",
        type: "Anexo I firmado",
        title: session?.title || "Sesión",
        subtitle: `Versión ${document.version}`,
        message:
          document.incident_message
          || (document.sync_status === "error"
            ? "Error al incorporar el documento al SAE."
            : "El SAE ha indicado que debe enviarse una nueva versión."),
        actionLabel: "Ir a subida de Anexos I",
        action: "annex-upload",
        sessionId: document.session_id,
      });
    }

    for (const generation of annexGenerationRequests) {
      if (generation.status !== "error" && !generation.incident_message) continue;

      // Una incidencia de generación deja de estar pendiente si,
      // para la misma sesión, existe una generación posterior que
      // llegó correctamente a ready o downloaded.
      //
      // Conservamos la solicitud fallida en Supabase como histórico;
      // simplemente deja de mostrarse como incidencia pendiente.
      const generationCreatedAt =
        new Date(generation.created_at || 0).getTime();

      const hasLaterSuccessfulGeneration =
        annexGenerationRequests.some((candidate) => {
          if (candidate.id === generation.id) return false;
          if (candidate.session_id !== generation.session_id) return false;
          if (!["ready", "downloaded"].includes(candidate.status)) return false;

          const candidateCreatedAt =
            new Date(candidate.created_at || 0).getTime();

          return candidateCreatedAt > generationCreatedAt;
        });

      if (hasLaterSuccessfulGeneration) continue;

      const session = findRegistrationSession(generation.session_id);
      items.push({
        group: "annex",
        scope: "ANEXO I",
        scopeClass: "annex",
        type: "Generación de Anexo I",
        title: session?.title || "Sesión",
        subtitle: "Listado para firmas",
        message:
          generation.incident_message
          || "No se pudo generar el Anexo I.",
        actionLabel: "Volver a generación",
        action: "annex-create",
        sessionId: generation.session_id,
      });
    }

    return items;
  }

  function updateIncidentFilterButtons() {
    document.querySelectorAll("[data-incident-filter]").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.incidentFilter === incidentFilter,
      );
    });
  }

  function renderIncidents() {
    const allItems = incidentItems();
    const registrationCount =
      allItems.filter((item) => item.group === "registration").length;
    const annexCount =
      allItems.filter((item) => item.group === "annex").length;

    if (elements.incidentMenuCount) elements.incidentMenuCount.textContent = String(allItems.length);
    elements.incidentTotalCount.textContent = String(allItems.length);
    elements.incidentRegistrationCount.textContent =
      String(registrationCount);
    elements.incidentAnnexCount.textContent = String(annexCount);

    updatePendingManagementSummary();

    const items = incidentFilter === "all"
      ? allItems
      : allItems.filter((item) => item.group === incidentFilter);

    updateIncidentFilterButtons();

    elements.incidentsEmpty.hidden = items.length > 0;
    elements.incidentsList.hidden = items.length === 0;

    if (items.length === 0) {
      elements.incidentsEmpty.textContent =
        allItems.length === 0
          ? "No hay incidencias pendientes."
          : "No hay incidencias en este filtro.";
      elements.incidentsList.innerHTML = "";
      return;
    }

    elements.incidentsList.innerHTML = items.map((item) => `
      <article class="incident-item">
        <div class="incident-identity">
          <div class="incident-badges">
            <span class="incident-scope ${escapeHtml(item.scopeClass || "session")}">${escapeHtml(item.scope || "SESIÓN")}</span>
            <span class="badge incident">${escapeHtml(item.type)}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <small>${escapeHtml(item.subtitle)}</small>
        </div>
        <div class="incident-message">
          <strong>Qué ocurre</strong>
          <p>${escapeHtml(item.message)}</p>
        </div>
        <div class="incident-actions">
          <button
            class="button primary small js-resolve-incident"
            type="button"
            data-incident-action="${escapeHtml(item.action)}"
            data-registration-id="${escapeHtml(item.registrationId || "")}"
            data-session-id="${escapeHtml(item.sessionId || "")}"
          >${escapeHtml(item.actionLabel)}</button>
        </div>
      </article>
    `).join("");
  }

  function highlightPortalItem(selector) {
    window.setTimeout(() => {
      const target = document.querySelector(selector);
      if (!target) return;
      target.classList.add("attention-highlight");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(
        () => target.classList.remove("attention-highlight"),
        2600,
      );
    }, 80);
  }

  function resolveIncidentNavigation(button) {
    const action = button.dataset.incidentAction;
    const registrationId = button.dataset.registrationId;
    const sessionId = button.dataset.sessionId;

    clearNotice();

    if (action === "registration") {
      setActiveSection("registrationsSection");
      if (registrationId) {
        highlightPortalItem(
          `.registration-item[data-registration-id="${CSS.escape(registrationId)}"]`,
        );
      }
      showNotice(
        "warning",
        "Revisa la inscripción señalada. Si la incidencia no permite una acción municipal, el SAE deberá resolverla.",
      );
      return;
    }

    if (action === "annex-upload") {
      openDocumentSection("upload");
      if (sessionId) {
        highlightPortalItem(
          `.document-item[data-session-id="${CSS.escape(sessionId)}"]`,
        );
      }
      showNotice(
        "warning",
        "Revisa el motivo indicado y, cuando proceda, incorpora una nueva versión del Anexo I firmado.",
      );
      return;
    }

    if (action === "annex-create") {
      openDocumentSection("create");
      if (sessionId) {
        highlightPortalItem(
          `.document-item[data-session-id="${CSS.escape(sessionId)}"]`,
        );
      }
      showNotice(
        "warning",
        "La generación anterior tuvo una incidencia. Puedes solicitar una nueva copia del Anexo I.",
      );
    }
  }


  async function loadDocuments(options = {}) {
    const silent = Boolean(options.silent);
    if (!silent) {
      elements.documentsLoading.hidden = false;
      elements.documentsEmpty.hidden = true;
      elements.documentsList.hidden = true;
      elements.refreshDocumentsButton.disabled = true;
    }
    try {
      const [documentsResult, generationsResult, downloadsResult] = await Promise.all([
        client
          .from("municipal_documents")
          .select("id, session_id, version, sync_status, validation_status, incident_message, upload_status, created_at, processed_at, internal_document_id, validated_internal_document_id, provincial_validated_at, provincial_validated_by")
          .eq("municipality_id", currentProfile.municipality.id)
          .order("version", { ascending: false }),
        client
          .from("annex_generation_requests")
          .select("id, municipality_id, session_id, status, storage_bucket, storage_path, output_iv, plain_size_bytes, plain_sha256, encrypted_size_bytes, page_count, file_name, incident_message, created_at, generated_at, downloaded_at, expires_at")
          .eq("municipality_id", currentProfile.municipality.id)
          .order("created_at", { ascending: false }),
        client
          .from("annex_document_download_requests")
          .select("id, municipality_id, session_id, municipal_document_id, variant, status, storage_bucket, storage_path, output_iv, plain_size_bytes, plain_sha256, encrypted_size_bytes, file_name, incident_message, created_at, prepared_at, downloaded_at, expires_at")
          .eq("municipality_id", currentProfile.municipality.id)
          .order("created_at", { ascending: false }),
      ]);
      if (documentsResult.error) throw new Error(documentsResult.error.message);
      if (generationsResult.error) throw new Error(generationsResult.error.message);
      if (downloadsResult.error) throw new Error(downloadsResult.error.message);
      municipalDocuments = Array.isArray(documentsResult.data) ? documentsResult.data : [];
      annexGenerationRequests = Array.isArray(generationsResult.data) ? generationsResult.data : [];
      annexDocumentDownloadRequests = Array.isArray(downloadsResult.data) ? downloadsResult.data : [];
      elements.documentTabCount.textContent = String(
        municipalDocuments.filter((item) => item.validation_status !== "superseded").length,
      );
      renderDocuments();
      renderParticipantTracking();
      updatePendingManagementSummary();

      if (elements.documentsAutoRefreshStatus && documentViewMode === "create") {
        const time = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
        elements.documentsAutoRefreshStatus.textContent = `Actualización automática cada 60 s · Última: ${time}`;
      }
    } finally {
      if (!silent) {
        elements.documentsLoading.hidden = true;
        elements.refreshDocumentsButton.disabled = false;
      }
    }
  }

  function stopDocumentAutoRefresh() {
    if (documentAutoRefreshTimer) window.clearInterval(documentAutoRefreshTimer);
    documentAutoRefreshTimer = null;
  }

  async function refreshAnnexGenerationData() {
    if (documentAutoRefreshBusy || documentViewMode !== "create" || elements.documentsSection?.hidden || document.visibilityState !== "visible") return;
    documentAutoRefreshBusy = true;
    try {
      await loadRegistrations({ silent: true });
      await loadDocuments({ silent: true });
    } catch (error) {
      console.warn("No se pudo completar la actualización automática de Anexos I.", error);
    } finally {
      documentAutoRefreshBusy = false;
    }
  }

  function startDocumentAutoRefresh() {
    stopDocumentAutoRefresh();
    if (documentViewMode !== "create") return;
    if (elements.documentsAutoRefreshStatus) {
      elements.documentsAutoRefreshStatus.textContent = "Actualización automática cada 60 s";
    }
    documentAutoRefreshTimer = window.setInterval(() => { void refreshAnnexGenerationData(); }, 60_000);
  }

  function findRegistrationSession(sessionId) {
    return registrations.find((item) => item.session?.id === sessionId)?.session ?? null;
  }


  function registrationsForAnnex(sessionId) {
    return registrations.filter((registration) =>
      registration.session?.id === sessionId
      && registration.status !== "cancelled"
      && registration.program_id
      && registration.program_name_snapshot
    );
  }

  function openAnnexGenerationDialog(sessionId) {
    const session = findRegistrationSession(sessionId);
    if (!session) return;

    if (!annexIsManagedInApp(session)) {
      showNotice(
        "warning",
        "El Anexo I de las sesiones anteriores al 01/10/2026 se gestionó fuera de esta aplicación.",
      );
      return;
    }
    const group = documentGroups().find((item) => item.session.id === sessionId);
    if (!group || !sessionHasStarted(session)) {
      showNotice("warning", `El Anexo I estará disponible a partir de la hora de inicio de la sesión (${formatTime(session.start_time)}).`);
      return;
    }

    if (annexWithoutAttendees(group)) {
      showNotice("warning", "Ninguna persona de este ayuntamiento asistió a la sesión. No es necesario generar ni presentar el Anexo I.");
      return;
    }
    const included = registrationsForAnnex(sessionId);
    if (included.length === 0) {
      showNotice("warning", "No hay personas inscritas disponibles para generar el Anexo I.");
      return;
    }

    clearNotice(elements.annexGenerationNotice);
    elements.annexGenerationForm.reset();
    elements.annexGenerationSessionId.value = session.id;
    elements.annexGenerationSummary.textContent = `${session.title} · ${formatDate(session.session_date)} · ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;
    elements.annexModality.value = "online";
    elements.annexRepresentativeName.value = "";
    elements.annexRepresentativePosition.value = "";
    elements.annexParticipantCount.textContent = `${included.length} persona${included.length === 1 ? "" : "s"} inscrita${included.length === 1 ? "" : "s"}: ${group.attended} asistieron, ${group.absent} no asistieron${group.pendingAttendance ? ` y ${group.pendingAttendance} tienen la asistencia pendiente` : ""}`;
    elements.annexParticipantsList.innerHTML = included.map((registration) => {
      const absent = registration.status === "absent";
      const attended = registration.status === "attended";
      const statusLabel = absent ? "No asistió" : attended ? "Asistió" : "Asistencia pendiente";
      const statusClass = absent ? "closed" : attended ? "synced" : "validation-pending";
      return `
        <div class="annex-participant-row annex-participant-readonly ${absent ? "annex-participant-absent" : ""}">
          <div class="annex-participant-identity">
            <strong>${escapeHtml(registration.participant?.display_name || "Persona")}</strong>
            <small>${escapeHtml(registration.participant?.masked_document || "Documento protegido")} · ${escapeHtml(registration.program_name_snapshot)}</small>
          </div>
          <span class="badge ${statusClass}">${statusLabel}</span>

        </div>`;
    }).join("");
    elements.annexGenerationDialog.showModal();
  }

function closeAnnexGenerationDialog() {
    pendingAnnexGeneration = null;
    if (elements.annexGenerationInfoDialog?.open) elements.annexGenerationInfoDialog.close();
    elements.annexGenerationForm.reset();
    elements.annexParticipantsList.innerHTML = "";
    clearNotice(elements.annexGenerationNotice);
    elements.annexGenerationDialog.close();
  }

  function closeAnnexGenerationInfoDialog() {
    pendingAnnexGeneration = null;
    if (elements.annexGenerationInfoDialog?.open) {
      elements.annexGenerationInfoDialog.close();
    }
  }

  function prepareAnnexGeneration(event) {
    event.preventDefault();
    clearNotice(elements.annexGenerationNotice);
    const sessionId = elements.annexGenerationSessionId.value;
    const cutoffSession = findRegistrationSession(sessionId);

    if (!annexIsManagedInApp(cutoffSession)) {
      showNotice(
        "warning",
        "El Anexo I de las sesiones anteriores al 01/10/2026 se gestionó fuera de esta aplicación.",
        elements.annexGenerationNotice,
      );
      return;
    }

    const group = documentGroups().find((item) => item.session.id === sessionId);
    if (annexWithoutAttendees(group)) {
      showNotice("warning", "No es necesario generar el Anexo I: todas las personas de este ayuntamiento faltaron a la sesión.", elements.annexGenerationNotice);
      return;
    }
    const registrationIds = registrationsForAnnex(sessionId).map((item) => item.id);
    const representativeName = normalizePersonText(elements.annexRepresentativeName.value);
    const representativePosition = normalizePersonText(elements.annexRepresentativePosition.value);
    const absenceReasons = {};
    const absentRegistrations = registrationsForAnnex(sessionId).filter((item) => item.status === "absent");

    for (const registration of absentRegistrations) {
      // El Anexo I solo mostrará "No Asiste". Conservamos un motivo anterior,
      // si existe, porque el contrato actual de la RPC exige este campo.
      const previous = String(registration.absence_reason || "").trim();
      absenceReasons[registration.id] =
        previous.length >= 3 && previous.length <= 120 ? previous : "No Asiste";
    }

    if (registrationIds.length < 1) {
      showNotice("warning", "No hay personas inscritas disponibles para incluir en el Anexo I.", elements.annexGenerationNotice);
      return;
    }
    if (!representativeName || !representativePosition) {
      showNotice("warning", "Indica el nombre y el cargo de la corporación local.", elements.annexGenerationNotice);
      return;
    }
    if (!activeEncryptionKey) {
      showNotice("error", "No se puede preparar esta operación de forma segura en este momento.", elements.annexGenerationNotice);
      return;
    }

    pendingAnnexGeneration = {
      sessionId,
      registrationIds,
      representativeName,
      representativePosition,
      absenceReasons,
      modality: elements.annexModality.value,
    };
    elements.annexGenerationInfoDialog.showModal();
  }

  async function confirmAnnexGeneration() {
    const payload = pendingAnnexGeneration;
    if (!payload) {
      closeAnnexGenerationInfoDialog();
      return;
    }

    const cutoffSession = findRegistrationSession(payload.sessionId);
    if (!annexIsManagedInApp(cutoffSession)) {
      pendingAnnexGeneration = null;
      closeAnnexGenerationInfoDialog();
      showNotice(
        "warning",
        "El Anexo I de las sesiones anteriores al 01/10/2026 se gestionó fuera de esta aplicación.",
      );
      return;
    }

    const group = documentGroups().find((item) => item.session.id === payload.sessionId);
    if (annexWithoutAttendees(group)) {
      closeAnnexGenerationInfoDialog();
      showNotice("warning", "No es necesario generar ni presentar el Anexo I: todas las personas del ayuntamiento faltaron a la sesión.");
      return;
    }
    elements.confirmAnnexGenerationInfo.disabled = true;
    elements.confirmAnnexGenerationInfo.textContent = "Preparando PDF…";
    elements.submitAnnexGeneration.disabled = true;

    try {
      const key = await createAnnexDownloadKey(activeEncryptionKey.public_key_pem);
      elements.confirmAnnexGenerationInfo.textContent = "Solicitando al SAE…";
      const { data, error } = await municipalRpc("begin_annex_generation_with_absences", {
        p_session_id: payload.sessionId,
        p_registration_ids: payload.registrationIds,
        p_modality: payload.modality,
        p_representative_name: payload.representativeName,
        p_representative_position: payload.representativePosition,
        p_key_id: activeEncryptionKey.id,
        p_encrypted_download_key: key.encryptedKey,
        p_absence_reasons: payload.absenceReasons,
      });
      if (error) throw new Error(error.message);
      const response = Array.isArray(data) ? data[0] : data;
      if (!response?.request_id) throw new Error("El servicio no devolvió la solicitud de generación.");
      localStorage.setItem(annexKeyStorageName(response.request_id), key.rawKey);
      pendingAnnexGeneration = null;
      if (elements.annexGenerationInfoDialog.open) elements.annexGenerationInfoDialog.close();
      closeAnnexGenerationDialog();
      await loadDocuments();
      showNotice(
        "success",
        `El SAE está generando el Anexo I con las personas actualmente inscritas. El PDF quedará guardado y podrás descargar esta misma copia desde las ${annexDownloadTimeLabel(cutoffSession)}.`
      );
    } catch (error) {
      if (elements.annexGenerationInfoDialog.open) elements.annexGenerationInfoDialog.close();
      showNotice("error", error.message || "No se pudo solicitar el Anexo I.", elements.annexGenerationNotice);
    } finally {
      pendingAnnexGeneration = null;
      elements.confirmAnnexGenerationInfo.disabled = false;
      elements.confirmAnnexGenerationInfo.textContent = "Generar Anexo I";
      elements.submitAnnexGeneration.disabled = false;
      elements.submitAnnexGeneration.textContent = "Generar PDF para firmas";
    }
  }

  async function downloadGeneratedAnnex(requestId) {
    const request = annexGenerationRequests.find((item) => item.id === requestId);
    if (!request || request.status !== "ready" || !request.storage_path) return;

    const session = findRegistrationSession(request.session_id);

    if (!session || !sessionAnnexDownloadAvailable(session)) {
      showNotice(
        "warning",
        `El Anexo I podrá descargarse desde 15 minutos antes de finalizar la sesión${session?.end_time ? `, a partir de las ${annexDownloadTimeLabel(session)}` : ""}.`
      );
      return;
    }

    const rawKeyBase64 = localStorage.getItem(annexKeyStorageName(request.id));
    if (!rawKeyBase64) {
      showNotice("warning", "Este PDF se solicitó desde otro navegador o se eliminó su clave local. Genera una nueva copia en este dispositivo.");
      return;
    }

    clearNotice();
    try {
      const { data, error } = await client.storage
        .from(request.storage_bucket)
        .download(request.storage_path);
      if (error) throw new Error(error.message);
      const encrypted = new Uint8Array(await data.arrayBuffer());
      if (encrypted.byteLength !== Number(request.encrypted_size_bytes)) {
        throw new Error("El tamaño del archivo cifrado no coincide.");
      }

      const key = await crypto.subtle.importKey(
        "raw",
        base64ToBytes(rawKeyBase64),
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"]
      );
      const plain = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: base64ToBytes(request.output_iv),
          additionalData: new TextEncoder().encode(generatedAnnexAdditionalData(request)),
          tagLength: 128,
        },
        key,
        encrypted
      );
      const bytes = new Uint8Array(plain);
      const header = new TextDecoder("ascii").decode(bytes.slice(0, 5));
      if (header !== "%PDF-") throw new Error("El contenido descifrado no es un PDF válido.");
      const digest = bytesToHex(await crypto.subtle.digest("SHA-256", bytes));
      if (digest !== request.plain_sha256) throw new Error("La huella del PDF no coincide.");

      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = request.file_name || "Anexo_I.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);

      const { error: markError } = await municipalRpc("mark_annex_generation_downloaded", { p_request_id: request.id });
      if (markError) throw new Error(markError.message);
      await client.storage.from(request.storage_bucket).remove([request.storage_path]);
      localStorage.removeItem(annexKeyStorageName(request.id));
      await loadDocuments();
      const submittedDocument = latestDocumentForSession(request.session_id);

      if (
        submittedDocument?.validation_status === "incident"
        || submittedDocument?.sync_status === "error"
      ) {
        showNotice("success", "Anexo I descargado. Una vez corregido y firmado, remite la nueva versión desde Subida de Anexos I.");
      } else if (submittedDocument) {
        showNotice("success", "Anexo I descargado nuevamente. El documento firmado que ya presentaste conserva su estado.");
      } else {
        showNotice("success", "Anexo I descargado. Imprímelo para recoger las firmas manuscritas de las personas asistentes y, después, obtén la firma digital de la persona responsable del ayuntamiento. Recuerda subir el Anexo I firmado.");
      }
    } catch (error) {
      showNotice("error", `No se pudo descargar y procesar el Anexo I: ${error.message}`);
    }
  }

  async function prepareAnnexDocumentDownload(documentId, sessionId, variant) {
    if (!activeEncryptionKey) {
      showNotice("error", "No se puede preparar esta operación de forma segura en este momento.");
      return;
    }
    clearNotice();
    try {
      const key = await createAnnexDownloadKey(activeEncryptionKey.public_key_pem);
      const { data, error } = await municipalRpc("begin_annex_document_download", {
        p_document_id: documentId,
        p_variant: variant,
        p_key_id: activeEncryptionKey.id,
        p_encrypted_download_key: key.encryptedKey,
      });
      if (error) throw new Error(error.message);
      const response = Array.isArray(data) ? data[0] : data;
      if (!response?.request_id) throw new Error("El servicio no devolvió la solicitud de descarga.");
      localStorage.setItem(
        annexDocumentDownloadKeyStorageName(response.request_id),
        key.rawKey,
      );
      await loadDocuments();
      showNotice("success", "El SAE está preparando la descarga. Pulsa Actualizar dentro de aproximadamente un minuto.");
    } catch (error) {
      showNotice("error", `No se pudo preparar la descarga: ${error.message}`);
    }
  }

  async function downloadAnnexDocument(requestId) {
    const request = annexDocumentDownloadRequests.find((item) => item.id === requestId);
    if (!request || request.status !== "ready" || !request.storage_path) return;
    const rawKeyBase64 = localStorage.getItem(
      annexDocumentDownloadKeyStorageName(request.id),
    );
    if (!rawKeyBase64) {
      showNotice("warning", "Esta descarga se preparó desde otro navegador o se eliminó su clave local. Pulsa Preparar descarga para obtener una nueva copia.");
      return;
    }

    clearNotice();
    try {
      const { data, error } = await client.storage
        .from(request.storage_bucket)
        .download(request.storage_path);
      if (error) throw new Error(error.message);
      const encrypted = new Uint8Array(await data.arrayBuffer());
      if (encrypted.byteLength !== Number(request.encrypted_size_bytes)) {
        throw new Error("El tamaño del archivo cifrado no coincide.");
      }

      const key = await crypto.subtle.importKey(
        "raw",
        base64ToBytes(rawKeyBase64),
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"],
      );
      const plain = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: base64ToBytes(request.output_iv),
          additionalData: new TextEncoder().encode(
            annexDocumentDownloadAdditionalData(request),
          ),
          tagLength: 128,
        },
        key,
        encrypted,
      );
      const bytes = new Uint8Array(plain);
      if (new TextDecoder("ascii").decode(bytes.slice(0, 5)) !== "%PDF-") {
        throw new Error("El contenido descifrado no es un PDF válido.");
      }
      const digest = bytesToHex(await crypto.subtle.digest("SHA-256", bytes));
      if (digest !== request.plain_sha256) {
        throw new Error("La huella del PDF no coincide.");
      }

      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = request.file_name || "Anexo_I_firmado.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);

      const { error: markError } = await municipalRpc("mark_annex_document_downloaded",
        { p_request_id: request.id },
      );
      if (markError) throw new Error(markError.message);
      await client.storage.from(request.storage_bucket).remove([request.storage_path]);
      localStorage.removeItem(annexDocumentDownloadKeyStorageName(request.id));
      await loadDocuments();
      showNotice("success", "PDF descargado. Conserva el archivo electrónico original para poder verificar sus firmas digitales; el portal no ofrece opción de impresión para estas versiones firmadas.");
    } catch (error) {
      showNotice("error", `No se pudo descargar y procesar el PDF: ${error.message}`);
    }
  }

  function openDocumentUploadDialog(sessionId) {
    const cutoffSession = findRegistrationSession(sessionId);

    if (!annexIsManagedInApp(cutoffSession)) {
      showNotice(
        "warning",
        "El Anexo I de las sesiones anteriores al 01/10/2026 se gestionó fuera de esta aplicación.",
      );
      return;
    }
    const session = findRegistrationSession(sessionId);
    if (!session) return;

    if (!sessionHasFinished(session)) {
      showNotice(
        "warning",
        `La subida del Anexo I estará disponible cuando haya finalizado la sesión (${formatTime(session.end_time)}).`
      );
      return;
    }

    clearNotice(elements.documentUploadNotice);
    elements.documentUploadForm.reset();
    elements.documentSessionId.value = session.id;
    elements.documentSessionSummary.textContent = `${session.title} · ${formatDate(session.session_date)} · ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;
    elements.documentUploadDialog.showModal();
  }

  function closeDocumentUploadDialog() {
    elements.documentUploadForm.reset();
    clearNotice(elements.documentUploadNotice);
    elements.documentUploadDialog.close();
  }

  async function handleDocumentUpload(event) {
    event.preventDefault();
    clearNotice(elements.documentUploadNotice);
    const sessionId = elements.documentSessionId.value;
    const cutoffSessionForUpload =
      findRegistrationSession(elements.documentSessionId.value);

    if (!annexIsManagedInApp(cutoffSessionForUpload)) {
      showNotice(
        "warning",
        "El Anexo I de las sesiones anteriores al 01/10/2026 se gestionó fuera de esta aplicación.",
        elements.documentUploadNotice,
      );
      return;
    }

    const uploadSession = findRegistrationSession(sessionId);

    if (!uploadSession || !sessionHasFinished(uploadSession)) {
      showNotice(
        "warning",
        `La subida del Anexo I estará disponible cuando haya finalizado la sesión${uploadSession?.end_time ? ` (${formatTime(uploadSession.end_time)})` : ""}.`,
        elements.documentUploadNotice
      );
      return;
    }

    const file = elements.signedAnnexFile.files?.[0];
    let reservation = null;
    elements.submitDocumentUpload.disabled = true;
    elements.submitDocumentUpload.textContent = "Comprobando PDF…";

    try {
      if (!activeEncryptionKey) throw new Error("No se puede preparar esta operación de forma segura en este momento.");
      const pdf = await validateAndReadPdf(file);

      const { data: beginData, error: beginError } = await municipalRpc("begin_signed_annex_upload", {
        p_session_id: sessionId,
        p_plain_size_bytes: pdf.buffer.byteLength,
        p_plain_sha256: pdf.sha256,
        p_key_id: activeEncryptionKey.id,
      });
      if (beginError) throw new Error(beginError.message);
      reservation = Array.isArray(beginData) ? beginData[0] : beginData;
      if (!reservation?.document_id) throw new Error("No se pudo reservar el envío documental.");

      elements.submitDocumentUpload.textContent = "Preparando PDF…";
      const encrypted = await encryptSignedAnnex(
        pdf.buffer,
        reservation.document_id,
        sessionId,
        activeEncryptionKey.public_key_pem
      );

      elements.submitDocumentUpload.textContent = "Enviando…";
      const { error: uploadError } = await client.storage
        .from(reservation.storage_bucket)
        .upload(
          reservation.storage_path,
          new Blob([encrypted.ciphertext], { type: "application/octet-stream" }),
          { contentType: "application/octet-stream", upsert: false }
        );
      if (uploadError) throw new Error(uploadError.message);

      const { data: completeData, error: completeError } = await municipalRpc("complete_signed_annex_upload", {
        p_document_id: reservation.document_id,
        p_encrypted_key: encrypted.encryptedKey,
        p_iv: encrypted.iv,
        p_encrypted_size_bytes: encrypted.ciphertext.byteLength,
        p_payload_version: 1,
      });
      if (completeError) throw new Error(completeError.message);
      if (!completeData) throw new Error("El envío no pudo confirmarse.");

      closeDocumentUploadDialog();
      await loadDocuments();
      showNotice("success", "El Anexo I firmado se ha enviado al SAE.");
      openDocumentSection("upload");
    } catch (error) {
      if (reservation?.storage_bucket && reservation?.storage_path) {
        await client.storage.from(reservation.storage_bucket).remove([reservation.storage_path]).catch(() => {});
      }
      if (reservation?.document_id) {
        await municipalRpc("abort_signed_annex_upload", { p_document_id: reservation.document_id }).catch(() => {});
      }
      showNotice("error", error.message || "No se pudo enviar el Anexo I firmado.", elements.documentUploadNotice);
    } finally {
      elements.submitDocumentUpload.disabled = false;
      elements.submitDocumentUpload.textContent = "Enviar Anexo I";
    }
  }

  function municipalitySelectionKey() {
    return `incentivos:selected-municipality:${currentUser?.id || "anonymous"}`;
  }

  async function municipalRpc(name, args = {}) {
    const municipalityId = currentProfile?.municipality?.id;

    if (!municipalityId) {
      throw new Error("No hay ningún ayuntamiento seleccionado.");
    }

    return client.rpc(`${name}_v2`, {
      p_municipality_id: municipalityId,
      ...args,
    });
  }

  function renderMunicipalitySwitcher() {
    const wrap = document.getElementById("municipalitySwitcherWrap");
    const select = document.getElementById("municipalitySwitcher");

    if (!wrap || !select) return;

    select.replaceChildren();

    for (const municipality of availableMunicipalities) {
      const option = document.createElement("option");
      option.value = municipality.id;
      option.textContent = municipality.name;
      select.appendChild(option);
    }

    select.value = currentProfile?.municipality?.id || "";
    wrap.hidden = availableMunicipalities.length < 2;
  }

  function setCurrentMunicipality(municipality, persist = true) {
    if (!municipality) {
      throw new Error("El ayuntamiento seleccionado no es válido.");
    }

    currentProfile = {
      ...currentProfile,
      municipality,
    };

    elements.municipalityName.textContent = municipality.name;

    const select = document.getElementById("municipalitySwitcher");
    if (select) select.value = municipality.id;

    if (persist) {
      sessionStorage.setItem(
        municipalitySelectionKey(),
        municipality.id
      );
    }
  }

  async function handleMunicipalitySwitch(event) {
    const select = event.currentTarget;
    const nextId = String(select.value || "");

    const nextMunicipality = availableMunicipalities.find(
      (item) => String(item.id) === nextId
    );

    if (!nextMunicipality) {
      showNotice("error", "El ayuntamiento seleccionado no está disponible.");
      return;
    }

    if (
      String(currentProfile?.municipality?.id || "") ===
      String(nextMunicipality.id)
    ) {
      return;
    }

    const previousMunicipality = currentProfile.municipality;

    select.disabled = true;
    clearNotice();

    try {
      setCurrentMunicipality(nextMunicipality);

      await reloadPortalData();

      setActiveSection("dashboardSection");
      maybeShowMunicipalNotices();

      showNotice(
        "success",
        `Ahora estás trabajando con ${nextMunicipality.name}.`
      );
    } catch (error) {
      setCurrentMunicipality(previousMunicipality);

      try {
        await reloadPortalData();
      } catch (_) {
        // Conservamos el error original.
      }

      showNotice(
        "error",
        `No se pudo cambiar de ayuntamiento: ${error.message}`
      );
    } finally {
      select.disabled = false;
    }
  }

  async function loadProfile() {
    const { data, error } = await client
      .from("profiles")
      .select("user_id, full_name, email, role, active, must_change_password")
      .eq("user_id", currentUser.id)
      .single();

    if (error) {
      throw new Error(
        `No se pudo consultar el perfil: ${error.message}`
      );
    }

    if (!data.active) {
      await client.auth.signOut();
      throw new Error(
        "El usuario existe, pero su acceso municipal está desactivado."
      );
    }

    const {
      data: municipalitiesData,
      error: municipalitiesError
    } = await client.rpc("list_my_municipalities");

    if (municipalitiesError) {
      throw new Error(
        `No se pudieron consultar los ayuntamientos autorizados: ${municipalitiesError.message}`
      );
    }

    availableMunicipalities = Array.isArray(municipalitiesData)
      ? municipalitiesData
      : [];

    if (availableMunicipalities.length === 0) {
      await client.auth.signOut();
      throw new Error(
        "El usuario no está asociado a ningún ayuntamiento activo."
      );
    }

    const savedId = sessionStorage.getItem(
      municipalitySelectionKey()
    );

    const selectedMunicipality =
      availableMunicipalities.find(
        (item) => String(item.id) === String(savedId)
      )
      || availableMunicipalities.find(
        (item) => item.is_primary
      )
      || availableMunicipalities[0];

    currentProfile = {
      ...data,
      municipality: selectedMunicipality,
    };

    elements.municipalityName.textContent =
      selectedMunicipality.name;

    elements.userSummary.textContent = "Acceso municipal";
    sessionStorage.setItem(
      municipalitySelectionKey(),
      selectedMunicipality.id
    );

    renderMunicipalitySwitcher();
  }

  async function loadEncryptionKey() {
    const { data, error } = await client
      .from("encryption_keys")
      .select("id, key_name, algorithm, public_key_pem")
      .eq("active", true)
      .is("retired_at", null)
      .single();
    if (error) throw new Error(`No se pudo obtener la clave pública activa: ${error.message}`);
    if (data.algorithm !== "RSA-OAEP-256+A256GCM") throw new Error("El algoritmo de cifrado publicado no es compatible.");
    activeEncryptionKey = data;
  }

  async function loadPrograms() {
    const { data, error } = await client
      .from("programs")
      .select("id, internal_id, code, name, start_date, end_date, active")
      .eq("active", true)
      .order("name", { ascending: true });
    if (error) throw new Error(`No se pudo consultar el catálogo de programas: ${error.message}`);
    programs = Array.isArray(data) ? data : [];
    if (programs.length === 0) throw new Error("No hay ningún programa activo disponible para las inscripciones.");
  }

  function programsForSession(session) {
    const sessionDate = String(session?.session_date || "");
    return programs.filter((program) =>
      (!program.start_date || !sessionDate || program.start_date <= sessionDate)
      && (!program.end_date || !sessionDate || program.end_date >= sessionDate)
    );
  }

  function programOptions(session, preferredId = "") {
    const available = programsForSession(session);
    const preferredAvailable = available.some((program) => String(program.id) === String(preferredId));
    const selectedId = preferredAvailable
      ? String(preferredId)
      : (available.length === 1 ? String(available[0].id) : "");
    const prompt = available.length > 1
      ? '<option value="">Selecciona un programa</option>'
      : "";
    return prompt + available.map((program) => `<option value="${program.id}" ${String(program.id) === selectedId ? "selected" : ""}>${escapeHtml(program.name)}</option>`).join("");
  }

  async function loadRegistrations(options = {}) {
    const silent = Boolean(options.silent);
    if (!silent) elements.registrationsLoading.hidden = false;
    if (!silent) {
      elements.registrationsEmpty.hidden = true;
      elements.registrationsList.hidden = true;
      elements.refreshRegistrationsButton.disabled = true;
    }
    try {
      const { data, error } = await client
        .from("session_registrations")
        .select(`
          id, phase, status, sync_status, incident_message, absence_reason, created_at, program_id, program_name_snapshot,
          transferred_from_registration_id, transferred_to_session_id, transferred_at,
          participant:participants (
            id,
            display_name,
            masked_document,
            progress_status,
            sync_status,
            incident_message,
            contract_start_date,
            contract_end_date,
            contract_termination_date,
            contract_termination_reason
          ),
          session:sessions!session_id
            (id, title, session_type, session_date, start_time, end_time, trainer, status),
          transferred_to_session:sessions!transferred_to_session_id
            (id, title, session_type, session_date, start_time, end_time, status)
        `)
        .eq("municipality_id", currentProfile.municipality.id)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      registrations = Array.isArray(data) ? data : [];
      const activeFinalParticipantIds = new Set(
        registrations
          .filter((item) =>
            item.phase === "final"
            && ["pending", "confirmed", "incident", "attended"].includes(item.status)
          )
          .map((item) => item.participant?.id)
          .filter(Boolean)
      );

      /*
       * TEMPORAL HISTÓRICO 2026:
       * además de quienes constan con sesión inicial realizada,
       * permitimos seleccionar para una sesión final a personas
       * históricas del Ayuntamiento cuya inicial todavía no está
       * mecanizada (progress_status = "new").
       *
       * No incluimos initial_registered: si existe una inscripción
       * inicial pendiente, debe seguir su flujo ordinario.
       */
      const { data: municipalityParticipants, error: participantsError } =
        await client
          .from("participants")
          .select(`
            id,
            display_name,
            masked_document,
            progress_status,
            sync_status,
            incident_message,
            contract_start_date,
            contract_end_date,
            contract_termination_date,
            contract_termination_reason
          `)
          .eq("municipality_id", currentProfile.municipality.id);

      if (participantsError) {
        throw new Error(
          `No se pudieron consultar las personas participantes: ${participantsError.message}`
        );
      }

      // Seguridad en la via ordinaria: no ofrecer fichas sin ID local del SAE.
      // El alta historica sigue su formulario con identidad cifrada separado.
      const { data: linkedParticipants, error: linkedError } =
        await municipalRpc("list_final_incorporated");
      if (linkedError) {
        throw new Error(
          `No se pudo verificar la incorporacion de las personas al SAE: ${linkedError.message}`
        );
      }
      if (!Array.isArray(linkedParticipants)) {
        throw new Error("No se pudo verificar la incorporacion de las personas al SAE.");
      }
      const incorporatedIds = new Set(
        linkedParticipants.map((item) => String(item.participant_id))
      );

      const absentFinalParticipantIds = new Set(
        registrations
          .filter((item) =>
            item.phase === "final"
            && item.status === "absent"
            && item.participant?.id
          )
          .map((item) => item.participant.id)
      );

      // Programa orientativo para repetir una Final ausente.
      // Solo se utiliza si todas las Finales ausentes
      // de esta ficha corresponden al mismo programa.
      // El sincronizador valida el ciclo activo.
      const absentFinalPrograms = new Map();
      for (const item of registrations) {
        if (
          item.phase !== "final"
          || item.status !== "absent"
          || !item.participant?.id
          || !item.program_id
        ) continue;

        const id = String(item.participant.id);
        const programs = absentFinalPrograms.get(id) || new Set();
        programs.add(String(item.program_id));
        absentFinalPrograms.set(id, programs);
      }

      const absentFinalProgramByParticipant = new Map();
      for (const [id, programIds] of absentFinalPrograms) {
        if (programIds.size === 1) {
          absentFinalProgramByParticipant.set(
            id, [...programIds][0]
          );
        }
      }

      // Final historica cancelada: reutilizar la ficha incorporada al SAE.
      // La excepcion de Final sin Inicial sigue validandose en el servidor.
      const cancelledHistoricalFinalIds = new Set(
        registrations
          .filter((item) =>
            item.phase === "final"
            && item.status === "cancelled"
            && item.sync_status === "synced"
            && item.program_id === ACTIVA_T_JOVEN_PROGRAM_ID
            && item.participant?.id
          )
          .map((item) => item.participant.id)
      );
      const canRepeatCancelledHistoricalFinal = (participant) =>
        participant.progress_status === "initial_completed"
        && participant.sync_status === "synced"
        && cancelledHistoricalFinalIds.has(participant.id);

      const attendedInitialByParticipant = new Map(
        registrations
          .filter((item) =>
            item.phase === "initial"
            && item.status === "attended"
            && item.participant?.id
          )
          .map((item) => [
            item.participant.id,
            {
              previous_program_id: item.program_id,
              previous_program_name: item.program_name_snapshot
            }
          ])
      );

      // Inicial futura ya incorporada al SAE: mismo programa, misma persona.
      // No basta con progress_status: verificamos la inscripción concreta.
      const pendingInitialByParticipant = new Map();
      for (const item of registrations) {
        if (item.phase !== "initial"
            || item.status !== "confirmed"
            || item.sync_status !== "synced"
            || item.participant?.sync_status !== "synced"
            || !item.participant?.id
            || item.program_id !== ACTIVA_T_JOVEN_PROGRAM_ID
            || !item.session?.session_date) continue;
        const items = pendingInitialByParticipant.get(item.participant.id) || [];
        items.push({
          program_id: item.program_id,
          session_date: item.session.session_date,
          sync_status: item.sync_status
        });
        pendingInitialByParticipant.set(item.participant.id, items);
      }

      eligibleParticipants = (Array.isArray(municipalityParticipants)
        ? municipalityParticipants
        : []
      )
        .filter((participant) => {
          if (!participant?.id) return false;
          if (!incorporatedIds.has(String(participant.id))) return false;
          if (participant.contract_termination_date) return false;
          if (activeFinalParticipantIds.has(participant.id)) return false;

          const hasAttendedInitial =
            attendedInitialByParticipant.has(participant.id);

          const historicalWithoutMechanizedInitial =
            participant.progress_status === "new";

          return (
            hasAttendedInitial
            || historicalWithoutMechanizedInitial
            || pendingInitialByParticipant.has(participant.id)
            || absentFinalParticipantIds.has(participant.id)
            || canRepeatCancelledHistoricalFinal(participant)
          );
        })
        .map((participant) => ({
          ...participant,
          normal_final_eligible: attendedInitialByParticipant.has(participant.id)
            || participant.progress_status === "new"
            || absentFinalParticipantIds.has(participant.id)
            || canRepeatCancelledHistoricalFinal(participant),
          cancelled_historical_final_only: canRepeatCancelledHistoricalFinal(participant)
            && !attendedInitialByParticipant.has(participant.id)
            && !absentFinalParticipantIds.has(participant.id),
          pending_initials: pendingInitialByParticipant.get(participant.id) || [],
          ...(attendedInitialByParticipant.get(participant.id) || {}),
          previous_program_id: attendedInitialByParticipant.get(participant.id)?.previous_program_id
            || pendingInitialByParticipant.get(participant.id)?.[0]?.program_id
            || absentFinalProgramByParticipant.get(String(participant.id))
            || (canRepeatCancelledHistoricalFinal(participant) ? ACTIVA_T_JOVEN_PROGRAM_ID : "")
            || ""
        }))
        .sort((a, b) =>
          String(a.display_name || "")
            .localeCompare(
              String(b.display_name || ""),
              "es",
              { sensitivity: "base" }
            )
        );
      if (elements.registrationTabCount) elements.registrationTabCount.textContent = String(registrations.length);
      renderIncidents();
      renderRegistrations();
      renderParticipantTracking();
      updatePendingManagementSummary();
    } finally {
      if (!silent) {
        elements.registrationsLoading.hidden = true;
        elements.refreshRegistrationsButton.disabled = false;
      }
    }
  }

  async function loadSessions() {
    elements.sessionsLoading.hidden = false;
    elements.sessionsEmpty.hidden = true;
    elements.sessionsGrid.hidden = true;
    elements.refreshButton.disabled = true;
    try {
      const today = localToday();
      const { data, error } = await client
        .from("sessions")
        .select(`id, session_type, title, session_date, start_time, end_time, trainer, capacity_regular, regular_available, maximum_available, registration_open, published, status`)
        .eq("published", true)
        .eq("status", "scheduled")
        .gte("session_date", today)
        .order("session_date", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw new Error(error.message);

      const {
        data: meetingLinks,
        error: meetingLinksError,
      } = await municipalRpc(
        "get_session_meeting_links",
      );

      if (meetingLinksError) {
        throw new Error(meetingLinksError.message);
      }

      const meetingUrlBySession = new Map(
        (Array.isArray(meetingLinks) ? meetingLinks : []).map(
          (item) => [
            String(item.session_id),
            String(item.meeting_url || "").trim(),
          ],
        ),
      );

      sessions = Array.isArray(data)
        ? data
            .map((session) => ({
              ...session,
              meeting_url:
                meetingUrlBySession.get(String(session.id)) || "",
            }))
            .filter(
              (session) =>
                !sessionRegistrationWindowExpired(session),
            )
        : [];
      elements.sessionCount.textContent = String(
        sessions.filter(sessionVisibleInRegistrationPortal).length,
      );
      renderSessions();
    } finally {
      elements.sessionsLoading.hidden = true;
      elements.refreshButton.disabled = false;
    }
  }

  async function refreshSessionParticipantsAfterRegistration(
    sessionId,
    previousParticipantCount,
  ) {
    const municipalityId = currentProfile?.municipality?.id;

    if (!municipalityId) return false;

    /*
     * Normalmente la inscripción aparece inmediatamente.
     * Si session_registrations todavía no la devuelve, hacemos
     * varias consultas silenciosas y dejamos de consultar en
     * cuanto el contador de esta sesión aumenta.
     *
     * El intervalo total cubre aproximadamente un minuto.
     */
    const retryDelays = [
      750,
      1250,
      2000,
      4000,
      8000,
      15000,
      30000,
    ];

    if (
      registrationsForSession(sessionId).length
      > previousParticipantCount
    ) {
      return true;
    }

    for (const delay of retryDelays) {
      await new Promise((resolve) => {
        window.setTimeout(resolve, delay);
      });

      /*
       * Si entretanto se cambia de ayuntamiento, este refresco
       * deja de tener sentido y se cancela.
       */
      if (
        currentProfile?.municipality?.id
        !== municipalityId
      ) {
        return false;
      }

      try {
        await loadRegistrations({ silent: true });
      } catch (error) {
        console.warn(
          "No se pudo actualizar todavía el listado de participantes.",
          error,
        );
        continue;
      }

      const currentParticipantCount =
        registrationsForSession(sessionId).length;

      if (
        currentParticipantCount
        > previousParticipantCount
      ) {
        renderSessions();

        /*
         * renderSessions reconstruye las tarjetas, así que volvemos
         * a mostrar el enlace de la sesión que acabamos de inscribir.
         */
        revealSessionLinkAfterRegistration(sessionId);

        return true;
      }
    }

    console.warn(
      "La inscripción se completó, pero el contador de participantes "
      + "no se actualizó automáticamente dentro del periodo de refresco.",
    );

    return false;
  }

  async function reloadPortalData() {
    await loadPrograms();
    await loadRegistrations();
    await Promise.all([loadSessions(), loadDocuments()]);
  }

  function findSession(sessionId) {
    return sessions.find((item) => item.id === sessionId);
  }

  function revealSessionLinkAfterRegistration(sessionId) {
    const escapedSessionId = CSS.escape(String(sessionId));

    const panel = elements.sessionsGrid.querySelector(
      `[data-session-link-panel="${escapedSessionId}"]`,
    );

    if (!panel) return false;

    const copyButton = panel.querySelector(".js-copy-link");
    const meetingUrl = String(copyButton?.dataset.link || "").trim();

    if (!meetingUrl) return false;

    panel.hidden = false;

    const toggleButton = elements.sessionsGrid.querySelector(
      `.js-toggle-link[data-session-id="${escapedSessionId}"]`,
    );

    if (toggleButton) {
      toggleButton.textContent = "Ocultar enlace";
    }

    const row = elements.sessionsGrid.querySelector(
      `.session-browser-row[data-session-id="${escapedSessionId}"]`,
    );

    if (row) {
      row.classList.add("attention-highlight");

      row.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      window.setTimeout(
        () => row.classList.remove("attention-highlight"),
        2600,
      );
    }

    return true;
  }

  function openInitialDialog(sessionId) {
    const session = findSession(sessionId);
    if (!session) return;

    if (sessionHasStarted(session)) {
      renderSessions();
      showNotice(
        "warning",
        "La sesión ya ha comenzado y no admite nuevas inscripciones.",
      );
      return;
    }

    clearNotice(elements.registrationNotice);
    elements.initialForm.reset();
    const availablePrograms = programsForSession(session);
    if (availablePrograms.length === 0) {
      showNotice("warning", "No hay ningún programa activo para la fecha de esta sesión.");
      return;
    }
    elements.initialSessionId.value = session.id;

    elements.contractStartDate.value = "";
    elements.contractEndDate.value = "";

    elements.contractStartDate.max =
      session.session_date || "";

    elements.contractEndDate.min =
      session.session_date || "";

    elements.initialSessionSummary.textContent = `${session.title} · ${formatDate(session.session_date)} · ${formatTime(session.start_time)}`;
    elements.initialProgram.innerHTML = programOptions(session);
    elements.initialProgramHelp.textContent = availablePrograms.length === 1 ? "Programa seleccionado automáticamente." : "Hay varios programas activos para esta fecha; selecciona el correspondiente.";
    updateSafePreview();
    elements.initialDialog.showModal();
    elements.firstName.focus();
  }

  function closeInitialDialog() {
    elements.initialForm.reset();
    clearNotice(elements.registrationNotice);
    elements.initialDialog.close();
  }

  function updateFinalHistoricalSafePreview() {
    if (!elements.finalHistoricalSafePreview) return;

    const firstName =
      normalizePersonText(
        elements.finalHistoricalFirstName?.value
        || ""
      );

    const firstSurname =
      normalizePersonText(
        elements.finalHistoricalFirstSurname?.value
        || ""
      );

    const secondSurname =
      normalizePersonText(
        elements.finalHistoricalSecondSurname?.value
        || ""
      );

    const documentNumber =
      normalizeDocument(
        elements.finalHistoricalDocumentNumber?.value
        || ""
      );

    const previewName =
      firstName
      && firstSurname
        ? displayName(
            firstName,
            firstSurname,
            secondSurname
          )
        : "Nombre I. I.";

    const previewDocument =
      documentNumber
        ? maskedDocument(documentNumber)
        : "***0000**";

    elements.finalHistoricalSafePreview.textContent =
      `${previewName} · ${previewDocument}`;
  }


  function setFinalHistoricalIdentityMode(
    enabled,
    session = null
  ) {
    const historical = Boolean(enabled);

    elements.finalHistoricalIdentityMode.checked =
      historical;

    elements.finalHistoricalIdentityFields.hidden =
      !historical;

    elements.eligibleParticipant.disabled =
      historical;

    elements.eligibleParticipant.required =
      !historical;

    const historicalFields = [
      elements.finalHistoricalFirstName,
      elements.finalHistoricalFirstSurname,
      elements.finalHistoricalSecondSurname,
      elements.finalHistoricalDocumentType,
      elements.finalHistoricalDocumentNumber,
      elements.finalHistoricalInformationConfirmed,
    ];

    for (const field of historicalFields) {
      if (!field) continue;

      field.disabled = !historical;
      field.required =
        historical
        && field !== elements.finalHistoricalSecondSurname;
    }

    if (historical) {
      elements.finalHistoricalContractNotice.hidden =
        true;

      if (session) {
        elements.finalProgram.innerHTML =
          programOptions(session);
      }

      updateFinalHistoricalSafePreview();
      updateFinalReverseOrderNotice();

      window.setTimeout(
        () => elements.finalHistoricalFirstName?.focus(),
        0,
      );

      return;
    }

    const participant =
      session
        ? eligibleParticipantsForSession(session)
            .find(
              (item) =>
                String(item.id)
                === String(
                  elements.eligibleParticipant.value
                )
            )
        : null;

    if (session) {
      elements.finalProgram.innerHTML =
        programOptions(
          session,
          participant?.previous_program_id || ""
        );
    }

    updateFinalContractNotice(participant);
    updateFinalReverseOrderNotice();
  }


  function openFinalDialog(
    sessionId,
    preferredParticipantId = ""
  ) {
    const session = findSession(sessionId);

    if (!session) return;

    if (sessionHasStarted(session)) {
      renderSessions();

      showNotice(
        "warning",
        "La sesión ya ha comenzado y no admite nuevas inscripciones.",
      );

      return;
    }

    clearNotice(elements.finalRegistrationNotice);

    elements.finalForm.reset();

    const availablePrograms =
      programsForSession(session);

    if (availablePrograms.length === 0) {
      showNotice(
        "warning",
        "No hay ningún programa activo para la fecha de esta sesión final."
      );

      return;
    }

    elements.finalSessionId.value =
      session.id;

    elements.finalSessionSummary.textContent =
      `${session.title} · ${formatDate(session.session_date)} · ${formatTime(session.start_time)}`;

    const availableParticipants =
      eligibleParticipantsForSession(session);

    elements.eligibleParticipant.innerHTML =
      availableParticipants.length
        ? availableParticipants
            .map(
              (participant) =>
                `<option value="${participant.id}">${escapeHtml(participant.display_name)} · ${escapeHtml(participant.masked_document)}</option>`
            )
            .join("")
        : '<option value="">No hay personas disponibles en la lista</option>';

    const selectedParticipant =
      availableParticipants.find(
        (participant) =>
          String(participant.id)
          === String(preferredParticipantId)
      )
      ?? availableParticipants[0]
      ?? null;

    if (selectedParticipant) {
      elements.eligibleParticipant.value =
        String(selectedParticipant.id);
    }

    elements.finalProgram.innerHTML =
      programOptions(
        session,
        selectedParticipant?.previous_program_id || ""
      );

    /*
     * TEMPORAL HISTÓRICO 2026:
     *
     * Si no hay nadie en la lista, el diálogo sigue abriéndose
     * y activa automáticamente el alta directa de persona.
     */
    setFinalHistoricalIdentityMode(
      !selectedParticipant,
      session
    );

    elements.finalDialog.showModal();

    if (selectedParticipant) {
      updateFinalContractNotice(
        selectedParticipant
      );
    }
    updateFinalReverseOrderNotice();
  }

  function closeFinalDialog() {
    elements.finalForm.reset();
    clearNotice(elements.finalRegistrationNotice);
    elements.finalDialog.close();
  }

  function registrationResultKicker() {
    return elements.registrationSuccessDialog
      ?.querySelector(".section-kicker") ?? null;
  }


  function setRegistrationResultDialogClosable(closable) {
    elements.registrationSuccessDialog.dataset.busy =
      closable ? "false" : "true";

    elements.closeRegistrationSuccessDialog.hidden =
      !closable;

    elements.closeRegistrationSuccessButton.hidden =
      !closable;
  }


  function closeRegistrationSuccessDialog() {
    if (
      elements.registrationSuccessDialog?.dataset.busy
      === "true"
    ) {
      return;
    }

    if (elements.registrationSuccessContractNotice) {
      elements.registrationSuccessContractNotice.hidden = true;
      elements.registrationSuccessContractNotice.innerHTML = "";
    }

    if (elements.registrationSuccessDialog?.open) {
      elements.registrationSuccessDialog.close();
    }
  }


  function hideRegistrationIdentityChoice() {
    if (!elements.registrationIdentityChoiceBox) {
      return;
    }

    elements.registrationIdentityChoiceBox.hidden = true;
  }


  function askRegistrationIdentityChoice(
    registeredDisplayName,
    enteredIdentityName,
  ) {
    const kicker = registrationResultKicker();

    if (kicker) {
      kicker.textContent = "Confirmación de identidad";
    }

    elements.registrationSuccessTitle.textContent =
      "Comprueba los datos de la persona";

    elements.registrationSuccessSessionSummary.textContent =
      "El servidor SAE ha encontrado el mismo DNI/NIE en una ficha anterior.";

    elements.registrationValidationSpinner.hidden = true;
    elements.registrationSuccessLinkBox.hidden = true;
    elements.registrationSuccessNoLink.hidden = true;

    elements.registrationIdentityRegistered.textContent =
      String(
        registeredDisplayName
        || "Datos registrados",
      ).trim();

    elements.registrationIdentityEntered.textContent =
      String(
        enteredIdentityName
        || "Datos introducidos",
      ).trim();

    elements.registrationIdentityChoiceBox.hidden = false;

    const buttons = [
      elements.keepRegisteredIdentity,
      elements.useEnteredIdentity,
      elements.cancelIdentityRegistration,
    ];

    for (const button of buttons) {
      button.disabled = false;
    }

    /*
     * La ventana no se puede cerrar con la X ni con Escape:
     * el usuario debe elegir mantener, sustituir o cancelar.
     */
    setRegistrationResultDialogClosable(false);

    if (!elements.registrationSuccessDialog.open) {
      elements.registrationSuccessDialog.showModal();
    }

    return new Promise((resolve) => {
      const cleanup = () => {
        elements.keepRegisteredIdentity.removeEventListener(
          "click",
          chooseKeep,
        );

        elements.useEnteredIdentity.removeEventListener(
          "click",
          chooseReplace,
        );

        elements.cancelIdentityRegistration.removeEventListener(
          "click",
          chooseCancel,
        );
      };

      const finish = (choice) => {
        cleanup();

        for (const button of buttons) {
          button.disabled = true;
        }

        resolve(choice);
      };

      const chooseKeep = () => finish("keep");
      const chooseReplace = () => finish("replace");
      const chooseCancel = () => finish("cancel");

      elements.keepRegisteredIdentity.addEventListener(
        "click",
        chooseKeep,
      );

      elements.useEnteredIdentity.addEventListener(
        "click",
        chooseReplace,
      );

      elements.cancelIdentityRegistration.addEventListener(
        "click",
        chooseCancel,
      );
    });
  }


  function openRegistrationValidationDialog(sessionId) {
    const session = findSession(sessionId);
    const kicker = registrationResultKicker();

    if (kicker) {
      kicker.textContent = "Validación SAE";
    }

    elements.registrationSuccessTitle.textContent =
      "Validando inscripción";

    elements.registrationSuccessSessionSummary.textContent =
      session
        ? `${session.title} · ${formatDate(session.session_date)}. Estamos comprobando el DNI/NIE y validando la inscripción con el servidor SAE. Espera unos instantes…`
        : "Estamos comprobando el DNI/NIE y validando la inscripción con el servidor SAE. Espera unos instantes…";

    hideRegistrationIdentityChoice();

    elements.registrationValidationSpinner.hidden = false;
    elements.registrationSuccessLinkBox.hidden = true;
    elements.registrationSuccessNoLink.hidden = true;

    setRegistrationResultDialogClosable(false);

    if (!elements.registrationSuccessDialog.open) {
      elements.registrationSuccessDialog.showModal();
    }
  }


  function showRegistrationValidationResult(
    title,
    message,
    kickerText = "Validación SAE",
  ) {
    const kicker = registrationResultKicker();

    if (kicker) {
      kicker.textContent = kickerText;
    }

    elements.registrationSuccessTitle.textContent = title;
    elements.registrationSuccessSessionSummary.textContent =
      message;

    hideRegistrationIdentityChoice();

    elements.registrationValidationSpinner.hidden = true;
    elements.registrationSuccessLinkBox.hidden = true;
    elements.registrationSuccessNoLink.hidden = true;

    setRegistrationResultDialogClosable(true);

    if (!elements.registrationSuccessDialog.open) {
      elements.registrationSuccessDialog.showModal();
    }
  }


  function openRegistrationSuccessDialog(
    sessionId,
    phase,
    participantId = null,
  ) {
    const session = findSession(sessionId);
    if (!session) return;

    const meetingUrl =
      String(session.meeting_url || "").trim();

    const kicker = registrationResultKicker();

    if (kicker) {
      kicker.textContent =
        phase === "Final"
          ? "Inscripción final"
          : "Inscripción completada";
    }

    elements.registrationSuccessTitle.textContent =
      phase === "Final"
        ? "Inscripción en sesión final realizada"
        : "Inscripción realizada correctamente";

    elements.registrationSuccessSessionSummary.textContent =
      `${session.title} · ${formatDate(session.session_date)} · ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;

    const resultParticipant =
      phase === "Final" && participantId
        ? participantFromRegistrations(participantId)
        : null;

    const historicalWithoutContractDates =
      Boolean(resultParticipant)
      && !resultParticipant.contract_start_date
      && !resultParticipant.contract_end_date;

    if (elements.registrationSuccessContractNotice) {
      elements.registrationSuccessContractNotice.hidden =
        !historicalWithoutContractDates;

      elements.registrationSuccessContractNotice.innerHTML =
        historicalWithoutContractDates
          ? "<p>Las sesiones grupales se impartirán durante el periodo de contratación de las personas participantes, con anterioridad a su finalización.</p><p>Durante su participación en el programa la persona desempleada participante recibirá al menos dos sesiones de orientación, individuales o colectivas, desarrolladas de acuerdo con los Protocolos del Servicio Andaluz de Empleo.</p>"
          : "";
    }

    hideRegistrationIdentityChoice();

    elements.registrationValidationSpinner.hidden = true;

    if (meetingUrl) {
      elements.registrationSuccessLink.href =
        meetingUrl;

      elements.registrationSuccessLink.textContent =
        meetingUrl;

      elements.copyRegistrationSuccessLink.dataset.link =
        meetingUrl;

      elements.copyRegistrationSuccessLink.textContent =
        "Copiar enlace";

      elements.registrationSuccessLinkBox.hidden = false;
      elements.registrationSuccessNoLink.hidden = true;
    } else {
      elements.registrationSuccessLink.removeAttribute(
        "href"
      );

      elements.registrationSuccessLink.textContent = "—";

      delete elements.copyRegistrationSuccessLink.dataset.link;

      elements.registrationSuccessLinkBox.hidden = true;
      elements.registrationSuccessNoLink.hidden = false;
    }

    setRegistrationResultDialogClosable(true);

    if (!elements.registrationSuccessDialog.open) {
      elements.registrationSuccessDialog.showModal();
    }
  }

  async function copyRegistrationSuccessLinkToClipboard() {
    const button = elements.copyRegistrationSuccessLink;
    const text = String(button.dataset.link || "").trim();

    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");

      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";

      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }

    button.textContent = "Copiado ✓";
    showPortalToast("✓ Enlace copiado al portapapeles.");

    window.setTimeout(() => {
      button.textContent = "Copiar enlace";
    }, 1400);
  }

  async function waitForInitialRegistrationValidation(
    registrationId,
    participantId,
    timeoutMs = 90000,
    ignoreIdentityChoiceRequired = false,
  ) {
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
      const [
        registrationResult,
        participantResult,
      ] = await Promise.all([
        client
          .from("session_registrations")
          .select(
            "id,status,sync_status,incident_message"
          )
          .eq("id", registrationId)
          .single(),

        client
          .from("participants")
          .select(
            "id,progress_status,sync_status,incident_message"
          )
          .eq("id", participantId)
          .single(),
      ]);

      if (registrationResult.error) {
        throw new Error(
          `No se pudo comprobar la validación de la inscripción: ${registrationResult.error.message}`
        );
      }

      if (participantResult.error) {
        throw new Error(
          `No se pudo comprobar la validación de la persona: ${participantResult.error.message}`
        );
      }

      const registration = registrationResult.data;
      const participant = participantResult.data;

      const identityChoicePrefix =
        "IDENTITY_CHOICE_REQUIRED:";

      const identityIncident =
        String(
          registration.incident_message
          || "",
        );

      const identityChoiceRequired =
        registration.status === "pending"
        && registration.sync_status === "error"
        && identityIncident.startsWith(
          identityChoicePrefix,
        );

      /*
       * markIdentityChoiceRequired prepara primero la ficha
       * provisional y publica después el marcador de la
       * inscripción. Durante esos pocos instantes no debemos
       * presentar un error genérico al Ayuntamiento.
       */
      const identityParticipantPending =
        participant.sync_status === "error"
        && String(
          participant.incident_message
          || "",
        )
          === "Pendiente de confirmar los datos identificativos.";

      if (identityChoiceRequired) {
        if (!ignoreIdentityChoiceRequired) {
          return {
            state:
              "identity_choice_required",
            registeredDisplayName:
              identityIncident
                .slice(
                  identityChoicePrefix.length,
                )
                .trim()
              || "Datos registrados",
          };
        }

        await new Promise(
          (resolve) =>
            window.setTimeout(
              resolve,
              2000,
            ),
        );

        continue;
      }

      if (identityParticipantPending) {
        await new Promise(
          (resolve) =>
            window.setTimeout(
              resolve,
              2000,
            ),
        );

        continue;
      }

      const businessRejected =
        registration.status === "cancelled"
        && registration.sync_status === "synced"
        && Boolean(
          String(registration.incident_message || "").trim()
        );

      if (businessRejected) {
        return {
          state: "rejected",
          message:
            registration.incident_message
            || "La persona no puede realizar esta inscripción.",
        };
      }

      if (
        registration.status === "cancelled"
        && registration.sync_status === "synced"
      ) {
        return {
          state: "cancelled",
          message: "La solicitud de inscripción ha sido cancelada.",
        };
      }

      if (
        registration.sync_status === "error"
        || participant.sync_status === "error"
      ) {
        return {
          state: "error",
          message:
            registration.incident_message
            || participant.incident_message
            || "La inscripción requiere revisión por el SAE.",
        };
      }

      if (
        registration.sync_status === "synced"
        && participant.sync_status === "synced"
      ) {
        return {
          state: "accepted",
        };
      }

      await new Promise(
        (resolve) => window.setTimeout(resolve, 2000)
      );
    }

    return {
      state: "pending",
    };
  }


  async function resolveInitialIdentityChoice({
    validation,
    registrationId,
    participantId,
    sessionId,
    enteredIdentityName,
  }) {
    if (
      validation?.state
      !== "identity_choice_required"
    ) {
      return validation;
    }

    const choice =
      await askRegistrationIdentityChoice(
        validation.registeredDisplayName,
        enteredIdentityName,
      );

    const {
      data,
      error,
    } = await municipalRpc(
      "resolve_identity_choice",
      {
        p_registration_id:
          registrationId,
        p_choice:
          choice,
      },
    );

    if (error) {
      throw new Error(
        `No se pudo registrar la decisión sobre los datos identificativos: ${error.message}`,
      );
    }

    if (data !== true) {
      throw new Error(
        "El servidor no confirmó la decisión sobre los datos identificativos.",
      );
    }

    openRegistrationValidationDialog(
      sessionId,
    );

    if (choice === "cancel") {
      elements.registrationSuccessTitle.textContent =
        "Cancelando inscripción";

      elements.registrationSuccessSessionSummary.textContent =
        "Estamos cancelando la solicitud y eliminando los datos cifrados provisionales. Espera unos instantes…";
    } else {
      elements.registrationSuccessTitle.textContent =
        "Aplicando la decisión";

      elements.registrationSuccessSessionSummary.textContent =
        choice === "keep"
          ? "Estamos conservando los datos ya registrados y completando la inscripción. Espera unos instantes…"
          : "Estamos actualizando el nombre y los apellidos indicados y completando la inscripción. Espera unos instantes…";
    }

    /*
     * Mientras el worker recoge la decisión, la inscripción
     * conserva temporalmente el marcador
     * IDENTITY_CHOICE_REQUIRED. En esta segunda espera lo
     * ignoramos hasta recibir el resultado definitivo.
     */
    return waitForInitialRegistrationValidation(
      registrationId,
      participantId,
      90000,
      true,
    );
  }


  async function handleInitialRegistration(event) {
    event.preventDefault();
    clearNotice(elements.registrationNotice);

    const firstName = normalizePersonText(elements.firstName.value);
    const firstSurname = normalizePersonText(elements.firstSurname.value);
    const secondSurname = normalizePersonText(elements.secondSurname.value);
    const documentType = elements.documentType.value;
    const documentNumber = normalizeDocument(elements.documentNumber.value);
    const sessionId = elements.initialSessionId.value;
    const programId = elements.initialProgram.value;

    const contractStartDate =
      elements.contractStartDate.value;

    const contractEndDate =
      elements.contractEndDate.value;

    const selectedSession = sessions.find(
      (session) => String(session.id) === String(sessionId),
    );

    if (!selectedSession || sessionHasStarted(selectedSession)) {
      showNotice(
        "warning",
        "El plazo de inscripción ha finalizado porque la sesión ya ha comenzado.",
        elements.registrationNotice,
      );
      renderSessions();
      return;
    }

    if (!contractStartDate || !contractEndDate) {
      showNotice(
        "warning",
        "Debes indicar la fecha de inicio y la fecha de fin del contrato.",
        elements.registrationNotice
      );
      return;
    }

    if (contractStartDate > contractEndDate) {
      showNotice(
        "warning",
        "La fecha de inicio del contrato no puede ser posterior a la fecha de fin.",
        elements.registrationNotice
      );
      return;
    }

    if (
      selectedSession.session_date < contractStartDate
      || selectedSession.session_date > contractEndDate
    ) {
      showNotice(
        "warning",
        "La sesión inicial debe celebrarse durante el periodo de contratación de la persona participante.",
        elements.registrationNotice
      );
      return;
    }

    if (!firstName || !firstSurname) {
      showNotice("warning", "Completa el nombre y el primer apellido.", elements.registrationNotice);
      return;
    }
    if (!validateDocument(documentType, documentNumber)) {
      showNotice("warning", `El ${documentType} no tiene un formato o letra de control válidos.`, elements.registrationNotice);
      return;
    }
    if (!programId) {
      showNotice("warning", "Selecciona el programa en el que participa la persona.", elements.registrationNotice);
      return;
    }
    if (!elements.informationConfirmed.checked) {
      showNotice("warning", "Debes confirmar que se ha facilitado la información sobre protección de datos.", elements.registrationNotice);
      return;
    }
    if (!elements.initialMaterialConfirmed.checked) {
      showNotice("warning", "Debes confirmar que has entregado el material de la sesión inicial a las personas inscritas.", elements.registrationNotice);
      return;
    }
    if (!activeEncryptionKey) {
      showNotice("error", "No se puede preparar esta operación de forma segura en este momento.", elements.registrationNotice);
      return;
    }

    elements.submitInitialRegistration.disabled = true;
    elements.submitInitialRegistration.textContent = "Preparando inscripción…";

    try {
      const identity = {
        first_name: firstName,
        first_surname: firstSurname,
        second_surname: secondSurname,
        document_type: documentType,
        document_number: documentNumber
      };
      const context = {
        municipality_id: currentProfile.municipality.id,
        session_id: sessionId,
        created_by: currentUser.id
      };
      const encrypted = await encryptIdentity(identity, context, activeEncryptionKey.public_key_pem);
      elements.submitInitialRegistration.textContent = "Registrando…";

      const { data, error } = await municipalRpc("register_initial_with_contract", {
        p_session_id: sessionId,
        p_program_id: programId,
        p_display_name: displayName(firstName, firstSurname, secondSurname),
        p_masked_document: maskedDocument(documentNumber),
        p_key_id: activeEncryptionKey.id,
        p_encrypted_key: encrypted.encryptedKey,
        p_iv: encrypted.iv,
        p_ciphertext: encrypted.ciphertext,
        p_contract_start_date: contractStartDate,
        p_contract_end_date: contractEndDate,
        p_payload_version: 1
      });
      if (error) throw new Error(error.message);

      const rpcResult =
        Array.isArray(data)
          ? data[0]
          : data;

      const participantId =
        rpcResult?.participant_id;

      const registrationId =
        rpcResult?.registration_id;

      if (!participantId || !registrationId) {
        throw new Error(
          "No se han recibido los identificadores necesarios para validar la inscripción."
        );
      }

      closeInitialDialog();
      setActiveSection("sessionsSection");

      openRegistrationValidationDialog(sessionId);

      let validation;

      try {
        validation =
          await waitForInitialRegistrationValidation(
            registrationId,
            participantId,
          );

        validation =
          await resolveInitialIdentityChoice({
            validation,
            registrationId,
            participantId,
            sessionId,
            enteredIdentityName:
              [
                firstName,
                firstSurname,
                secondSurname,
              ].join(" "),
          });

        /*
         * Primero actualizamos las inscripciones.
         * Después se renderizan las sesiones usando ya
         * el nuevo contenido de registrations.
         */
        await loadRegistrations();
        await loadSessions();
      } catch (validationError) {
        showRegistrationValidationResult(
          "No se pudo comprobar la inscripción",
          validationError instanceof Error
            ? validationError.message
            : "No se pudo comprobar el resultado de la validación.",
        );

        return;
      }

      if (validation.state === "accepted") {
        const linkShown =
          revealSessionLinkAfterRegistration(sessionId);

        openRegistrationSuccessDialog(
          sessionId,
          "Inicial"
        );

        if (linkShown) {
          window.setTimeout(
            () =>
              revealSessionLinkAfterRegistration(
                sessionId
              ),
            80,
          );
        }
      } else if (validation.state === "rejected") {
        showRegistrationValidationResult(
          "No se ha realizado la inscripción",
          validation.message,
        );
      } else if (validation.state === "cancelled") {
        showRegistrationValidationResult(
          "Inscripción cancelada",
          validation.message,
        );
      } else if (validation.state === "error") {
        showRegistrationValidationResult(
          "La inscripción requiere revisión",
          validation.message,
        );
      } else {
        showRegistrationValidationResult(
          "La validación continúa",
          "La solicitud sigue pendiente de validación por el servidor SAE. Puedes cerrar esta ventana y pulsar Actualizar más adelante para consultar el resultado.",
        );
      }
    } catch (error) {
      const message = String(error?.message ?? "No se pudo completar la inscripción.");
      const friendly = message.includes("capacidad ordinaria") ? "La sesión está completa. No se pueden realizar nuevas inscripciones." : message.includes("duplicate key") ? "Esta persona ya tiene una inscripción activa en esa fase." : message;
      showNotice("error", friendly, elements.registrationNotice);
    } finally {
      elements.submitInitialRegistration.disabled = false;
      elements.submitInitialRegistration.textContent = "Inscribir";
    }
  }

  /*
   * FINAL HISTÓRICA · Recuperación de una misma solicitud.
   * La huella del formulario se calcula mediante HMAC con una clave aleatoria
   * que solo vive en sessionStorage. No guardamos nombres ni DNI en claro.
   * Esta protección identifica REINTENTOS del mismo formulario en esta pestaña;
   * la validación real de identidad/ciclos sigue perteneciendo al servidor SAE.
   */
  const HISTORICAL_FINAL_REQUEST_PREFIX =
    "incentivos:historical-final-request:v1";

  async function historicalFinalOperation(identity, sessionId, programId) {
    if (!currentUser?.id || !currentProfile?.municipality?.id) {
      throw new Error("Debes identificarte y seleccionar un ayuntamiento.");
    }

    const scope = [
      HISTORICAL_FINAL_REQUEST_PREFIX,
      currentUser.id,
      currentProfile.municipality.id,
    ].join(":");

    // sessionStorage evita conservar datos identificativos entre sesiones del navegador.
    let rawKey = sessionStorage.getItem(`${scope}:hmac-key`);
    if (!rawKey) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      rawKey = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(`${scope}:hmac-key`, rawKey);
    }

    const secret = new Uint8Array(
      rawKey.match(/.{2}/g).map((pair) => parseInt(pair, 16))
    );
    const key = await crypto.subtle.importKey(
      "raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const input = JSON.stringify({
      sessionId: String(sessionId),
      programId: String(programId),
      firstName: identity.first_name,
      firstSurname: identity.first_surname,
      secondSurname: identity.second_surname,
      documentType: identity.document_type,
      documentNumber: identity.document_number,
    });
    const digest = await crypto.subtle.sign(
      "HMAC", key, new TextEncoder().encode(input)
    );
    const fingerprint = Array.from(
      new Uint8Array(digest),
      (b) => b.toString(16).padStart(2, "0")
    ).join("");
    const storageKey = `${scope}:${fingerprint}`;
    const existing = sessionStorage.getItem(storageKey);
    let record = existing ? JSON.parse(existing) : null;

    if (!record) {
      record = {
        requestId: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        registrationId: null,
        participantId: null,
      };
      sessionStorage.setItem(storageKey, JSON.stringify(record));
    }

    return {
      record,
      save(updates) {
        Object.assign(record, updates);
        sessionStorage.setItem(storageKey, JSON.stringify(record));
      },
    };
  }

  async function handleFinalRegistration(event) {
    event.preventDefault();

    clearNotice(
      elements.finalRegistrationNotice
    );

    const historicalDirectFinal =
      elements.finalHistoricalIdentityMode.checked;

    const participantId =
      elements.eligibleParticipant.value;

    const sessionId =
      elements.finalSessionId.value;

    const programId =
      elements.finalProgram.value;

    const selectedSession =
      sessions.find(
        (session) =>
          String(session.id)
          === String(sessionId)
      );

    if (
      !selectedSession
      || sessionHasStarted(selectedSession)
    ) {
      showNotice(
        "warning",
        "El plazo de inscripción ha finalizado porque la sesión ya ha comenzado.",
        elements.finalRegistrationNotice,
      );

      renderSessions();

      return;
    }

    if (!programId) {
      showNotice(
        "warning",
        "Selecciona el programa en el que participa.",
        elements.finalRegistrationNotice
      );

      return;
    }

    if (
      !elements.finalMaterialConfirmed.checked
    ) {
      showNotice(
        "warning",
        "Debes confirmar que has entregado el material de la sesión final a las personas inscritas.",
        elements.finalRegistrationNotice
      );

      return;
    }


    /*
     * ========================================================
     * FINAL ORDINARIA · PERSONA YA EXISTENTE
     * ========================================================
     */

    if (!historicalDirectFinal) {
      if (!participantId) {
        showNotice(
          "warning",
          "Selecciona una persona disponible.",
          elements.finalRegistrationNotice
        );

        return;
      }

      const selectedParticipant =
        eligibleParticipantsForSession(
          selectedSession
        )
          .find(
            (participant) =>
              String(participant.id)
              === String(participantId)
          );

      if (!selectedParticipant) {
        showNotice(
          "warning",
          "La persona seleccionada no está disponible para esta fecha de sesión final.",
          elements.finalRegistrationNotice
        );

        renderSessions();

        return;
      }

      if (selectedParticipant.cancelled_historical_final_only
          && String(programId) !== ACTIVA_T_JOVEN_PROGRAM_ID) {
        showNotice("warning", "La Final histórica cancelada debe repetirse en el programa Activa-T Joven.", elements.finalRegistrationNotice);
        return;
      }

      const reverseInitial = reverseInitialForFinal(
        selectedParticipant, selectedSession, programId
      );
      if (!selectedParticipant.normal_final_eligible && !reverseInitial) {
        showNotice("warning",
          "Solo se admite la Final anticipada si consta una Inicial futura, confirmada y sincronizada en Activa-T Joven, del mismo programa.",
          elements.finalRegistrationNotice);
        return;
      }
      if (reverseInitial && !elements.finalReverseOrderConfirmed.checked) {
        showNotice("warning",
          "Debes confirmar expresamente que la sesión final se celebrará antes de la inicial.",
          elements.finalRegistrationNotice);
        return;
      }

      elements.submitFinalRegistration.disabled =
        true;

      try {
        const previousParticipantCount =
          registrationsForSession(
            sessionId
          ).length;

        const { error } =
          await municipalRpc(
            "register_final",
            {
              p_participant_id:
                participantId,

              p_session_id:
                sessionId,

              p_program_id:
                programId,
            }
          );

        if (error) {
          throw new Error(
            error.message
          );
        }

        closeFinalDialog();

        await loadRegistrations();
        await loadSessions();

        setActiveSection(
          "sessionsSection"
        );

        const linkShown =
          revealSessionLinkAfterRegistration(
            sessionId
          );

        showNotice(
          "success",
          linkShown
            ? "La persona ha quedado inscrita en la sesión final. El enlace de la sesión se muestra debajo y está listo para copiar."
            : "La persona ha quedado inscrita en la sesión final.",
        );

        openRegistrationSuccessDialog(
          sessionId,
          "Final",
          participantId,
        );

        void refreshSessionParticipantsAfterRegistration(
          sessionId,
          previousParticipantCount,
        );

        if (linkShown) {
          window.setTimeout(
            () =>
              revealSessionLinkAfterRegistration(
                sessionId
              ),
            80,
          );
        }
      } catch (error) {
        const message =
          String(
            error?.message
            || "No se pudo completar la inscripción final."
          );

        const friendly =
          message.includes(
            "capacidad ordinaria"
          )
            ? "La sesión está completa. No se pueden realizar nuevas inscripciones."
            : (
                message.includes(
                  "session_registrations_one_active_phase"
                )
                || message.includes(
                  "duplicate key"
                )
              )
              ? "Esta persona ya tiene una inscripción activa en una sesión final. Pulsa Actualizar para refrescar la lista."
              : message;

        showNotice(
          "error",
          friendly,
          elements.finalRegistrationNotice
        );
      } finally {
        elements.submitFinalRegistration.disabled =
          false;

        elements.submitFinalRegistration.textContent =
          "Inscribir en sesión final";
      }

      return;
    }


    /*
     * ========================================================
     * TEMPORAL HISTÓRICO 2026
     * PERSONA NUEVA DIRECTAMENTE EN FINAL
     * ========================================================
     */

    const firstName =
      normalizePersonText(
        elements.finalHistoricalFirstName.value
      );

    const firstSurname =
      normalizePersonText(
        elements.finalHistoricalFirstSurname.value
      );

    const secondSurname =
      normalizePersonText(
        elements.finalHistoricalSecondSurname.value
      );

    const documentType =
      elements.finalHistoricalDocumentType.value;

    const documentNumber =
      normalizeDocument(
        elements.finalHistoricalDocumentNumber.value
      );

    if (
      !firstName
      || !firstSurname
    ) {
      showNotice(
        "warning",
        "Completa el nombre y el primer apellido.",
        elements.finalRegistrationNotice
      );

      return;
    }

    if (
      !validateDocument(
        documentType,
        documentNumber
      )
    ) {
      showNotice(
        "warning",
        `El ${documentType} no tiene un formato o letra de control válidos.`,
        elements.finalRegistrationNotice
      );

      return;
    }

    if (
      !elements
        .finalHistoricalInformationConfirmed
        .checked
    ) {
      showNotice(
        "warning",
        "Debes confirmar que se ha facilitado la información sobre protección de datos.",
        elements.finalRegistrationNotice
      );

      return;
    }

    if (!activeEncryptionKey) {
      showNotice(
        "error",
        "No se puede preparar esta operación de forma segura en este momento.",
        elements.finalRegistrationNotice
      );

      return;
    }


    elements.submitFinalRegistration.disabled =
      true;

    elements.submitFinalRegistration.textContent =
      "Preparando inscripción…";


    try {
      const previousParticipantCount =
        registrationsForSession(
          sessionId
        ).length;

      const identity = {
        first_name:
          firstName,

        first_surname:
          firstSurname,

        second_surname:
          secondSurname,

        document_type:
          documentType,

        document_number:
          documentNumber,
      };

      const context = {
        municipality_id:
          currentProfile.municipality.id,

        session_id:
          sessionId,

        created_by:
          currentUser.id,
      };

      // La clave se reserva ANTES de llamar a Supabase. Si la conexión se
      // interrumpe tras el COMMIT, reintentar reutiliza el mismo request_id.
      const operation = await historicalFinalOperation(
        identity, sessionId, programId
      );

      let newParticipantId = operation.record.participantId;
      let registrationId = operation.record.registrationId;

      if (!newParticipantId || !registrationId) {
        const encrypted =
          await encryptIdentity(
            identity,
            context,
            activeEncryptionKey.public_key_pem
          );

        elements.submitFinalRegistration.textContent =
          "Registrando…";

        const { data, error } = await municipalRpc(
          "register_historical_final_idempotent",
          {
            p_request_id: operation.record.requestId,
            p_session_id: sessionId,
            p_program_id: programId,
            p_display_name: displayName(
              firstName, firstSurname, secondSurname
            ),
            p_masked_document: maskedDocument(documentNumber),
            p_key_id: activeEncryptionKey.id,
            p_encrypted_key: encrypted.encryptedKey,
            p_iv: encrypted.iv,
            p_ciphertext: encrypted.ciphertext,
            p_contract_start_date: null,
            p_contract_end_date: null,
            p_payload_version: 1,
          }
        );

        if (error) {
          throw new Error(error.message);
        }

        const result = Array.isArray(data) ? data[0] : data;
        newParticipantId = result?.participant_id;
        registrationId = result?.registration_id;
        if (!newParticipantId || !registrationId) {
          // Conservamos request_id: el servidor puede haber confirmado la solicitud.
          throw new Error(
            "No se recibieron los identificadores. Reintenta consultar la misma solicitud; no se creará otra."
          );
        }
        operation.save({ participantId: newParticipantId, registrationId });
      } else {
        elements.submitFinalRegistration.textContent =
          "Consultando solicitud anterior…";
      }

      closeFinalDialog();

      setActiveSection(
        "sessionsSection"
      );

      openRegistrationValidationDialog(
        sessionId
      );

      let validation;

      try {
        validation =
          await waitForInitialRegistrationValidation(
            registrationId,
            newParticipantId,
          );

        validation =
          await resolveInitialIdentityChoice({
            validation,
            registrationId,
            participantId:
              newParticipantId,
            sessionId,
            enteredIdentityName:
              [
                firstName,
                firstSurname,
                secondSurname,
              ].join(" "),
          });

        await loadRegistrations();
        await loadSessions();
      } catch (validationError) {
        showRegistrationValidationResult(
          "No se pudo comprobar la inscripción",
          validationError instanceof Error
            ? validationError.message
            : "No se pudo comprobar el resultado de la validación.",
        );

        return;
      }

      if (
        validation.state
        === "accepted"
      ) {
        const linkShown =
          revealSessionLinkAfterRegistration(
            sessionId
          );

        showNotice(
          "success",
          linkShown
            ? "La persona ha quedado inscrita en la sesión final. El enlace de la sesión se muestra debajo y está listo para copiar."
            : "La persona ha quedado inscrita en la sesión final.",
        );

        openRegistrationSuccessDialog(
          sessionId,
          "Final",
        );

        void refreshSessionParticipantsAfterRegistration(
          sessionId,
          previousParticipantCount,
        );

        if (linkShown) {
          window.setTimeout(
            () =>
              revealSessionLinkAfterRegistration(
                sessionId
              ),
            80,
          );
        }
      } else if (
        validation.state
        === "rejected"
      ) {
        showRegistrationValidationResult(
          "No se ha realizado la inscripción",
          validation.message,
        );
      } else if (
        validation.state
        === "cancelled"
      ) {
        showRegistrationValidationResult(
          "Inscripción cancelada",
          validation.message,
        );
      } else if (
        validation.state
        === "error"
      ) {
        showRegistrationValidationResult(
          "La inscripción requiere revisión",
          `${validation.message} No repitas el alta: consulta esta solicitud o contacta con el SAE.`,
        );
      } else {
        showRegistrationValidationResult(
          "La validación continúa",
          "La solicitud sigue pendiente de validación por el servidor SAE. Puedes cerrar esta ventana y pulsar Actualizar más adelante para consultar el resultado.",
        );
      }
    } catch (error) {
      const message =
        String(
          error?.message
          || "No se pudo completar la inscripción final."
        );

      const friendly =
        message.includes(
          "capacidad ordinaria"
        )
          ? "La sesión está completa. No se pueden realizar nuevas inscripciones."
          : (
              message.includes(
                "session_registrations_one_active_phase"
              )
              || message.includes(
                "duplicate key"
              )
            )
            ? "Esta persona ya tiene una inscripción activa en una sesión final."
            : message;

      showNotice(
        "error",
        friendly,
        elements.finalRegistrationNotice
      );
    } finally {
      elements.submitFinalRegistration.disabled =
        false;

      elements.submitFinalRegistration.textContent =
        "Inscribir en sesión final";
    }
  }


  function closeChangeSessionDialog() {
    registrationToChange = null;
    elements.changeSessionForm.reset();
    clearNotice(elements.changeSessionNotice);
    elements.changeSessionDialog.close();
  }

  function changeSessionCandidates(registration) {
    const participantId = registration?.participant?.id;
    const currentSessionId = registration?.session?.id;

    return sessions.filter((session) => {
      if (!session.registration_open || Number(session.regular_available ?? 0) < 1) return false;
      if (sessionHasStarted(session)) return false;
      if (session.session_type !== registration.phase) return false;
      if (session.id === currentSessionId) return false;

      /*
       * Una inscripción solo puede trasladarse a una sesión
       * incluida dentro del periodo contractual.
       *
       * Los históricos sin fechas siguen permitidos.
       */
      if (
        !participantFitsSessionContract(
          registration.participant,
          session
        )
      ) return false;

      const alreadyUsed = registrations.some((item) =>
        item.participant?.id === participantId
        && item.session?.id === session.id
      );

      return !alreadyUsed;
    });
  }

  function openChangeSessionDialog(registrationId) {
    const registration = registrations.find((item) => item.id === registrationId);
    if (!registration) return;

    if (!["pending", "confirmed"].includes(registration.status)) {
      showNotice("warning", "Esta inscripción no puede cambiarse mientras tenga ese estado.");
      return;
    }
    if (registration.sync_status === "processing") {
      showNotice("warning", "La inscripción se está sincronizando. Pulsa Actualizar dentro de unos segundos.");
      return;
    }
    if (!registration.session || sessionHasStarted(registration.session)) {
      showNotice(
        "warning",
        "No se puede cambiar una inscripción una vez alcanzada la hora de inicio de la sesión.",
      );
      return;
    }

    registrationToChange = registration;
    const participant = registration.participant ?? {};
    const candidates = changeSessionCandidates(registration);

    elements.changeRegistrationId.value = registration.id;
    elements.changeParticipantSummary.textContent =
      `${participant.display_name || "Persona"} · ${participant.masked_document || "Documento protegido"}`;
    elements.changeProgramSummary.textContent = registration.program_name_snapshot || "Sin programa";
    elements.changeCurrentSessionSummary.textContent =
      `${registration.session.title} · ${formatDate(registration.session.session_date)} · ${formatTime(registration.session.start_time)}`;

    if (candidates.length === 0) {
      elements.changeTargetSession.innerHTML = '<option value="">No hay otra sesión disponible</option>';
      elements.changeTargetSession.disabled = true;
      elements.confirmChangeSession.disabled = true;
      showNotice(
        "warning",
        "No hay otra sesión del mismo tipo, abierta y con plazas disponibles para esta persona.",
        elements.changeSessionNotice,
      );
    } else {
      elements.changeTargetSession.disabled = false;
      elements.confirmChangeSession.disabled = false;
      elements.changeTargetSession.innerHTML =
        '<option value="">Selecciona la nueva sesión</option>'
        + candidates.map((session) => `
          <option value="${session.id}">
            ${escapeHtml(session.title)} · ${escapeHtml(formatDate(session.session_date))} · ${escapeHtml(formatTime(session.start_time))} · ${Number(session.regular_available ?? 0)} plazas
          </option>
        `).join("");
    }

    elements.changeSessionDialog.showModal();
  }

  async function handleChangeSession(event) {
    event.preventDefault();
    clearNotice(elements.changeSessionNotice);

    if (!registrationToChange) {
      showNotice("error", "No se ha localizado la inscripción que quieres trasladar.", elements.changeSessionNotice);
      return;
    }

    const targetSessionId = elements.changeTargetSession.value;
    if (!targetSessionId) {
      showNotice(
        "warning",
        "Selecciona la nueva sesión.",
        elements.changeSessionNotice,
      );
      return;
    }

    const targetSession = sessions.find(
      (session) =>
        String(session.id) === String(targetSessionId),
    );

    if (!targetSession || sessionHasStarted(targetSession)) {
      showNotice(
        "warning",
        "La sesión de destino ya ha comenzado y no admite nuevas inscripciones.",
        elements.changeSessionNotice,
      );
      renderSessions();
      return;
    }

    elements.confirmChangeSession.disabled = true;
    elements.confirmChangeSession.textContent = "Cambiando…";

    try {
      const { data, error } = await municipalRpc("change_registration_session", {
        p_registration_id: registrationToChange.id,
        p_new_session_id: targetSessionId,
      });
      if (error) throw new Error(error.message);
      if (!data) throw new Error("No se pudo crear la nueva inscripción.");

      closeChangeSessionDialog();
      await loadRegistrations();
      await loadSessions();
      setActiveSection("registrationsSection");
      showNotice(
        "success",
        "Cambio realizado. La plaza anterior se ha liberado y la persona ha quedado inscrita en la nueva sesión.",
      );
    } catch (error) {
      showNotice(
        "error",
        error.message || "No se pudo realizar el cambio de sesión.",
        elements.changeSessionNotice,
      );
    } finally {
      elements.confirmChangeSession.disabled = false;
      elements.confirmChangeSession.textContent = "Confirmar cambio de sesión";
    }
  }

  function openCancelDialog(registrationId) {
    registrationToCancel = registrations.find((item) => item.id === registrationId) ?? null;
    if (!registrationToCancel) return;

    const participant = registrationToCancel.participant ?? {};
    const session = registrationToCancel.session ?? {};


    elements.cancelDialogText.textContent = `Se cancelará la inscripción de ${participant.display_name || "la persona"} en “${session.title || "la sesión"}”. Si ya se ha registrado su asistencia, quedará anulada. Si existe un Anexo I afectado, deberá generar y descargar uno nuevo y, cuando proceda, firmarlo y presentarlo nuevamente.`;
    elements.cancelDialog.showModal();
  }

  function closeCancelDialog() {
    registrationToCancel = null;
    elements.cancelDialog.close();
  }

  async function confirmCancellation() {
    if (!registrationToCancel) return;


    elements.confirmCancelButton.disabled = true;
    try {
      const { data, error } = await municipalRpc("cancel_registration", { p_registration_id: registrationToCancel.id });
      if (error) throw new Error(error.message);
      if (!data) throw new Error("La inscripción ya no estaba disponible para cancelar.");
      closeCancelDialog();
      await loadRegistrations();
      await loadSessions();
      await loadDocuments();
      showNotice("success", "La inscripción se ha cancelado. Si existía un Anexo I afectado, deberá generar y descargar uno nuevo cuando proceda.");
    } catch (error) {
      closeCancelDialog();
      showNotice("error", error.message || "No se pudo cancelar la inscripción.");
    } finally {
      elements.confirmCancelButton.disabled = false;
    }
  }

  // =========================================================
  // MODO SOPORTE
  //
  // Solo se activa si:
  // 1. existe un token generado por la aplicación interna;
  // 2. el usuario está realmente autenticado;
  // 3. Supabase confirma que el token corresponde a ese UUID.
  //
  // El token real solo permanece en sessionStorage de esta pestaña.
  // =========================================================

  const SUPPORT_TOKEN_SESSION_KEY =
    "incentivos_empleo_support_token";

  let supportModeActive = false;
  let supportModeData = null;


  function readSupportTokenFromUrl() {
    try {
      const url =
        new URL(window.location.href);

      const requestedSupportMode =
        url.searchParams.get("modo_soporte") === "1";

      const token =
        String(
          url.searchParams.get("support_token") || ""
        ).trim();

      if (
        requestedSupportMode
        && token
      ) {
        sessionStorage.setItem(
          SUPPORT_TOKEN_SESSION_KEY,
          token
        );

        /*
         * Quitamos inmediatamente el token de la barra
         * de direcciones, conservando el hash de Supabase.
         */
        url.searchParams.delete(
          "support_token"
        );

        url.searchParams.delete(
          "modo_soporte"
        );

        window.history.replaceState(
          {},
          document.title,
          url.pathname
            + url.search
            + url.hash
        );

        return token;
      }
    } catch (_) {
      // Sin acción.
    }

    return "";
  }


  function getStoredSupportToken() {
    try {
      return String(
        sessionStorage.getItem(
          SUPPORT_TOKEN_SESSION_KEY
        ) || ""
      ).trim();

    } catch (_) {
      return "";
    }
  }


  function removeSupportBanner() {
    const banner =
      document.getElementById(
        "supportModeBanner"
      );

    if (banner) {
      banner.remove();
    }

    document.body.classList.remove(
      "support-mode-active"
    );
  }


  function clearSupportMode() {
    supportModeActive = false;
    supportModeData = null;

    try {
      sessionStorage.removeItem(
        SUPPORT_TOKEN_SESSION_KEY
      );
    } catch (_) {}

    removeSupportBanner();
  }


  function renderSupportBanner() {
    removeSupportBanner();

    if (!supportModeActive) {
      return;
    }

    const banner =
      document.createElement("div");

    banner.id =
      "supportModeBanner";

    banner.setAttribute(
      "role",
      "status"
    );

    banner.style.cssText = [
      "position:fixed",
      "top:0",
      "left:0",
      "right:0",
      "z-index:99999",
      "box-sizing:border-box",
      "padding:11px 18px",
      "background:#7c2d12",
      "color:#fff",
      "font-family:system-ui,sans-serif",
      "font-size:14px",
      "font-weight:600",
      "text-align:center",
      "box-shadow:0 2px 10px rgba(0,0,0,.25)"
    ].join(";");

    const actor =
      supportModeData?.actor_name
      || supportModeData?.actor_email
      || "personal del SAE";

    const municipalUser =
      currentProfile?.email
      || currentUser?.email
      || "usuario municipal";

    banner.textContent =
      "MODO SOPORTE · "
      + actor
      + " está utilizando realmente la cuenta "
      + municipalUser
      + ". Las actuaciones realizadas tendrán efecto real.";

    document.body.prepend(
      banner
    );

    document.body.classList.add(
      "support-mode-active"
    );

    /*
     * Dejamos espacio para que la banda no tape
     * la cabecera del portal.
     */
    if (
      !document.getElementById(
        "supportModeBannerStyle"
      )
    ) {
      const style =
        document.createElement("style");

      style.id =
        "supportModeBannerStyle";

      style.textContent = `
        body.support-mode-active {
          padding-top: 48px !important;
        }
      `;

      document.head.appendChild(
        style
      );
    }
  }


  async function validateSupportMode() {
    supportModeActive = false;
    supportModeData = null;

    const token =
      readSupportTokenFromUrl()
      || getStoredSupportToken();

    if (!token) {
      removeSupportBanner();
      return false;
    }

    try {
      const {
        data,
        error
      } = await client.rpc(
        "validate_support_impersonation",
        {
          p_token: token
        }
      );

      if (
        error
        || !data
        || data.ok !== true
      ) {
        clearSupportMode();
        return false;
      }

      supportModeActive = true;
      supportModeData = data;

      renderSupportBanner();

      return true;

    } catch (_) {
      clearSupportMode();
      return false;
    }
  }


  async function enterPortal(user) {
    clearNotice();
    currentUser = user;
    setPortalVisible(true);
    setActiveSection("dashboardSection");
    try {
      await loadProfile();

      const isSupportSession =
        await validateSupportMode();

      if (
        currentProfile?.must_change_password
        && !isSupportSession
      ) {
        setPortalVisible(false);
        openInitialPasswordChangeDialog();
        return;
      }

      await loadEncryptionKey();
      await reloadPortalData();
      maybeShowMunicipalNotices();
    } catch (error) {
      setPortalVisible(false);
      showNotice("error", error instanceof Error ? error.message : "No se pudo abrir el portal.");
    }
  }

  function clearInitialPasswordChangeNotice() {
    const notice = elements.initialPasswordChangeNotice;

    if (!notice) return;

    notice.hidden = true;
    notice.textContent = "";
    notice.className = "notice";
  }

  function showInitialPasswordChangeNotice(type, message) {
    const notice = elements.initialPasswordChangeNotice;

    if (!notice) return;

    notice.className = `notice ${type}`;
    notice.textContent = message;
    notice.hidden = false;
  }

  function setInitialPasswordChangeBusy(isBusy) {
    if (elements.newPassword) {
      elements.newPassword.disabled = isBusy;
    }

    if (elements.confirmNewPassword) {
      elements.confirmNewPassword.disabled = isBusy;
    }

    if (elements.initialPasswordChangeSubmit) {
      elements.initialPasswordChangeSubmit.disabled = isBusy;
      elements.initialPasswordChangeSubmit.textContent =
        isBusy
          ? "Guardando…"
          : "Guardar nueva contraseña";
    }

    if (elements.initialPasswordChangeLogout) {
      elements.initialPasswordChangeLogout.disabled = isBusy;
    }
  }

  function openInitialPasswordChangeDialog() {
    clearInitialPasswordChangeNotice();

    if (elements.newPassword) {
      elements.newPassword.value = "";
    }

    if (elements.confirmNewPassword) {
      elements.confirmNewPassword.value = "";
    }

    if (
      elements.initialPasswordChangeDialog
      && !elements.initialPasswordChangeDialog.open
    ) {
      elements.initialPasswordChangeDialog.showModal();
    }

    window.setTimeout(() => {
      elements.newPassword?.focus();
    }, 0);
  }

  async function handleInitialPasswordChange(event) {
    event.preventDefault();

    clearInitialPasswordChangeNotice();

    const newPassword =
      elements.newPassword?.value || "";

    const confirmation =
      elements.confirmNewPassword?.value || "";

    if (newPassword.length < 12) {
      showInitialPasswordChangeNotice(
        "warning",
        "La nueva contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (
      !/[a-z]/.test(newPassword)
      || !/[A-Z]/.test(newPassword)
      || !/[0-9]/.test(newPassword)
      || !/[^A-Za-z0-9]/.test(newPassword)
    ) {
      showInitialPasswordChangeNotice(
        "warning",
        "Incluye al menos una mayúscula, una minúscula, un número y un símbolo."
      );
      return;
    }

    if (newPassword !== confirmation) {
      showInitialPasswordChangeNotice(
        "warning",
        "Las dos contraseñas no coinciden."
      );
      return;
    }

    setInitialPasswordChangeBusy(true);

    try {
      const {
        error: passwordError
      } = await client.auth.updateUser({
        password: newPassword
      });

      if (passwordError) {
        if (
          passwordError.code === "same_password"
          || /same password/i.test(passwordError.message || "")
        ) {
          throw new Error(
            "La nueva contraseña debe ser distinta de la contraseña inicial."
          );
        }

        throw new Error(
          passwordError.message
          || "No se pudo cambiar la contraseña."
        );
      }

      const {
        data: completed,
        error: completeError
      } = await client.rpc(
        "complete_initial_password_change"
      );

      if (completeError) {
        throw new Error(
          "La contraseña se ha cambiado, pero no se pudo completar la activación. "
          + "Cierra sesión y vuelve a entrar con la nueva contraseña."
        );
      }

      if (!completed) {
        throw new Error(
          "No se pudo confirmar el cambio de contraseña."
        );
      }

      if (currentProfile) {
        currentProfile.must_change_password = false;
      }

      elements.newPassword.value = "";
      elements.confirmNewPassword.value = "";

      if (elements.initialPasswordChangeDialog?.open) {
        elements.initialPasswordChangeDialog.close();
      }

      await enterPortal(currentUser);

      showNotice(
        "success",
        "Contraseña actualizada correctamente. Ya puedes utilizar el portal."
      );

    } catch (error) {
      showInitialPasswordChangeNotice(
        "error",
        error instanceof Error
          ? error.message
          : "No se pudo cambiar la contraseña."
      );

    } finally {
      setInitialPasswordChangeBusy(false);
    }
  }

  async function handleInitialPasswordChangeLogout() {
    clearInitialPasswordChangeNotice();

    if (elements.initialPasswordChangeLogout) {
      elements.initialPasswordChangeLogout.disabled = true;
    }

    try {
      const { error } = await client.auth.signOut();

      if (error) throw error;

      currentUser = null;
      currentProfile = null;
      availableMunicipalities = [];

      if (elements.initialPasswordChangeDialog?.open) {
        elements.initialPasswordChangeDialog.close();
      }

      setPortalVisible(false);

      showNotice(
        "success",
        "La sesión se ha cerrado correctamente."
      );

    } catch (error) {
      showInitialPasswordChangeNotice(
        "error",
        `No se pudo cerrar la sesión: ${error.message}`
      );

    } finally {
      if (elements.initialPasswordChangeLogout) {
        elements.initialPasswordChangeLogout.disabled = false;
      }
    }
  }

  function clearPasswordResetRequestNotice() {
    const notice = elements.passwordResetRequestNotice;

    if (!notice) return;

    notice.hidden = true;
    notice.textContent = "";
    notice.className = "notice";
  }

  function showPasswordResetRequestNotice(type, message) {
    const notice = elements.passwordResetRequestNotice;

    if (!notice) return;

    notice.className = `notice ${type}`;
    notice.textContent = message;
    notice.hidden = false;
  }

  function setPasswordResetRequestBusy(isBusy) {
    if (elements.passwordResetRequestEmail) {
      elements.passwordResetRequestEmail.disabled = isBusy;
    }

    if (elements.passwordResetRequestSubmit) {
      elements.passwordResetRequestSubmit.disabled = isBusy;
      elements.passwordResetRequestSubmit.textContent =
        isBusy ? "Enviando solicitud…" : "Solicitar restablecimiento";
    }

    if (elements.closePasswordResetRequestDialog) {
      elements.closePasswordResetRequestDialog.disabled = isBusy;
    }
  }

  function openPasswordResetRequestDialog() {
    clearPasswordResetRequestNotice();

    if (elements.passwordResetRequestEmail) {
      elements.passwordResetRequestEmail.value = "";
      elements.passwordResetRequestEmail.disabled = false;
    }

    if (elements.passwordResetRequestSubmit) {
      elements.passwordResetRequestSubmit.disabled = false;
      elements.passwordResetRequestSubmit.textContent =
        "Solicitar restablecimiento";
    }

    if (
      elements.passwordResetRequestDialog
      && !elements.passwordResetRequestDialog.open
    ) {
      elements.passwordResetRequestDialog.showModal();
    }

    window.setTimeout(() => {
      elements.passwordResetRequestEmail?.focus();
    }, 0);
  }

  function closePasswordResetRequestDialog() {
    if (elements.passwordResetRequestDialog?.open) {
      elements.passwordResetRequestDialog.close();
    }

    clearPasswordResetRequestNotice();

    if (elements.passwordResetRequestEmail) {
      elements.passwordResetRequestEmail.value = "";
    }
  }

  async function handlePasswordResetRequest(event) {
    event.preventDefault();

    clearPasswordResetRequestNotice();

    const email =
      (elements.passwordResetRequestEmail?.value || "")
        .trim()
        .toLowerCase();

    if (
      !email
      || email.length > 320
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      showPasswordResetRequestNotice(
        "warning",
        "Introduce un correo electrónico válido."
      );
      return;
    }

    setPasswordResetRequestBusy(true);

    try {
      const { error } = await client.rpc(
        "request_password_reset",
        {
          p_email: email
        }
      );

      if (error) {
        throw new Error(
          "No se ha podido registrar la solicitud. Inténtalo de nuevo más tarde."
        );
      }

      /*
       * IMPORTANTE:
       * El mensaje es siempre el mismo exista o no exista la cuenta.
       * Así evitamos revelar qué correos están dados de alta.
       */
      showPasswordResetRequestNotice(
        "success",
        "Solicitud recibida. Si el correo corresponde a un usuario autorizado, "
        + "la Dirección Provincial tramitará el restablecimiento y facilitará "
        + "una contraseña temporal."
      );

      if (elements.passwordResetRequestEmail) {
        elements.passwordResetRequestEmail.disabled = true;
      }

      if (elements.passwordResetRequestSubmit) {
        elements.passwordResetRequestSubmit.disabled = true;
        elements.passwordResetRequestSubmit.textContent =
          "Solicitud registrada";
      }

      if (elements.closePasswordResetRequestDialog) {
        elements.closePasswordResetRequestDialog.disabled = false;
      }

    } catch (error) {
      showPasswordResetRequestNotice(
        "error",
        error instanceof Error
          ? error.message
          : "No se ha podido registrar la solicitud."
      );

    } finally {
      if (
        elements.passwordResetRequestSubmit
        && elements.passwordResetRequestSubmit.textContent !==
          "Solicitud registrada"
      ) {
        setPasswordResetRequestBusy(false);
      }
    }
  }

  function clearChangePasswordNotice() {
    const notice = elements.changePasswordNotice;

    if (!notice) return;

    notice.hidden = true;
    notice.textContent = "";
    notice.className = "notice";
  }

  function showChangePasswordNotice(type, message) {
    const notice = elements.changePasswordNotice;

    if (!notice) return;

    notice.className = `notice ${type}`;
    notice.textContent = message;
    notice.hidden = false;
  }

  function setChangePasswordBusy(isBusy) {
    if (elements.currentPassword) {
      elements.currentPassword.disabled = isBusy;
    }

    if (elements.voluntaryNewPassword) {
      elements.voluntaryNewPassword.disabled = isBusy;
    }

    if (elements.voluntaryConfirmPassword) {
      elements.voluntaryConfirmPassword.disabled = isBusy;
    }

    if (elements.submitChangePassword) {
      elements.submitChangePassword.disabled = isBusy;
      elements.submitChangePassword.textContent =
        isBusy ? "Guardando…" : "Cambiar contraseña";
    }

    if (elements.closeChangePasswordDialog) {
      elements.closeChangePasswordDialog.disabled = isBusy;
    }
  }

  function openChangePasswordDialog() {
    clearChangePasswordNotice();

    elements.currentPassword.value = "";
    elements.voluntaryNewPassword.value = "";
    elements.voluntaryConfirmPassword.value = "";

    if (
      elements.changePasswordDialog
      && !elements.changePasswordDialog.open
    ) {
      elements.changePasswordDialog.showModal();
    }

    window.setTimeout(() => {
      elements.currentPassword?.focus();
    }, 0);
  }

  function closeVoluntaryChangePasswordDialog() {
    if (elements.changePasswordDialog?.open) {
      elements.changePasswordDialog.close();
    }

    clearChangePasswordNotice();

    if (elements.currentPassword) {
      elements.currentPassword.value = "";
    }

    if (elements.voluntaryNewPassword) {
      elements.voluntaryNewPassword.value = "";
    }

    if (elements.voluntaryConfirmPassword) {
      elements.voluntaryConfirmPassword.value = "";
    }
  }

  async function handleVoluntaryPasswordChange(event) {
    event.preventDefault();

    clearChangePasswordNotice();

    const currentPassword =
      elements.currentPassword?.value || "";

    const newPassword =
      elements.voluntaryNewPassword?.value || "";

    const confirmation =
      elements.voluntaryConfirmPassword?.value || "";

    if (!currentPassword) {
      showChangePasswordNotice(
        "warning",
        "Introduce tu contraseña actual."
      );
      return;
    }

    if (newPassword.length < 12) {
      showChangePasswordNotice(
        "warning",
        "La nueva contraseña debe tener al menos 12 caracteres."
      );
      return;
    }

    if (
      !/[a-z]/.test(newPassword)
      || !/[A-Z]/.test(newPassword)
      || !/[0-9]/.test(newPassword)
      || !/[^A-Za-z0-9]/.test(newPassword)
    ) {
      showChangePasswordNotice(
        "warning",
        "Incluye al menos una mayúscula, una minúscula, un número y un símbolo."
      );
      return;
    }

    if (newPassword !== confirmation) {
      showChangePasswordNotice(
        "warning",
        "Las dos contraseñas nuevas no coinciden."
      );
      return;
    }

    if (currentPassword === newPassword) {
      showChangePasswordNotice(
        "warning",
        "La nueva contraseña debe ser distinta de la contraseña actual."
      );
      return;
    }

    const email =
      currentUser?.email
      || currentProfile?.email;

    if (!email) {
      showChangePasswordNotice(
        "error",
        "No se ha podido identificar el correo del usuario."
      );
      return;
    }

    setChangePasswordBusy(true);

    try {
      /*
       * Verificamos expresamente que conoce la contraseña actual.
       */
      const {
        data: verificationData,
        error: verificationError
      } = await client.auth.signInWithPassword({
        email,
        password: currentPassword
      });

      if (verificationError || !verificationData?.user) {
        throw new Error(
          "La contraseña actual no es correcta."
        );
      }

      /*
       * La sesión sigue correspondiendo al mismo usuario.
       */
      if (
        currentUser?.id
        && verificationData.user.id !== currentUser.id
      ) {
        throw new Error(
          "No se ha podido verificar la identidad del usuario."
        );
      }

      const {
        data: updateData,
        error: updateError
      } = await client.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        if (
          updateError.code === "same_password"
          || /same password/i.test(updateError.message || "")
        ) {
          throw new Error(
            "La nueva contraseña debe ser distinta de la contraseña actual."
          );
        }

        throw new Error(
          updateError.message
          || "No se pudo cambiar la contraseña."
        );
      }

      if (!updateData?.user) {
        throw new Error(
          "No se pudo confirmar el cambio de contraseña."
        );
      }

      closeVoluntaryChangePasswordDialog();

      showNotice(
        "success",
        "Contraseña cambiada correctamente."
      );

    } catch (error) {
      showChangePasswordNotice(
        "error",
        error instanceof Error
          ? error.message
          : "No se pudo cambiar la contraseña."
      );

    } finally {
      setChangePasswordBusy(false);
    }
  }

  async function restoreSession() {
    const { data, error } = await client.auth.getSession();
    if (error) {
      showNotice("error", `No se pudo recuperar la sesión: ${error.message}`);
      return;
    }
    const user = data.session?.user;
    if (user) await enterPortal(user);
    else setPortalVisible(false);
  }

  async function handleLogin(event) {
    event.preventDefault();

    if (!municipalPortalIsOpen()) {
      enforceMunicipalBusinessHoursUi();
      return;
    }

    clearNotice();
    const email = elements.email.value.trim().toLowerCase();
    const password = elements.password.value;
    if (!email || !password) {
      showNotice("warning", "Introduce el correo y la contraseña.");
      return;
    }
    setLoginBusy(true);
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw new Error("No se ha podido iniciar sesión. Revisa las credenciales.");
      if (!data.user) throw new Error("Supabase no devolvió un usuario autenticado.");
      elements.password.value = "";
      await enterPortal(data.user);
    } catch (error) {
      showNotice("error", error instanceof Error ? error.message : "No se pudo iniciar sesión.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    clearNotice();
    elements.logoutButton.disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      clearSupportMode();
      currentUser = null;
      currentProfile = null;
      elements.password.value = "";
      setPortalVisible(false);
      showNotice("success", "La sesión se ha cerrado correctamente.");
    } catch (error) {
      showNotice("error", `No se pudo cerrar la sesión: ${error.message}`);
    } finally {
      elements.logoutButton.disabled = false;
    }
  }

  function bindEvents() {
    elements.loginForm.addEventListener("submit", handleLogin);
    elements.logoutButton.addEventListener("click", handleLogout);

    elements.forgotPasswordButton
      ?.addEventListener("click", openPasswordResetRequestDialog);

    elements.passwordResetRequestForm
      ?.addEventListener("submit", handlePasswordResetRequest);

    elements.closePasswordResetRequestDialog
      ?.addEventListener("click", closePasswordResetRequestDialog);

    elements.changePasswordButton
      ?.addEventListener("click", openChangePasswordDialog);

    elements.changePasswordForm
      ?.addEventListener("submit", handleVoluntaryPasswordChange);

    elements.closeChangePasswordDialog
      ?.addEventListener("click", closeVoluntaryChangePasswordDialog);

    elements.initialPasswordChangeForm
      ?.addEventListener("submit", handleInitialPasswordChange);

    elements.initialPasswordChangeLogout
      ?.addEventListener("click", handleInitialPasswordChangeLogout);

    elements.initialPasswordChangeDialog
      ?.addEventListener("cancel", (event) => {
        event.preventDefault();
      });

    document
      .getElementById("municipalitySwitcher")
      ?.addEventListener("change", handleMunicipalitySwitch);
    elements.closeMunicipalNoticesDialog?.addEventListener("click", closeMunicipalNoticesDialog);
    elements.acceptMunicipalNotices?.addEventListener("click", acceptMunicipalNotices);
    elements.refreshButton.addEventListener("click", async () => {
      clearNotice();
      try { await loadSessions(); showNotice("success", "La información se ha actualizado."); }
      catch (error) { showNotice("error", `No se pudo actualizar: ${error.message}`); }
    });
    elements.refreshRegistrationsButton.addEventListener("click", async () => {
      clearNotice();
      try { await loadRegistrations(); showNotice("success", "Las inscripciones se han actualizado."); }
      catch (error) { showNotice("error", `No se pudieron actualizar las inscripciones: ${error.message}`); }
    });
    document.querySelectorAll("[data-session-type]").forEach((button) => {
      button.addEventListener("click", () => setSessionType(button.dataset.sessionType));
    });
    elements.sessionSearch?.addEventListener("input", renderSessions);
    elements.sessionDateFromFilter?.addEventListener("change", renderSessions);
    elements.sessionDateToFilter?.addEventListener("change", renderSessions);
    elements.clearSessionFilters?.addEventListener("click", () => {
      if (elements.sessionSearch) elements.sessionSearch.value = "";
      elements.sessionDateFromFilter.value = "";
      elements.sessionDateToFilter.value = "";
      renderSessions();
    });
    document.querySelectorAll("[data-registration-summary-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        registrationSummaryFilter = button.dataset.registrationSummaryFilter || "all";
        elements.registrationStatusFilter.value = "all";
        renderRegistrations();
      });
    });
    elements.participantTrackingSearch?.addEventListener(
      "input",
      renderParticipantTracking,
    );

    elements.refreshParticipantTrackingButton?.addEventListener(
      "click",
      async () => {
        clearNotice();
        elements.refreshParticipantTrackingButton.disabled = true;

        try {
          await loadRegistrations({ silent: true });
          showNotice(
            "success",
            "El seguimiento de participantes se ha actualizado.",
          );
        } catch (error) {
          showNotice(
            "error",
            `No se pudo actualizar el seguimiento: ${error.message}`,
          );
        } finally {
          elements.refreshParticipantTrackingButton.disabled = false;
        }
      },
    );

    elements.participantTrackingList?.addEventListener(
      "click",
      (event) => {
        const button =
          event.target.closest(".js-tracking-annex-action");

        if (!button) return;

        const mode = button.dataset.mode;
        const sessionId = button.dataset.sessionId;

        if (
          !["create", "upload", "download"].includes(mode)
        ) return;

        openDocumentSection(mode);

        if (sessionId) {
          window.setTimeout(() => {
            highlightPortalItem(
              `.document-item[data-session-id="${CSS.escape(sessionId)}"]`,
            );
          }, 0);
        }
      },
    );

    elements.registrationSearch.addEventListener("input", renderRegistrations);
    elements.registrationDateFilter.addEventListener("change", renderRegistrations);
    elements.registrationPhaseFilter.addEventListener("change", renderRegistrations);
    elements.registrationStatusFilter.addEventListener("change", () => {
      registrationSummaryFilter = "all";
      renderRegistrations();
    });
    elements.clearRegistrationFilters.addEventListener("click", () => {
      elements.registrationSearch.value = "";
      elements.registrationDateFilter.value = "";
      elements.registrationPhaseFilter.value = "all";
      elements.registrationStatusFilter.value = "all";
      registrationSummaryFilter = "all";
      renderRegistrations();
    });
    elements.documentQuickFilters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-document-quick-filter]");
      if (!button) return;
      documentQuickFilter = button.dataset.documentQuickFilter || "all";
      renderDocuments();
    });
    elements.documentPhaseFilter.addEventListener("change", renderDocuments);
    elements.documentDateFilter.addEventListener("change", renderDocuments);
    elements.clearDocumentFilters.addEventListener("click", () => {
      documentQuickFilter = "all";
      elements.documentPhaseFilter.value = "all";
      elements.documentDateFilter.value = "";
      renderDocuments();
    });
    elements.refreshDocumentsButton.addEventListener("click", async () => {
      clearNotice();
      try { await loadDocuments(); showNotice("success", "La documentación se ha actualizado."); }
      catch (error) { showNotice("error", `No se pudo actualizar la documentación: ${error.message}`); }
    });
    document.querySelectorAll(".js-dashboard-action").forEach((button) => button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "sessions-hub") { resetSessionTypeSelection(); setActiveSection("sessionsSection"); }
      else if (action === "participant-tracking") {
        renderParticipantTracking();
        setActiveSection("participantTrackingSection");
        window.setTimeout(() => elements.participantTrackingSearch?.focus(), 0);
      }
      else if (action === "participants") { setSessionType("initial"); setActiveSection("sessionsSection"); }
      else if (action === "changes") setActiveSection("registrationsSection");
      else if (action === "incidents") { renderIncidents(); setActiveSection("incidentsSection"); }
      else if (action === "annex-create") openDocumentSection("create");
      else if (action === "annex-upload") openDocumentSection("upload");
      else if (action === "annex-download-pending") {
        openDocumentSection("download");
        documentQuickFilter = "available";
        renderDocuments();
      }
      else if (action === "annex-download") openDocumentSection("download");
    }));
    document.querySelectorAll(".js-back-dashboard").forEach((button) => button.addEventListener("click", openDashboard));
    document.querySelectorAll("[data-incident-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        incidentFilter = button.dataset.incidentFilter || "all";
        renderIncidents();
      });
    });
    elements.incidentsList.addEventListener("click", (event) => {
      const button = event.target.closest(".js-resolve-incident");
      if (button) resolveIncidentNavigation(button);
    });
    elements.refreshIncidentsButton.addEventListener("click", async () => {
      clearNotice();
      elements.refreshIncidentsButton.disabled = true;
      elements.incidentsLoading.hidden = false;
      try { await loadRegistrations({ silent: true }); showNotice("success", "Las incidencias se han actualizado."); }
      catch (error) { showNotice("error", `No se pudieron actualizar las incidencias: ${error.message}`); }
      finally { elements.refreshIncidentsButton.disabled = false; elements.incidentsLoading.hidden = true; }
    });
    elements.sessionsGrid.addEventListener("click", async (event) => {
      const initialButton = event.target.closest(".js-register-initial");
      const finalButton = event.target.closest(".js-register-final");
      const linkButton = event.target.closest(".js-toggle-link");
      const copyButton = event.target.closest(".js-copy-link");
      const materialsButton = event.target.closest(".js-toggle-materials");
      const participantsButton = event.target.closest(".js-toggle-participants");
      const printParticipantsButton = event.target.closest(".js-print-participants");
      const changeButton = event.target.closest(".js-change-session");
      const cancelButton = event.target.closest(".js-cancel-registration");
      if (initialButton) openInitialDialog(initialButton.dataset.sessionId);
      if (finalButton) openFinalDialog(finalButton.dataset.sessionId);
      if (linkButton) {
        const panel = elements.sessionsGrid.querySelector(`[data-session-link-panel="${linkButton.dataset.sessionId}"]`);
        if (panel) {
          panel.hidden = !panel.hidden;
          linkButton.textContent = panel.hidden ? "Ver enlace" : "Ocultar enlace";
        }
      }
      if (materialsButton) {
        const panel = elements.sessionsGrid.querySelector(`[data-session-materials-panel="${materialsButton.dataset.sessionId}"]`);
        if (panel) {
          panel.hidden = !panel.hidden;
          materialsButton.textContent = panel.hidden
            ? `Materiales (${(SESSION_MATERIALS[findSession(materialsButton.dataset.sessionId)?.session_type] || []).length})`
            : "Ocultar materiales";
        }
      }
      if (participantsButton) {
        const panel = elements.sessionsGrid.querySelector(`[data-session-participants-panel="${participantsButton.dataset.sessionId}"]`);
        if (panel) {
          panel.hidden = !panel.hidden;
          participantsButton.textContent = panel.hidden
            ? `Participantes (${registrationsForSession(participantsButton.dataset.sessionId).length})`
            : "Ocultar participantes";
        }
      }
      if (printParticipantsButton && !printParticipantsButton.disabled) {
        printSessionParticipants(printParticipantsButton.dataset.sessionId);
      }
      if (copyButton) {
        const text = copyButton.dataset.link || "";
        if (text) {
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            document.execCommand("copy");
            area.remove();
          }
          const previous = copyButton.textContent;
          copyButton.textContent = "Copiado ✓";
          showPortalToast("✓ Enlace copiado al portapapeles.");
          setTimeout(() => { copyButton.textContent = previous; }, 1400);
        }
      }
      if (changeButton && !changeButton.disabled) openChangeSessionDialog(changeButton.dataset.registrationId);
      if (cancelButton && !cancelButton.disabled) openCancelDialog(cancelButton.dataset.registrationId);
    });
    elements.registrationsList.addEventListener("click", (event) => {
      const changeButton = event.target.closest(".js-change-session");
      const cancelButton = event.target.closest(".js-cancel-registration");
      if (changeButton && !changeButton.disabled) openChangeSessionDialog(changeButton.dataset.registrationId);
      if (cancelButton && !cancelButton.disabled) openCancelDialog(cancelButton.dataset.registrationId);
    });
    elements.participantTrackingList?.addEventListener(
      "click",
      (event) => {
        const editButton =
          event.target.closest(".js-edit-contract-dates");

        const terminationButton =
          event.target.closest(".js-terminate-contract");

        if (editButton && !editButton.disabled) {
          openContractEditDialog(
            editButton.dataset.participantId
          );
          return;
        }

        if (
          terminationButton
          && !terminationButton.disabled
        ) {
          openContractTerminationDialog(
            terminationButton.dataset.participantId
          );
        }
      }
    );

    elements.documentsList.addEventListener("click", (event) => {
      const uploadButton = event.target.closest(".js-upload-document");
      const generateButton = event.target.closest(".js-generate-annex");
      const downloadButton = event.target.closest(".js-download-generated");
      const prepareSignedButton = event.target.closest(".js-prepare-annex-document-download");
      const signedDownloadButton = event.target.closest(".js-download-annex-document");
      if (uploadButton && !uploadButton.disabled) openDocumentUploadDialog(uploadButton.dataset.sessionId);
      if (generateButton && !generateButton.disabled) openAnnexGenerationDialog(generateButton.dataset.sessionId);
      if (downloadButton && !downloadButton.disabled) void downloadGeneratedAnnex(downloadButton.dataset.requestId);
      if (prepareSignedButton && !prepareSignedButton.disabled) void prepareAnnexDocumentDownload(prepareSignedButton.dataset.documentId, prepareSignedButton.dataset.sessionId, prepareSignedButton.dataset.variant);
      if (signedDownloadButton && !signedDownloadButton.disabled) void downloadAnnexDocument(signedDownloadButton.dataset.requestId);
    });
    [elements.firstName, elements.firstSurname, elements.secondSurname, elements.documentNumber].forEach((input) => input.addEventListener("input", updateSafePreview));
    elements.documentType.addEventListener("change", updateSafePreview);
    elements.pendingContractFinal?.addEventListener(
      "click",
      openPendingContractFinalDialog
    );

    elements.closePendingContractFinalDialog?.addEventListener(
      "click",
      closePendingContractFinalDialog
    );

    elements.closePendingContractFinalButton?.addEventListener(
      "click",
      closePendingContractFinalDialog
    );

    elements.pendingContractFinalList?.addEventListener(
      "click",
      (event) => {
        const button =
          event.target.closest(
            ".js-pending-final-register"
          );

        if (!button || button.disabled) return;

        const row =
          button.closest(
            ".contract-final-pending-item"
          );

        const select =
          row?.querySelector(
            ".js-pending-final-session-select"
          );

        const sessionId =
          select?.value || "";

        if (!sessionId) {
          showPortalToast(
            "Selecciona una sesión final."
          );

          return;
        }

        openPendingFinalRegistration(
          button.dataset.participantId,
          sessionId
        );
      }
    );

    elements.initialForm.addEventListener("submit", handleInitialRegistration);
    elements.closeInitialDialog.addEventListener("click", closeInitialDialog);
    elements.cancelInitialRegistration.addEventListener("click", closeInitialDialog);
    elements.finalForm.addEventListener("submit", handleFinalRegistration);

    elements.eligibleParticipant.addEventListener("change", () => {
      const session =
        findSession(
          elements.finalSessionId.value
        );

      const participant =
        eligibleParticipantsForSession(session)
          .find(
            (item) =>
              String(item.id)
              === String(
                elements.eligibleParticipant.value
              )
          );

      elements.finalProgram.innerHTML =
        programOptions(
          session,
          participant?.previous_program_id || ""
        );

      updateFinalContractNotice(
        participant
      );
      updateFinalReverseOrderNotice();
    });

    elements.finalProgram.addEventListener("change", updateFinalReverseOrderNotice);

    elements.finalHistoricalIdentityMode.addEventListener(
      "change",
      () => {
        const session =
          findSession(
            elements.finalSessionId.value
          );

        setFinalHistoricalIdentityMode(
          elements.finalHistoricalIdentityMode.checked,
          session
        );
      }
    );

    for (const field of [
      elements.finalHistoricalFirstName,
      elements.finalHistoricalFirstSurname,
      elements.finalHistoricalSecondSurname,
      elements.finalHistoricalDocumentNumber,
    ]) {
      field.addEventListener(
        "input",
        updateFinalHistoricalSafePreview
      );
    }

    elements.closeFinalDialog.addEventListener("click", closeFinalDialog);
    elements.cancelFinalRegistration.addEventListener("click", closeFinalDialog);

    elements.closeRegistrationSuccessDialog.addEventListener(
      "click",
      closeRegistrationSuccessDialog,
    );

    elements.closeRegistrationSuccessButton.addEventListener(
      "click",
      closeRegistrationSuccessDialog,
    );

    elements.registrationSuccessDialog.addEventListener(
      "cancel",
      (event) => {
        if (
          elements.registrationSuccessDialog.dataset.busy
          === "true"
        ) {
          event.preventDefault();
        }
      },
    );

    elements.copyRegistrationSuccessLink.addEventListener(
      "click",
      copyRegistrationSuccessLinkToClipboard,
    );

    elements.changeSessionForm.addEventListener("submit", handleChangeSession);
    elements.closeChangeSessionDialog.addEventListener("click", closeChangeSessionDialog);
    elements.cancelChangeSession.addEventListener("click", closeChangeSessionDialog);
    elements.closeCancelDialog.addEventListener("click", closeCancelDialog);
    elements.keepRegistrationButton.addEventListener("click", closeCancelDialog);
    elements.confirmCancelButton.addEventListener("click", confirmCancellation);

    elements.contractEditForm?.addEventListener(
      "submit",
      handleContractEdit
    );

    elements.closeContractEditDialog?.addEventListener(
      "click",
      closeContractEditDialog
    );

    elements.cancelContractEdit?.addEventListener(
      "click",
      closeContractEditDialog
    );

    elements.contractTerminationForm?.addEventListener(
      "submit",
      handleContractTermination
    );

    elements.closeContractTerminationDialog?.addEventListener(
      "click",
      closeContractTerminationDialog
    );

    elements.cancelContractTermination?.addEventListener(
      "click",
      closeContractTerminationDialog
    );

    elements.documentUploadForm.addEventListener("submit", handleDocumentUpload);
    elements.closeDocumentUploadDialog.addEventListener("click", closeDocumentUploadDialog);
    elements.cancelDocumentUpload.addEventListener("click", closeDocumentUploadDialog);
    elements.annexGenerationForm.addEventListener("submit", prepareAnnexGeneration);
    elements.closeAnnexGenerationDialog.addEventListener("click", closeAnnexGenerationDialog);
    elements.cancelAnnexGeneration.addEventListener("click", closeAnnexGenerationDialog);
    elements.closeAnnexGenerationInfoDialog.addEventListener("click", closeAnnexGenerationInfoDialog);
    elements.backAnnexGenerationInfo.addEventListener("click", closeAnnexGenerationInfoDialog);
    elements.annexGenerationInfoDialog.addEventListener("cancel", () => { pendingAnnexGeneration = null; });
    elements.confirmAnnexGenerationInfo.addEventListener("click", confirmAnnexGeneration);
  }

  async function initialize() {
    /*
     * El horario se comprueba antes de crear el cliente Supabase.
     * Fuera de L-V 06:00-20:00 la página es completamente estática.
     */
    if (!startMunicipalBusinessHoursGuard()) {
      return;
    }

    setPortalVisible(false);

    if (!configurationIsValid()) {
      setPortalVisible(false);
      showNotice("warning", "Falta completar config.js con la URL del proyecto y la publishable key de Supabase.");
      elements.loginButton.disabled = true;
      return;
    }
    if (!window.isSecureContext || !window.crypto?.subtle) {
      showNotice("error", "Este portal debe abrirse mediante HTTPS o localhost para poder cifrar los datos.");
      elements.loginButton.disabled = true;
      return;
    }
    if (!window.supabase?.createClient) {
      showNotice("error", "No se pudo cargar la biblioteca de Supabase.");
      elements.loginButton.disabled = true;
      return;
    }
    client = window.supabase.createClient(url, publishableKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    bindEvents();

    // Actualiza los cortes horarios aunque el Ayuntamiento
    // mantenga abierta la pantalla sin pulsar «Actualizar».
    window.setInterval(() => {
      if (!currentUser || !municipalPortalIsOpen()) return;

      const visibleSessionCount =
        sessions.filter(sessionVisibleInRegistrationPortal).length;

      if (elements.sessionCount) {
        elements.sessionCount.textContent =
          String(visibleSessionCount);
      }

      renderSessions();
      renderRegistrations();
      renderParticipantTracking();
    }, 10_000);

    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        clearSupportMode();
        currentUser = null;
        currentProfile = null;
        setPortalVisible(false);
      }
    });
    await restoreSession();
  }

  initialize().catch((error) => showNotice("error", `Error al iniciar el portal: ${error.message}`));
})();
