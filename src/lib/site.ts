// All business facts here come from joracenter.com (snapshots 3 and 7 Dec 2026).
// Do not add ratings, years or prices that the live site does not publish.

export const LIVE = "https://joracenter.com";
const onLive = () => typeof window !== "undefined" && window.location.origin === LIVE;
/** Store routes (checkout, login, account) live on the existing joracenter.com backend. */
export const storeUrl = (path: string) => (onLive() ? path : LIVE + path);
export const isOnLiveDomain = onLive;

export const ROUTES = {
  login: "/hyrje",
  register: "/login?mode=register",
  account: "/llogaria/cilesimet",
  orders: "/llogaria/porosite",
  wishlist: "/llogaria/lista-deshirave",
  checkout: "/arka",
  privacy: "/politika-privatesise",
  cookies: "/politika-kukive",
};

export const CONTACT = {
  phone: "+383 49 289 555",
  phoneHref: "tel:+38349289555",
  email: "info@jora.center",
  supportHours: "E hënë – e shtunë, 08:00 – 22:00",
  sunday: "E diel: sipas orarit të qendrës",
  company: "Jora Center SH.P.K.",
  social: {
    facebook: "https://www.facebook.com/JoraCenter/",
    instagram: "https://www.instagram.com/joracenter.ks/",
    tiktok: "https://www.tiktok.com/@jora_center",
  },
  apps: {
    ios: "https://apps.apple.com/ch/app/jora-center/id6777226852?l=en-GB",
    android: "https://play.google.com/store/apps/details?id=com.joraapp.v2&hl=en",
  },
};

export const STORES = [
  {
    name: "Komoran",
    full: "Jora Center, Komoran",
    where: "Kilometri i parë i autostradës nga Komorani drejt Pejës",
    map: "https://maps.app.goo.gl/1eDdLCqnAkg2aucF7",
    photo: "/media/brand/store-komoran.webp",
    photoAlt: "Pamje nga lart e Jora Center në Komoran, me parkingun para objektit",
    tag: "Pika jonë e konsoliduar",
    note: "Supermarket i gjerë, restorant me specialitete, kafene dhe butikë modeje.",
  },
  {
    name: "Sllatinë e Madhe",
    full: "Jora Center, Sllatinë e Madhe",
    where: "Kilometri i parë i autostradës nga Sllatina drejt Pejës",
    map: "https://maps.app.goo.gl/VB5v6nkPNg3Hp9CKA",
    photo: "/media/brand/store-sllatine.webp",
    photoAlt: "Fasada e Jora Center në Sllatinë e Madhe",
    tag: "Koncepti i ri",
    note: "Koncepti i ri dhe modern: hapësira relaksuese, supermarket i gjerë dhe modë e fundit.",
  },
];

export const OFFERINGS = [
  { t: "Supermarket", d: "Një supermarket i gjerë me gjithçka për shtëpinë, përfshirë fruta dhe perime të freskëta." },
  { t: "Restorant", d: "Shije të veçanta në çdo pjatë." },
  { t: "Kafene", d: "Pushoni me një kafe të shijshme dhe momente relaksi." },
  { t: "Butikë mode", d: "Përzgjedhjet më të fundit të modës, nën të njëjtën çati." },
];

export const ABOUT = {
  lead: "Prej një dekade jemi të përkushtuar në shërbimin ndaj klientëve tanë. Me pika në dy qytete, Jora Center bashkon supermarketin, restorantin, kafenenë dhe dyqanet e modës nën një çati, gjithmonë të fokusuar te cilësia dhe kënaqësia e klientit.",
  short: "Prej një dekade u shërbejmë klientëve tanë. Me pika në dy qytete, Jora Center bashkon supermarketin, restorantin, kafenenë dhe dyqanet e modës nën një çati.",
};

