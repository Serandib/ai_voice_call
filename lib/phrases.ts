export type Phrases = {
  welcome: (company: string) => string;
  menuMiss: string;
  confirmed: string;
  howCanIHelp: string;
  didntCatch: string;
  goodbye: string;
  transfer: (phone: string) => string;
  noTransfer: string;
  closedToday: (day: string) => string;
  openToday: (day: string, open: string, close: string) => string;
  hoursLead: string;
  closedDay: (day: string) => string;
  openDay: (day: string, open: string, close: string) => string;
  openAllWeek: string;
  addressLead: (address: string) => string;
  noAddress: string;
  servicesLead: string;
  noServices: string;
  serviceDetail: (name: string, price: string, duration: string, description: string) => string;
  askName: string;
  askService: (list: string) => string;
  askWhen: string;
  confirmAsk: (name: string, service: string, when: string) => string;
  confirmRetry: string;
  bookingSaved: string;
  noBooking: string;
  serviceMissing: (list: string) => string;
  fallback: string;
  reached: (company: string) => string;
  closedLine: (company: string) => string;
  languagesAre: (list: string) => string;
  cancelBooking: string;
  suggestions: {
    hours: string;
    location: string;
    services: string;
    book: string;
    human: string;
  };
};

const en: Phrases = {
  welcome: (company) => `Thank you for calling ${company}.`,
  menuMiss: "Please choose a language to continue.",
  confirmed: "We'll continue in English.",
  howCanIHelp: "How can I help you today?",
  didntCatch: "I didn't catch that. Could you say it once more?",
  goodbye: "Thank you for calling. Goodbye.",
  transfer: (phone) => `I'll connect you with the team. Please hold, or call ${phone}.`,
  noTransfer: "I can't transfer this call, but I can keep helping from the company record.",
  closedToday: (day) => `Today, ${day}, we are closed.`,
  openToday: (day, open, close) => `Today, ${day}, we are open from ${open} to ${close}.`,
  hoursLead: "Weekly hours.",
  closedDay: (day) => `${day}, closed.`,
  openDay: (day, open, close) => `${day}, ${open} to ${close}.`,
  openAllWeek: "The desk is open 24 hours, every day.",
  addressLead: (address) => `You can find us at ${address}.`,
  noAddress: "I don't have a street address on file.",
  servicesLead: "Here is what we offer.",
  noServices: "I don't have a service list on file yet.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`The fee is ${price}.`);
    if (duration) bits.push(`Plan for ${duration}.`);
    return bits.join(" ");
  },
  askName: "May I have your name for the request?",
  askService: (list) => `Which service would you like? ${list}.`,
  askWhen: "What day and time works for you?",
  confirmAsk: (name, service, when) =>
    `I have ${name} for ${service}, ${when}. Shall I send this request to the team?`,
  confirmRetry: "Say yes to send the request, or no to change the time.",
  bookingSaved: "The request is with the team. They will confirm it. Is there anything else?",
  noBooking: "I can't book from this line. I can answer questions, or connect you with the team.",
  serviceMissing: (list) => `I don't see that service. We currently offer ${list}.`,
  fallback: "I can help with hours, directions, services, and appointments. What do you need?",
  reached: (company) => `You have reached ${company}.`,
  closedLine: (company) => `${company} is not taking calls on this line right now.`,
  languagesAre: (list) => `This line can continue in ${list}. Say a language to switch.`,
  cancelBooking: "I won't book that. What else do you need?",
  suggestions: {
    hours: "Hours",
    location: "Location",
    services: "Services",
    book: "Book a visit",
    human: "Speak to a person",
  },
};

