// i18n.js — lightweight internationalization for DOS Defender.
// Each language lives in its own HTML file (index.html = English, zh.html,
// hi.html, es.html, fr.html, id.html, pt.html, ru.html, ar.html, ja.html).
// The active dictionary is chosen from
// <html lang>; missing keys fall back to English so a partial translation
// never shows a raw key.
//
// Two mechanisms:
//   t('key', { vars })        — used by app.js for JS-generated strings
//                               (level banner, canvas labels, post-mortem
//                               summary lines)
//   data-i18n / data-i18n-html / data-i18n-attr="attr:key;attr2:key2"
//                             — static markup translated by applyStaticI18n()
//
// Level names and figure labels (ATCK/USER) are translated UI copy; there is
// no typed-input payload in this game, so every visible string is localized.

const LANG = (function resolveLang() {
  if (typeof document === 'undefined') return 'en';
  const code = document.documentElement.dataset.lang;
  if (code) return String(code).toLowerCase();
  const tag = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return tag || 'en';
})();

const STR = {
  en: {
    'meta.title': 'DOS Defender — network security simulation game',
    'meta.desc': 'DOS Defender is a retro network-security simulation: malicious requests flood your server and you must inspect, filter and block threats before the system collapses. A fast-paced browser game with a DOS-era terminal aesthetic.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Share',
    'nav.copied': 'Link copied to clipboard',

    'foot.gh': 'GitHub',
    'foot.share': 'Share',
    'foot.contact': 'Contact',
    'contact.title': 'Contact',
    'contact.name': 'Name',
    'contact.email': 'Email',
    'contact.message': 'Message',
    'contact.send': 'Send',
    'contact.sending': 'Sending…',
    'contact.success': 'Message sent — thank you!',
    'contact.error': 'Could not send — please try again later.',
    'contact.errName': 'Please enter your name.',
    'contact.errEmail': 'Please enter a valid email address.',
    'contact.errMessage': 'Message is too short — please write at least 10 characters.',
    'start.eyebrow': '// NETWORK SECURITY SIMULATION',
    'start.sub': 'Protect the Server. Survive the Surge.',
    'start.descHtml': 'You are the <strong>🖥 Server</strong>.<br>Tap <span class="bad">red figures</span> to filter attackers.<br>Let <span class="good">green figures</span> through — blocking them costs you.<br>Difficulty <strong>ramps automatically</strong> as you improve.',
    'start.attacker': 'ATTACKER',
    'start.user': 'LEGIT USER',
    'start.vs': 'VS',
    'start.boot': '▶ BOOT SERVER',
    'sound.on': 'SOUND ENABLED',
    'sound.off': 'SOUND OFF',

    'hud.served': 'SERVED',
    'hud.falsePos': 'FALSE✗',
    'hud.load': 'SERVER LOAD',
    'hud.filtered': 'FILTERED',
    'hud.lvl': 'LVL',
    'hud.xp': 'XP',

    'fig.atck': 'ATCK',
    'fig.user': 'USER',
    'canvas.critical': '⚠ CRITICAL — FILTER ATTACKERS NOW',

    'lvl.banner': '⬆ LEVEL {n} — {label}',
    'lvl.1': 'BOOTING',
    'lvl.2': 'WARMING UP',
    'lvl.3': 'INCOMING',
    'lvl.4': 'PROBING',
    'lvl.5': 'ESCALATING',
    'lvl.6': 'FLOODING',
    'lvl.7': 'STORM',
    'lvl.8': 'BARRAGE',
    'lvl.9': 'ONSLAUGHT',
    'lvl.10': 'ARMAGEDDON',

    'end.title': 'SERVER CRASHED',
    'end.sub': '// DENIAL OF SERVICE ATTACK SUCCESSFUL',
    'report.title': '// PERFORMANCE REPORT — POST-MORTEM',
    'report.served': 'Requests Served',
    'report.filtered': 'Attackers Filtered',
    'report.falsePos': 'False Positives',
    'report.level': 'Max Level Reached',
    'report.peak': 'Peak Server Load',
    'report.uptime': 'Uptime',

    'sum.falsePos': '{penalties} legitimate users were wrongly blocked (false positives). Misidentification adds load and degrades trust — red figures are attackers, green figures are users.',
    'sum.lowScore': 'Only {score} legitimate requests reached the server before collapse. Attackers overwhelmed defenses before any service baseline was established.',
    'sum.high': 'Outstanding run to Level {lvl} ({label})! At this scale, no manual firewall survives forever — real-world mitigation requires automated scrubbing centres at ISP level.',
    'sum.mid': 'Strong run to Level {lvl} ({label}). {filtered} attackers filtered, but the surge intensity eventually exceeded manual response capacity.',
    'sum.low': 'Reached Level {lvl}. {filtered} attackers filtered, but the flood rate increased faster than responses could keep up. Prioritise the fastest-moving figures first.',
    'sum.fast': ' Server fell quickly — tap attacking figures the moment they appear near the edges.',

    'end.menu': '◀ MENU',
    'end.retry': '↺ RETRY',
  },

  zh: {
    'meta.title': 'DOS Defender — 网络安全模拟游戏',
    'meta.desc': 'DOS Defender 是一款复古网络安全模拟游戏：恶意请求如潮水般涌向你的服务器，你必须在系统崩溃之前检查、过滤并拦截威胁。一款节奏紧凑的浏览器游戏，采用 DOS 时代终端美学。',

    'brand.name': 'DOS Defender',
    'nav.share': '分享',
    'nav.copied': '链接已复制到剪贴板',

    'foot.gh': 'GitHub',
    'foot.share': '分享',
    'foot.contact': '联系',
    'contact.title': '联系',
    'contact.name': '姓名',
    'contact.email': '邮箱',
    'contact.message': '留言',
    'contact.send': '发送',
    'contact.sending': '发送中…',
    'contact.success': '留言已发送——谢谢！',
    'contact.error': '发送失败——请稍后重试。',
    'contact.errName': '请输入你的名字。',
    'contact.errEmail': '请输入有效的邮箱地址。',
    'contact.errMessage': '留言太短——请至少写 10 个字符。',
    'start.eyebrow': '// 网络安全模拟',
    'start.sub': '守护服务器，挺过攻势。',
    'start.descHtml': '你是 <strong>🖥 服务器</strong>。<br>点击<span class="bad">红色人形</span>来过滤攻击者。<br>放行<span class="good">绿色人形</span>——误拦会让你付出代价。<br>难度会随你的表现<strong>自动提升</strong>。',
    'start.attacker': '攻击者',
    'start.user': '正常用户',
    'start.vs': 'VS',
    'start.boot': '▶ 启动服务器',
    'sound.on': '音效开启',
    'sound.off': '音效关闭',

    'hud.served': '已服务',
    'hud.falsePos': '误拦✗',
    'hud.load': '服务器负载',
    'hud.filtered': '已过滤',
    'hud.lvl': '等级',
    'hud.xp': '经验',

    'fig.atck': '攻击',
    'fig.user': '用户',
    'canvas.critical': '⚠ 危急——立即过滤攻击者',

    'lvl.banner': '⬆ 第 {n} 级 — {label}',
    'lvl.1': '启动中',
    'lvl.2': '预热中',
    'lvl.3': '入侵中',
    'lvl.4': '探测中',
    'lvl.5': '升级中',
    'lvl.6': '洪泛中',
    'lvl.7': '风暴',
    'lvl.8': '齐射',
    'lvl.9': '猛攻',
    'lvl.10': '世界末日',

    'end.title': '服务器崩溃',
    'end.sub': '// 拒绝服务攻击得手',
    'report.title': '// 性能报告 — 事后分析',
    'report.served': '已服务请求',
    'report.filtered': '已过滤攻击者',
    'report.falsePos': '误报',
    'report.level': '最高等级',
    'report.peak': '峰值负载',
    'report.uptime': '运行时间',

    'sum.falsePos': '{penalties} 名正常用户被误拦（误报）。误判会增加负载并损害信任——红色人形是攻击者，绿色人形是用户。',
    'sum.lowScore': '崩溃前只有 {score} 个正常请求到达服务器。攻击者在服务基线建立之前就压垮了防御。',
    'sum.high': '一路打到第 {lvl} 级（{label}），表现出色！在这个规模下，没有任何手动防火墙能永远存活——现实中的缓解手段需要 ISP 级别的自动清洗中心。',
    'sum.mid': '强势战至第 {lvl} 级（{label}）。已过滤 {filtered} 名攻击者，但攻势的强度最终超出了手动响应能力。',
    'sum.low': '到达第 {lvl} 级。已过滤 {filtered} 名攻击者，但洪泛速率增长得比响应跟上得更快。优先处理移动最快的人形。',
    'sum.fast': ' 服务器很快就崩溃了——它们一出现在边缘就点击攻击性人形。',

    'end.menu': '◀ 菜单',
    'end.retry': '↺ 重试',
  },

  hi: {
    'meta.title': 'DOS Defender — नेटवर्क सुरक्षा सिम्युलेशन गेम',
    'meta.desc': 'DOS Defender एक रेट्रो नेटवर्क-सुरक्षा सिम्युलेशन है: दुर्भावनापूर्ण अनुरोध आपके सर्वर पर टूट पड़ते हैं और आपको सिस्टम के ढहने से पहले खतरों की जाँच, फ़िल्टरिंग और रोकथाम करनी होती है। तेज़-रफ़्तार ब्राउज़र गेम, DOS-युग के टर्मिनल सौंदर्य के साथ।',

    'brand.name': 'DOS Defender',
    'nav.share': 'साझा करें',
    'nav.copied': 'लिंक क्लिपबोर्ड पर कॉपी हुआ',

    'foot.gh': 'GitHub',
    'foot.share': 'साझा करें',
    'foot.contact': 'संपर्क',
    'contact.title': 'संपर्क',
    'contact.name': 'नाम',
    'contact.email': 'ईमेल',
    'contact.message': 'संदेश',
    'contact.send': 'भेजें',
    'contact.sending': 'भेजा जा रहा है…',
    'contact.success': 'संदेश भेजा गया — धन्यवाद!',
    'contact.error': 'भेजा नहीं जा सका — कृपया बाद में प्रयास करें।',
    'contact.errName': 'कृपया अपना नाम दर्ज करें।',
    'contact.errEmail': 'कृपया एक मान्य ईमेल पता दर्ज करें।',
    'contact.errMessage': 'संदेश बहुत छोटा है — कृपया कम से कम 10 अक्षर लिखें।',
    'start.eyebrow': '// नेटवर्क सुरक्षा सिम्युलेशन',
    'start.sub': 'सर्वर की रक्षा करें। हमले से बचें।',
    'start.descHtml': 'आप <strong>🖥 सर्वर</strong> हैं।<br><span class="bad">लाल आकृतियों</span> को टैप करके हमलावरों को फ़िल्टर करें।<br><span class="good">हरी आकृतियों</span> को अंदर जाने दें — उन्हें रोकने पर आपको नुकसान होता है।<br>आपकी प्रगति के साथ कठिनाई <strong>अपने आप बढ़ती</strong> है।',
    'start.attacker': 'हमलावर',
    'start.user': 'सामान्य उपयोगकर्ता',
    'start.vs': 'VS',
    'start.boot': '▶ सर्वर बूट करें',
    'sound.on': 'साउंड चालू',
    'sound.off': 'साउंड बंद',

    'hud.served': 'सर्व की गई',
    'hud.falsePos': 'गलत✗',
    'hud.load': 'सर्वर लोड',
    'hud.filtered': 'फ़िल्टर किए',
    'hud.lvl': 'स्तर',
    'hud.xp': 'XP',

    'fig.atck': 'हमला',
    'fig.user': 'उपयोगकर्ता',
    'canvas.critical': '⚠ गंभीर — अभी हमलावर फ़िल्टर करें',

    'lvl.banner': '⬆ लेवल {n} — {label}',
    'lvl.1': 'बूट हो रहा',
    'lvl.2': 'वार्मिंग अप',
    'lvl.3': 'इनकमिंग',
    'lvl.4': 'प्रोबिंग',
    'lvl.5': 'एस्केलेटिंग',
    'lvl.6': 'फ्लडिंग',
    'lvl.7': 'स्टॉर्म',
    'lvl.8': 'बैरिज',
    'lvl.9': 'ऑनस्लॉट',
    'lvl.10': 'आर्मगेडन',

    'end.title': 'सर्वर क्रैश हुआ',
    'end.sub': '// डिनायल ऑफ़ सर्विस अटैक सफल',
    'report.title': '// परफ़ॉर्मेंस रिपोर्ट — पोस्ट-मॉर्टम',
    'report.served': 'सेवा दिए गए अनुरोध',
    'report.filtered': 'फ़िल्टर किए गए हमलावर',
    'report.falsePos': 'झूठी सूचनाएँ',
    'report.level': 'अधिकतम स्तर',
    'report.peak': 'शिखर लोड',
    'report.uptime': 'अपटाइम',

    'sum.falsePos': '{penalties} वैध उपयोगकर्ताओं को गलती से रोक दिया गया (false positives)। गलत पहचान लोड बढ़ाती है और भरोसा घटाती है — लाल आकृतियाँ हमलावर हैं, हरी आकृतियाँ उपयोगकर्ता।',
    'sum.lowScore': 'क्रैश से पहले केवल {score} वैध अनुरोध सर्वर तक पहुँचे। सेवा की कोई आधार-रेखा स्थापित होने से पहले हमलावरों ने रक्षा पर हावी हो गए।',
    'sum.high': 'लेवल {lvl} ({label}) तक शानदार रन! इस पैमाने पर कोई मैन्युअल फ़ायरवॉल हमेशा नहीं टिकता — वास्तविक दुनिया में मिटिगेशन के लिए ISP स्तर पर स्वचालित स्क्रबिंग केंद्र चाहिए।',
    'sum.mid': 'लेवल {lvl} ({label}) तक मज़बूत रन। {filtered} हमलावर फ़िल्टर किए गए, लेकिन उभार की तीव्रता अंततः मैन्युअल प्रतिक्रिया क्षमता से आगे निकल गई।',
    'sum.low': 'लेवल {lvl} पहुँचा। {filtered} हमलावर फ़िल्टर किए गए, लेकिन बाढ़ की रफ़्तार प्रतिक्रियाओं से तेज़ी से बढ़ी। सबसे तेज़-चलती आकृतियों को पहले प्राथमिकता दें।',
    'sum.fast': ' सर्वर जल्दी गिर गया — किनारों पर दिखते ही आक्रमणकारी आकृतियों को टैप करें।',

    'end.menu': '◀ मेनू',
    'end.retry': '↺ पुनः प्रयास',
  },

  es: {
    'meta.title': 'DOS Defender — simulación de seguridad de red',
    'meta.desc': 'DOS Defender es una simulación retro de seguridad de red: peticiones maliciosas inundan tu servidor y debes inspeccionar, filtrar y bloquear amenazas antes del colapso. Un juego de navegador trepidante con estética de terminal de la era DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Compartir',
    'nav.copied': 'Enlace copiado al portapapeles',

    'foot.gh': 'GitHub',
    'foot.share': 'Compartir',
    'foot.contact': 'Contacto',
    'contact.title': 'Contacto',
    'contact.name': 'Nombre',
    'contact.email': 'Correo',
    'contact.message': 'Mensaje',
    'contact.send': 'Enviar',
    'contact.sending': 'Enviando…',
    'contact.success': 'Mensaje enviado — ¡gracias!',
    'contact.error': 'No se pudo enviar — inténtalo más tarde.',
    'contact.errName': 'Introduce tu nombre.',
    'contact.errEmail': 'Introduce una dirección de email válida.',
    'contact.errMessage': 'El mensaje es demasiado corto — escribe al menos 10 caracteres.',
    'start.eyebrow': '// SIMULACIÓN DE SEGURIDAD DE RED',
    'start.sub': 'Protege el servidor. Sobrevive a la avalancha.',
    'start.descHtml': 'Eres el <strong>🖥 Servidor</strong>.<br>Toca las <span class="bad">figuras rojas</span> para filtrar atacantes.<br>Deja pasar las <span class="good">figuras verdes</span> — bloquearlas te cuesta.<br>La dificultad <strong>aumenta automáticamente</strong> a medida que mejoras.',
    'start.attacker': 'ATACANTE',
    'start.user': 'USUARIO',
    'start.vs': 'VS',
    'start.boot': '▶ ARRANCAR SERVIDOR',
    'sound.on': 'SONIDO ACTIVADO',
    'sound.off': 'SONIDO DESACTIVADO',

    'hud.served': 'SERVIDAS',
    'hud.falsePos': 'FALSO✗',
    'hud.load': 'CARGA',
    'hud.filtered': 'FILTRADAS',
    'hud.lvl': 'NIV',
    'hud.xp': 'XP',

    'fig.atck': 'ATAQ',
    'fig.user': 'USU',
    'canvas.critical': '⚠ CRÍTICO — ¡FILTRA ATACANTES AHORA!',

    'lvl.banner': '⬆ NIVEL {n} — {label}',
    'lvl.1': 'ARRANCANDO',
    'lvl.2': 'CALENTANDO',
    'lvl.3': 'ENTRADA',
    'lvl.4': 'SONDEANDO',
    'lvl.5': 'ESCALANDO',
    'lvl.6': 'INUNDANDO',
    'lvl.7': 'TORMENTA',
    'lvl.8': 'ANDANADA',
    'lvl.9': 'ASALTO',
    'lvl.10': 'ARMAGEDÓN',

    'end.title': 'SERVIDOR CAÍDO',
    'end.sub': '// ATAQUE DE DENEGACIÓN DE SERVICIO EXITOSO',
    'report.title': '// INFORME DE RENDIMIENTO — ANÁLISIS POST-MORTEM',
    'report.served': 'Peticiones servidas',
    'report.filtered': 'Atacantes filtrados',
    'report.falsePos': 'Falsos positivos',
    'report.level': 'Nivel máximo alcanzado',
    'report.peak': 'Carga máxima',
    'report.uptime': 'Tiempo activo',

    'sum.falsePos': '{penalties} usuarios legítimos fueron bloqueados por error (falsos positivos). La identificación errónea añade carga y degrada la confianza — las figuras rojas son atacantes, las verdes usuarios.',
    'sum.lowScore': 'Solo {score} peticiones legítimas llegaron al servidor antes del colapso. Los atacantes superaron las defensas antes de establecer una línea base.',
    'sum.high': '¡Excelente partida hasta el Nivel {lvl} ({label})! A esta escala, ningún cortafuegos manual sobrevive para siempre — la mitigación real requiere centros de limpieza automatizados a nivel de ISP.',
    'sum.mid': 'Fuerte partida hasta el Nivel {lvl} ({label}). {filtered} atacantes filtrados, pero la intensidad de la avalancha superó la capacidad de respuesta manual.',
    'sum.low': 'Alcanzaste el Nivel {lvl}. {filtered} atacantes filtrados, pero la inundación creció más rápido de lo que las respuestas podían seguir. Prioriza primero las figuras más rápidas.',
    'sum.fast': ' El servidor cayó rápido — toca las figuras atacantes en cuanto aparezcan en los bordes.',

    'end.menu': '◀ MENÚ',
    'end.retry': '↺ REINTENTAR',
  },

  fr: {
    'meta.title': 'DOS Defender — simulation de sécurité réseau',
    'meta.desc': 'DOS Defender est une simulation rétro de sécurité réseau : des requêtes malveillantes submergent votre serveur et vous devez inspecter, filtrer et bloquer les menaces avant l’effondrement. Un jeu de navigateur rythmé à l’esthétique terminal des années DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Partager',
    'nav.copied': 'Lien copié dans le presse-papiers',

    'foot.gh': 'GitHub',
    'foot.share': 'Partager',
    'foot.contact': 'Contact',
    'contact.title': 'Contact',
    'contact.name': 'Nom',
    'contact.email': 'E-mail',
    'contact.message': 'Message',
    'contact.send': 'Envoyer',
    'contact.sending': 'Envoi…',
    'contact.success': 'Message envoyé — merci !',
    'contact.error': 'Envoi impossible — réessayez plus tard.',
    'contact.errName': 'Veuillez saisir votre nom.',
    'contact.errEmail': 'Veuillez saisir une adresse e-mail valide.',
    'contact.errMessage': 'Message trop court — écrivez au moins 10 caractères.',
    'start.eyebrow': '// SIMULATION DE SÉCURITÉ RÉSEAU',
    'start.sub': 'Protégez le serveur. Survivez à la vague.',
    'start.descHtml': 'Vous êtes le <strong>🖥 Serveur</strong>.<br>Touchez les <span class="bad">figures rouges</span> pour filtrer les attaquants.<br>Laissez passer les <span class="good">figures vertes</span> — les bloquer vous coûte.<br>La difficulté <strong>augmente automatiquement</strong> à mesure que vous progressez.',
    'start.attacker': 'ATTAQUANT',
    'start.user': 'UTILISATEUR',
    'start.vs': 'VS',
    'start.boot': '▶ DÉMARRER LE SERVEUR',
    'sound.on': 'SON ACTIVÉ',
    'sound.off': 'SON COUPÉ',

    'hud.served': 'SERVIES',
    'hud.falsePos': 'FAUX✗',
    'hud.load': 'CHARGE',
    'hud.filtered': 'FILTRÉES',
    'hud.lvl': 'NIV',
    'hud.xp': 'XP',

    'fig.atck': 'ATQ',
    'fig.user': 'USU',
    'canvas.critical': '⚠ CRITIQUE — FILTREZ LES ATTAQUANTS MAINTENANT',

    'lvl.banner': '⬆ NIVEAU {n} — {label}',
    'lvl.1': 'DÉMARRAGE',
    'lvl.2': 'ÉCHAUFFEMENT',
    'lvl.3': 'INTRUSION',
    'lvl.4': 'SONDE',
    'lvl.5': 'ESCALADE',
    'lvl.6': 'INONDATION',
    'lvl.7': 'TEMPÊTE',
    'lvl.8': 'RAFALE',
    'lvl.9': 'ASSAUT',
    'lvl.10': 'ARMAGÉDON',

    'end.title': 'SERVEUR EN PANNE',
    'end.sub': '// ATTAQUE PAR DÉNI DE SERVICE RÉUSSIE',
    'report.title': '// RAPPORT DE PERFORMANCE — ANALYSE POST-MORTEM',
    'report.served': 'Requêtes servies',
    'report.filtered': 'Attaquants filtrés',
    'report.falsePos': 'Faux positifs',
    'report.level': 'Niveau max atteint',
    'report.peak': 'Charge de pointe',
    'report.uptime': 'Durée de fonctionnement',

    'sum.falsePos': '{penalties} utilisateurs légitimes ont été bloqués par erreur (faux positifs). Une mauvaise identification ajoute de la charge et dégrade la confiance — les figures rouges sont des attaquants, les vertes des utilisateurs.',
    'sum.lowScore': 'Seules {score} requêtes légitimes ont atteint le serveur avant l’effondrement. Les attaquants ont submergé les défenses avant même qu’une base de service ne soit établie.',
    'sum.high': 'Excellente partie jusqu’au niveau {lvl} ({label}) ! À cette échelle, aucun pare-feu manuel ne survit pour toujours — la mitigation réelle exige des centres de nettoyage automatisés au niveau des FAI.',
    'sum.mid': 'Belle partie jusqu’au niveau {lvl} ({label}). {filtered} attaquants filtrés, mais l’intensité de la vague a fini par dépasser la capacité de réponse manuelle.',
    'sum.low': 'Niveau {lvl} atteint. {filtered} attaquants filtrés, mais le débit de l’inondation a augmenté plus vite que les réponses ne pouvaient suivre. Priorisez d’abord les figures les plus rapides.',
    'sum.fast': ' Le serveur est tombé vite — touchez les figures attaquantes dès qu’elles apparaissent au bord.',

    'end.menu': '◀ MENU',
    'end.retry': '↺ RÉESSAYER',
  },

  id: {
    'meta.title': 'DOS Defender — simulasi keamanan jaringan',
    'meta.desc': 'DOS Defender adalah simulasi keamanan jaringan retro: permintaan berbahaya membanjiri servermu dan kamu harus memeriksa, memfilter, dan memblokir ancaman sebelum sistem kolaps. Game browser seru dengan estetika terminal era DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Bagikan',
    'nav.copied': 'Tautan disalin ke papan klip',

    'foot.gh': 'GitHub',
    'foot.share': 'Bagikan',
    'foot.contact': 'Kontak',
    'contact.title': 'Kontak',
    'contact.name': 'Nama',
    'contact.email': 'Email',
    'contact.message': 'Pesan',
    'contact.send': 'Kirim',
    'contact.sending': 'Mengirim…',
    'contact.success': 'Pesan terkirim — terima kasih!',
    'contact.error': 'Gagal mengirim — coba lagi nanti.',
    'contact.errName': 'Masukkan nama Anda.',
    'contact.errEmail': 'Masukkan alamat email yang valid.',
    'contact.errMessage': 'Pesan terlalu pendek — tulis minimal 10 karakter.',
    'start.eyebrow': '// SIMULASI KEAMANAN JARINGAN',
    'start.sub': 'Lindungi Server. Bertahan dari Serangan.',
    'start.descHtml': 'Kamu adalah <strong>🖥 Server</strong>.<br>Ketuk <span class="bad">figur merah</span> untuk memfilter penyerang.<br>Biarkan <span class="good">figur hijau</span> lewat — memblokirnya merugikanmu.<br>Kesulitan <strong>naik otomatis</strong> seiring kamu membaik.',
    'start.attacker': 'PENYERANG',
    'start.user': 'PENGGUNA',
    'start.vs': 'VS',
    'start.boot': '▶ Nyalakan Server',
    'sound.on': 'SUARA NYALA',
    'sound.off': 'SUARA MATI',

    'hud.served': 'DILAYANI',
    'hud.falsePos': 'SALAH✗',
    'hud.load': 'BEBAN',
    'hud.filtered': 'TERFILTER',
    'hud.lvl': 'LVL',
    'hud.xp': 'XP',

    'fig.atck': 'SERANG',
    'fig.user': 'USER',
    'canvas.critical': '⚠ KRITIS — FILTER PENYERANG SEKARANG',

    'lvl.banner': '⬆ LEVEL {n} — {label}',
    'lvl.1': 'MENYALA',
    'lvl.2': 'PEMANASAN',
    'lvl.3': 'SERANGAN',
    'lvl.4': 'MENGINTAI',
    'lvl.5': 'NAIK',
    'lvl.6': 'BANJIR',
    'lvl.7': 'BADAI',
    'lvl.8': 'HUJAN',
    'lvl.9': 'SERBUAN',
    'lvl.10': 'ARMAGEDDON',

    'end.title': 'SERVER RUNTUH',
    'end.sub': '// SERANGAN DENIAL OF SERVICE BERHASIL',
    'report.title': '// LAPORAN KINERJA — POST-MORTEM',
    'report.served': 'Permintaan Dilayani',
    'report.filtered': 'Penyerang Difilter',
    'report.falsePos': 'Positif Palsu',
    'report.level': 'Level Tertinggi',
    'report.peak': 'Beban Puncak',
    'report.uptime': 'Waktu Aktif',

    'sum.falsePos': '{penalties} pengguna sah salah diblokir (positif palsu). Salah identifikasi menambah beban dan menurunkan kepercayaan — figur merah adalah penyerang, figur hijau adalah pengguna.',
    'sum.lowScore': 'Hanya {score} permintaan sah yang sampai ke server sebelum kolaps. Penyerang mengalahkan pertahanan sebelum garis dasar layanan terbentuk.',
    'sum.high': 'Lari luar biasa hingga Level {lvl} ({label})! Pada skala ini, firewall manual tidak akan bertahan selamanya — mitigasi nyata memerlukan pusat pembersihan otomatis di tingkat ISP.',
    'sum.mid': 'Lari kuat hingga Level {lvl} ({label}). {filtered} penyerang difilter, tetapi intensitas gelombang akhirnya melebihi kapasitas respons manual.',
    'sum.low': 'Mencapai Level {lvl}. {filtered} penyerang difilter, tetapi laju banjir naik lebih cepat daripada respons bisa mengikuti. Prioritaskan figur yang bergerak tercepat dulu.',
    'sum.fast': ' Server runtuh cepat — ketuk figur penyerang begitu muncul di tepi.',

    'end.menu': '◀ MENU',
    'end.retry': '↺ COBA LAGI',
  },

  pt: {
    'meta.title': 'DOS Defender — jogo de simulação de segurança de rede',
    'meta.desc': 'DOS Defender é uma simulação retrô de segurança de rede: requisições maliciosas inundam seu servidor e você deve inspecionar, filtrar e bloquear ameaças antes do colapso. Um jogo de navegador eletrizante com estética de terminal da era DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Compartilhar',
    'nav.copied': 'Link copiado para a área de transferência',

    'foot.gh': 'GitHub',
    'foot.share': 'Compartilhar',
    'foot.contact': 'Contato',
    'contact.title': 'Contato',
    'contact.name': 'Nome',
    'contact.email': 'E-mail',
    'contact.message': 'Mensagem',
    'contact.send': 'Enviar',
    'contact.sending': 'Enviando…',
    'contact.success': 'Mensagem enviada — obrigado!',
    'contact.error': 'Não foi possível enviar — tente novamente mais tarde.',
    'contact.errName': 'Introduza o seu nome.',
    'contact.errEmail': 'Introduza um endereço de email válido.',
    'contact.errMessage': 'A mensagem é muito curta — escreva pelo menos 10 caracteres.',
    'start.eyebrow': '// SIMULAÇÃO DE SEGURANÇA DE REDE',
    'start.sub': 'Proteja o servidor. Sobreviva à onda.',
    'start.descHtml': 'Você é o <strong>🖥 Servidor</strong>.<br>Toque nas <span class="bad">figuras vermelhas</span> para filtrar atacantes.<br>Deixe passar as <span class="good">figuras verdes</span> — bloqueá-las custa pontos.<br>A dificuldade <strong>aumenta automaticamente</strong> conforme você melhora.',
    'start.attacker': 'ATACANTE',
    'start.user': 'USUÁRIO',
    'start.vs': 'VS',
    'start.boot': '▶ INICIAR SERVIDOR',
    'sound.on': 'SOM ATIVADO',
    'sound.off': 'SOM DESATIVADO',

    'hud.served': 'ATENDIDAS',
    'hud.falsePos': 'FALSO✗',
    'hud.load': 'CARGA',
    'hud.filtered': 'FILTRADAS',
    'hud.lvl': 'NÍV',
    'hud.xp': 'XP',

    'fig.atck': 'ATAQ',
    'fig.user': 'USU',
    'canvas.critical': '⚠ CRÍTICO — FILTRE ATACANTES AGORA',

    'lvl.banner': '⬆ NÍVEL {n} — {label}',
    'lvl.1': 'INICIANDO',
    'lvl.2': 'AQUECENDO',
    'lvl.3': 'INTRUSÃO',
    'lvl.4': 'SONDANDO',
    'lvl.5': 'ESCALANDO',
    'lvl.6': 'INUNDANDO',
    'lvl.7': 'TEMPESTADE',
    'lvl.8': 'RAJADA',
    'lvl.9': 'INVASÃO',
    'lvl.10': 'ARMAGÉDON',

    'end.title': 'SERVIDOR CAÍDO',
    'end.sub': '// ATAQUE DE NEGAÇÃO DE SERVIÇO BEM-SUCEDIDO',
    'report.title': '// RELATÓRIO DE DESEMPENHO — ANÁLISE PÓS-MORTEM',
    'report.served': 'Requisições atendidas',
    'report.filtered': 'Atacantes filtrados',
    'report.falsePos': 'Falsos positivos',
    'report.level': 'Nível máximo alcançado',
    'report.peak': 'Carga máxima do servidor',
    'report.uptime': 'Tempo ativo',

    'sum.falsePos': '{penalties} usuários legítimos foram bloqueados por engano (falsos positivos). A identificação errada aumenta a carga e degrada a confiança — figuras vermelhas são atacantes, verdes são usuários.',
    'sum.lowScore': 'Apenas {score} requisições legítimas chegaram ao servidor antes do colapso. Os atacantes superaram as defesas antes de qualquer linha de base de serviço.',
    'sum.high': 'Corrida excepcional até o Nível {lvl} ({label})! Nessa escala, nenhum firewall manual sobrevive para sempre — a mitigação real exige centros de limpeza automatizados no nível do ISP.',
    'sum.mid': 'Corrida forte até o Nível {lvl} ({label}). {filtered} atacantes filtrados, mas a intensidade da onda superou a capacidade de resposta manual.',
    'sum.low': 'Alcançou o Nível {lvl}. {filtered} atacantes filtrados, mas a taxa de inundação cresceu mais rápido do que as respostas podiam acompanhar. Priorize primeiro as figuras mais rápidas.',
    'sum.fast': ' O servidor caiu rápido — toque nas figuras atacantes assim que aparecerem nas bordas.',

    'end.menu': '◀ MENU',
    'end.retry': '↺ TENTAR DE NOVO',
  },

  ru: {
    'meta.title': 'DOS Defender — симуляция сетевой безопасности',
    'meta.desc': 'DOS Defender — ретро-симуляция сетевой безопасности: вредоносные запросы обрушиваются на ваш сервер, и вы должны проверять, фильтровать и блокировать угрозы до краха системы. Захватывающая браузерная игра в стиле терминала эпохи DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Поделиться',
    'nav.copied': 'Ссылка скопирована в буфер обмена',

    'foot.gh': 'GitHub',
    'foot.share': 'Поделиться',
    'foot.contact': 'Контакты',
    'contact.title': 'Контакты',
    'contact.name': 'Имя',
    'contact.email': 'Эл. почта',
    'contact.message': 'Сообщение',
    'contact.send': 'Отправить',
    'contact.sending': 'Отправка…',
    'contact.success': 'Сообщение отправлено — спасибо!',
    'contact.error': 'Не удалось отправить — попробуйте позже.',
    'contact.errName': 'Введите ваше имя.',
    'contact.errEmail': 'Введите действительный адрес электронной почты.',
    'contact.errMessage': 'Сообщение слишком короткое — напишите не менее 10 символов.',
    'start.eyebrow': '// СИМУЛЯЦИЯ СЕТЕВОЙ БЕЗОПАСНОСТИ',
    'start.sub': 'Защитите сервер. Переживите атаку.',
    'start.descHtml': 'Вы — <strong>🖥 Сервер</strong>.<br>Нажимайте на <span class="bad">красные фигуры</span>, чтобы фильтровать атакующих.<br>Пропускайте <span class="good">зелёные фигуры</span> — их блокировка обходится дорого.<br>Сложность <strong>растёт автоматически</strong> по мере вашего прогресса.',
    'start.attacker': 'АТАКУЮЩИЙ',
    'start.user': 'ПОЛЬЗОВАТЕЛЬ',
    'start.vs': 'VS',
    'start.boot': '▶ ЗАПУСТИТЬ СЕРВЕР',
    'sound.on': 'ЗВУК ВКЛ',
    'sound.off': 'ЗВУК ВЫКЛ',

    'hud.served': 'ОБРАБОТАНО',
    'hud.falsePos': 'ЛОЖН.✗',
    'hud.load': 'НАГРУЗКА',
    'hud.filtered': 'ФИЛЬТР.',
    'hud.lvl': 'УРВ',
    'hud.xp': 'ОП',

    'fig.atck': 'АТК',
    'fig.user': 'ПОЛЬЗ',
    'canvas.critical': '⚠ КРИТИЧНО — ФИЛЬТРУЙТЕ АТАКУЮЩИХ',

    'lvl.banner': '⬆ УРОВЕНЬ {n} — {label}',
    'lvl.1': 'ЗАГРУЗКА',
    'lvl.2': 'РАЗОГРЕВ',
    'lvl.3': 'ВТОРЖЕНИЕ',
    'lvl.4': 'ЗОНДИРОВАНИЕ',
    'lvl.5': 'ЭСКАЛАЦИЯ',
    'lvl.6': 'ФЛУД',
    'lvl.7': 'ШТОРМ',
    'lvl.8': 'ЗАЛП',
    'lvl.9': 'ШТУРМ',
    'lvl.10': 'АРМАГЕДДОН',

    'end.title': 'СЕРВЕР УПАЛ',
    'end.sub': '// АТАКА ОТКАЗА В ОБСЛУЖИВАНИИ УСПЕШНА',
    'report.title': '// ОТЧЁТ О ПРОИЗВОДИТЕЛЬНОСТИ — ПОСТ-МОРТЕМ',
    'report.served': 'Обработано запросов',
    'report.filtered': 'Отфильтровано атакующих',
    'report.falsePos': 'Ложные срабатывания',
    'report.level': 'Максимальный уровень',
    'report.peak': 'Пиковая нагрузка',
    'report.uptime': 'Время работы',

    'sum.falsePos': '{penalties} легитимных пользователей были ошибочно заблокированы (ложные срабатывания). Неверная идентификация добавляет нагрузку и снижает доверие — красные фигуры атакующие, зелёные — пользователи.',
    'sum.lowScore': 'До краха сервер обработал лишь {score} легитимных запросов. Атакующие перегрузили оборону до установления базовой линии.',
    'sum.high': 'Выдающийся забег до уровня {lvl} ({label})! В таком масштабе ни один ручной файрвол не продержится вечно — реальная защита требует автоматических скруббинговых центров на уровне провайдера.',
    'sum.mid': 'Сильный забег до уровня {lvl} ({label}). Отфильтровано {filtered} атакующих, но интенсивность волны в итоге превысила возможности ручного реагирования.',
    'sum.low': 'Достигнут уровень {lvl}. Отфильтровано {filtered} атакующих, но поток рос быстрее, чем успевали ответы. Сначала приоритет отдавайте самым быстрым фигурам.',
    'sum.fast': ' Сервер пал быстро — нажимайте на атакующие фигуры сразу при появлении у краёв.',

    'end.menu': '◀ МЕНЮ',
    'end.retry': '↺ ЕЩЁ РАЗ',
  },

  ar: {
    'meta.title': 'DOS Defender — لعبة محاكاة أمن الشبكات',
    'meta.desc': 'DOS Defender محاكاة ريترو لأمن الشبكات: طلبات خبيثة تغمر خادمك وعليك فحص التهديدات وتصفيتها وحظرها قبل انهيار النظام. لعبة متصفح سريعة بإطلالة طرفية من عصر DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'مشاركة',
    'nav.copied': 'تم نسخ الرابط إلى الحافظة',

    'foot.gh': 'GitHub',
    'foot.share': 'مشاركة',
    'foot.contact': 'اتصل بنا',
    'contact.title': 'اتصل بنا',
    'contact.name': 'الاسم',
    'contact.email': 'البريد الإلكتروني',
    'contact.message': 'الرسالة',
    'contact.send': 'إرسال',
    'contact.sending': 'جارٍ الإرسال…',
    'contact.success': 'أُرسلت الرسالة — شكرًا لك!',
    'contact.error': 'تعذّر الإرسال — حاول لاحقًا.',
    'contact.errName': 'يرجى إدخال اسمك.',
    'contact.errEmail': 'يرجى إدخال عنوان بريد إلكتروني صالح.',
    'contact.errMessage': 'الرسالة قصيرة جدًا — يرجى كتابة 10 أحرف على الأقل.',
    'start.eyebrow': '// محاكاة أمن الشبكات',
    'start.sub': 'احمِ الخادم. انجُ من الهجوم.',
    'start.descHtml': 'أنت <strong>🖥 الخادم</strong>.<br>اضغط على <span class="bad">الأشكال الحمراء</span> لتصفية المهاجمين.<br>دع <span class="good">الأشكال الخضراء</span> تمر — حظرها يكلّفك.<br>الصعوبة <strong>تتصاعد تلقائياً</strong> كلما تحسّنت.',
    'start.attacker': 'مهاجم',
    'start.user': 'مستخدم',
    'start.vs': 'ضد',
    'start.boot': '▶ تشغيل الخادم',
    'sound.on': 'الصوت مفعّل',
    'sound.off': 'الصوت معطّل',

    'hud.served': 'مخدومة',
    'hud.falsePos': 'خطأ✗',
    'hud.load': 'حمل الخادم',
    'hud.filtered': 'مصفاة',
    'hud.lvl': 'مس',
    'hud.xp': 'XP',

    'fig.atck': 'هجوم',
    'fig.user': 'مستخدم',
    'canvas.critical': '⚠ حرج — صفِّ المهاجمين الآن',

    'lvl.banner': '⬆ المستوى {n} — {label}',
    'lvl.1': 'يبدأ',
    'lvl.2': 'يسخن',
    'lvl.3': 'تسلل',
    'lvl.4': 'استطلاع',
    'lvl.5': 'تصعيد',
    'lvl.6': 'فيضان',
    'lvl.7': 'عاصفة',
    'lvl.8': 'سحابة',
    'lvl.9': 'هجوم شامل',
    'lvl.10': 'نهاية العالم',

    'end.title': 'انهار الخادم',
    'end.sub': '// نجح هجوم حجب الخدمة',
    'report.title': '// تقرير الأداء — تحليل ما بعد الانهيار',
    'report.served': 'الطلبات المخدومة',
    'report.filtered': 'المهاجمون المُصفّون',
    'report.falsePos': 'إيجابيات كاذبة',
    'report.level': 'أقصى مستوى',
    'report.peak': 'ذروة الحمل',
    'report.uptime': 'مدة التشغيل',

    'sum.falsePos': 'تم حظر {penalties} مستخدمين شرعيين بالخطأ (إيجابيات كاذبة). الخطأ في التعرّف يضيف حملاً ويقلّل الثقة — الأشكال الحمراء مهاجمون، والخضراء مستخدمون.',
    'sum.lowScore': 'وصل {score} طلباً شرعياً فقط إلى الخادم قبل الانهيار. فاق المهاجمون الدفاعات قبل إنشاء أي خط أساس للخدمة.',
    'sum.high': 'أداء رائع حتى المستوى {lvl} ({label})! في هذا الحجم، لا ينجو أي جدار ناري يدوي إلى الأبد — التخفيف الحقيقي يتطلب مراكز تنظيف آلية على مستوى مزوّد الخدمة.',
    'sum.mid': 'أداء قوي حتى المستوى {lvl} ({label}). تمت تصفية {filtered} مهاجماً، لكن شدة الموجة تجاوزت في النهاية قدرة الاستجابة اليدوية.',
    'sum.low': 'وصلت إلى المستوى {lvl}. تمت تصفية {filtered} مهاجماً، لكن معدل الفيضان زاد أسرع مما تستطيع الاستجابات مواكبة. أعطِ الأولوية للأشكال الأسرع حركة أولاً.',
    'sum.fast': ' سقط الخادم بسرعة — اضغط على الأشكال المهاجمة فور ظهورها عند الحواف.',

    'end.menu': '◀ القائمة',
    'end.retry': '↺ إعادة المحاولة',
  },

  ja: {
    'meta.title': 'DOS Defender — ネットワークセキュリティシミュレーション',
    'meta.desc': 'DOS Defender はレトロなネットワークセキュリティシミュレーション。悪意のあるリクエストがサーバーを襲い、システムが崩壊する前に脅威を検査・フィルタ・ブロックしよう。DOS時代のターミナル風デザインの高速ブラウザゲーム。',

    'brand.name': 'DOS Defender',
    'nav.share': '共有',
    'nav.copied': 'リンクをクリップボードにコピーしました',

    'foot.gh': 'GitHub',
    'foot.share': '共有',
    'foot.contact': 'お問い合わせ',
    'contact.title': 'お問い合わせ',
    'contact.name': '名前',
    'contact.email': 'メール',
    'contact.message': 'メッセージ',
    'contact.send': '送信',
    'contact.sending': '送信中…',
    'contact.success': 'メッセージを送信しました — ありがとうございます！',
    'contact.error': '送信できませんでした — 後でもう一度お試しください。',
    'contact.errName': 'お名前を入力してください。',
    'contact.errEmail': '有効なメールアドレスを入力してください。',
    'contact.errMessage': 'メッセージが短すぎます — 10文字以上入力してください。',
    'start.eyebrow': '// ネットワークセキュリティシミュレーション',
    'start.sub': 'サーバーを守れ。攻撃を生き抜け。',
    'start.descHtml': 'あなたは<strong>🖥 サーバー</strong>です。<br><span class="bad">赤い人型</span>をタップして攻撃者をフィルタ。<br><span class="good">緑の人型</span>は通してください——ブロックすると減点されます。<br>難易度は上達に応じて<strong>自動で上昇</strong>します。',
    'start.attacker': '攻撃者',
    'start.user': '正規ユーザー',
    'start.vs': 'VS',
    'start.boot': '▶ サーバー起動',
    'sound.on': 'サウンドON',
    'sound.off': 'サウンドOFF',

    'hud.served': '処理',
    'hud.falsePos': '誤検✗',
    'hud.load': 'サーバー負荷',
    'hud.filtered': 'フィルタ',
    'hud.lvl': 'Lv',
    'hud.xp': 'XP',

    'fig.atck': '攻撃',
    'fig.user': 'ユーザー',
    'canvas.critical': '⚠ 危険——今すぐ攻撃者をフィルタ',

    'lvl.banner': '⬆ レベル {n} — {label}',
    'lvl.1': '起動中',
    'lvl.2': 'ウォームアップ',
    'lvl.3': '侵入中',
    'lvl.4': '偵察中',
    'lvl.5': 'エスカレート',
    'lvl.6': 'フラッド',
    'lvl.7': '嵐',
    'lvl.8': '連射',
    'lvl.9': '猛攻',
    'lvl.10': 'アルマゲドン',

    'end.title': 'サーバークラッシュ',
    'end.sub': '// サービス拒否攻撃が成功',
    'report.title': '// パフォーマンスレポート — 事後分析',
    'report.served': '処理リクエスト',
    'report.filtered': 'フィルタした攻撃者',
    'report.falsePos': '誤検出',
    'report.level': '到達レベル',
    'report.peak': '最大負荷',
    'report.uptime': '稼働時間',

    'sum.falsePos': '{penalties} 人の正規ユーザーが誤ってブロックされました（誤検出）。誤認は負荷を増やし信頼を損ないます——赤い人型は攻撃者、緑の人型はユーザーです。',
    'sum.lowScore': 'クラッシュ前にサーバーへ届いた正規リクエストは {score} 件だけでした。サービスの基準が確立する前に攻撃者が防御を圧倒しました。',
    'sum.high': 'レベル {lvl}（{label}）までの素晴らしいラン！この規模では、どんな手動ファイアウォールも永遠には持ちこたえません——実際の緩和にはISPレベルの自動スクラビングセンターが必要です。',
    'sum.mid': 'レベル {lvl}（{label}）までの強いラン。{filtered} 体の攻撃者をフィルタしましたが、波の強度は最終的に手動対応の限界を超えました。',
    'sum.low': 'レベル {lvl} に到達。{filtered} 体の攻撃者をフィルタしましたが、フラッドの速度は対応が追いつくより速く増加しました。まず最も速い人型を優先しましょう。',
    'sum.fast': ' サーバーはすぐに落ちました——端に現れた攻撃者の人型をすぐにタップしてください。',

    'end.menu': '◀ メニュー',
    'end.retry': '↺ もう一度',
  },

  ko: {
    'meta.title': 'DOS Defender — 네트워크 보안 시뮬레이션 게임',
    'meta.desc': 'DOS Defender는 레트로 네트워크 보안 시뮬레이션입니다. 악성 요청이 서버를 범람하고, 시스템이 붕괴하기 전에 위협을 검사하고 필터링하며 차단해야 합니다. DOS 시대 터미널 감성의 빠른 템포 브라우저 게임입니다.',

    'brand.name': 'DOS Defender',
    'nav.share': '공유',
    'nav.copied': '링크가 클립보드에 복사되었습니다',

    'foot.gh': 'GitHub',
    'foot.share': '공유',
    'foot.contact': '문의',
    'contact.title': '문의',
    'contact.name': '이름',
    'contact.email': '이메일',
    'contact.message': '메시지',
    'contact.send': '보내기',
    'contact.sending': '보내는 중…',
    'contact.success': '메시지가 전송되었습니다 — 감사합니다!',
    'contact.error': '보낼 수 없습니다 — 나중에 다시 시도하세요.',
    'contact.errName': '이름을 입력해 주세요.',
    'contact.errEmail': '유효한 이메일 주소를 입력해 주세요.',
    'contact.errMessage': '메시지가 너무 짧습니다 — 최소 10자를 입력해 주세요.',
    'start.eyebrow': '// 네트워크 보안 시뮬레이션',
    'start.sub': '서버를 지켜라. 공격의 파도를 견뎌라.',
    'start.descHtml': '당신은 <strong>🖥 서버</strong>입니다.<br><span class="bad">빨간 인형</span>을 탭해 공격자를 필터링하세요.<br><span class="good">초록 인형</span>은 통과시키세요 — 차단하면 손해입니다.<br>실력이 오르면 난이도가 <strong>자동으로 상승</strong>합니다.',
    'start.attacker': '공격자',
    'start.user': '정상 사용자',
    'start.vs': 'VS',
    'start.boot': '▶ 서버 부팅',
    'sound.on': '사운드 켜짐',
    'sound.off': '사운드 꺼짐',

    'hud.served': '처리됨',
    'hud.falsePos': '오탐✗',
    'hud.load': '서버 부하',
    'hud.filtered': '필터됨',
    'hud.lvl': '레벨',
    'hud.xp': 'XP',

    'fig.atck': '공격',
    'fig.user': '사용자',
    'canvas.critical': '⚠ 위험 — 지금 즉시 공격자를 필터링하세요',

    'lvl.banner': '⬆ 레벨 {n} — {label}',
    'lvl.1': '부팅 중',
    'lvl.2': '워밍업',
    'lvl.3': '침입 중',
    'lvl.4': '탐색 중',
    'lvl.5': '확대 중',
    'lvl.6': '홍수 중',
    'lvl.7': '폭풍',
    'lvl.8': '집중 포격',
    'lvl.9': '맹공',
    'lvl.10': '아마겟돈',

    'end.title': '서버 다운',
    'end.sub': '// 서비스 거부 공격 성공',
    'report.title': '// 성능 보고서 — 사후 분석',
    'report.served': '처리된 요청',
    'report.filtered': '필터링된 공격자',
    'report.falsePos': '오탐',
    'report.level': '최고 레벨',
    'report.peak': '최대 서버 부하',
    'report.uptime': '가동 시간',

    'sum.falsePos': '{penalties}명의 정상 사용자가 잘못 차단되었습니다(오탐). 잘못된 식별은 부하를 늘리고 신뢰를 떨어뜨립니다 — 빨간 인형은 공격자, 초록 인형은 사용자입니다.',
    'sum.lowScore': '붕괴 전에 {score}개의 정상 요청만 서버에 도달했습니다. 서비스 기준선이 확립되기 전에 공격자가 방어를 압도했습니다.',
    'sum.high': '레벨 {lvl}({label})까지의 뛰어난 플레이! 이 규모에서는 어떤 수동 방화벽도 영원히 버티지 못합니다 — 실제 완화에는 ISP 수준의 자동 스크러빙 센터가 필요합니다.',
    'sum.mid': '레벨 {lvl}({label})까지의 강력한 플레이. {filtered}명의 공격자를 필터링했지만, 파도의 강도가 결국 수동 대응 능력을 초과했습니다.',
    'sum.low': '레벨 {lvl} 도달. {filtered}명의 공격자를 필터링했지만, 홍수 속도가 대응이 따라갈 수 있는 것보다 빠르게 증가했습니다. 가장 빠르게 움직이는 인형을 우선하세요.',
    'sum.fast': ' 서버가 금방 다운되었습니다 — 가장자리에 나타나는 즉시 공격 인형을 탭하세요.',

    'end.menu': '◀ 메뉴',
    'end.retry': '↺ 다시 시도',
  },

  vn: {
    'meta.title': 'DOS Defender — game mô phỏng an ninh mạng',
    'meta.desc': 'DOS Defender là một mô phỏng an ninh mạng retro: các yêu cầu độc hại tràn ngập máy chủ của bạn và bạn phải kiểm tra, lọc và chặn mối đe dọa trước khi hệ thống sụp đổ. Một game trình duyệt nhịp độ nhanh với phong cách terminal thời DOS.',

    'brand.name': 'DOS Defender',
    'nav.share': 'Chia sẻ',
    'nav.copied': 'Đã sao chép liên kết vào clipboard',

    'foot.gh': 'GitHub',
    'foot.share': 'Chia sẻ',
    'foot.contact': 'Liên hệ',
    'contact.title': 'Liên hệ',
    'contact.name': 'Tên',
    'contact.email': 'Email',
    'contact.message': 'Tin nhắn',
    'contact.send': 'Gửi',
    'contact.sending': 'Đang gửi…',
    'contact.success': 'Đã gửi tin nhắn — cảm ơn bạn!',
    'contact.error': 'Không thể gửi — vui lòng thử lại sau.',
    'contact.errName': 'Vui lòng nhập tên của bạn.',
    'contact.errEmail': 'Vui lòng nhập địa chỉ email hợp lệ.',
    'contact.errMessage': 'Tin nhắn quá ngắn — vui lòng viết ít nhất 10 ký tự.',
    'start.eyebrow': '// MÔ PHỎNG AN NINH MẠNG',
    'start.sub': 'Bảo vệ máy chủ. Sống sót qua đợt tấn công.',
    'start.descHtml': 'Bạn là <strong>🖥 Máy chủ</strong>.<br>Chạm vào <span class="bad">nhân vật đỏ</span> để lọc kẻ tấn công.<br>Để <span class="good">nhân vật xanh</span> đi qua — chặn chúng sẽ tốn điểm.<br>Độ khó <strong>tự động tăng</strong> khi bạn tiến bộ.',
    'start.attacker': 'KẺ TẤN CÔNG',
    'start.user': 'NGƯỜI DÙNG',
    'start.vs': 'VS',
    'start.boot': '▶ KHỞI ĐỘNG MÁY CHỦ',
    'sound.on': 'BẬT ÂM THANH',
    'sound.off': 'TẮT ÂM THANH',

    'hud.served': 'ĐÃ PHỤC VỤ',
    'hud.falsePos': 'SAI✗',
    'hud.load': 'TẢI MÁY CHỦ',
    'hud.filtered': 'ĐÃ LỌC',
    'hud.lvl': 'CẤP',
    'hud.xp': 'XP',

    'fig.atck': 'TẤN CÔNG',
    'fig.user': 'NGƯỜI DÙNG',
    'canvas.critical': '⚠ NGUY HIỂM — LỌC KẺ TẤN CÔNG NGAY',

    'lvl.banner': '⬆ CẤP {n} — {label}',
    'lvl.1': 'ĐANG KHỞI ĐỘNG',
    'lvl.2': 'ĐANG KHỞI ĐỘNG MÁY',
    'lvl.3': 'ĐANG XÂM NHẬP',
    'lvl.4': 'ĐANG THĂM DÒ',
    'lvl.5': 'ĐANG TĂNG CƯỜNG',
    'lvl.6': 'ĐANG TRÀN NGẬP',
    'lvl.7': 'BÃO TỐ',
    'lvl.8': 'LOẠT ĐẠN',
    'lvl.9': 'TẤN CÔNG DỒN DẬP',
    'lvl.10': 'NGÀY TẬN THẾ',

    'end.title': 'MÁY CHỦ SẬP',
    'end.sub': '// TẤN CÔNG TỪ CHỐI DỊCH VỤ THÀNH CÔNG',
    'report.title': '// BÁO CÁO HIỆU NĂNG — PHÂN TÍCH SAU SỰ CỐ',
    'report.served': 'Yêu cầu đã phục vụ',
    'report.filtered': 'Kẻ tấn công đã lọc',
    'report.falsePos': 'Dương tính giả',
    'report.level': 'Cấp cao nhất đạt được',
    'report.peak': 'Tải máy chủ đỉnh điểm',
    'report.uptime': 'Thời gian hoạt động',

    'sum.falsePos': '{penalties} người dùng hợp lệ đã bị chặn nhầm (dương tính giả). Nhận diện sai làm tăng tải và suy giảm niềm tin — nhân vật đỏ là kẻ tấn công, nhân vật xanh là người dùng.',
    'sum.lowScore': 'Chỉ có {score} yêu cầu hợp lệ đến được máy chủ trước khi sụp đổ. Kẻ tấn công đã áp đảo phòng thủ trước khi bất kỳ đường cơ sở dịch vụ nào được thiết lập.',
    'sum.high': 'Chạy tuyệt vời đến Cấp {lvl} ({label})! Ở quy mô này, không tường lửa thủ công nào tồn tại mãi — giảm thiểu thực tế cần trung tâm làm sạch tự động ở cấp ISP.',
    'sum.mid': 'Chạy mạnh đến Cấp {lvl} ({label}). Đã lọc {filtered} kẻ tấn công, nhưng cường độ đợt tấn công cuối cùng vượt quá khả năng phản ứng thủ công.',
    'sum.low': 'Đã đạt Cấp {lvl}. Đã lọc {filtered} kẻ tấn công, nhưng tốc độ tràn ngập tăng nhanh hơn khả năng phản ứng theo kịp. Ưu tiên các nhân vật di chuyển nhanh nhất trước.',
    'sum.fast': ' Máy chủ sụp nhanh — chạm vào nhân vật tấn công ngay khi chúng xuất hiện ở rìa.',

    'end.menu': '◀ MENU',
    'end.retry': '↺ THỬ LẠI',
  },
};

