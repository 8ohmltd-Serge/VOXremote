// Persisted request codes stay language-neutral. The viewer passes its chosen
// interface language here; Russian is the current product default.
const dictionaries = {
  ru: {
    categories: { tea: "Чай", coffee: "Кофе", water: "Вода", stationery: "Письменные принадлежности",
      technical: "Техническая помощь", connection: "Проблема с подключением", cleaning: "Уборка",
      medical: "Медицинская помощь", security: "Безопасность", other: "Другое" },
    statuses: { new: "Новая", accepted: "Принята", "in-progress": "В работе",
      "needs-clarification": "Требует уточнения", delivered: "Выполнена",
      "not-delivered": "Не выполнена", rejected: "Отклонена", cancelled: "Отменена", closed: "Закрыта" }
  },
  en: {
    categories: { tea: "Tea", coffee: "Coffee", water: "Water", stationery: "Stationery",
      technical: "Technical assistance", connection: "Connection issue", cleaning: "Cleaning",
      medical: "Medical assistance", security: "Security", other: "Other" },
    statuses: { new: "New", accepted: "Accepted", "in-progress": "In progress",
      "needs-clarification": "Needs clarification", delivered: "Completed",
      "not-delivered": "Not completed", rejected: "Rejected", cancelled: "Cancelled", closed: "Closed" }
  },
  de: {
    categories: { tea: "Tee", coffee: "Kaffee", water: "Wasser", stationery: "Schreibwaren", technical: "Technische Hilfe", connection: "Verbindungsproblem", cleaning: "Reinigung", medical: "Medizinische Hilfe", security: "Sicherheit", other: "Sonstiges" },
    statuses: { "new": "Neu", "accepted": "Angenommen", "in-progress": "In Bearbeitung", "needs-clarification": "Rückfrage nötig", "delivered": "Erledigt", "not-delivered": "Nicht erledigt", "rejected": "Abgelehnt", "cancelled": "Storniert", "closed": "Geschlossen" }
  },
  es: {
    categories: { tea: "Té", coffee: "Café", water: "Agua", stationery: "Material de escritura", technical: "Asistencia técnica", connection: "Problema de conexión", cleaning: "Limpieza", medical: "Asistencia médica", security: "Seguridad", other: "Otro" },
    statuses: { "new": "Nueva", "accepted": "Aceptada", "in-progress": "En curso", "needs-clarification": "Requiere aclaración", "delivered": "Completada", "not-delivered": "No completada", "rejected": "Rechazada", "cancelled": "Cancelada", "closed": "Cerrada" }
  },
  fr: {
    categories: { tea: "Thé", coffee: "Café", water: "Eau", stationery: "Papeterie", technical: "Assistance technique", connection: "Problème de connexion", cleaning: "Nettoyage", medical: "Assistance médicale", security: "Sécurité", other: "Autre" },
    statuses: { "new": "Nouvelle", "accepted": "Acceptée", "in-progress": "En cours", "needs-clarification": "À préciser", "delivered": "Terminée", "not-delivered": "Non terminée", "rejected": "Refusée", "cancelled": "Annulée", "closed": "Clôturée" }
  },
  it: {
    categories: { tea: "Tè", coffee: "Caffè", water: "Acqua", stationery: "Cancelleria", technical: "Assistenza tecnica", connection: "Problema di connessione", cleaning: "Pulizia", medical: "Assistenza medica", security: "Sicurezza", other: "Altro" },
    statuses: { "new": "Nuova", "accepted": "Accettata", "in-progress": "In corso", "needs-clarification": "Richiede chiarimenti", "delivered": "Completata", "not-delivered": "Non completata", "rejected": "Rifiutata", "cancelled": "Annullata", "closed": "Chiusa" }
  }
};

function dictionary(language) {
  return dictionaries[String(language ?? "ru").toLowerCase().split("-")[0]] ?? dictionaries.ru;
}

export function serviceRequestCategoryLabel(item, language = "ru") {
  return dictionary(language).categories[item?.category] ?? String(item?.label ?? item?.category ?? "");
}

// What the participant reads: where their request is, in plain words.
const PROGRESS = {
  ru: { new: "Отправлено, ждём ответа персонала", accepted: "Принято", carrying: "Несут",
    fixing: "Специалист идёт", working: "Выполняется", "needs-clarification": "Персонал уточняет детали",
    delivered: "Выполнено — всё в порядке?", "not-delivered": "Вы сообщили, что не выполнено: персонал вернётся",
    rejected: "Отклонено", cancelled: "Отменено", closed: "Готово" },
  en: { new: "Sent, waiting for the staff", accepted: "Accepted", carrying: "On the way",
    fixing: "A technician is coming", working: "In progress", "needs-clarification": "The staff need a detail",
    delivered: "Done — is everything fine?", "not-delivered": "You reported it is not done: the staff will come back",
    rejected: "Declined", cancelled: "Cancelled", closed: "Done" },
  de: { "new": "Gesendet, das Personal antwortet in Kürze", "accepted": "Angenommen", "carrying": "Unterwegs", "fixing": "Ein Techniker kommt", "working": "In Bearbeitung", "needs-clarification": "Das Personal braucht eine Angabe", "delivered": "Erledigt – ist alles in Ordnung?", "not-delivered": "Sie haben gemeldet, dass es nicht erledigt ist: das Personal kommt zurück", "rejected": "Abgelehnt", "cancelled": "Storniert", "closed": "Erledigt" },
  es: { "new": "Enviada, esperando al personal", "accepted": "Aceptada", "carrying": "En camino", "fixing": "Un técnico va para allá", "working": "En curso", "needs-clarification": "El personal necesita un detalle", "delivered": "Hecho: ¿está todo bien?", "not-delivered": "Ha indicado que no se completó: el personal volverá", "rejected": "Rechazada", "cancelled": "Cancelada", "closed": "Hecho" },
  fr: { "new": "Envoyée, en attente du personnel", "accepted": "Acceptée", "carrying": "En route", "fixing": "Un technicien arrive", "working": "En cours", "needs-clarification": "Le personnel a besoin d'un détail", "delivered": "Terminé : tout va bien ?", "not-delivered": "Vous avez signalé que ce n'est pas fait : le personnel reviendra", "rejected": "Refusée", "cancelled": "Annulée", "closed": "Terminé" },
  it: { "new": "Inviata, in attesa del personale", "accepted": "Accettata", "carrying": "In arrivo", "fixing": "Un tecnico sta arrivando", "working": "In corso", "needs-clarification": "Il personale ha bisogno di un dettaglio", "delivered": "Fatto: va tutto bene?", "not-delivered": "Hai segnalato che non è stato fatto: il personale tornerà", "rejected": "Rifiutata", "cancelled": "Annullata", "closed": "Fatto" }
};

export function serviceRequestProgress(request, language = "ru") {
  const texts = PROGRESS[String(language ?? "ru").toLowerCase().split("-")[0]] ?? PROGRESS.ru;
  if (request?.status !== "in-progress") return texts[request?.status] ?? serviceRequestStatusLabel(request?.status, language);
  const categories = (request.items ?? []).map((item) => item.category);
  if (categories.some((category) => ["technical", "connection"].includes(category))) return texts.fixing;
  if (categories.every((category) => ["tea", "coffee", "water", "stationery"].includes(category))) return texts.carrying;
  return texts.working;
}

export function serviceRequestStatusLabel(status, language = "ru") {
  return dictionary(language).statuses[status] ?? String(status ?? "");
}

export function serviceRequestCategoryOptions(language = "ru") {
  return Object.entries(dictionary(language).categories).map(([value, label]) => ({ value, label }));
}