export const CAREERS = {
  intro: "Punojmë në Komoran dhe Sllatinë të Madhe: në supermarket, depo, restorant dhe kafene. Zgjidhni pozitën, plotësoni formularin dhe ekipi ynë do t’ju kontaktojë.",
  cta: "Dëshironi të bëheni pjesë e ekipit tonë? Aplikoni për një përvojë pune dinamike dhe sfiduese, në Komoran ose Sllatinë.",
  positions: ["Menaxher", "Furnizues", "Kalkulant", "Depoist", "Arkatar/e", "Shitës", "Punëtor në Informacion", "Punëtor në Sektor", "Tekstil", "Sigurim", "Pastrues", "Mirëmbajtës", "Kuzhinier", "Ndihmës kuzhine", "Shankist", "Kamarier"],
  applyUrl: "/pune",
};

export type Flyer = { id: string; v: string; title: string; from: string; to: string; label: string; note: string };
/** Newest first. To add one: put it on top and drop its cover in public/media/flyers/. */
export const FLYERS: Flyer[] = [
  { id: "b002898e-aaa7-451d-87c2-69d2450c6dfb", v: "1796376889653", title: "Super Aksion 3 ditor", from: "2026-12-04", to: "2026-12-06", label: "4–6 dhjetor 2026", note: "Ofertë për fundjavën e parë të dhjetorit." },
  { id: "b42a9f95-a3c0-4979-ae6a-5cdfec0e4f39", v: "1796111793156", title: "Super Aksion tre ditor", from: "2026-12-01", to: "2026-12-03", label: "1–3 dhjetor 2026", note: "Oferta vlen 1–3 dhjetor 2026." },
  { id: "d4f59f96-de2c-4440-a813-ff52fc4e7c41", v: "1795767902758", title: "Black Weekend në produkte shtëpiake", from: "2026-11-27", to: "2026-11-30", label: "27–30 nëntor 2026", note: "Zbritje në produkte për shtëpinë." },
  { id: "24f68b2f-ac87-4110-b2e1-5dabcc46460a", v: "1795767212061", title: "Black Friday në Jora Center", from: "2026-11-27", to: "2026-11-29", label: "27–29 nëntor 2026", note: "Tre ditë Black Friday." },
  { id: "2a66f191-e899-457b-a080-c88bdf97913f", v: "1795510669146", title: "Vetëm dy ditë", from: "2026-11-24", to: "2026-11-25", label: "24–25 nëntor 2026", note: "E martë dhe e mërkurë." },
  { id: "59a79d97-4c09-4497-ba27-ae1c8aeb2984", v: "1795165190157", title: "Fletushka e fundjavës", from: "2026-11-20", to: "2026-11-22", label: "20–22 nëntor 2026", note: "Në Komoran dhe Sllatinë." },
  { id: "c50e8e6e-3ec0-4831-bbaf-3082deb98e8b", v: "1795165643202", title: "Black Weeks në Jora Center", from: "2026-11-20", to: "2026-11-30", label: "20–30 nëntor 2026", note: "TV, kuzhinë, dhomë gjumi, banjë e shumë më shumë." },
];
export const flyerCover = (f: Flyer) => `/media/flyers/${f.id}.webp`;
export const flyerPdf = (f: Flyer) => storeUrl(`/api/v1/offers/${f.id}/pdf?v=${f.v}`);
export const flyerEnd = (f: Flyer) => new Date(`${f.to}T23:59:59+01:00`);
const flyerStart = (f: Flyer) => new Date(`${f.from}T00:00:00+01:00`);
export const isRunning = (f: Flyer, now = new Date()) => now >= flyerStart(f) && now <= flyerEnd(f);
export const currentFlyer = () => FLYERS.find((f) => isRunning(f)) ?? FLYERS[0];

export const CARD = {
  lead: "Falas dhe digjitale. Grumbulloni pikë në çdo blerje, në dyqan dhe online, dhe përfitoni çmime vetëm për anëtarë.",
  body: "Jora Center Card është falas dhe jeton në aplikacion, kështu që nuk keni nevojë për kartelë fizike.",
  app: "Aplikacioni zyrtar mban kartelën tuaj digjitale, pikët, ofertat e javës dhe porositë në një vend. Porositni online artikujt e përzgjedhur dhe ndiqni dërgesën.",
  perks: [
    { t: "Falas, përgjithmonë", d: "Anëtarësimi nuk kushton asgjë." },
    { t: "Pikë në çdo blerje", d: "Në dyqan dhe online." },
    { t: "Çmime vetëm për anëtarë", d: "Disa oferta janë vetëm për mbajtësit e kartelës." },
    { t: "Ofertat para të tjerëve", d: "Shihni ofertat e javës të parët." },
    { t: "Historiku i porosive", d: "Ndiqni porositë nga llogaria juaj." },
  ],
  steps: ["Krijoni llogari falas", "Merrni kartelën digjitale në aplikacionin Jora", "Grumbulloni pikë ndërsa blini"],
};

