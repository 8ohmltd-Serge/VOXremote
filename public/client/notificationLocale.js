// Shared, dependency-free notification boundary for the participant app and
// the two login shells. Keep API error codes language-neutral on the server.
(function (root) {
  const exact = {
    "Выберите хотя бы одного избирателя": "Select at least one voter",
    "Повестка сохранена": "Agenda saved",
    "Следующий вопрос повестки активирован": "The next agenda item is active",
    "Рабочее место назначено": "Workplace assigned",
    "Камера была отключена браузером или операционной системой": "The browser or operating system disconnected the camera",
    "Сессия восстановлена после обновления страницы": "Session restored after the page refresh",
    "Подключение к конференции восстановлено": "Connection to the conference restored",
    "Открыто голосование": "Voting is open",
    "Камера и микрофон готовы": "Camera and microphone are ready",
    "Не удалось включить звук. Проверьте разрешения браузера.": "Could not enable audio. Check browser permissions.",
    "Раскладка сохранена для вашей учётной записи": "Layout saved for your account",
    "Участник вышел из конференции": "A participant left the conference",
    "Участник отключён": "Participant disconnected",
    "Проверяем доступность и реальный медиапоток…": "Checking availability and the actual media stream…",
    "Камера уже находится в зале": "The camera is already in the room",
    "NDI-источник сохранён в каталоге. Проверьте его перед отправкой в зал.": "NDI source saved to the catalogue. Test it before sending it to the room.",
    "NDI-источник добавлен. VideoCore подключит его после появления первого кадра.": "NDI source added. VideoCore will connect it when the first frame arrives.",
    "Настройки NDI-выхода сохранены и переданы контроллеру.": "NDI output settings saved and sent to the controller.",
    "Трансляция документа завершена": "Document broadcast ended",
    "Показ открыт участникам. PGM не переключён.": "The presentation is open to participants. PGM was not switched.",
    "Демонстрация экрана запущена": "Screen sharing started",
    "Демонстрация экрана остановлена": "Screen sharing stopped",
    "Браузер не поддерживает полноэкранный режим по кнопке; используйте «Установить PWA».": "This browser cannot enter full screen from the button; use Install PWA.",
    "Привязка рабочего места отозвана. При необходимости задайте место устройству заново.": "The workplace binding was revoked. Bind this device again if needed.",
    "Проверка доступа…": "Checking access…",
    "Подключение к быстрой конференции…": "Joining the quick conference…",
    "Проверка технической учётной записи…": "Checking the technical account…",
    "Создание быстрой конференции…": "Creating a quick conference…",
    "Проверка состояния конференции…": "Checking conference status…",
    "Проверка бейджа конференции…": "Checking the conference badge…",
    "Проверка…": "Checking…"
    ,"Учётная запись AD не зарегистрирована администратором": "This AD account has not been registered by an administrator"
    ,"Для учётной записи AD назначьте одну техническую роль": "Assign one technical role to this AD account"
    ,"Выберите одну техническую роль": "Select one technical role"
    ,"Выберите действующий профиль Active Directory": "Select an active Active Directory profile"
    ,"Укажите AD-логин в формате имя@домен или имя из выбранного домена": "Enter an AD login as name@domain or a name from the selected domain"
    ,"Укажите ФИО длиной не более 160 символов": "Enter a name no longer than 160 characters"
    ,"Файл отправлен": "File uploaded"
    ,"Документ прикреплён к повестке": "Document attached to the agenda"
    ,"Заставка добавлена в библиотеку": "Slate added to the library"
    ,"Устройство переключено": "Device switched"
    ,"Текст сохранён": "Text saved"
    ,"Запрос добавлен в очередь": "Floor request added to the queue"
    ,"Приоритетный микрофон председателя включён": "Chairperson priority microphone enabled"
    ,"Слово предоставлено": "Floor granted"
    ,"Микрофон отключён": "Microphone turned off"
    ,"Слово освобождено": "Floor released"
    ,"Лимит активных микрофонов обновлён": "Active microphone limit updated"
    ,"Режим FIFO обновлён": "FIFO mode updated"
    ,"Режим дискуссии обновлён": "Discussion mode updated"
    ,"Все микрофоны выключены": "All microphones turned off"
    ,"Активная тема изменена": "Active agenda item changed"
    ,"ПИН конференции изменён": "Conference PIN changed"
    ,"Роль участника изменена": "Participant role changed"
    ,"Входящий Mix-minus обновлён": "Incoming mix-minus updated"
    ,"Камера отключена": "Camera turned off"
    ,"Камера опубликована": "Camera published"
    ,"Системная камера добавлена": "System camera added"
    ,"Источник обновлён": "Source updated"
    ,"Источник удалён": "Source deleted"
    ,"Состояние runtime обновлено": "Runtime status updated"
    ,"Камера добавлена в каталог": "Camera added to the catalogue"
    ,"Камера добавлена в заседание": "Camera added to the conference"
    ,"Системная камера удалена": "System camera deleted"
    ,"HLS Media Worker запущен": "HLS Media Worker started"
    ,"Источник направлен в Preview": "Source sent to Preview"
    ,"Источник выведен в предпросмотр": "Source sent to preview"
    ,"CUT выполнен": "CUT completed"
    ,"FADE выполнен": "FADE completed"
    ,"Автоматическое управление PGM восстановлено": "Automatic PGM control restored"
    ,"Приём NDI → HLS запущен": "NDI → HLS reception started"
    ,"NDI-выход запущен": "NDI output started"
    ,"NDI job остановлен": "NDI job stopped"
    ,"Режим автодиректора изменён": "Auto Director mode changed"
    ,"Режим PGM оператора применён": "Operator PGM mode applied"
    ,"Заставка выбрана": "Slate selected"
    ,"Заставка удалена": "Slate deleted"
    ,"Действует режим PGM администратора": "Administrator PGM mode is active"
    ,"Голосование создано": "Vote created"
    ,"Документ скопирован из архива в личные материалы": "Document copied from archive to personal materials"
    ,"Голос принят": "Vote accepted"
    ,"Бюллетень принят": "Ballot accepted"
    ,"Следующий тур подготовлен": "Next round prepared"
    ,"Состояние канала перевода изменено": "Interpretation channel state changed"
    ,"Cough обновлён": "Cough state updated"
    ,"Talkback обновлён": "Talkback state updated"
    ,"Презентация создана": "Presentation created"
    ,"Проверка готовности завершена": "Readiness check completed"
    ,"Health-check выполнен": "Health check completed"
    ,"Команда выполнена": "Command completed"
    ,"Статус опубликован": "Status published"
    ,"Вызов отправлен на вывески": "Call sent to signage displays"
    ,"Состав обновлён": "Roster updated"
    ,"Очередь обновлена": "Queue updated"
    ,"Место докладчика назначено": "Presenter workplace assigned"
    ,"AES67 / RTP L24 включён": "AES67 / RTP L24 enabled"
    ,"AES67 / RTP L24 выключен": "AES67 / RTP L24 disabled"
    ,"Запрос передан персоналу": "Request sent to staff"
    ,"Место освобождено": "Seat released"
    ,"Временная сессия активирована": "Temporary session activated"
    ,"Уровень микрофона обновлён": "Microphone level updated"
    ,"Mix-master обновлён": "Mix-master updated"
    ,"Линейный источник заглушён": "Line source muted"
    ,"Уровень линейного источника обновлён": "Line source level updated"
    ,"Запись выступления обновлена": "Speech recording updated"
    ,"Докладчик вызван": "Presenter called"
    ,"Рабочее место подключается": "Workplace is connecting"
    ,"Доклад завершён": "Presentation finished"
    ,"Документ отправлен в PGM": "Document sent to PGM"
    ,"Документ добавлен плиткой в PGM": "Document added as a PGM tile"
    ,"Запрос слова принят; микрофон пока недоступен": "Floor request accepted; microphone is not available yet"
    ,"Маршрут сохранён, но передача кадров заблокирована: установите официальный NDI Runtime и VOX-S NDI Bridge.": "Route saved, but frame transmission is blocked: install the official NDI Runtime and VOX-S NDI Bridge."
    ,"Источники NDI не найдены. Поиск остаётся доступным даже без установленного NDI Runtime.": "No NDI sources found. Discovery still works without NDI Runtime."
    ,"Ручная отправка в эфир недоступна: сначала выключите автодиректор": "Manual send to program is unavailable: turn off the auto director first"
    ,"Android: меню браузера → «Установить». iPadOS: «Поделиться» → «На экран Домой».": "Android: browser menu → Install. iPadOS: Share → Add to Home Screen."
    ,"Данные с постоянного QR заполнены. Для входа в быструю конференцию введите её общий ПИН.": "Permanent QR details filled in. Enter the shared PIN to join a quick conference."
    ,"Устройство отвязано от рабочего места.": "Device unbound from the workplace."
    ,"Рабочие места докладчиков ещё не зарегистрированы": "No presenter workplaces have been registered yet"
    ,"Привязка доступна администратору или оператору": "Only an administrator or operator may bind a workplace"
    ,"Отвязка доступна администратору или оператору": "Only an administrator or operator may unbind a workplace"
    ,"У выбранного места нет привязанного устройства": "No device is bound to the selected workplace"
    ,"Для первого входа необходимо задать постоянный пароль": "Set a permanent password to complete the first sign-in"
    ,"Для первого входа необходимо сменить пароль": "Change the password to complete the first sign-in"
    ,"Для входа требуется служебная роль: администратор, оператор, секретарь, техник, персонал Service Request или аудитор": "This sign-in requires an administrator, operator, secretary, technician, service staff or auditor role"
    ,"Документ отправлен в показ": "Document sent to presentation"
    ,"Доклад завершён": "Presentation finished"
    ,"Камера и микрофон готовы": "Camera and microphone are ready"
    ,"Ваш голос уже принят": "Your vote has already been accepted"
  };
  const patterns = [
    [/^AD-идентификатор «(.+)» уже привязан к технической учётной записи «(.+)»$/u,
      (identity, account) => `AD identity “${identity}” is already linked to technical account “${account}”`],
    [/^AD-идентификатор «(.+)» уже привязан к постоянному участнику «(.+)»$/u,
      (identity, participant) => `AD identity “${identity}” is already linked to permanent participant “${participant}”`],
    [/^AD-идентификатор «(.+)» уже привязан к другому участнику$/u,
      (identity) => `AD identity “${identity}” is already linked to another participant`],
    [/^Лицензия: (.+)$/u, (part) => `Licence: ${part}`],
    [/^Не удалось открыть AV-устройства: (.+)$/u, (part) => `Could not open A/V devices: ${part}`],
    [/^Стенограмма не синхронизирована: (.+)$/u, (part) => `Transcript not synchronized: ${part}`],
    [/^Стенограмма не сохранена: (.+)$/u, (part) => `Transcript not saved: ${part}`],
    [/^Новое личное сообщение от (.+)$/u, (part) => `New private message from ${part}`],
    [/^Одноразовый ПИН для (.+): (.+)$/u, (name, pin) => `One-time PIN for ${name}: ${pin}`],
    [/^Найдено ONVIF-устройств: (\d+)\. Первый адрес: (.+)$/u, (count, address) => `ONVIF devices found: ${count}. First address: ${address}`],
    [/^Не удалось загрузить конференции: (.+)$/u, (part) => `Could not load conferences: ${part}`],
    [/^Устройство привязано к месту «(.+)»\. Ожидается вызов докладчика\.$/u, (name) => `Device bound to “${name}”. Waiting for the presenter call.`],
    [/^Рабочее место: (.+)$/u, (part) => `Workplace: ${part}`]
    ,[/^AV-устройства требуют подтверждения: (.+)$/u, (part) => `A/V devices need permission: ${part}`]
    ,[/^Камера отключена: (.+)$/u, (part) => `Camera disconnected: ${part}`]
    ,[/^Восстановление камеры: (.+)$/u, (part) => `Camera recovery: ${part}`]
    ,[/^Источники: (.+)$/u, (part) => `Sources: ${part}`]
    ,[/^Рассадка: (.+)$/u, (part) => `Seating: ${part}`]
    ,[/^Микрофон пока недоступен: (.+)$/u, (part) => `Microphone is not available yet: ${part}`]
    ,[/^Запрос слова принят; микрофон пока недоступен: (.+)$/u, (part) => `Floor request accepted; microphone is not available yet: ${part}`]
    ,[/^Источник сохранён, но быстрая проверка не пройдена: (.+)$/u, (part) => `Source saved, but the quick check failed: ${part}`]
    ,[/^Повторное подключение: (.+)$/u, (part) => `Reconnecting: ${part}`]
    ,[/^Аудиомикшер: (.+)$/u, (part) => `Audio mixer: ${part}`]
    ,[/^Аудиоканал конференции: (.+)$/u, (part) => `Conference audio channel: ${part}`]
    ,[/^Просмотр: (.+)$/u, (part) => `Preview: ${part}`]
    ,[/^Микрофон (.+): (.+)$/u, (name, part) => `Microphone ${name}: ${part}`]
    ,[/^Присутствие: (.+)$/u, (part) => `Presence: ${part}`]
    ,[/^Полноэкранный режим недоступен: (.+)$/u, (part) => `Full-screen mode unavailable: ${part}`]
    ,[/^(.+)-поток добавлен в зал\.$/u, (protocol) => `${protocol} stream added to the room.`]
    ,[/^(.+)-источник сохранён в каталоге\. Выполните полную проверку перед отправкой в зал\.$/u, (protocol) => `${protocol} source saved to the catalogue. Run a full check before sending it to the room.`]
    ,[/^Источники NDI: (\d+)$/u, (count) => `NDI sources: ${count}`]
    ,[/^Multicast запущен: (.+)$/u, (address) => `Multicast started: ${address}`]
    ,[/^Проверка доступа к конференции «(.+)»…$/u, (title) => `Checking access to “${title}”…`]
    ,[/^Место «(.+)» отвязано от устройства\.$/u, (name) => `Workplace “${name}” unbound from the device.`]
    ,[/^Плановый вход по бейджу недоступен: (.+)\. Для быстрой конференции данные подставлены; нужен её общий ПИН\.$/u,
      (part) => `Badge sign-in to a planned conference is unavailable: ${part}. Details were filled in for a quick conference; its shared PIN is still required.`]
    ,[/^Источник исправен: (.+)$/u, (part) => `Source is healthy: ${part}`]
  ];
  const errorMessages = {
    ru: {
      security_lockout: "Слишком много неудачных попыток входа. Повторите через {seconds} с.",
      presence_inactive: "Сессия в этой вкладке устарела. Обновите страницу, чтобы войти снова.",
      unauthorized: "Не удалось подтвердить учётные данные.",
      internal_error: "Внутренняя ошибка сервера. Повторите действие позже."
    },
    en: {
      security_lockout: "Too many unsuccessful sign-in attempts. Try again in {seconds} s.",
      presence_inactive: "The session in this tab is no longer active. Refresh the page to sign in again.",
      unauthorized: "Could not verify your credentials.",
      internal_error: "Server error. Try again later."
    }
  };

  // German, Spanish, French and Italian: the strings that live only in this file (the key catalogue skips it).
  const KNOWN_SERVER_MESSAGES = ["Participant is already active on another device", "Entitlement already has an active lease", "VOX-S concurrent seat capacity is exhausted", "VOX-S remote seat capacity is exhausted", "Lease belongs to another device"];
  const localized = {
    de: {
      security_lockout: "Zu viele fehlgeschlagene Anmeldeversuche. Versuchen Sie es in {seconds} s erneut.",
      presence_inactive: "Die Sitzung in diesem Tab ist nicht mehr aktiv. Laden Sie die Seite neu, um sich erneut anzumelden.",
      unauthorized: "Die Zugangsdaten konnten nicht bestätigt werden.",
      internal_error: "Serverfehler. Versuchen Sie es später erneut.",
      retry: "Die Aktion konnte nicht ausgeführt werden. Versuchen Sie es erneut.",
      forbidden: "Sie haben für diese Aktion keine Berechtigung.",
      again: "Sie können sich erneut anmelden.",
      byStatus: { 400: "Der Server hat die Daten nicht akzeptiert. Prüfen Sie die Felder und versuchen Sie es erneut.",
        422: "Der Server hat die Daten nicht akzeptiert. Prüfen Sie die Felder und versuchen Sie es erneut.",
        404: "Nicht gefunden: bereits entfernt oder nicht verfügbar. Aktualisieren Sie die Daten.",
        409: "Nicht ausgeführt: Der Zustand hat sich bereits geändert. Aktualisieren und erneut versuchen." },
      known: Object.fromEntries(KNOWN_SERVER_MESSAGES.map((message, index) => [message, ["Sie sind bereits von einem anderen Gerät mit der Konferenz verbunden. Verlassen Sie sie dort oder warten Sie 2 Minuten und melden Sie sich erneut an.", "Sie sind bereits von einem anderen Gerät oder Tab verbunden. Verlassen Sie es dort oder warten Sie 2 Minuten und melden Sie sich erneut an.", "Alle lizenzierten Plätze sind belegt. Wenden Sie sich an den Konferenzoperator.", "Alle Plätze für Fernverbindungen sind belegt. Wenden Sie sich an den Konferenzoperator.", "Dieser Platz wird auf einem anderen Gerät verwendet. Verlassen Sie ihn dort oder warten Sie 2 Minuten und melden Sie sich erneut an."][index]]))
    },
    es: {
      security_lockout: "Demasiados intentos de inicio de sesión fallidos. Inténtelo de nuevo en {seconds} s.",
      presence_inactive: "La sesión de esta pestaña ya no está activa. Actualice la página para iniciar sesión de nuevo.",
      unauthorized: "No se pudieron verificar sus credenciales.",
      internal_error: "Error del servidor. Inténtelo de nuevo más tarde.",
      retry: "No se pudo completar la acción. Inténtelo de nuevo.",
      forbidden: "No tiene permiso para esta acción.",
      again: "Ya puede intentar iniciar sesión de nuevo.",
      byStatus: { 400: "El servidor rechazó los datos. Revise los campos e inténtelo de nuevo.",
        422: "El servidor rechazó los datos. Revise los campos e inténtelo de nuevo.",
        404: "No encontrado: se eliminó o no está disponible. Actualice los datos.",
        409: "No realizado: el estado ya cambió. Actualice e inténtelo de nuevo." },
      known: Object.fromEntries(KNOWN_SERVER_MESSAGES.map((message, index) => [message, ["Ya está conectado a la conferencia desde otro dispositivo. Salga allí o espere 2 minutos e inicie sesión de nuevo.", "Ya está conectado desde otro dispositivo o pestaña. Salga allí o espere 2 minutos e inicie sesión de nuevo.", "Todas las plazas con licencia están ocupadas. Póngase en contacto con el operador de la conferencia.", "Todas las plazas de conexión remota están ocupadas. Póngase en contacto con el operador de la conferencia.", "Este puesto está en uso en otro dispositivo. Salga allí o espere 2 minutos e inicie sesión de nuevo."][index]]))
    },
    fr: {
      security_lockout: "Trop de tentatives de connexion échouées. Réessayez dans {seconds} s.",
      presence_inactive: "La session de cet onglet n'est plus active. Actualisez la page pour vous reconnecter.",
      unauthorized: "Impossible de vérifier vos identifiants.",
      internal_error: "Erreur du serveur. Réessayez plus tard.",
      retry: "Impossible d'effectuer l'action. Réessayez.",
      forbidden: "Vous n'avez pas l'autorisation d'effectuer cette action.",
      again: "Vous pouvez réessayer de vous connecter.",
      byStatus: { 400: "Le serveur a refusé les données. Vérifiez les champs et réessayez.",
        422: "Le serveur a refusé les données. Vérifiez les champs et réessayez.",
        404: "Introuvable : supprimé ou indisponible. Actualisez les données.",
        409: "Non effectué : l'état a déjà changé. Actualisez et réessayez." },
      known: Object.fromEntries(KNOWN_SERVER_MESSAGES.map((message, index) => [message, ["Vous êtes déjà connecté à la conférence depuis un autre appareil. Quittez-la là-bas ou attendez 2 minutes, puis reconnectez-vous.", "Vous êtes déjà connecté depuis un autre appareil ou onglet. Quittez-le là-bas ou attendez 2 minutes, puis reconnectez-vous.", "Toutes les places sous licence sont occupées. Contactez l'opérateur de la conférence.", "Toutes les places de connexion à distance sont occupées. Contactez l'opérateur de la conférence.", "Cette place est utilisée sur un autre appareil. Quittez-la là-bas ou attendez 2 minutes, puis reconnectez-vous."][index]]))
    },
    it: {
      security_lockout: "Troppi tentativi di accesso non riusciti. Riprova tra {seconds} s.",
      presence_inactive: "La sessione in questa scheda non è più attiva. Aggiorna la pagina per accedere di nuovo.",
      unauthorized: "Impossibile verificare le credenziali.",
      internal_error: "Errore del server. Riprova più tardi.",
      retry: "Impossibile completare l'azione. Riprova.",
      forbidden: "Non hai l'autorizzazione per questa azione.",
      again: "Puoi riprovare ad accedere.",
      byStatus: { 400: "Il server ha rifiutato i dati. Controlla i campi e riprova.",
        422: "Il server ha rifiutato i dati. Controlla i campi e riprova.",
        404: "Non trovato: è stato rimosso o non è disponibile. Aggiorna i dati.",
        409: "Non eseguito: lo stato è già cambiato. Aggiorna e riprova." },
      known: Object.fromEntries(KNOWN_SERVER_MESSAGES.map((message, index) => [message, ["Sei già connesso alla conferenza da un altro dispositivo. Esci da lì o attendi 2 minuti e accedi di nuovo.", "Sei già connesso da un altro dispositivo o scheda. Esci da lì o attendi 2 minuti e accedi di nuovo.", "Tutti i posti con licenza sono occupati. Contatta l'operatore della conferenza.", "Tutti i posti per la connessione remota sono occupati. Contatta l'operatore della conferenza.", "Questo posto è in uso su un altro dispositivo. Esci da lì o attendi 2 minuti e accedi di nuovo."][index]]))
    },
  };

  function language(userId = null) {
    let value = null;
    try {
      value = localStorage.getItem("edge-s-interface-language") ||
        (userId && localStorage.getItem(`edge-s-interface-language:${userId}`));
    } catch { /* Storage may be blocked on an entry device. */ }
    const code = String(value || root.document?.documentElement.lang || root.navigator?.language || "ru")
      .toLowerCase().slice(0, 2);
    return code === "en" || localized[code] ? code : "ru";
  }

  function localize(value, locale = language()) {
    const message = String(value ?? "");
    if (!message) return message;
    if (locale === "ru" && message === "Too many rejected access attempts") {
      return "Слишком много неудачных попыток входа.";
    }
    if (locale !== "en") {
      return /[A-Za-z]/u.test(message) && !/[А-Яа-яЁё]/u.test(message) && !/^(?:AES67|NDI|PGM|WebRTC|Preview|HTTP)\b/u.test(message)
        ? localized[locale]?.retry ?? "Не удалось выполнить действие. Попробуйте ещё раз." : message;
    }
    if (exact[message]) return exact[message];
    for (const [pattern, format] of patterns) {
      const match = message.match(pattern);
      if (match) return format(...match.slice(1));
    }
    if (/[А-Яа-яЁё]/u.test(message)) {
      return /^(?:Не |Нет |Ошибка|Невозможно|Недоступно|Заблокировано)/u.test(message)
        ? "Could not complete the action. Try again." : "Action update received.";
    }
    return message;
  }

  // Server messages that need an explanation of what to do, not a generic retry.
  const knownServerMessages = {
    "Participant is already active on another device": {
      ru: "Вы уже подключены к конференции с другого устройства. Выйдите на нём или подождите 2 минуты и войдите снова.",
      en: "You are already connected to the conference from another device. Leave there or wait 2 minutes and sign in again."
    },
    "Entitlement already has an active lease": {
      ru: "Вы уже подключены к конференции с другого устройства или вкладки. Выйдите там или подождите 2 минуты и войдите снова.",
      en: "You are already connected from another device or tab. Leave there or wait 2 minutes and sign in again."
    },
    "VOX-S concurrent seat capacity is exhausted": {
      ru: "Все лицензионные места заняты. Обратитесь к оператору конференции.",
      en: "All licensed seats are in use. Contact the conference operator."
    },
    "VOX-S remote seat capacity is exhausted": {
      ru: "Все места для удалённого подключения заняты. Обратитесь к оператору конференции.",
      en: "All remote seats are in use. Contact the conference operator."
    },
    "Lease belongs to another device": {
      ru: "Это место уже занято на другом устройстве. Выйдите на нём или подождите 2 минуты и войдите снова.",
      en: "This seat is in use on another device. Leave there or wait 2 minutes and sign in again."
    }
  };

  function otherLanguageError(t, code, message, status) {
    if (t.known[message]) return t.known[message];
    if (status === 403 && (/^Required role/u.test(message) || /[A-Za-z]/u.test(message) && !/[А-Яа-яЁё]/u.test(message))) return t.forbidden;
    if (code === "security_lockout") return t.security_lockout;
    if (code === "conflict" && message === "Participant presence is no longer active") return t.presence_inactive;
    if (code === "internal_error") return t.internal_error;
    if (code === "unauthorized" && /^(?:Identity is required|Invalid username or password)$/u.test(message)) return t.unauthorized;
    const technical = !message || (/[A-Za-z]/u.test(message) && !/[А-Яа-яЁё]/u.test(message));
    if (technical) return t.byStatus[status] ?? t.retry;
    // A readable Russian message is translated by the catalogue layer of the page.
    return message;
  }

  function error(code, message, status, locale = language()) {
    if (localized[locale]) return otherLanguageError(localized[locale], code, message, status);
    const supportedLocale = locale === "en" ? "en" : "ru";
    if (knownServerMessages[message]) return knownServerMessages[message][supportedLocale];
    if (status === 403 && (/^Required role/u.test(message) || /[A-Za-z]/u.test(message) && !/[А-Яа-яЁё]/u.test(message))) {
      return supportedLocale === "en" ? "You do not have permission for this action." : "Недостаточно прав для этого действия. Обратитесь к оператору конференции.";
    }
    if (code === "security_lockout") return errorMessages[supportedLocale].security_lockout;
    if (code === "conflict" && message === "Participant presence is no longer active") {
      return errorMessages[supportedLocale].presence_inactive;
    }
    if (code === "internal_error") return errorMessages[supportedLocale].internal_error;
    if (code === "unauthorized" && /^(?:Identity is required|Invalid username or password)$/u.test(message)) {
      return errorMessages[supportedLocale].unauthorized;
    }
    // A readable server message is shown as is; a technical (English-only) one is
    // replaced by what the status means and what to do, not by "try again".
    const technical = !message || (/[A-Za-z]/u.test(message) && !/[А-Яа-яЁё]/u.test(message));
    if (technical && [400, 404, 409, 422].includes(status)) {
      const byStatus = {
        ru: { 400: "Сервер не принял данные. Проверьте заполнение полей и повторите.",
          422: "Сервер не принял данные. Проверьте заполнение полей и повторите.",
          404: "Объект не найден: он уже удалён или недоступен. Обновите данные.",
          409: "Действие не выполнено: состояние уже изменилось. Обновите данные и повторите." },
        en: { 400: "The server rejected the data. Check the fields and try again.",
          422: "The server rejected the data. Check the fields and try again.",
          404: "Not found: it was removed or is unavailable. Refresh the data.",
          409: "Not done: the state has already changed. Refresh and try again." }
      };
      return byStatus[supportedLocale][status];
    }
    const translated = localize(message, locale);
    if (locale === "en" && translated === "Action update received.") {
      return `Could not complete the action (HTTP ${status}).`;
    }
    if (locale === "ru" && /[A-Za-z]/u.test(translated) && !/[А-Яа-яЁё]/u.test(translated)) {
      return `Не удалось выполнить действие (HTTP ${status}).`;
    }
    if (locale === "en" && /[А-Яа-яЁё]/u.test(translated)) return `Could not complete the action (HTTP ${status}).`;
    return translated;
  }

  function countdown(element, seconds, locale = language()) {
    const supportedLocale = locale === "en" ? "en" : "ru";
    const other = localized[locale];
    clearInterval(element._lockoutTimer);
    const deadline = Date.now() + Math.max(1, Number(seconds) || 30) * 1000;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      element.textContent = remaining
        ? (other ?? errorMessages[supportedLocale]).security_lockout.replace("{seconds}", String(remaining))
        : other ? other.again : supportedLocale === "en" ? "You can try signing in again." : "Можно повторить вход.";
      if (!remaining) clearInterval(element._lockoutTimer);
    };
    update();
    element._lockoutTimer = setInterval(update, 1000);
  }

  root.VoxNoticeLocale = Object.freeze({ language, localize, error, countdown });
})(globalThis);