const dict = STR[LANG] || STR.en;

/**
 * Translate a dictionary key for the page's language.
 * @param {string} key - dictionary key (e.g. 'hud.load')
 * @param {object} [vars] - optional {name} placeholder substitutions
 * @returns {string} translated string; falls back to English, then the key itself
 */
/**
 * Translate a key for an explicit language, interpolating `{name}` placeholders.
 * @param {string} lang - dictionary key (e.g. 'zh', 'vn')
 * @param {string} key
 * @param {Object<string,string|number>} [vars]
 * @returns {string}
 */
export function translate(lang, key, vars) {
  const d = STR[lang] || STR.en;
  let s = d[key] !== undefined ? d[key] : STR.en[key];
  if (s === undefined) s = key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

export function t(key, vars) {
  let s = dict[key] !== undefined ? dict[key] : STR.en[key];
  if (s === undefined) s = key;
  if (vars) {
    for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  }
  return s;
}

/**
 * Walk the DOM once and translate every element carrying a data-i18n*
 * attribute. Safe to call on DOMContentLoaded or at module evaluation —
 * module scripts run after the document is parsed.
 * Handles three attribute forms:
 *   data-i18n      → textContent (plain text only)
 *   data-i18n-html → innerHTML (values may contain markup)
 *   data-i18n-attr → "attr:key;attr:key" pairs set via setAttribute
 */
export function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.getAttribute('data-i18n-attr').split(';').forEach(pair => {
      const idx = pair.indexOf(':');
      if (idx > 0) el.setAttribute(pair.slice(0, idx).trim(), t(pair.slice(idx + 1).trim()));
    });
  });
}