const es: Phrases = {
  welcome: (company) => `Gracias por llamar a ${company}.`,
  menuMiss: "Elija un idioma para continuar.",
  confirmed: "Continuamos en español.",
  howCanIHelp: "¿En qué puedo ayudarle?",
  didntCatch: "No le he entendido. ¿Puede repetirlo?",
  goodbye: "Gracias por llamar. Hasta luego.",
  transfer: (phone) => `Le comunico con el equipo. También puede llamar al ${phone}.`,
  noTransfer: "No puedo transferir la llamada, pero puedo seguir ayudándole con la información de la empresa.",
  closedToday: (day) => `Hoy, ${day}, estamos cerrados.`,
  openToday: (day, open, close) => `Hoy, ${day}, abrimos de ${open} a ${close}.`,
  hoursLead: "Horario de la semana.",
  closedDay: (day) => `${day}, cerrado.`,
  openDay: (day, open, close) => `${day}, de ${open} a ${close}.`,
  openAllWeek: "La recepción está abierta las 24 horas, todos los días.",
  addressLead: (address) => `La dirección es ${address}.`,
  noAddress: "No tengo una dirección registrada.",
  servicesLead: "Estos son los servicios.",
  noServices: "Todavía no hay una lista de servicios.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`La tarifa es ${price}.`);
    if (duration) bits.push(`Reserve ${duration}.`);
    return bits.join(" ");
  },
  askName: "¿Me dice su nombre para la solicitud?",
  askService: (list) => `¿Qué servicio desea? ${list}.`,
  askWhen: "¿Qué día y a qué hora le viene bien?",
  confirmAsk: (name, service, when) =>
    `Anoto a ${name} para ${service}, ${when}. ¿Lo envío al equipo?`,
  confirmRetry: "Diga sí para enviarlo, o no para cambiar la hora.",
  bookingSaved: "La solicitud ya está con el equipo. Le confirmarán pronto. ¿Necesita algo más?",
  noBooking: "Desde esta línea no puedo reservar. Puedo responder preguntas o pasarle con el equipo.",
  serviceMissing: (list) => `No encuentro ese servicio. Ofrecemos ${list}.`,
  fallback: "Puedo ayudarle con el horario, la dirección, los servicios y las citas. ¿Qué necesita?",
  reached: (company) => `Ha llamado a ${company}.`,
  closedLine: (company) => `${company} no recibe llamadas en esta línea ahora.`,
  languagesAre: (list) => `Esta línea puede seguir en ${list}. Diga un idioma para cambiar.`,
  cancelBooking: "De acuerdo, no haré la reserva. ¿En qué más le ayudo?",
  suggestions: {
    hours: "Horario",
    location: "Dirección",
    services: "Servicios",
    book: "Pedir cita",
    human: "Hablar con una persona",
  },
};

const fr: Phrases = {
  welcome: (company) => `Merci d'appeler ${company}.`,
  menuMiss: "Veuillez choisir une langue pour continuer.",
  confirmed: "Nous continuons en français.",
  howCanIHelp: "Comment puis-je vous aider ?",
  didntCatch: "Je n'ai pas bien compris. Pouvez-vous répéter ?",
  goodbye: "Merci de votre appel. Au revoir.",
  transfer: (phone) => `Je vous passe l'équipe. Vous pouvez aussi appeler le ${phone}.`,
  noTransfer: "Je ne peux pas transférer cet appel, mais je peux continuer avec les informations de l'établissement.",
  closedToday: (day) => `Aujourd'hui, ${day}, nous sommes fermés.`,
  openToday: (day, open, close) => `Aujourd'hui, ${day}, nous sommes ouverts de ${open} à ${close}.`,
  hoursLead: "Horaires de la semaine.",
  closedDay: (day) => `${day}, fermé.`,
  openDay: (day, open, close) => `${day}, de ${open} à ${close}.`,
  openAllWeek: "La réception est ouverte 24 heures sur 24, tous les jours.",
  addressLead: (address) => `L'adresse est ${address}.`,
  noAddress: "Je n'ai pas d'adresse enregistrée.",
  servicesLead: "Voici ce que nous proposons.",
  noServices: "La liste des services n'est pas encore renseignée.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`Le tarif est ${price}.`);
    if (duration) bits.push(`Prévoyez ${duration}.`);
    return bits.join(" ");
  },
  askName: "Quel nom dois-je noter pour la demande ?",
  askService: (list) => `Quel service souhaitez-vous ? ${list}.`,
  askWhen: "Quel jour et quelle heure vous conviennent ?",
  confirmAsk: (name, service, when) =>
    `Je note ${name} pour ${service}, ${when}. J'envoie la demande à l'équipe ?`,
  confirmRetry: "Dites oui pour envoyer la demande, ou non pour changer l'heure.",
  bookingSaved: "La demande est chez l'équipe. Elle confirmera bientôt. Puis-je faire autre chose ?",
  noBooking: "Je ne peux pas réserver sur cette ligne. Je peux répondre ou vous passer l'équipe.",
  serviceMissing: (list) => `Je ne trouve pas ce service. Nous proposons ${list}.`,
  fallback: "Je peux aider pour les horaires, l'adresse, les services et les réservations. Que vous faut-il ?",
  reached: (company) => `Vous êtes bien chez ${company}.`,
  closedLine: (company) => `${company} ne prend pas d'appels sur cette ligne pour le moment.`,
  languagesAre: (list) => `Cette ligne peut continuer en ${list}. Dites une langue pour changer.`,
  cancelBooking: "D'accord, je n'enregistre pas la demande. Que puis-je faire d'autre ?",
  suggestions: {
    hours: "Horaires",
    location: "Adresse",
    services: "Services",
    book: "Réserver",
    human: "Parler à quelqu'un",
  },
};

