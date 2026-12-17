// Жайық Жиһаз — өнімдер каталогы (деректер)
// Суреттер: Pexels (тегін лицензия, https://www.pexels.com/license/)
function px(id, w = 800, ext = "jpeg") {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=${w}`;
}

const PRODUCTS = [
  { id: 1,  name: "«Бәйтерек» ағаш диваны",   category: "living",  style: "minimal",  material: "walnut", price: 389000, img: px(39134569), desc: "Жаңғақ ағашынан жасалған қаңқа, ағаш тіректі арқалық, алынбалы жұмсақ жастықтар." },
  { id: 2,  name: "«Сазды» журнал үстелі",     category: "living",  style: "scandi",   material: "oak",    price: 64000,  img: px(19699765), desc: "Емен үстелдің үсті, көлбеу аяқтар. Өлшемі 60×45 см." },
  { id: 3,  name: "«Қатар» ашық сөре",         category: "living",  style: "rustic",   material: "pine",   price: 118000, img: px(39207007), desc: "Төрт деңгейлі ашық сөре, ені 160 см. Кітап пен әшекейге арналған." },
  { id: 4,  name: "«Ақбоз» комод",             category: "living",  style: "scandi",   material: "ldsp",   price: 142000, img: px(12277129), desc: "Үш есік пен үш тартпа, ашық түсті қаптама, ағаш аяқтар." },
  { id: 5,  name: "«Тұнық» қарағай төсек",     category: "bedroom", style: "rustic",   material: "pine",   price: 236000, img: px(5644286),  desc: "Аласа қарағай төсек 180×200 см, қалың тақтайдан жасалған." },
  { id: 6,  name: "Ішкі толтырмасы бар шкаф",   category: "bedroom", style: "minimal",  material: "ldsp",   price: 312000, img: px(7061419),  desc: "Ілгіш штангалар, 9 сөре, шыны алдыңғы беті бар 4 тартпа." },
  { id: 7,  name: "«Таң» тумбасы",              category: "bedroom", style: "scandi",   material: "pine",   price: 46000,  img: px(4440215),  desc: "Қарағай тартпалары, ақ корпус, конус тәрізді аяқтар." },
  { id: 8,  name: "Аралы бар ас үй гарнитуры",  category: "kitchen", style: "classic",  material: "oak",    price: 1250000, img: px(30580858), desc: "Рамалы емен қасбеттер, кварц үстелі, кіріктірілген техникаға орын." },
  { id: 9,  name: "«Дастарқан» ас үстелі",      category: "kitchen", style: "classic",  material: "walnut", price: 274000, img: px(3773579, 800, "png"), desc: "6–8 адамға арналған жаңғақ үстел, 200×100 см." },
  { id: 10, name: "Ротанг арқалы орындық",      category: "kitchen", style: "scandi",   material: "walnut", price: 58000,  img: px(36123562), desc: "Жаңғақ қаңқа, ротанг тоқылған арқалық, мата отырғыш." },
  { id: 11, name: "Емен жазу үстелі",           category: "office",  style: "loft",     material: "oak",    price: 168000, img: px(7046161),  desc: "Браш өңделген емен, асулы тартпа, металл тірек. 140×70 см." },
  { id: 12, name: "Жұмсақ кеңсе креслосы",       category: "office",  style: "loft",     material: "oak",    price: 97000,  img: px(5824550),  desc: "Бархат қаптама, хром жиегі, биіктігі реттеледі." },
  { id: 13, name: "«Тұлпар» мүсіні",            category: "carving", style: "",         material: "walnut", price: 48000,  img: px(36590087), desc: "Қолдан ойылған жылқы мүсіні, қазақ ою-өрнегі. Биіктігі 30 см." },
  { id: 14, name: "Ою-өрнекті ақ жылқы",        category: "carving", style: "",         material: "linden", price: 36000,  img: px(36076202), desc: "Липа ағашынан, геометриялық ою. Өңделмеген табиғи бет. Биіктігі 25 см." },
  { id: 15, name: "«Бүркіт» мүсіні",            category: "carving", style: "",         material: "walnut", price: 65000,  img: px(34042007), desc: "Қанатын жайған бүркіт, әр қауырсыны қолмен ойылған. Биіктігі 35 см." },
  { id: 16, name: "Қолдан жасалған электрогитара", category: "instruments", style: "",       material: "mahogany", price: 420000, img: px(16550519), desc: "Жартылай қуыс корпус, қызыл ағаш, жеке тапсырыс бойынша. Жасау мерзімі 2–3 ай." },
  { id: 17, name: "Акустикалық гитара «Дала»",   category: "instruments", style: "",         material: "spruce", price: 350000, img: px(7558112),  desc: "Шырша беті, қызыл ағаш бүйірлері. Әр гитара жеке бапталады." },
  { id: 18, name: "«Сарыарқа» домбырасы",       category: "instruments", style: "",  material: "spruce", price: 165000, img: px(30472395), desc: "Шырша қақпақ, жаңғақ ою-өрнегі инкрустациясы, 14 перде. Концертке арналған." },
  { id: 19, name: "Ою-өрнекті домбыра",          category: "instruments", style: "",  material: "pine",   price: 128000, img: px(29430356), desc: "Қарағай қақпақ, күйдіріп салынған қазақ ою-өрнегі. Үйде ойнауға және сыйлыққа." },
  { id: 20, name: "«Ақжелең» домбырасы",         category: "instruments", style: "",  material: "linden", price: 98000,  img: px(29430293), desc: "Ақшыл липа шанағы, қара мойын, күміс түсті өрнек. Бастаушыларға." },
  { id: 21, name: "Тірі шырша, 1,8–2 м",         category: "trees", style: "", material: "spruce", price: 25000, img: px(14578367), desc: "Қолмен кесілген тірі шырша, тұғырымен. Фотода безендірілген күйі көрсетілген." },
  { id: 22, name: "Тірі шырша, 1,2–1,5 м",       category: "trees", style: "", material: "spruce", price: 15000, img: px(3325719),  desc: "Пәтерге ыңғайлы шағын шырша. Үйге жеткізу — Орал бойынша тегін." },
  { id: 23, name: "Қар себілген шырша",          category: "trees", style: "", material: "spruce", price: 38000, img: px(41415368), desc: "Бұтақтарына жасанды қар себілген шырша, 1,8 м. Жыл сайын қолдануға болады." },
  { id: 24, name: "Ойылған ағаш шырша-декор",    category: "trees", style: "", material: "pine",   price: 9000,  img: px(5977621),  desc: "Қарағайдан ойылған үстел декоры, биіктігі 35 см. Жұлдызы бар жиынтық." },
  { id: 25, name: "Бұтақтан жасалған шырша",     category: "trees", style: "", material: "linden", price: 22000, img: px(29790551), desc: "Табиғи бұтақтардан жиналған шырша, LED шамдары бар, биіктігі 1 м." }
];

const CATEGORIES = { living: "Қонақ бөлме", bedroom: "Жатын бөлме", kitchen: "Ас үй", office: "Кеңсе", carving: "Ағаш мүсіндер", instruments: "Музыкалық аспаптар", trees: "Жаңажылдық шыршалар" };
const STYLES     = { scandi: "Скандинавиялық", minimal: "Минимализм", classic: "Классика", rustic: "Рустик", loft: "Лофт" };
const MATERIALS  = { oak: "Емен", walnut: "Жаңғақ", pine: "Қарағай", ldsp: "ЛДСП", linden: "Липа", mahogany: "Қызыл ағаш", spruce: "Шырша", maple: "Үйеңкі" };

// Сайттағы беттер (жалпы іздеу үшін)
const PAGES = [
  { title: "Басты бет",        url: "index.html",   text: "жиһаз өндірісі Орал жеке тапсырыс" },
  { title: "Каталог",          url: "catalog.html", text: "диван төсек шкаф үстел орындық сөре комод мүсін домбыра гитара аспап каталог баға" },
  { title: "Аспаптар шеберханасы", url: "index.html#instruments", text: "домбыра гитара қобыз шертер жетіген жөндеу баптау перде жеке аспап" },
  { title: "Жаңажылдық шыршалар", url: "catalog.html?cat=trees", text: "жаңа жыл шырша ёлка елка тірі шырша декор" },
  { title: "Жеке тапсырыс",    url: "custom.html",  text: "калькулятор өлшем материал баға есептеу тапсырыс" },
  { title: "Біз туралы",       url: "about.html",   text: "компания цех тарих шеберлер сапа кепілдік" },
  { title: "Байланыс",         url: "contact.html", text: "телефон мекенжай хабарлама кері байланыс" }
];

function formatPrice(n) {
  return n.toLocaleString("ru-RU").replace(/,/g, " ") + " ₸";
}

// SVG белгішесі (іконка) — беттің басындағы спрайттан алынады
function icon(name, cls = "") {
  return `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}