export const TRUST = [
  { k: "01", t: "Dërgesë në të gjithë Kosovën", d: "Përmes partnerëve të autorizuar të transportit, zakonisht 2–5 ditë. Tarifa shfaqet në arkë para se të konfirmoni." },
  { k: "02", t: "Pagesë me para në dorëzim", d: "Pagesa bëhet me para në dorë, kur korrieri ju dorëzon paketën. Kontrolloni porosinë në momentin e pranimit." },
  { k: "03", t: "Zëvendësim ose rimbursim", d: "Produkt i dëmtuar ose i gabuar? Na njoftoni brenda 24 orëve nga pranimi dhe e rregullojmë pa kosto transporti. Rimbursimi brenda 5 ditëve pune." },
  { k: "04", t: "Ndihmë nga njerëz të vërtetë", d: `Telefononi në ${"+383 49 289 555"} ose shkruani në info@jora.center. E hënë – e shtunë, 08:00 – 22:00.` },
];

export const STORY = [
  { word: "Shtëpi", img: "/media/brand/promo-shtepi.webp", line: "Tekstile, enë kuzhine dhe gjithçka për çdo dhomë.", to: "/produktet/kategoria/home-living" },
  { word: "Familje", img: "/media/brand/hero-1.webp", line: "Lodra, biçikleta dhe gjëra për më të vegjlit.", to: "/produktet/kategoria/toys-baby" },
  { word: "Elektronikë", img: "/media/brand/promo-elektronik.webp", line: "Nga makina e kafesë te spikerët dhe ventilatorët.", to: "/produktet/kategoria/electronics" },
  { word: "Përditshmëri", img: "/media/brand/promo-kopsht.webp", line: "Mjete, kopsht dhe pajisje që e lehtësojnë ditën.", to: "/produktet/kategoria/garden" },
];

export const SPOTLIGHT = {
  slug: "arzum-okka-esspreso-pro-touchscreen-ok0030-05",
  kicker: "Produkti në fokus",
  title: ["Kafeja e mëngjesit,", "si në kafene."],
  points: [
    { k: "Plotësisht automatike", v: "Kafe profesionale në shtëpi, me një prekje." },
    { k: "6 lloje pijesh", v: "Espresso, Double Espresso, Americano, Cold Americano, kafe e bluar dhe shkumë qumështi." },
    { k: "Panel me prekje", v: "Ndërfaqe moderne, e thjeshtë dhe intuitive." },
  ],
};

export type PolicyDoc = { title: string; intro: string; sections: { h: string; p: string[] }[] };