const de: Phrases = {
  welcome: (company) => `Danke für Ihren Anruf bei ${company}.`,
  menuMiss: "Bitte wählen Sie eine Sprache.",
  confirmed: "Wir machen auf Deutsch weiter.",
  howCanIHelp: "Wie kann ich Ihnen helfen?",
  didntCatch: "Das habe ich nicht verstanden. Können Sie es wiederholen?",
  goodbye: "Danke für Ihren Anruf. Auf Wiederhören.",
  transfer: (phone) => `Ich verbinde Sie mit dem Team. Sie erreichen es auch unter ${phone}.`,
  noTransfer: "Ich kann dieses Gespräch nicht weiterleiten, aber ich kann mit den hinterlegten Angaben helfen.",
  closedToday: (day) => `Heute, ${day}, haben wir geschlossen.`,
  openToday: (day, open, close) => `Heute, ${day}, sind wir von ${open} bis ${close} geöffnet.`,
  hoursLead: "Wochenöffnungszeiten.",
  closedDay: (day) => `${day}, geschlossen.`,
  openDay: (day, open, close) => `${day}, ${open} bis ${close}.`,
  openAllWeek: "Der Empfang ist jeden Tag rund um die Uhr geöffnet.",
  addressLead: (address) => `Sie finden uns unter ${address}.`,
  noAddress: "Ich habe keine Adresse hinterlegt.",
  servicesLead: "Das bieten wir an.",
  noServices: "Es ist noch keine Leistungsliste hinterlegt.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`Der Preis ist ${price}.`);
    if (duration) bits.push(`Planen Sie ${duration} ein.`);
    return bits.join(" ");
  },
  askName: "Welchen Namen darf ich für die Anfrage notieren?",
  askService: (list) => `Welche Leistung möchten Sie? ${list}.`,
  askWhen: "Welcher Tag und welche Uhrzeit passen Ihnen?",
  confirmAsk: (name, service, when) =>
    `Ich notiere ${name} für ${service}, ${when}. Soll ich das an das Team senden?`,
  confirmRetry: "Sagen Sie ja zum Senden, oder nein, um die Zeit zu ändern.",
  bookingSaved: "Die Anfrage liegt beim Team. Es bestätigt sie. Kann ich noch etwas tun?",
  noBooking: "Über diese Leitung kann ich nicht buchen. Ich kann Fragen beantworten oder Sie verbinden.",
  serviceMissing: (list) => `Diese Leistung finde ich nicht. Wir bieten ${list}.`,
  fallback: "Ich helfe bei Öffnungszeiten, Adresse, Leistungen und Terminen. Wobei darf ich helfen?",
  reached: (company) => `Sie sind bei ${company}.`,
  closedLine: (company) => `${company} nimmt auf dieser Leitung gerade keine Anrufe an.`,
  languagesAre: (list) => `Diese Leitung kann auf ${list} weitergehen. Nennen Sie eine Sprache zum Wechseln.`,
  cancelBooking: "Gut, ich buche das nicht. Wobei kann ich sonst helfen?",
  suggestions: {
    hours: "Öffnungszeiten",
    location: "Adresse",
    services: "Leistungen",
    book: "Termin buchen",
    human: "Mit einer Person sprechen",
  },
};

