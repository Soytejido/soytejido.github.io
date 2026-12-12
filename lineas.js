/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · líneas de ayuda y emergencias por país (se carga antes de extra.js).
   Todo funciona sin internet y sin servidor: el país se adivina en el propio teléfono
   (zona horaria y región del idioma), nunca por IP. La persona puede cambiarlo; se guarda
   solo en este teléfono ('soytejido-pais', fuera de las copias de seguridad).

   Números verificados el 2026-12-12. Fuentes (revisar al menos una vez al año):
   CO 106 y 123 ....... minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx ; directorio Minsalud (fomag.gov.co, 2026)
   MX 800 911 2000 .... findahelpline.com/mx ; paho.org (25 años de la Línea de la Vida, 2024)
   AR 0800 999 0091 ... argentina.gob.ar/node/356435 (Dispositivo 0800, 24 h, todo el país)
   CL *4141 / 131 ..... minsal.cl/linea-de-atencion-4141-no-estas-solo-no-estas-sola ; findahelpline.com/countries/cl
   PE 113 opción 5 .... andina.pe (oct. 2025, 24 h gratis) ; emergencias 106 SAMU: findahelpline.com/countries/pe
   EC 171 opción 6 .... salud.gob.ec/a-traves-de-la-linea-171-msp-ofrece-atencion-en-salud-mental (7:00 a 20:00)
   VE 0424 290 7338 ... findahelpline.com/countries/ve (LAPSI, Federación de Psicólogos de Venezuela)
   BO 800 11 30 40 .... unicef.org/bolivia/familia-segura (6:00 a 24:00) ; 118/110: smartraveller.gov.au
   PY 155 ............. lanacion.com.py (abr. 2026, MSP, 24 h, gratis, nacional)
   UY 0800 0767 ....... gub.uy (Presidencia) ; montevideo.com.uy (jul. 2026: 0800 0767 / *0767 desde celulares)
   CR 800 2737869 ..... Directorio UCR ago. 2026 (obs.ucr.ac.cr): Aquí Estoy, L-V 14-22 h, sáb 9-16 h
   PA 147 ............. telemetro.com (sep. 2025, MIDES, 24 h, WhatsApp 6694-2747) ; findahelpline.com/countries/pa
   GT 1582 ............ emisorasunidas.com (sep. 2026, línea ALMA, L-V 7-19 h) ; 110 y 128: help.unhcr.org/guatemala
   SV 7071-1302 ....... eldiariodehoy.com (2025, #TeEscucho del ISSS, 24 h, para toda la población)
   HN 150 ............. findahelpline.com/countries/hn (Teléfono de la Esperanza, gratis)
   DO *462 ............ acento.com.do (jul. 2025, Ministerio de Salud Pública) ; findahelpline.com/countries/do
   ES 024 y 112 ....... sanidad.gob.es/linea024
   PT 1411, SNS 24 .... portugal.gov.pt (nova linha 1411, set. 2025) ; simula.pt (808 24 24 24 opção 4, 24 h)
   BR 188 e 192 ....... findahelpline.com/countries/br (CVV 24 h)
   US 988 ............. findahelpline.com/countries/us
   CA 988 ............. canada.ca (9-8-8 Suicide Crisis Helpline, llamada o texto, 24 h)
   GB 116 123 y 999 ... findahelpline.com/countries/gb (Samaritans) */
(function () {
  const KEY = 'soytejido-pais';
  const get = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } };
  const set = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (e) {} };
  // [tel, como se muestra, [es, en, pt]]
  const ln = (tel, show, d) => ({ tel, show, d });
  const H24 = ['Gratis, 24 horas.', 'Free, 24 hours.', 'Gratuita, 24 horas.'];
  const EMG = ['Emergencias. Si estás en peligro ahora.', 'Emergencies. If you are in danger now.', 'Emergências. Se você está em perigo agora.'];
  const AMB = ['Ambulancias. Si estás en peligro ahora.', 'Ambulance. If you are in danger now.', 'Ambulâncias. Se você está em perigo agora.'];
  const POL = ['Policía.', 'Police.', 'Polícia.'];
  const j = (a, b) => a.map((x, i) => x + ' ' + b[i]);

  // n: nombre [es, en, pt]; pin: "no Brasil", "na Colômbia"...; l: líneas de escucha; e: emergencias
  const P = {
    CO: { n: ['Colombia', 'Colombia', 'Colômbia'], pin: 'na Colômbia', l: [ln('106', '106', j(['Línea nacional de salud mental. Escucha y orientación.', 'National mental health line. Listening and guidance.', 'Linha nacional de saúde mental. Escuta e orientação.'], H24))], e: [ln('123', '123', EMG)] },
    MX: { n: ['México', 'Mexico', 'México'], pin: 'no México', l: [ln('8009112000', '800 911 2000', j(['Línea de la Vida. Apoyo emocional y prevención del suicidio.', 'Línea de la Vida. Emotional support and suicide prevention.', 'Línea de la Vida. Apoio emocional e prevenção do suicídio.'], H24))], e: [ln('911', '911', EMG)] },
    AR: { n: ['Argentina', 'Argentina', 'Argentina'], pin: 'na Argentina', l: [ln('08009990091', '0800 999 0091', j(['Línea nacional de urgencias en salud mental. En todo el país.', 'National mental health crisis line. Nationwide.', 'Linha nacional de urgências em saúde mental. Em todo o país.'], H24))], e: [ln('911', '911', EMG)] },
    CL: { n: ['Chile', 'Chile', 'Chile'], pin: 'no Chile', l: [ln('*4141', '*4141', j(['Línea de prevención del suicidio del Ministerio de Salud. Desde cualquier celular.', 'Ministry of Health suicide prevention line. From any mobile phone.', 'Linha de prevenção do suicídio do Ministério da Saúde. De qualquer celular.'], H24))], e: [ln('131', '131', AMB)] },
    PE: { n: ['Perú', 'Peru', 'Peru'], pin: 'no Peru', l: [ln('113', '113 · 5', j(['Línea 113, opción 5: salud mental del Minsa.', 'Line 113, option 5: Ministry of Health mental health line.', 'Linha 113, opção 5: saúde mental do Ministério da Saúde.'], H24))], e: [ln('106', '106', AMB)] },
    EC: { n: ['Ecuador', 'Ecuador', 'Equador'], pin: 'no Equador', l: [ln('171', '171 · 6', ['Línea 171, opción 6: salud mental del Ministerio de Salud. Todos los días, de 7:00 a 20:00.', 'Line 171, option 6: Ministry of Health mental health line. Every day, 7 am to 8 pm.', 'Linha 171, opção 6: saúde mental do Ministério da Saúde. Todos os dias, das 7h às 20h.'])], e: [ln('911', '911', EMG)] },
    VE: { n: ['Venezuela', 'Venezuela', 'Venezuela'], pin: 'na Venezuela', l: [ln('04242907338', '0424 290 7338', ['Línea de ayuda psicológica de la Federación de Psicólogos de Venezuela. Gratis, por llamada o WhatsApp.', 'Psychological help line of the Federation of Psychologists of Venezuela. Free, by call or WhatsApp.', 'Linha de ajuda psicológica da Federação de Psicólogos da Venezuela. Gratuita, por ligação ou WhatsApp.'])], e: [ln('911', '911', EMG)] },
    BO: { n: ['Bolivia', 'Bolivia', 'Bolívia'], pin: 'na Bolívia', l: [ln('800113040', '800 11 30 40', ['Familia Segura. Apoyo emocional gratis, todos los días de 6:00 a 24:00.', 'Familia Segura. Free emotional support, every day from 6 am to midnight.', 'Familia Segura. Apoio emocional gratuito, todos os dias das 6h à meia-noite.'])], e: [ln('118', '118', AMB), ln('110', '110', POL)] },
    PY: { n: ['Paraguay', 'Paraguay', 'Paraguai'], pin: 'no Paraguai', l: [ln('155', '155', j(['Línea de salud mental del Ministerio de Salud. En todo el país.', 'Ministry of Health mental health line. Nationwide.', 'Linha de saúde mental do Ministério da Saúde. Em todo o país.'], H24))], e: [ln('911', '911', EMG)] },
    UY: { n: ['Uruguay', 'Uruguay', 'Uruguai'], pin: 'no Uruguai', l: [ln('08000767', '0800 0767', j(['Línea de prevención del suicidio. Desde el celular también puedes marcar *0767.', 'Suicide prevention line. From a mobile you can also dial *0767.', 'Linha de prevenção do suicídio. Do celular, também pode discar *0767.'], H24))], e: [ln('911', '911', EMG)] },
    CR: { n: ['Costa Rica', 'Costa Rica', 'Costa Rica'], pin: 'na Costa Rica', l: [ln('8002737869', '800 273 7869', ['Línea Aquí Estoy, del Colegio de Psicólogos. Gratis. Lunes a viernes de 14:00 a 22:00 y sábados de 9:00 a 16:00.', 'Aquí Estoy line, from the College of Psychologists. Free. Monday to Friday 2 pm to 10 pm, Saturday 9 am to 4 pm.', 'Linha Aquí Estoy, do Colégio de Psicólogos. Gratuita. Segunda a sexta das 14h às 22h e sábado das 9h às 16h.'])], e: [ln('911', '911', EMG)] },
    PA: { n: ['Panamá', 'Panama', 'Panamá'], pin: 'no Panamá', l: [ln('147', '147', j(['Tu vida importa, del MIDES. También por WhatsApp al 6694-2747.', 'Tu vida importa, from MIDES. Also on WhatsApp at 6694-2747.', 'Tu vida importa, do MIDES. Também pelo WhatsApp 6694-2747.'], H24))], e: [ln('911', '911', EMG)] },
    GT: { n: ['Guatemala', 'Guatemala', 'Guatemala'], pin: 'na Guatemala', l: [ln('1582', '1582', ['Línea ALMA de apoyo en crisis emocional. Gratis, lunes a viernes de 7:00 a 19:00. WhatsApp 3007-1582.', 'ALMA emotional crisis line. Free, Monday to Friday 7 am to 7 pm. WhatsApp 3007-1582.', 'Linha ALMA de apoio em crise emocional. Gratuita, segunda a sexta das 7h às 19h. WhatsApp 3007-1582.'])], e: [ln('128', '128', AMB), ln('110', '110', POL)] },
    SV: { n: ['El Salvador', 'El Salvador', 'El Salvador'], pin: 'em El Salvador', l: [ln('70711302', '7071-1302', j(['#TeEscucho, del ISSS. Para toda la población.', '#TeEscucho, from ISSS. Open to everyone.', '#TeEscucho, do ISSS. Para toda a população.'], H24))], e: [ln('911', '911', EMG)] },
    HN: { n: ['Honduras', 'Honduras', 'Honduras'], pin: 'em Honduras', l: [ln('150', '150', ['Teléfono de la Esperanza. Escucha gratis.', 'Teléfono de la Esperanza. Free listening line.', 'Teléfono de la Esperanza. Escuta gratuita.'])], e: [ln('911', '911', EMG)] },
    DO: { n: ['República Dominicana', 'Dominican Republic', 'República Dominicana'], pin: 'na República Dominicana', the: 1, l: [ln('*462', '*462', ['Línea de salud mental del Ministerio de Salud Pública. Gratis.', 'Ministry of Public Health mental health line. Free.', 'Linha de saúde mental do Ministério da Saúde Pública. Gratuita.'])], e: [ln('911', '911', EMG)] },
    ES: { n: ['España', 'Spain', 'Espanha'], pin: 'na Espanha', l: [ln('024', '024', j(['Línea de atención a la conducta suicida. Para ti o para alguien que te preocupa.', 'Suicide crisis line. For you or for someone you are worried about.', 'Linha de atenção ao comportamento suicida. Para você ou para alguém que te preocupa.'], H24))], e: [ln('112', '112', EMG)] },
    PT: { n: ['Portugal', 'Portugal', 'Portugal'], pin: 'em Portugal', l: [ln('1411', '1411', j(['Línea nacional de prevención del suicidio y apoyo psicológico.', 'National suicide prevention and psychological support line.', 'Linha Nacional de Prevenção do Suicídio e Apoio Psicológico.'], H24)), ln('808242424', '808 24 24 24', j(['SNS 24, opción 4: consejo psicológico.', 'SNS 24, option 4: psychological counselling (also in English).', 'SNS 24, opção 4: aconselhamento psicológico.'], H24))], e: [ln('112', '112', EMG)] },
    BR: { n: ['Brasil', 'Brazil', 'Brasil'], pin: 'no Brasil', l: [ln('188', '188', ['CVV, Centro de Valorização da Vida. Apoyo emocional gratis, 24 horas. También por chat en cvv.org.br.', 'CVV, Centro de Valorização da Vida. Free emotional support, 24 hours. Also by chat at cvv.org.br.', 'CVV, Centro de Valorização da Vida. Apoio emocional gratuito, 24 horas. Também por chat em cvv.org.br.'])], e: [ln('192', '192', ['SAMU, emergencias médicas. Si estás en peligro ahora.', 'SAMU, medical emergencies. If you are in danger now.', 'SAMU, emergências médicas. Se você está em perigo agora.'])] },
    US: { n: ['Estados Unidos', 'United States', 'Estados Unidos'], pin: 'nos Estados Unidos', the: 1, l: [ln('988', '988', ['Línea de crisis y prevención del suicidio. Llama o escribe un mensaje. Gratis, 24 horas. Atención en español.', 'Suicide & Crisis Lifeline. Call or text. Free, 24 hours. Spanish available.', 'Linha de crise e prevenção do suicídio. Ligue ou mande mensagem. Gratuita, 24 horas. Atendimento em espanhol e inglês.'])], e: [ln('911', '911', EMG)] },
    CA: { n: ['Canadá', 'Canada', 'Canadá'], pin: 'no Canadá', l: [ln('988', '988', ['Línea de crisis y prevención del suicidio. Llama o escribe un mensaje. Gratis, 24 horas, en inglés y francés.', 'Suicide Crisis Helpline. Call or text. Free, 24 hours, in English and French.', 'Linha de crise e prevenção do suicídio. Ligue ou mande mensagem. Gratuita, 24 horas, em inglês e francês.'])], e: [ln('911', '911', EMG)] },
    GB: { n: ['Reino Unido', 'United Kingdom', 'Reino Unido'], pin: 'no Reino Unido', the: 1, l: [ln('116123', '116 123', ['Samaritans. Escucha gratis, de día o de noche, en inglés.', 'Samaritans. Free listening, day or night.', 'Samaritans. Escuta gratuita, de dia ou de noite, em inglês.'])], e: [ln('999', '999', EMG)] }
  };

  // Zona horaria → país (solo los de la tabla; otra zona conocida = "otro país")
  const TZ = {
    'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Guayaquil': 'EC', 'Pacific/Galapagos': 'EC', 'America/Caracas': 'VE', 'America/La_Paz': 'BO',
    'America/Asuncion': 'PY', 'America/Montevideo': 'UY', 'America/Santiago': 'CL', 'America/Punta_Arenas': 'CL', 'Pacific/Easter': 'CL',
    'America/Costa_Rica': 'CR', 'America/Panama': 'PA', 'America/Guatemala': 'GT', 'America/El_Salvador': 'SV', 'America/Tegucigalpa': 'HN', 'America/Santo_Domingo': 'DO',
    'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Lisbon': 'PT', 'Atlantic/Madeira': 'PT', 'Atlantic/Azores': 'PT', 'Europe/London': 'GB',
    'America/Puerto_Rico': 'US', 'Pacific/Honolulu': 'US'
  };
  const tzCountry = tz => {
    if (!tz) return null;
    if (TZ[tz]) return TZ[tz];
    if (/^America\/Argentina\/|^America\/Buenos_Aires$|^America\/Cordoba$|^America\/Mendoza$/.test(tz)) return 'AR';
    if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Hermosillo|Tijuana|Bahia_Banderas)$/.test(tz)) return 'MX';
    if (/^America\/(Sao_Paulo|Rio_Branco|Manaus|Cuiaba|Campo_Grande|Belem|Fortaleza|Recife|Maceio|Bahia|Araguaina|Santarem|Porto_Velho|Boa_Vista|Eirunepe|Noronha)$/.test(tz)) return 'BR';
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Regina|Swift_Current|Halifax|Glace_Bay|Moncton|Goose_Bay|St_Johns|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Atikokan|Blanc-Sablon|Montreal)$/.test(tz)) return 'CA';
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Boise|Detroit|Menominee)$|^America\/(Indiana|Kentucky|North_Dakota)\//.test(tz)) return 'US';
    return 'XX';
  };
  function detect() {
    let tz = null; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone } catch (e) {}
    const c = tzCountry(tz);
    if (c) return c;
    // sin zona horaria: la región del idioma del teléfono (es-CO, pt-BR, en-US...)
    const ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
    for (const l of ls) { const m = /^[a-z]{2,3}[-_]([A-Z]{2})\b/i.exec(l || ''); if (m && P[m[1].toUpperCase()]) return m[1].toUpperCase() }
    return 'XX';
  }
  const li = () => window.LANG === 'en' ? 1 : window.LANG === 'pt' ? 2 : 0;
  const code = () => { const s = get(); return s && (P[s] || s === 'XX') ? s : detect() };
  window.PAIS = {
    P, detect, code, chosen: () => !!get(),
    set: c => set(c === 'auto' ? null : c),
    data: () => P[code()] || null,
    name: c => (P[c || code()] || { n: ['Otro país', 'Another country', 'Outro país'] }).n[li()],
    // "en Colombia" / "in the United States" / "na Colômbia"
    inName: c => { const k = c || code(), p = P[k]; if (!p) return ''; const i = li(); return i === 2 ? p.pin : i === 1 ? 'in ' + (p.the ? 'the ' : '') + p.n[1] : 'en ' + p.n[0] },
    desc: x => x.d[li()],
    list: () => Object.keys(P).map(k => [k, P[k].n[li()]]).sort((a, b) => a[1].localeCompare(b[1]))
  };
})();