export const DELIVERY_POLICY: PolicyDoc = {
  title: "Politika e transportit",
  intro: "Jora Center SH.P.K. bashkëpunon me kompani të autorizuara të transportit dhe shpërndarjes për të siguruar dorëzimin e sigurt dhe efikas të porosive.",
  sections: [
    { h: "Kushtet e transportit", p: [
      "Të gjitha porositë e realizuara përmes platformës online përpunohen dhe dorëzohen përmes partnerëve të autorizuar të transportit.",
      "Pas konfirmimit dhe përgatitjes, porosia i dorëzohet kompanisë partnere për shpërndarje tek klienti.",
      "Koha e dorëzimit mund të ndryshojë sipas lokacionit, ngarkesës së kompanisë transportuese, motit dhe faktorëve të tjerë jashtë kontrollit tonë. Për zonat rurale ose me qasje të kufizuar, afati mund të jetë më i gjatë.",
      "Jora Center nuk mban përgjegjësi për vonesa nga rrethana të jashtëzakonshme ose nga partneri i transportit, por do të ndihmojë në gjurmimin dhe zgjidhjen e çdo çështjeje me dërgesën.",
    ] },
    { h: "Tarifat e transportit", p: [
      "Tarifat përcaktohen sipas zonës, peshës dhe vëllimit të porosisë, dhe kushteve të partnerit të transportit.",
      "Çdo tarifë shfaqet qartë gjatë porosisë, para se ta konfirmoni.",
      "Transporti mund të jetë falas për porosi që plotësojnë kushtet e promocioneve të publikuara.",
    ] },
    { h: "Dorëzimi i porosisë", p: [
      "Klienti siguron saktësinë e adresës dhe të dhënave të kontaktit.",
      "Klienti ose një person i autorizuar duhet të jetë i pranishëm në adresë për ta pranuar porosinë.",
      "Nëse dorëzimi dështon për shkak të adresës së pasaktë ose mungesës së pranuesit, mund të aplikohen tarifa shtesë sipas kushteve të transportuesit.",
      "Kontrolloni porosinë në momentin e pranimit dhe raportoni menjëherë çdo dëmtim, mungesë ose mospërputhje.",
    ] },
    { h: "Produkte të dëmtuara ose të gabuara", p: [
      "Nëse pranoni një produkt të dëmtuar gjatë transportit ose që nuk përputhet me porosinë, na kontaktoni brenda 24 orëve nga pranimi.",
      "Pas verifikimit, organizojmë zëvendësimin ose rimbursimin sipas politikës së kthimit, pa kosto shtesë transporti për ju.",
    ] },
  ],
};

export const RETURNS_POLICY: PolicyDoc = {
  title: "Dorëzimi, kthimi dhe rimbursimi",
  intro: "Kjo politikë përcakton kushtet për dorëzimin, kthimin, rimbursimin dhe anulimin e porosive të bëra përmes platformave tona online.",
  sections: [
    { h: "Dorëzimi i porosive", p: [
      "Porositë përpunohen pasi të konfirmohen nga sistemi ose nga ekipi ynë, dhe dorëzohen në adresën që keni dhënë.",
      "Do të njoftoheni për statusin e porosisë me telefon, SMS, email ose përmes aplikacionit.",
      "Nëse nuk jeni në adresë, do t’ju kontaktojmë për të caktuar një dorëzim të ri.",
    ] },
    { h: "Anulimi i porosisë", p: [
      "Mund ta anuloni porosinë para se të përpunohet ose të nisë për dorëzim. Pasi t’i dorëzohet transportit, anulimi mund të mos jetë më i mundur.",
      "Ne mund të anulojmë një porosi në rast gabimesh teknike ose mungese stoku, duke ju njoftuar dhe duke kthyer çdo pagesë të paraprakshme.",
    ] },
    { h: "Kthimi i produkteve", p: [
      "Mund të raportoni produkte të dëmtuara, me defekt, të papërshtatshme ose që nuk përputhen me porosinë.",
      "Kërkesa për kthim paraqitet brenda 24 orëve nga pranimi i porosisë.",
      "Ruajeni produktin në gjendjen në të cilën e pranuat, mundësisht me paketimin origjinal. Mund t’ju kërkojmë foto për verifikim.",
    ] },
    { h: "Produkte ushqimore dhe të freskëta", p: [
      "Për ushqime, produkte të freskëta, mish, qumësht, fruta, perime dhe produkte me afat të shkurtër, kthimi pranohet vetëm nëse produkti është dorëzuar i dëmtuar, është i skaduar, nuk përputhet me porosinë ose ka mangësi të dukshme cilësore, dhe raportohet brenda 24 orëve.",
    ] },
    { h: "Rimbursimi", p: [
      "Pas aprovimit të kthimit, rimbursimi bëhet me të njëjtën metodë pagese ose me një metodë tjetër të dakorduar me ju.",
      "Përpunimi i rimbursimit zgjat deri në 5 ditë pune, sipas institucionit financiar.",
      "Kërkesat që nuk përmbushin kushtet e kësaj politike mund të refuzohen.",
    ] },
  ],
};