const pt: Phrases = {
  welcome: (company) => `Obrigado por ligar para ${company}.`,
  menuMiss: "Escolha um idioma para continuar.",
  confirmed: "Vamos continuar em português.",
  howCanIHelp: "Como posso ajudar?",
  didntCatch: "Não entendi. Pode repetir?",
  goodbye: "Obrigado pela ligação. Até logo.",
  transfer: (phone) => `Vou passar para a equipe. Você também pode ligar para ${phone}.`,
  noTransfer: "Não consigo transferir esta ligação, mas posso continuar com as informações da empresa.",
  closedToday: (day) => `Hoje, ${day}, estamos fechados.`,
  openToday: (day, open, close) => `Hoje, ${day}, estamos abertos das ${open} às ${close}.`,
  hoursLead: "Horário da semana.",
  closedDay: (day) => `${day}, fechado.`,
  openDay: (day, open, close) => `${day}, das ${open} às ${close}.`,
  openAllWeek: "A recepção funciona 24 horas, todos os dias.",
  addressLead: (address) => `O endereço é ${address}.`,
  noAddress: "Não tenho um endereço registrado.",
  servicesLead: "Estes são os serviços.",
  noServices: "Ainda não há uma lista de serviços.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`O valor é ${price}.`);
    if (duration) bits.push(`Reserve ${duration}.`);
    return bits.join(" ");
  },
  askName: "Qual nome devo anotar no pedido?",
  askService: (list) => `Qual serviço você quer? ${list}.`,
  askWhen: "Qual dia e horário ficam bons?",
  confirmAsk: (name, service, when) =>
    `Anoto ${name} para ${service}, ${when}. Envio o pedido à equipe?`,
  confirmRetry: "Diga sim para enviar, ou não para mudar o horário.",
  bookingSaved: "O pedido está com a equipe. Eles vão confirmar. Precisa de mais alguma coisa?",
  noBooking: "Não consigo reservar por esta linha. Posso responder ou passar para a equipe.",
  serviceMissing: (list) => `Não encontro esse serviço. Oferecemos ${list}.`,
  fallback: "Posso ajudar com horário, endereço, serviços e marcações. O que você precisa?",
  reached: (company) => `Você ligou para ${company}.`,
  closedLine: (company) => `${company} não está atendendo nesta linha agora.`,
  languagesAre: (list) => `Esta linha pode seguir em ${list}. Diga um idioma para trocar.`,
  cancelBooking: "Certo, não vou registrar o pedido. Em que mais posso ajudar?",
  suggestions: {
    hours: "Horário",
    location: "Endereço",
    services: "Serviços",
    book: "Marcar horário",
    human: "Falar com uma pessoa",
  },
};

const hi: Phrases = {
  welcome: (company) => `${company} पर कॉल करने के लिए धन्यवाद।`,
  menuMiss: "जारी रखने के लिए एक भाषा चुनें।",
  confirmed: "हम हिन्दी में आगे बढ़ेंगे।",
  howCanIHelp: "मैं आपकी कैसे मदद कर सकता हूँ?",
  didntCatch: "मैं समझ नहीं पाया। कृपया एक बार फिर कहें।",
  goodbye: "कॉल करने के लिए धन्यवाद। अलविदा।",
  transfer: (phone) => `मैं आपको टीम से जोड़ता हूँ। आप ${phone} पर भी कॉल कर सकते हैं।`,
  noTransfer: "मैं यह कॉल ट्रांसफर नहीं कर सकता, पर कंपनी की जानकारी से मदद कर सकता हूँ।",
  closedToday: (day) => `आज, ${day}, हम बंद हैं।`,
  openToday: (day, open, close) => `आज, ${day}, हम ${open} से ${close} तक खुले हैं।`,
  hoursLead: "सप्ताह का समय।",
  closedDay: (day) => `${day}, बंद।`,
  openDay: (day, open, close) => `${day}, ${open} से ${close}।`,
  openAllWeek: "डेस्क रोज़ 24 घंटे खुला है।",
  addressLead: (address) => `हमारा पता है ${address}.`,
  noAddress: "मेरे पास पता दर्ज नहीं है।",
  servicesLead: "हम ये सेवाएँ देते हैं।",
  noServices: "सेवाओं की सूची अभी दर्ज नहीं है।",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`शुल्क ${price} है।`);
    if (duration) bits.push(`${duration} रखें।`);
    return bits.join(" ");
  },
  askName: "अनुरोध के लिए आपका नाम क्या है?",
  askService: (list) => `आप कौन सी सेवा चाहते हैं? ${list}.`,
  askWhen: "कौन सा दिन और समय आपके लिए ठीक है?",
  confirmAsk: (name, service, when) =>
    `मैं ${name} के लिए ${service}, ${when} लिख रहा हूँ। क्या मैं इसे टीम को भेज दूँ?`,
  confirmRetry: "भेजने के लिए हाँ कहें, या समय बदलने के लिए नहीं।",
  bookingSaved: "अनुरोध टीम के पास है। वे पुष्टि करेंगे। और कुछ?",
  noBooking: "इस लाइन से मैं बुकिंग नहीं कर सकता। मैं सवालों का जवाब दे सकता हूँ या टीम से जोड़ सकता हूँ।",
  serviceMissing: (list) => `यह सेवा नहीं मिली। अभी हम ${list} देते हैं।`,
  fallback: "मैं समय, पता, सेवाएँ और अपॉइंटमेंट में मदद कर सकता हूँ। आपको क्या चाहिए?",
  reached: (company) => `आपने ${company} को कॉल किया है।`,
  closedLine: (company) => `${company} इस लाइन पर अभी कॉल नहीं ले रहा।`,
  languagesAre: (list) => `यह लाइन ${list} में चल सकती है। बदलने के लिए भाषा बोलें।`,
  cancelBooking: "ठीक है, मैं यह बुकिंग नहीं करूँगा। और किस बात में मदद करूँ?",
  suggestions: {
    hours: "समय",
    location: "पता",
    services: "सेवाएँ",
    book: "अपॉइंटमेंट",
    human: "किसी व्यक्ति से बात करें",
  },
};

const ta: Phrases = {
  welcome: (company) => `${company} க்கு அழைத்ததற்கு நன்றி.`,
  menuMiss: "தொடர ஒரு மொழியைத் தேர்ந்தெடுக்கவும்.",
  confirmed: "தமிழில் தொடர்கிறோம்.",
  howCanIHelp: "நான் உங்களுக்கு எப்படி உதவலாம்?",
  didntCatch: "எனக்கு புரியவில்லை. மீண்டும் சொல்லுங்கள்.",
  goodbye: "அழைத்ததற்கு நன்றி. வணக்கம்.",
  transfer: (phone) => `உங்களை குழுவிடம் இணைக்கிறேன். ${phone} என்ற எண்ணிலும் அழைக்கலாம்.`,
  noTransfer: "இந்த அழைப்பை மாற்ற முடியாது, ஆனால் நிறுவனத்தின் பதிவுகளால் உதவ முடியும்.",
  closedToday: (day) => `இன்று, ${day}, நாங்கள் மூடியுள்ளோம்.`,
  openToday: (day, open, close) => `இன்று, ${day}, ${open} முதல் ${close} வரை திறந்துள்ளோம்.`,
  hoursLead: "வார நேரம்.",
  closedDay: (day) => `${day}, மூடப்பட்டது.`,
  openDay: (day, open, close) => `${day}, ${open} முதல் ${close} வரை.`,
  openAllWeek: "மேசை தினமும் 24 மணி நேரமும் திறந்திருக்கும்.",
  addressLead: (address) => `எங்கள் முகவரி ${address}.`,
  noAddress: "முகவரி பதிவில் இல்லை.",
  servicesLead: "நாங்கள் வழங்கும் சேவைகள் இவை.",
  noServices: "சேவை பட்டியல் இன்னும் இல்லை.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`கட்டணம் ${price}.`);
    if (duration) bits.push(`${duration} ஒதுக்குங்கள்.`);
    return bits.join(" ");
  },
  askName: "கோரிக்கைக்கு உங்கள் பெயர் என்ன?",
  askService: (list) => `எந்த சேவை வேண்டும்? ${list}.`,
  askWhen: "எந்த நாள் மற்றும் நேரம் உங்களுக்கு வசதி?",
  confirmAsk: (name, service, when) =>
    `${name}க்கு ${service}, ${when} என்று குறிக்கிறேன். இதை குழுவுக்கு அனுப்பவா?`,
  confirmRetry: "அனுப்ப ஆம் என்று சொல்லுங்கள், நேரத்தை மாற்ற இல்லை என்று சொல்லுங்கள்.",
  bookingSaved: "கோரிக்கை குழுவிடம் உள்ளது. அவர்கள் உறுதி செய்வார்கள். வேறு ஏதாவது?",
  noBooking: "இந்த இணைப்பிலிருந்து முன்பதிவு செய்ய முடியாது. கேள்விகளுக்கு பதில் சொல்லலாம் அல்லது குழுவிடம் இணைக்கலாம்.",
  serviceMissing: (list) => `அந்த சேவை இல்லை. இப்போது ${list} உள்ளன.`,
  fallback: "நேரம், முகவரி, சேவைகள், சந்திப்புகளில் உதவலாம். உங்களுக்கு என்ன வேண்டும்?",
  reached: (company) => `நீங்கள் ${company} ஐ அழைத்துள்ளீர்கள்.`,
  closedLine: (company) => `${company} இந்த இணைப்பில் இப்போது அழைப்புகளை ஏற்கவில்லை.`,
  languagesAre: (list) => `இந்த இணைப்பு ${list} இல் தொடரலாம். மாற்ற மொழியைச் சொல்லுங்கள்.`,
  cancelBooking: "சரி, இதை பதிவு செய்யவில்லை. வேறு என்ன உதவி வேண்டும்?",
  suggestions: {
    hours: "நேரம்",
    location: "முகவரி",
    services: "சேவைகள்",
    book: "சந்திப்பு",
    human: "ஒருவரிடம் பேச",
  },
};

const si: Phrases = {
  welcome: (company) => `${company} අමතා ඔබට ස්තූතියි.`,
  menuMiss: "ඉදිරියට යාමට භාෂාවක් තෝරන්න.",
  confirmed: "අපි සිංහලෙන් ඉදිරියට යමු.",
  howCanIHelp: "මම ඔබට කෙසේ උදව් කරන්නද?",
  didntCatch: "මට ඇසුණේ නැහැ. කරුණාකර නැවත කියන්න.",
  goodbye: "ඇමතූවාට ස්තූතියි. ආයුබෝවන්.",
  transfer: (phone) => `මම ඔබව කණ්ඩායමට සම්බන්ධ කරන්නම්. ${phone} අමතන්නත් පුළුවන්.`,
  noTransfer: "මට මේ ඇමතුම මාරු කළ නොහැක. සමාගමේ විස්තර වලින් උදව් කළ හැක.",
  closedToday: (day) => `අද, ${day}, අපි වසා ඇත.`,
  openToday: (day, open, close) => `අද, ${day}, අපි ${open} සිට ${close} දක්වා විවෘතයි.`,
  hoursLead: "සතියේ වේලාවන්.",
  closedDay: (day) => `${day}, වසා ඇත.`,
  openDay: (day, open, close) => `${day}, ${open} සිට ${close} දක්වා.`,
  openAllWeek: "මේසය සෑම දිනම පැය 24 පුරා විවෘතයි.",
  addressLead: (address) => `අපේ ලිපිනය ${address}.`,
  noAddress: "ලිපිනයක් ලියා නැත.",
  servicesLead: "අපි දෙන සේවා මේවායි.",
  noServices: "සේවා ලැයිස්තුවක් තවම නැත.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`ගාස්තුව ${price}.`);
    if (duration) bits.push(`${duration} වෙන් කරන්න.`);
    return bits.join(" ");
  },
  askName: "ඉල්ලීම සඳහා ඔබේ නම කුමක්ද?",
  askService: (list) => `ඔබට අවශ්‍ය සේවාව කුමක්ද? ${list}.`,
  askWhen: "ඔබට ගැලපෙන දවස සහ වේලාව කුමක්ද?",
  confirmAsk: (name, service, when) =>
    `${name} සඳහා ${service}, ${when} ලියා තිබේ. මෙය කණ්ඩායමට යවන්නද?`,
  confirmRetry: "යවන්න නම් ඔව් කියන්න. වේලාව වෙනස් කරන්න නම් නැහැ කියන්න.",
  bookingSaved: "ඉල්ලීම කණ්ඩායම සතුයි. ඔවුන් තහවුරු කරයි. තව යමක් තිබේද?",
  noBooking: "මේ රේඛාවෙන් වෙන්කිරීම් කළ නොහැක. ප්‍රශ්නවලට උත්තර දිය හැක, නැතහොත් කණ්ඩායමට සම්බන්ධ කළ හැක.",
  serviceMissing: (list) => `ඒ සේවාව නැත. දැන් තිබෙන්නේ ${list}.`,
  fallback: "වේලාවන්, ලිපිනය, සේවා සහ වෙන්කිරීම් ගැන මට උදව් කළ හැක. ඔබට අවශ්‍ය කුමක්ද?",
  reached: (company) => `ඔබ අමතා ඇත්තේ ${company}.`,
  closedLine: (company) => `${company} දැන් මේ රේඛාවෙන් ඇමතුම් ගන්නේ නැත.`,
  languagesAre: (list) => `මේ රේඛාව ${list} භාෂාවලින් ඉදිරියට යා හැක. වෙනස් කිරීමට භාෂාවක් කියන්න.`,
  cancelBooking: "හරි, මම ඒක වෙන් නොකරමි. තව මොනවාටද උදව් අවශ්‍ය?",
  suggestions: {
    hours: "වේලාවන්",
    location: "ලිපිනය",
    services: "සේවා",
    book: "වෙන්කිරීමක්",
    human: "කෙනෙකු සමඟ කතා කරන්න",
  },
};

const ar: Phrases = {
  welcome: (company) => `شكراً لاتصالكم بـ ${company}.`,
  menuMiss: "يُرجى اختيار لغة للمتابعة.",
  confirmed: "سنتابع بالعربية.",
  howCanIHelp: "كيف يمكنني مساعدتكم؟",
  didntCatch: "لم أسمع ذلك بوضوح. هل تعيدون الكلام؟",
  goodbye: "شكراً لاتصالكم. مع السلامة.",
  transfer: (phone) => `سأحوّلكم إلى الفريق. يمكنكم أيضاً الاتصال على ${phone}.`,
  noTransfer: "لا أستطيع تحويل المكالمة، لكن يمكنني المساعدة من بيانات الشركة.",
  closedToday: (day) => `اليوم، ${day}، نحن مغلقون.`,
  openToday: (day, open, close) => `اليوم، ${day}، نعمل من ${open} إلى ${close}.`,
  hoursLead: "ساعات الأسبوع.",
  closedDay: (day) => `${day}، مغلق.`,
  openDay: (day, open, close) => `${day}، من ${open} إلى ${close}.`,
  openAllWeek: "الاستقبال مفتوح 24 ساعة كل يوم.",
  addressLead: (address) => `عنواننا هو ${address}.`,
  noAddress: "لا يوجد عنوان مسجّل.",
  servicesLead: "هذه خدماتنا.",
  noServices: "قائمة الخدمات غير مسجّلة بعد.",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}. ${description}` : name];
    if (price) bits.push(`الرسم ${price}.`);
    if (duration) bits.push(`خصصوا ${duration}.`);
    return bits.join(" ");
  },
  askName: "ما الاسم الذي أكتبه في الطلب؟",
  askService: (list) => `أي خدمة تريدون؟ ${list}.`,
  askWhen: "أي يوم ووقت يناسبكم؟",
  confirmAsk: (name, service, when) =>
    `سأسجل ${name} لـ ${service}، ${when}. هل أرسل الطلب إلى الفريق؟`,
  confirmRetry: "قولوا نعم للإرسال، أو لا لتغيير الوقت.",
  bookingSaved: "الطلب عند الفريق وسيؤكدونه. هل من شيء آخر؟",
  noBooking: "لا أستطيع الحجز من هذا الخط. أستطيع الإجابة أو تحويلكم إلى الفريق.",
  serviceMissing: (list) => `لا أجد هذه الخدمة. المتاح الآن ${list}.`,
  fallback: "أستطيع المساعدة في الساعات والعنوان والخدمات والمواعيد. ماذا تحتاجون؟",
  reached: (company) => `لقد اتصلتم بـ ${company}.`,
  closedLine: (company) => `${company} لا يستقبل المكالمات على هذا الخط الآن.`,
  languagesAre: (list) => `يمكن متابعة هذا الخط بـ ${list}. قولوا لغة للتبديل.`,
  cancelBooking: "حسناً، لن أحجز ذلك. كيف أساعد غير ذلك؟",
  suggestions: {
    hours: "ساعات العمل",
    location: "العنوان",
    services: "الخدمات",
    book: "حجز موعد",
    human: "التحدث مع موظف",
  },
};

const zh: Phrases = {
  welcome: (company) => `感谢致电${company}。`,
  menuMiss: "请先选择语言。",
  confirmed: "我们用中文继续。",
  howCanIHelp: "请问需要什么帮助？",
  didntCatch: "我没有听清，请再说一次。",
  goodbye: "感谢来电，再见。",
  transfer: (phone) => `我为您转接同事。您也可以拨打 ${phone}。`,
  noTransfer: "这条线路不能转接，我可以根据公司资料继续帮忙。",
  closedToday: (day) => `今天${day}休息。`,
  openToday: (day, open, close) => `今天${day}的营业时间是 ${open} 到 ${close}。`,
  hoursLead: "本周时间如下。",
  closedDay: (day) => `${day}休息。`,
  openDay: (day, open, close) => `${day} ${open} 到 ${close}。`,
  openAllWeek: "前台每天 24 小时开放。",
  addressLead: (address) => `地址是 ${address}。`,
  noAddress: "还没有登记地址。",
  servicesLead: "我们提供这些服务。",
  noServices: "还没有服务列表。",
  serviceDetail: (name, price, duration, description) => {
    const bits = [description ? `${name}。${description}` : name];
    if (price) bits.push(`费用是 ${price}。`);
    if (duration) bits.push(`请预留 ${duration}。`);
    return bits.join("");
  },
  askName: "请问怎么称呼您？",
  askService: (list) => `您需要哪项服务？${list}。`,
  askWhen: "哪一天、什么时间方便？",
  confirmAsk: (name, service, when) => `我记下${name}预约${service}，时间是${when}。要发给同事确认吗？`,
  confirmRetry: "说“是”就发送，说“不”就改时间。",
  bookingSaved: "请求已经交给同事，他们会确认。还需要别的帮助吗？",
  noBooking: "这条线路不能预约。我可以回答问题，或为您转接同事。",
  serviceMissing: (list) => `没有找到这项服务。目前有 ${list}。`,
  fallback: "我可以查询营业时间、地址、服务和预约。您需要哪一项？",
  reached: (company) => `这里是${company}。`,
  closedLine: (company) => `${company}这条线路现在不接听。`,
  languagesAre: (list) => `这条线路可以用${list}继续。说出语言即可切换。`,
  cancelBooking: "好的，不登记这次预约。还需要什么帮助？",
  suggestions: {
    hours: "营业时间",
    location: "地址",
    services: "服务项目",
    book: "预约",
    human: "转接人工",
  },
};

const PHRASES: Record<string, Phrases> = { en, es, fr, de, pt, hi, ta, si, ar, zh };

export function phrase(code: string): Phrases {
  return PHRASES[code] ?? en;
}
