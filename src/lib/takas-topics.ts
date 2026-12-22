/**
 * "X takas" aramalarını hedefleyen ürün sayfaları (/takas/<slug>).
 *
 * Konular Google otomatik tamamlama verisine ve sitedeki gerçek ilanlara göre seçildi
 * (ör. "ps5 takas", "ps5 takaslı iphone", "drone takas", "laptop takaslı telefon").
 * İlanlar başlıktaki anahtar kelimelerle eşleşir; aynı terimler "karşılığında istenen"
 * alanında da aranır, böylece sayfa o ürünü isteyenleri de gösterir.
 */

export interface TakasTopic {
  slug: string;
  /** Kısa ad: "PS5", "Drone" */
  name: string;
  /** İlanın ait olduğu ana kategori (yedek ilanlar ve iç bağlantı için) */
  category: string;
  /** Normalleştirilmiş başlıkta kelime başında aranır. Sonda boşluk = tam kelime. */
  terms: string[];
  exclude?: string[];
  title: string;
  h1: string;
  description: string;
  intro: string;
  sections: { heading: string; text: string }[];
  faq: { q: string; a: string }[];
  /** Bağlantı verilecek diğer konular */
  related: string[];
}

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", I: "i", ö: "o", ş: "s", ü: "u" };

/** Küçük harf, Türkçe karakterler sadeleşmiş, yalnızca harf/rakam ve tek boşluk. */
export function normalizeText(s: string): string {
  return ` ${s
    .replace(/[İIı]/g, (c) => TR[c])
    .toLowerCase()
    .replace(/[çğıöşü]/g, (c) => TR[c])
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;
}

export function matchesTopic(text: string | null | undefined, t: TakasTopic): boolean {
  if (!text) return false;
  const n = normalizeText(text);
  if (t.exclude?.some((x) => n.includes(` ${x}`))) return false;
  return t.terms.some((x) => n.includes(` ${x}`));
}

const ELEK = "Elektronik & Teknoloji";
const OYUN = "Oyun & Konsol";
const SPOR = "Spor, Doğa & Outdoor";

export const TAKAS_TOPICS: TakasTopic[] = [
  {
    slug: "telefon",
    name: "Telefon",
    category: ELEK,
    terms: ["iphone", "samsung galaxy", "galaxy s", "galaxy a", "galaxy note", "galaxy z", "xiaomi", "redmi", "poco ", "huawei p", "huawei nova", "huawei mate", "oppo", "realme", "honor", "telefon", "cep telefonu"],
    exclude: ["watch", "saat", "tablet", "ipad", "matepad", "matpad", "tab ", "mi box", "tv "],
    title: "Telefon Takas İlanları: Takaslık iPhone, Samsung, Xiaomi",
    h1: "Telefon takas ilanları",
    description:
      "Takaslık telefon ilanları: iPhone, Samsung, Xiaomi ve diğer modeller. Telefonunu laptop, konsol ya da başka bir telefonla para ödemeden takas et.",
    intro:
      "Takasa açık telefonlar burada. Kullanmadığın eşyayı telefonla, telefonunu da laptop, tablet ya da konsolla değiştirebilirsin. Beğendiğin ilana uygulamadan teklif gönder.",
    sections: [
      {
        heading: "Telefon takasında ilk bakılacak şeyler",
        text: "Cihazın IMEI numarası e-Devlet'teki IMEI sorgulama ekranında kayıtlı görünmeli. iPhone'da iCloud, Android'de Google hesabı kapalı olmalı, aksi hâlde telefon sıfırlandığında kilitlenir. Pil sağlığını, Face ID ya da parmak izini, kameraları, hoparlörü ve şarj girişini buluşmada tek tek dene.",
      },
      {
        heading: "Telefonun takas değerini nasıl belirlersin?",
        text: "Aynı modelin ikinci el ilanlarına bak, hafıza, pil sağlığı, kutu-fatura ve kozmetik durumla karşılaştır. Takasta iki ürünün değeri birebir tutmak zorunda değil; aradaki farkı aksesuar ya da ikinci küçük bir ürünle kapatmak yaygın bir yöntem.",
      },
    ],
    faq: [
      { q: "Telefonumu laptop ile takas edebilir miyim?", a: "Evet. Takasla'da telefonunu laptop, tablet, konsol ya da başka bir telefonla takas edebilirsin. İlanında 'karşılığında ne istiyorsun' alanına laptop yazman, doğru kişilerin seni bulmasını kolaylaştırır." },
      { q: "Takas ettiğim telefonun çalıntı olmadığını nasıl anlarım?", a: "Kutudaki ve cihazdaki IMEI numaralarını karşılaştır, e-Devlet'teki IMEI sorgulamasında kayıtlı olduğunu gör. Faturası varsa isteyebilirsin. Hesap kilidi açık bir cihazı asla takas etme." },
      { q: "Telefon takası ücretli mi?", a: "İlan vermek ve ilk takasın ücretsizdir. Sonraki takaslarda iki taraf da uygulama içi 10 TakasPara kullanır; teklif kabul edilmezse iade edilir. Ürünler para ödenmeden el değiştirir." },
    ],
    related: ["iphone", "tablet", "laptop", "akilli-saat"],
  },
  {
    slug: "iphone",
    name: "iPhone",
    category: ELEK,
    terms: ["iphone"],
    title: "iPhone Takas İlanları: Takaslık iPhone 11'den 17'ye",
    h1: "iPhone takas ilanları",
    description:
      "Takaslık iPhone ilanları. iPhone'unu PS5, laptop, MacBook ya da başka bir iPhone ile para ödemeden takas et. Takas öncesi kontrol listesi bu sayfada.",
    intro:
      "Takasa açık iPhone'lar. Eski modelini yenisiyle, iPhone'unu konsol ya da bilgisayarla değiştirebilirsin. Teklifini uygulamadan kendi ürününle gönder.",
    sections: [
      {
        heading: "iPhone takasından önce kontrol listesi",
        text: "Ayarlar > Genel > Hakkında ekranında model numarasını ve seri numarasını gör; seri numarasını Apple'ın garanti sorgulama sayfasında kontrol et. Ayarlar > Pil > Pil Sağlığı ekranında kapasite yüzde 80'in altındaysa pil değişimi gerekecektir. Ekran, pil ya da kamera değişmişse Ayarlar > Genel > Hakkında altında 'Parça ve Servis Geçmişi' bölümü bunu gösterir.",
      },
      {
        heading: "iCloud kilidi neden önemli?",
        text: "Bul özelliği (Find My) açık bir iPhone, sıfırlansa bile eski sahibinin Apple kimliği olmadan kullanılamaz. Takas sırasında karşı tarafın Ayarlar > [Ad] > Bul menüsünden 'iPhone'umu Bul'u kapattığını kendi gözünle gör, ardından cihazı birlikte sıfırlayın.",
      },
    ],
    faq: [
      { q: "iPhone'umu PS5 ile takas edebilir miyim?", a: "Evet, 'ps5 takaslı iphone' en çok aranan takaslardan biri. iPhone ilanında karşılığında PS5 istediğini yaz ya da PS5 ilanlarına doğrudan teklif gönder." },
      { q: "Yurt dışı iPhone takas edilir mi?", a: "IMEI kaydı yapılmamış yurt dışı cihazlar Türkiye'de belli bir süre sonra şebekeye kapanır. Takas etmeden önce cihazın e-Devlet IMEI sorgusunda kayıtlı olduğunu doğrula." },
      { q: "Pil sağlığı düşük iPhone takasta değer kaybeder mi?", a: "Evet, yüzde 80'in altındaki pil değişim maliyeti kadar değer düşürür. İlanda pil sağlığını açıkça yazmak pazarlığı kolaylaştırır." },
    ],
    related: ["telefon", "macbook", "ps5", "akilli-saat"],
  },
  {
    slug: "ps5",
    name: "PS5",
    category: OYUN,
    terms: ["ps5", "playstation 5", "ps 5 "],
    exclude: ["controller", "wolverine", "dualsense"],
    title: "PS5 Takas İlanları: PS5 Takaslı iPhone, Laptop, PC",
    h1: "PS5 takas ilanları",
    description:
      "Takaslık PS5 ilanları. PS5'ini iPhone, laptop, PC ya da PS4 ile takas et; ya da kullanmadığın eşyayı PS5'le değiştir. Konsol takasında kontrol edilecekler.",
    intro:
      "Takasa açık PlayStation 5 konsolları. Telefonunu, laptopunu ya da PS4'ünü PS5 ile değiştirmek istiyorsan ilanlara uygulamadan teklif gönder.",
    sections: [
      {
        heading: "PS5 takasında neyi test etmelisin?",
        text: "Konsolu bir ekrana bağla, açılışta fan sesinin normal olduğunu dinle. Disk sürümüyse bir oyun diski takıp okuduğunu gör. DualSense kolunun tuşlarını, tetiklerini ve titreşimini dene. Ayarlar > Sistem > Sistem Yazılımı ekranından konsolun güncel olduğuna ve hesabın kapatıldığına bak.",
      },
      {
        heading: "PS5 Slim, Standart ve Digital farkı",
        text: "Disk okuyuculu sürümler fiziksel oyun takası yapabildiği için takasta daha çok talep görür. Slim modeller daha az yer kaplar ve depolama alanı daha büyüktür. İlanında sürümü, hafızayı ve kaç kolla geldiğini mutlaka yaz.",
      },
    ],
    faq: [
      { q: "PS4'ümü PS5 ile takas edebilir miyim?", a: "Evet. PS4'ünün yanına oyun ya da ek kol koyarak aradaki farkı kapatabilirsin. 'ps4 takas ps5' en çok aranan takaslardan biri, ilanında karşılığında PS5 istediğini yaz." },
      { q: "PS5 karşılığında hangi ürünler takas ediliyor?", a: "En sık görülenler iPhone, oyun laptopu, masaüstü PC ve elektrikli scooter. Sayfadaki 'karşılığında PS5 isteyenler' bölümü, PS5'i olan kişinin kimle takas yapabileceğini gösterir." },
      { q: "PSN hesabı takas edilebilir mi?", a: "Takasla kuralları oyun hesabı ilanlarını yasaklamaz. Ancak PlayStation kullanım koşulları hesap devrine izin vermez ve devredilen hesap sonradan geri alınabilir; bu riski bilerek karar ver. Takas edeceksen hesabın e-posta ve şifresini buluşmada birlikte değiştirin." },
    ],
    related: ["ps4", "xbox", "nintendo-switch", "iphone"],
  },
  {
    slug: "ps4",
    name: "PS4",
    category: OYUN,
    terms: ["ps4", "playstation 4", "ps 4 "],
    exclude: ["lego", "uncharted", "oyun cd", "kol "],
    title: "PS4 Takas İlanları: PS4 Takaslı PS5, Telefon, Bilgisayar",
    h1: "PS4 takas ilanları",
    description:
      "Takaslık PS4 ilanları: PS4 Slim, PS4 Pro ve oyunlu paketler. PS4'ünü PS5, telefon ya da bilgisayarla para ödemeden takas et.",
    intro:
      "Takasa açık PlayStation 4 konsolları ve oyunlu paketler. İlk konsolunu arıyorsan ya da PS4'ünü değerlendirmek istiyorsan doğru yerdesin.",
    sections: [
      {
        heading: "PS4 takasında dikkat edilecekler",
        text: "Konsolun açılışta aşırı fan sesi çıkarmaması, disk okuyucunun oyunu tanıması ve kolun şarj tutması gerekir. Yüklü oyunlar hesaba bağlıysa, hesap çıkışı yapıldığında oyunlar gider; ilanda 'içinde yüklü oyun' yazıyorsa bunun hangi hesapla olduğunu sor.",
      },
      {
        heading: "PS4 Slim mi, PS4 Pro mu?",
        text: "Pro modeli 4K çıkış ve daha akıcı görüntü sunar ama daha gürültülü çalışabilir. Slim daha sessiz ve küçüktür. Takas değeri; model, hafıza (500 GB / 1 TB), kol sayısı ve yanında gelen fiziksel oyunlara göre değişir.",
      },
    ],
    faq: [
      { q: "PS4'ü PS5 ile takas etmek mantıklı mı?", a: "PS5'in değeri daha yüksek olduğu için PS4'ün yanına oyun, kol ya da başka bir ürün eklemen gerekebilir. Takasla'da birden fazla ürünle tek teklif verebilirsin." },
      { q: "PS4 oyunlarımı takas edebilir miyim?", a: "Evet, fiziksel oyun diskleri takas edilebilir. Bitirdiğin oyunu başka bir oyunla değiştirmek en kolay takas türlerinden biri." },
      { q: "PS4 hesabı takas edilebilir mi?", a: "Takasla kuralları hesap ilanlarını yasaklamaz, ama PlayStation hesap devrine izin vermez ve hesap sonradan geri alınabilir. Konsolu takas ediyorsan kendi hesabından çıkış yapıp cihazı sıfırla; hesabı ayrı tutmak en güvenlisi." },
    ],
    related: ["ps5", "xbox", "nintendo-switch", "bilgisayar"],
  },
  {
    slug: "nintendo-switch",
    name: "Nintendo Switch",
    category: OYUN,
    terms: ["nintendo switch", "nintendo swich", "switch oled", "swich oled", "switch lite", "switch 2 "],
    title: "Nintendo Switch Takas İlanları: Switch OLED, Lite, Switch 2",
    h1: "Nintendo Switch takas ilanları",
    description:
      "Takaslık Nintendo Switch, Switch OLED ve Switch Lite ilanları. Konsolunu ya da oyunlarını para ödemeden takas et.",
    intro:
      "Takasa açık Nintendo Switch konsolları ve oyunlu paketler. Xbox, PS4 ya da başka bir ürünle Switch'e geçmek için ilanlara teklif gönder.",
    sections: [
      {
        heading: "Switch takasında kontrol edilecekler",
        text: "Joy-Con'ların kaymadığını (drift) anlamak için Sistem Ayarları > Kumandalar ve Sensörler > Kontrol Çubuklarını Kalibre Et ekranını aç. Dock'a takıp televizyona görüntü verdiğini, kartuş yuvasının oyunu okuduğunu dene. OLED ekranda yanık izi olup olmadığına beyaz bir ekranda bak.",
      },
      {
        heading: "Switch oyun kartuşları takası",
        text: "Switch oyunları kartuş olduğu için takası çok kolaydır. Bitirdiğin oyunu başka bir oyunla değiştirebilir, konsol takasında da oyunları pakete ekleyerek değeri artırabilirsin.",
      },
    ],
    faq: [
      { q: "Xbox'ımı Nintendo Switch ile takas edebilir miyim?", a: "Evet. Sitede Nintendo Switch karşılığında Xbox takas etmek isteyen ilanlar da var; 'karşılığında Switch isteyenler' bölümüne göz at." },
      { q: "Switch Lite ile Switch OLED arasındaki fark nedir?", a: "Lite yalnızca elde oynanır, televizyona bağlanamaz ve Joy-Con'ları çıkmaz. OLED daha büyük ve canlı bir ekrana sahiptir. Takas değeri buna göre değişir." },
      { q: "Joy-Con drift varsa takas edilir mi?", a: "Edilebilir, ama ilanda belirtilmesi gerekir. Drift tamiri ya da yeni Joy-Con maliyeti takas değerinden düşülür." },
    ],
    related: ["ps5", "ps4", "xbox", "tablet"],
  },
  {
    slug: "xbox",
    name: "Xbox",
    category: OYUN,
    terms: ["xbox"],
    exclude: ["controller", "kol ", "elite"],
    title: "Xbox Takas İlanları: Xbox Series X, Series S, One",
    h1: "Xbox takas ilanları",
    description:
      "Takaslık Xbox Series X, Series S ve Xbox One ilanları. Xbox'ını PlayStation, Switch ya da başka bir ürünle para ödemeden takas et.",
    intro:
      "Takasa açık Xbox konsolları. PlayStation'dan Xbox'a geçmek ya da Xbox'ını başka bir ürünle değiştirmek için ilanlara uygulamadan teklif gönder.",
    sections: [
      {
        heading: "Xbox takasında nelere bakılır?",
        text: "Konsolu açıp sistem güncellemesini yaptığını, kolun eşleştiğini ve disk sürümüyse oyunu okuduğunu dene. Ayarlar > Sistem > Konsol bilgisi ekranından konsolun fabrika ayarlarına döndürülebildiğini gör; Microsoft hesabı çıkarılmış olmalı.",
      },
      {
        heading: "Series X, Series S ve One farkları",
        text: "Series X 4K ve disk okuyuculu, Series S dijital ve daha küçük. Xbox One eski nesil ama oyun kütüphanesi geniş. Sınırlı üretim (Call of Duty edition gibi) modeller koleksiyon değeri taşır; ilanda belirtmek ilgiyi artırır.",
      },
    ],
    faq: [
      { q: "Xbox'ı PS5 ile takas edebilir miyim?", a: "Evet. Series X ile PS5 değer olarak birbirine yakındır; Series S ya da One için yanına ek ürün koyman gerekebilir." },
      { q: "Game Pass aboneliği takasa dahil olur mu?", a: "Abonelik hesaba bağlıdır, konsolla birlikte geçmez. Konsolu takas etmeden önce kendi hesabından çıkış yap; ilanda abonelik varmış gibi yazma." },
      { q: "Xbox kolunu ayrı takas edebilir miyim?", a: "Evet, Elite ya da özel seri kollar ayrı ilan olarak takasa konabilir." },
    ],
    related: ["ps5", "nintendo-switch", "ps4", "bilgisayar"],
  },
  {
    slug: "laptop",
    name: "Laptop",
    category: ELEK,
    terms: ["laptop", "notebook", "dizustu", "macbook", "airm1", "air m1", "victus", "thinkpad", "ideapad", "zenbook", "vivobook", "rog strix", "tuf gaming", "omen", "monster abra", "monster tulpar", "casper excalibur"],
    title: "Laptop Takas İlanları: Takaslı Laptop, MacBook, Oyun Laptopu",
    h1: "Laptop takas ilanları",
    description:
      "Takaslık laptop ilanları: oyun laptopu, MacBook ve iş bilgisayarları. Laptopunu telefon, PS5 ya da tabletle para ödemeden takas et.",
    intro:
      "Takasa açık dizüstü bilgisayarlar. 'Laptop takaslı telefon' ya da 'laptop takaslı PS5' arıyorsan ilanlara uygulamadan kendi ürününle teklif gönder.",
    sections: [
      {
        heading: "Laptop takasında 5 dakikalık test",
        text: "Bilgisayarı şarj adaptörüyle aç, ekranda ölü piksel ya da çizgi olup olmadığına bak. Tüm klavye tuşlarını ve touchpad'i dene, USB girişlerine bir bellek tak. Windows'ta Görev Yöneticisi > Performans ekranında işlemciyi, RAM'i ve diski gör; macOS'ta Bu Mac Hakkında ekranı aynı bilgiyi verir.",
      },
      {
        heading: "Oyun laptopu takasında ek kontroller",
        text: "Ekran kartını (RTX 3050, 4060 gibi) aygıt yöneticisinde gör, kısa bir oyun açıp fan sesini ve ısınmayı dinle. Pil sağlığını Windows'ta 'powercfg /batteryreport' komutuyla raporlayabilirsin. Faturalı ve garantili cihazlar takasta daha değerlidir.",
      },
    ],
    faq: [
      { q: "Laptopumu telefonla takas edebilir miyim?", a: "Evet, 'laptop takaslı telefon' en çok aranan takaslardan biri. İlanında karşılığında istediğin telefon modelini yaz ya da telefon ilanlarına teklif gönder." },
      { q: "Laptop takasından önce verilerimi nasıl silerim?", a: "Önce dosyalarını yedekle, ardından Windows'ta Ayarlar > Sistem > Kurtarma > 'Bu bilgisayarı sıfırla' seçeneğiyle her şeyi kaldır. Mac'te 'Tüm İçerikleri ve Ayarları Sil' seçeneğini kullan." },
      { q: "Garanti takasla yeni sahibine geçer mi?", a: "Garanti cihaza bağlıdır, fatura ile birlikte yeni sahibine geçer. Faturayı takasta teslim etmek güven sağlar." },
    ],
    related: ["macbook", "bilgisayar", "tablet", "telefon"],
  },
  {
    slug: "macbook",
    name: "MacBook",
    category: ELEK,
    terms: ["macbook", "airm1", "air m1", "mac book"],
    title: "MacBook Takas İlanları: MacBook Air ve MacBook Pro",
    h1: "MacBook takas ilanları",
    description:
      "Takaslık MacBook Air ve MacBook Pro ilanları (M1, M2, M3, M4). MacBook'unu iPhone, iPad ya da başka bir laptopla para ödemeden takas et.",
    intro:
      "Takasa açık MacBook Air ve MacBook Pro'lar. iPad'ini ya da iPhone'unu MacBook'la değiştirmek için ilanlara teklif gönder.",
    sections: [
      {
        heading: "MacBook takasında kontrol edilecekler",
        text: "Apple menüsü > Bu Mac Hakkında ekranında işlemciyi (M1, M2, M3, M4), RAM'i ve depolamayı gör. Sistem Ayarları > Pil > Pil Sağlığı bölümünden döngü sayısını ve kapasiteyi kontrol et. Etkinleştirme kilidi açık bir Mac, sıfırlansa bile eski sahibinin Apple kimliğini ister; 'Bul' özelliğinin kapatıldığını mutlaka gör.",
      },
      {
        heading: "MacBook Air mı, Pro mu?",
        text: "Air fansızdır, sessiz ve hafiftir; günlük kullanım ve öğrenciler için idealdir. Pro modeller uzun süreli yükte daha iyi performans ve daha parlak ekran sunar. Takas değerinde işlemci nesli ve RAM miktarı en belirleyici etkendir.",
      },
    ],
    faq: [
      { q: "iPad'imi MacBook ile takas edebilir miyim?", a: "Evet, 'ipad macbook takas' sık aranan takaslardan. iPad Pro ya da iPad Air'in yanına bir aksesuar ekleyerek fark kapatılabilir." },
      { q: "Intel MacBook takasta değerli mi?", a: "Apple Silicon (M serisi) modellere göre değeri daha düşüktür ama ilk Mac'ini arayan biri için uygun bir takas olabilir." },
      { q: "MacBook'u takas etmeden önce ne yapmalıyım?", a: "iCloud'dan çıkış yap, 'Bul'u kapat ve Sistem Ayarları > Genel > Aktar veya Sıfırla > Tüm İçerikleri ve Ayarları Sil adımını uygula." },
    ],
    related: ["laptop", "iphone", "tablet", "bilgisayar"],
  },
  {
    slug: "tablet",
    name: "Tablet",
    category: ELEK,
    terms: ["ipad", "tablet", "matepad", "matpad", "galaxy tab", "xiaomi pad", "redmi pad", "lenovo tab"],
    title: "Tablet Takas İlanları: iPad, Samsung Galaxy Tab, MatePad",
    h1: "Tablet ve iPad takas ilanları",
    description:
      "Takaslık iPad, Samsung Galaxy Tab ve Huawei MatePad ilanları. Tabletini telefon, laptop ya da konsolla para ödemeden takas et.",
    intro:
      "Takasa açık tabletler ve iPad'ler. Ders, çizim ya da film için tablet arıyorsan ya da tabletini başka bir şeyle değiştirmek istiyorsan ilanlara göz at.",
    sections: [
      {
        heading: "Tablet takasında kontrol listesi",
        text: "Ekrana dokunmatik testi için bir çizim uygulaması aç ve tüm köşeleri dene. Şarj girişini, hoparlörleri ve kameraları kontrol et. iPad'de 'iPad'imi Bul' kapalı olmalı, Android tabletlerde Google hesabı silinmeli. Kalem ve klavye gibi aksesuarlar takas değerini artırır.",
      },
      {
        heading: "Hücresel (SIM'li) tabletlerde IMEI",
        text: "SIM kart takılabilen tabletler de telefon gibi IMEI kaydına tabidir. Yurt dışından gelen hücresel bir tabletin e-Devlet'te kayıtlı olup olmadığını kontrol et; Wi-Fi modellerde böyle bir zorunluluk yoktur.",
      },
    ],
    faq: [
      { q: "iPad'imi telefonla takas edebilir miyim?", a: "Evet. iPad ilanında karşılığında istediğin telefonu yazabilir ya da telefon ilanlarına iPad'inle teklif gönderebilirsin." },
      { q: "Klavyeli tablet laptop yerine geçer mi?", a: "Yazı ve ders için çoğu zaman yeterlidir; ağır program ve oyunlar için laptop daha uygundur. Takas kararını kullanım amacına göre ver." },
      { q: "Ekranı çizik tablet takas edilir mi?", a: "Edilebilir; çiziği fotoğrafla gösterip ilanda belirtmen yeterli. Kırık ekran ise ayrıca yazılmalı." },
    ],
    related: ["telefon", "macbook", "laptop", "iphone"],
  },
  {
    slug: "drone",
    name: "Drone",
    category: ELEK,
    terms: ["drone", "dron ", "dronlar", "dronu", "dji mini", "dji avata", "dji neo", "dji air", "dji mavic", "dji lito", "dji flip", "dj mini", "dji goggles", "dji googles", "fpv"],
    title: "Drone Takas İlanları: DJI Mini, Avata, Neo ve Daha Fazlası",
    h1: "Drone takas ilanları",
    description:
      "Takaslık drone ilanları: DJI Mini, DJI Avata, DJI Neo ve FPV setleri. Drone'unu ya da kullanmadığın eşyayı para ödemeden takas et.",
    intro:
      "Takasa açık DJI ve FPV drone'lar. Takasla'da drone en çok istenen ürünlerden biri; elinde drone varsa aşağıdaki 'karşılığında drone isteyenler' bölümüne de bak.",
    sections: [
      {
        heading: "Drone takasında neyi kontrol etmelisin?",
        text: "Drone'u kumandayla eşleştirip kısa bir test uçuşu yap ya da en azından motorları çalıştır. Pervanelerde çatlak, gövdede darbe izi ve gimbalde titreme olmamalı. DJI Fly uygulamasında bataryaların döngü sayısını ve sağlığını gör. Cihaz sahibinin DJI hesabından bağlantıyı kaldırdığından emin ol.",
      },
      {
        heading: "Drone kaydı ve Fly More paketleri",
        text: "Türkiye'de 500 gramın üzerindeki drone'ların SHGM'ye kaydı gerekir; 250 gram altı modeller (DJI Mini serisi) daha esnek kurallara tabidir. Ek batarya, şarj istasyonu ve çantayla gelen Fly More Combo paketleri takasta belirgin şekilde daha değerlidir.",
      },
    ],
    faq: [
      { q: "Drone'umu laptop ya da telefonla takas edebilir miyim?", a: "Evet. Sitedeki drone ilanlarının çoğu laptop, telefon ve scooter karşılığında takasa açık. İlanında ne istediğini yazman eşleşmeyi hızlandırır." },
      { q: "Kazalı drone takas edilir mi?", a: "Edilebilir ama ilanda açıkça belirtilmeli. Gimbal ya da kamera hasarı tamiri pahalıdır, takas değeri buna göre düşer." },
      { q: "DJI Care Refresh takasla devredilir mi?", a: "DJI Care planları belirli koşullarda cihazla birlikte devredilebilir; devir için DJI'ın güncel şartlarını kontrol edin." },
    ],
    related: ["fotograf-makinesi", "3d-yazici", "elektrikli-scooter", "laptop"],
  },
  {
    slug: "fotograf-makinesi",
    name: "Fotoğraf Makinesi",
    category: ELEK,
    terms: ["fotograf makinesi", "nikon", "canon", "sony alpha", "sony a7", "fujifilm", "handycam", "kamera", "gopro", "osmo pocket", "osmo 360", "dj osmo", "dji osmo", "insta360"],
    exclude: ["webcam", "kiyo", "gimbal", "osmo mobil"],
    title: "Fotoğraf Makinesi ve Kamera Takas İlanları",
    h1: "Fotoğraf makinesi ve kamera takas ilanları",
    description:
      "Takaslık fotoğraf makinesi, aksiyon kamerası ve video kamera ilanları: Nikon, Canon, Sony, Fujifilm, DJI Osmo. Para ödemeden takas et.",
    intro:
      "Takasa açık fotoğraf makineleri, aksiyon kameraları ve vlog kameraları. Fotoğrafa başlamak ya da ekipmanını değiştirmek için ilanlara teklif gönder.",
    sections: [
      {
        heading: "Fotoğraf makinesi takasında deklanşör sayısı",
        text: "DSLR ve aynasız makinelerde deklanşörün kaç kez çalıştığı (shutter count) ömür hakkında fikir verir. Bir fotoğrafın EXIF bilgisini çevrim içi araçlarla okuyarak bu sayıyı öğrenebilirsin. Objektifte mantar, çizik ve odaklama sesi olup olmadığını kontrol et.",
      },
      {
        heading: "Aksiyon ve vlog kameraları",
        text: "GoPro, DJI Osmo Pocket ve Osmo 360 gibi kameralarda batarya sağlığı, gimbal dengesi ve su geçirmezlik contaları önemlidir. Ek batarya, filtre ve tutucu gibi aksesuarlar takasta pakete eklendiğinde değeri artırır.",
      },
    ],
    faq: [
      { q: "Fotoğraf makinemi drone ile takas edebilir miyim?", a: "Evet, sitede fotoğraf makinesi karşılığında drone ya da 3D yazıcı isteyen ilanlar var. Karşılıklı ilgiyi aşağıdaki bölümlerden görebilirsin." },
      { q: "Objektifi ayrı takas edebilir miyim?", a: "Evet. Gövde ve objektifleri ayrı ilanlar olarak koymak, doğru kişiyle eşleşme ihtimalini artırır." },
      { q: "Deklanşör sayısı yüksek makine takasta değersiz mi?", a: "Değersiz değil ama ömrüne yaklaşmışsa deklanşör değişim maliyeti göz önüne alınmalı. Sayıyı ilanda yazmak güven sağlar." },
    ],
    related: ["drone", "laptop", "tablet", "telefon"],
  },
  {
    slug: "3d-yazici",
    name: "3D Yazıcı",
    category: ELEK,
    terms: ["3d yazici", "3d printer", "bambu lab", "bambu a1", "bambu p1", "creality", "ender 3", "flash forge", "flashforge", "anycubic", "elegoo", "prusa"],
    title: "3D Yazıcı Takas İlanları: Bambu Lab, Creality, Flashforge",
    h1: "3D yazıcı takas ilanları",
    description:
      "Takaslık 3D yazıcı ilanları: Bambu Lab A1, P1S, Creality ve Flashforge. 3D yazıcını drone, laptop ya da başka bir ürünle para ödemeden takas et.",
    intro:
      "Takasa açık 3D yazıcılar. Bambu Lab'dan Creality'ye, hobi için yazıcı arıyorsan ya da yazıcını başka bir ürünle değiştirmek istiyorsan ilanlara göz at.",
    sections: [
      {
        heading: "3D yazıcı takasında baskı saati",
        text: "Yazıcının kaç saat baskı yaptığı (Bambu Lab'da cihaz ekranında görünür) aşınma hakkında bilgi verir. Nozul, PTFE boru ve tabla yüzeyi değiştirilebilir parçalardır; yıpranmış olmaları takası engellemez ama değeri etkiler. Mümkünse kısa bir test baskısı izle.",
      },
      {
        heading: "AMS ve combo paketler",
        text: "Çok renkli baskı için AMS ünitesiyle gelen 'Combo' paketler daha değerlidir. Yanında gelen filament, yedek nozul ve tabla da ilanda listelenmeli. Taşıma sırasında gantry'nin sabitlenmesi gerekir; orijinal kutusu olan yazıcılar daha güvenli taşınır.",
      },
    ],
    faq: [
      { q: "3D yazıcımı drone ile takas edebilir miyim?", a: "Evet, sitede 3D yazıcı karşılığında DJI drone isteyen birçok ilan var. Drone ilanlarına yazıcınla teklif gönderebilirsin." },
      { q: "Yeni başlayan için hangi 3D yazıcı takas edilmeli?", a: "Kurulumu kolay, otomatik kalibrasyonlu modeller (Bambu Lab A1, Flashforge AD5X gibi) yeni başlayanlar için daha az uğraştırır." },
      { q: "3D yazıcı kargoyla takas edilir mi?", a: "Edilebilir ama hassas bir cihazdır; orijinal kutusu ve sabitleme parçalarıyla gönderilmeli. Mümkünse elden teslim tercih edin." },
    ],
    related: ["drone", "bilgisayar", "fotograf-makinesi", "laptop"],
  },
  {
    slug: "bisiklet",
    name: "Bisiklet",
    category: SPOR,
    terms: ["bisiklet", "bmx", "dag bisikleti", "yol bisikleti"],
    title: "Bisiklet Takas İlanları: Dağ, Şehir ve Elektrikli Bisiklet",
    h1: "Bisiklet takas ilanları",
    description:
      "Takaslık bisiklet ilanları: dağ bisikleti, şehir bisikleti ve elektrikli bisiklet. Bisikletini scooter, telefon ya da bilgisayarla para ödemeden takas et.",
    intro:
      "Takasa açık bisikletler ve elektrikli bisikletler. 'Bisiklet takaslı scooter' ya da 'bisiklet takaslı telefon' arıyorsan ilanlara uygulamadan teklif gönder.",
    sections: [
      {
        heading: "Bisiklet takasında kontrol edilecekler",
        text: "Kadroda çatlak ve kaynak izi olmamalı. Frenleri, vites geçişlerini ve zinciri dene; jantların dönerken yalpa yapmadığına bak. Kadro numarası (genelde pedal göbeğinin altında) bisikletin geçmişini sorgulamak için önemlidir; fotoğrafını isteyebilirsin.",
      },
      {
        heading: "Elektrikli bisiklette batarya",
        text: "Elektrikli bisikletlerde bataryanın menzili ve şarj tutması değerin büyük kısmını belirler. Şarj cihazını ve anahtarları birlikte teslim al, kısa bir sürüşte motor desteğini ve göstergedeki batarya seviyesini kontrol et.",
      },
    ],
    faq: [
      { q: "Bisikletimi elektrikli scooter ile takas edebilir miyim?", a: "Evet. Sitede bisiklet ve scooter karşılıklı takasa açık ilanlar var; ilanında karşılığında scooter istediğini yazabilirsin." },
      { q: "Çocuk bisikleti takas edilir mi?", a: "Evet, büyüyen çocukların bisikletlerini bir üst boyla takas etmek en mantıklı takaslardan biridir." },
      { q: "Bisikleti kargoyla göndermek mümkün mü?", a: "Mümkün ama zahmetlidir; bisikletler genellikle elden teslim edilir. İlanda şehir ve ilçe bilgisi bu yüzden önemlidir." },
    ],
    related: ["elektrikli-scooter", "drone", "telefon", "akilli-saat"],
  },
  {
    slug: "elektrikli-scooter",
    name: "Elektrikli Scooter",
    category: SPOR,
    terms: ["scooter", "elektrikli kaykay", "xiaomi m365", "segway"],
    title: "Elektrikli Scooter Takas İlanları",
    h1: "Elektrikli scooter takas ilanları",
    description:
      "Takaslık elektrikli scooter ilanları: Xiaomi, Segway, HiFree ve diğer modeller. Scooter'ını bisiklet, telefon ya da konsolla para ödemeden takas et.",
    intro:
      "Takasa açık elektrikli scooter'lar. Elektrikli bisiklet, drone ya da telefonla scooter takası yapmak için ilanlara teklif gönder.",
    sections: [
      {
        heading: "Scooter takasında batarya ve fren",
        text: "Tam şarjla kaç kilometre gittiğini sor ve göstergeden batarya seviyesini takip ederek kısa bir sürüş yap. Ön ve arka frenin tutuşunu, katlama mekanizmasında boşluk olup olmadığını kontrol et. Lastiklerde patlak ya da aşırı aşınma takas değerini düşürür.",
      },
      {
        heading: "Scooter kullanımında yasal kurallar",
        text: "Türkiye'de elektrikli scooter kullanımı için yaş sınırı ve hız sınırlamaları bulunur; bazı belediyeler ek kurallar uygular. Takas öncesi bulunduğun şehirdeki güncel kuralları kontrol etmek iyi olur.",
      },
    ],
    faq: [
      { q: "Scooter'ımı elektrikli bisikletle takas edebilir miyim?", a: "Evet. Sitede elektrikli bisiklet karşılığında scooter isteyen ilanlar var; aşağıdaki 'karşılığında scooter isteyenler' bölümüne bak." },
      { q: "Kapalı kutu scooter takasta daha değerli mi?", a: "Evet, sıfır ve kapalı kutu ürünler faturasıyla birlikte daha yüksek takas değeri taşır." },
      { q: "Bataryası zayıf scooter takas edilir mi?", a: "Edilebilir ama menzil ilanda açıkça yazılmalı. Yeni batarya maliyeti takas değerinden düşülür." },
    ],
    related: ["bisiklet", "drone", "ps5", "telefon"],
  },
  {
    slug: "akilli-saat",
    name: "Akıllı Saat",
    category: ELEK,
    terms: ["akilli saat", "apple watch", "galaxy watch", "huawei watch", "watch gt", "xiaomi watch", "amazfit", "garmin", "mi band"],
    title: "Akıllı Saat Takas İlanları: Apple Watch, Galaxy Watch, Huawei",
    h1: "Akıllı saat takas ilanları",
    description:
      "Takaslık akıllı saat ilanları: Apple Watch, Samsung Galaxy Watch, Huawei Watch ve Garmin. Akıllı saatini para ödemeden takas et.",
    intro:
      "Takasa açık akıllı saatler ve bileklikler. Saatini telefonla, kulaklıkla ya da başka bir saatle değiştirmek için ilanlara göz at.",
    sections: [
      {
        heading: "Akıllı saat takasında eşleştirme kilidi",
        text: "Apple Watch, iPhone'dan eşleşmesi kaldırılmadan yeni bir telefona bağlanamaz. Samsung ve Huawei saatlerde de hesap bağlantısının silinmesi gerekir. Takas sırasında saatin sıfırlanıp yeni bir telefona eşleştiğini birlikte görün.",
      },
      {
        heading: "Pil ve sensörler",
        text: "Akıllı saatlerin pili zamanla küçülür; bir günden kısa dayanıyorsa ilanda belirtilmeli. Nabız sensörü, GPS ve dokunmatik ekranı kısa bir testle kontrol et. Orijinal şarj kablosu saatle birlikte teslim edilmeli.",
      },
    ],
    faq: [
      { q: "Apple Watch'u Android telefonla kullanabilir miyim?", a: "Hayır, Apple Watch yalnızca iPhone ile çalışır. Takas etmeden önce kullandığın telefonla uyumlu olduğundan emin ol." },
      { q: "Akıllı saatimi kulaklıkla takas edebilir miyim?", a: "Evet, saat ve kulaklık değer olarak yakın olduğu için sık yapılan takaslardandır." },
      { q: "Kordon takasa dahil mi?", a: "Ek kordonlar pakete eklenebilir; ilanda kaç kordonla geldiğini yazmak değeri artırır." },
    ],
    related: ["telefon", "iphone", "kulaklik", "tablet"],
  },
  {
    slug: "kulaklik",
    name: "Kulaklık",
    category: ELEK,
    terms: ["kulakl", "airpods", "headset", "soundcore", "sony wh", "sony wf", "jbl tune", "jbl live", "jbl525", "bose", "galaxy buds"],
    title: "Kulaklık Takas İlanları: AirPods, Oyuncu ve Bluetooth Kulaklık",
    h1: "Kulaklık takas ilanları",
    description:
      "Takaslık kulaklık ilanları: AirPods, oyuncu kulaklığı ve kablosuz kulaklıklar. Kulaklığını para ödemeden başka bir ürünle takas et.",
    intro:
      "Takasa açık kablosuz, kulak üstü ve oyuncu kulaklıkları. Kullanmadığın kulaklığı başka bir aksesuar ya da küçük elektronikle değiştir.",
    sections: [
      {
        heading: "Kulaklık takasında ses ve pil testi",
        text: "İki tarafın da eşit ses verdiğini, mikrofonun çalıştığını ve aktif gürültü engellemenin (varsa) devreye girdiğini dene. Kablosuz modellerde kısa bir süre dinleyip şarj kutusunun kulaklıkları doldurduğunu gör. Kulak yastıkları yıpranmışsa ilanda belirtilmeli.",
      },
      {
        heading: "AirPods'ta orijinallik kontrolü",
        text: "AirPods'u iPhone ile eşleştirip Ayarlar ekranında görünen seri numarasını Apple'ın garanti sorgulama sayfasında kontrol et. Taklit ürünlerde seri numarası sorguda farklı bir cihaz gösterir ya da hiç bulunmaz.",
      },
    ],
    faq: [
      { q: "Kulak içi kulaklık takası hijyenik mi?", a: "Silikon uçlar değiştirilebilir ve ucuzdur; takastan sonra yenilerini takmanı öneririz. Kulak üstü modellerde yastıklar da değiştirilebilir." },
      { q: "Oyuncu kulaklığımı takas edebilir miyim?", a: "Evet. Oyuncu kulaklıkları konsol aksesuarları, klavye ve mouse gibi ürünlerle sık takas edilir." },
      { q: "Tek tarafı çalışmayan kulaklık takas edilir mi?", a: "Edilebilir ama ilanda açıkça yazılmalı. Bazı markalar tek kulaklık değişimi sunar; maliyeti takas değerinden düşülür." },
    ],
    related: ["akilli-saat", "telefon", "iphone", "bilgisayar"],
  },
  {
    slug: "bilgisayar",
    name: "Bilgisayar",
    category: ELEK,
    terms: ["bilgisayar", "masaustu", "toplama pc", "oyuncu pc", "gaming pc", "ekran karti", "rtx", "gtx", "rx5", "rx6", "rx7", "monitor", "harddisk", "hard disk", "ssd "],
    exclude: ["laptop", "dizustu", "notebook", "macbook", "victus"],
    title: "Bilgisayar Takas İlanları: Masaüstü PC, Ekran Kartı, Monitör",
    h1: "Bilgisayar ve PC parçası takas ilanları",
    description:
      "Takaslık masaüstü bilgisayar, oyuncu PC, ekran kartı ve monitör ilanları. Bilgisayarını ya da parçalarını para ödemeden takas et.",
    intro:
      "Takasa açık masaüstü bilgisayarlar, ekran kartları, monitörler ve diğer PC parçaları. Sistemini yükseltmek için parçanı başka bir parçayla takas edebilirsin.",
    sections: [
      {
        heading: "Masaüstü PC takasında kontroller",
        text: "Bilgisayarı açıp BIOS'a gir, işlemci, RAM ve diskin doğru göründüğünü kontrol et. Kısa bir stres testi ya da oyun açıp sıcaklıkları izle. Kasa içinde toz ve şişmiş kondansatör olup olmadığına bak; güç kaynağının markası ve gücü sistem kadar önemlidir.",
      },
      {
        heading: "Ekran kartı takası",
        text: "Ekran kartını GPU-Z gibi bir programla tanıt, gerçek modelin ilandakiyle aynı olduğunu gör. Bir oyunda ya da benchmark'ta görüntü bozulması ve ani kapanma olmamalı. Madencilikte kullanılmış kartlarda fan aşınması daha yüksek olabilir; geçmişini sormak iyi olur.",
      },
    ],
    faq: [
      { q: "Bilgisayarımı PS5 ile takas edebilir miyim?", a: "Evet, 'ps5 takaslı pc' sık aranan takaslardan biri. Sistemin performansına göre yanına ek ürün eklemek ya da istemek gerekebilir." },
      { q: "Ekran kartımı bir üst modelle takas edebilir miyim?", a: "Evet. Ekran kartı ilanında karşılığında istediğin modeli yaz; aradaki fark başka bir parçayla kapatılabilir." },
      { q: "Monitörü kırık ya da panel sorunlu ise takas edilir mi?", a: "Edilebilir; sitede paneli hasarlı ürünlerin de takasa konduğu ilanlar var. Arızayı ilanda açıkça yazman gerekir." },
    ],
    related: ["laptop", "ps5", "3d-yazici", "kulaklik"],
  },
  {
    slug: "kiyafet",
    name: "Kıyafet",
    category: "Giyim & Moda",
    terms: ["kiyafet", "elbise", "abiye", "ceket", "mont ", "kaban", "kazak", "suveter", "hirka", "gomlek", "pantolon", "tisort", "sweatshirt", "esofman", "ayakkabi", "sneaker", "krampon", "forma ", "formasi", "formalar"],
    exclude: ["oyuncak"],
    title: "Kıyafet Takas İlanları: Elbise, Ceket, Ayakkabı, Forma",
    h1: "Kıyafet takas ilanları",
    description:
      "Takaslık kıyafet ilanları: elbise, ceket, ayakkabı ve forma. Dolabında bekleyen, giymediğin kıyafeti para ödemeden ihtiyacın olan bir ürünle takas et.",
    intro:
      "Takasa açık kıyafet, ayakkabı ve formalar. Giymediklerini başka bir kıyafetle ya da bambaşka bir eşyayla değiştirebilirsin. Beğendiğin ilana uygulamadan teklif gönder.",
    sections: [
      {
        heading: "Beden etiketi tek başına yetmez",
        text: "Aynı beden markadan markaya değişir. İlana etiketteki bedenin yanında göğüs, bel ve boy ölçüsünü santim olarak yaz. Ayakkabıda numarayla birlikte iç taban uzunluğunu ver. Buluşmada ürünü üstünde ya da ayağında dene.",
      },
      {
        heading: "Kıyafet takasında neye bakılır?",
        text: "Koltuk altı, yaka, dikiş ve fermuarı gün ışığında kontrol et. Leke, tüylenme ve tadilat varsa ilanda söylenmeli. Markalı üründe ve formada etiketin, ürün kodunun ve varsa faturanın yakından fotoğrafını iste.",
      },
    ],
    faq: [
      { q: "Kıyafet takası nasıl yapılır?", a: "Kıyafetin fotoğrafını çek, bedenini ve durumunu yazıp ilan ver. Karşılığında ne istediğini belirt. Teklif gelince uygulamadan yazışır, buluşup ürünleri kontrol ederek değiştirirsiniz." },
      { q: "Kıyafeti başka bir eşyayla takas edebilir miyim?", a: "Evet. Kıyafetin karşılığında kıyafet istemek zorunda değilsin; oyuncak, elektronik ya da ev eşyası da isteyebilirsin. Değer farkı varsa birkaç parçayı birlikte teklif edebilirsin." },
      { q: "Birden fazla kıyafeti tek ilanda verebilir miyim?", a: "Evet, aynı bedendeki parçaları birlikte vermek işini kolaylaştırır. İlanda kaç parça olduğunu yaz ve her birinin fotoğrafını ekle." },
    ],
    related: ["oyuncak", "kol-saati", "akilli-saat", "kulaklik"],
  },
  {
    slug: "oyuncak",
    name: "Oyuncak",
    category: "Hobi, Müzik & Koleksiyon",
    terms: ["oyuncak", "hot wheels", "hotwheels", "hot whells", "model araba", "lego", "transformers", "barbie", "playmobil"],
    exclude: ["ps3", "ps4", "ps5", "xbox", "video game"],
    title: "Oyuncak Takas İlanları: Hot Wheels, Lego, Model Araba",
    h1: "Oyuncak takas ilanları",
    description:
      "Takaslık oyuncak ilanları: Hot Wheels, Lego, model araba ve figürler. Çocuğunun oynamadığı oyuncağı ya da koleksiyon fazlanı para ödemeden takas et.",
    intro:
      "Takasa açık oyuncaklar ve koleksiyon arabaları. Koleksiyonunda iki tane olanı eksik parçanla, oynanmayan oyuncağı yenisiyle değiştirebilirsin.",
    sections: [
      {
        heading: "Hot Wheels ve model arabada değer",
        text: "Kutusu açılmamış modeller açılmış olanlardan daha değerlidir. İlana serinin adını, yılını ve kart numarasını yaz; kartın köşelerini ve plastiğini yakından çek. Açılmış modelde boya çizikleri ve tekerlekler görünsün.",
      },
      {
        heading: "Çocuk oyuncağında güvenlik",
        text: "Küçük parçaların tam ve sağlam olduğuna, pil yuvasında akma olmadığına ve keskin kırık bulunmadığına bak. Lego setlerinde eksik parça varsa ilanda söyle; kitapçık ve kutu varsa ekle. Çocuğa vermeden önce oyuncağı temizle.",
      },
    ],
    faq: [
      { q: "Hot Wheels takası yapabilir miyim?", a: "Evet. Koleksiyonundaki fazla modeli ilana koy, karşılığında aradığın seriyi yaz. Aynı şeyi arayan koleksiyoncular ilanını kolayca bulur." },
      { q: "Oyuncağı elektronik bir ürünle takas edebilir miyim?", a: "Evet, karşılığında ne istediğin sana bağlı. Aradaki değer farkını birkaç oyuncağı birlikte teklif ederek kapatabilirsin." },
      { q: "Eksik parçalı Lego takas edilir mi?", a: "Edilir, yeter ki ilanda yaz. Karışık parçaları kilo ya da kutu olarak tek ilanda vermek de mümkün." },
    ],
    related: ["kiyafet", "nintendo-switch", "ps4", "drone"],
  },
  {
    slug: "televizyon",
    name: "Televizyon",
    category: ELEK,
    terms: ["televizyon", "mi tv", "smart tv", "android tv", "led tv", "oled tv", "qled tv", "curved tv"],
    exclude: ["mi box", "tv box", "tv kutusu"],
    title: "Televizyon Takas İlanları: Takaslık Smart TV ve LED TV",
    h1: "Televizyon takas ilanları",
    description:
      "Takaslık televizyon ilanları: smart TV ve LED TV. Eski televizyonunu telefon, laptop ya da başka bir ürünle para ödemeden takas et.",
    intro:
      "Takasa açık televizyonlar. Televizyonunu telefon, laptop ya da başka bir televizyonla değiştirebilirsin. Beğendiğin ilana uygulamadan teklif gönder.",
    sections: [
      {
        heading: "Televizyonu çalışırken gör",
        text: "Buluşmayı prizi olan bir yerde yap. Tek renk beyaz ve siyah bir görüntü açıp çizgi, leke ve ışık sızması ara. HDMI girişlerini, sesi, Wi-Fi bağlantısını ve kumandayı dene. Panel arızası onarımı pahalı olduğu için en çok ekrana bak.",
      },
      {
        heading: "Taşırken kırılmasın",
        text: "Televizyon yatık değil dik taşınmalı, ekrana baskı gelmemeli. Orijinal kutusu yoksa battaniye ve karton kullan. Ayakların, vidaların, kumandanın ve güç kablosunun tam olduğunu teslim alırken kontrol et.",
      },
    ],
    faq: [
      { q: "Televizyonu telefonla takas edebilir miyim?", a: "Evet. İlanında karşılığında telefon istediğini yaz ya da telefon ilanlarına televizyonunla teklif gönder." },
      { q: "Arızalı televizyon takas edilir mi?", a: "Edilir, ama arızanın ne olduğunu ilanda açıkça yazman ve ekranın çalışırken fotoğrafını koyman gerekir. Yedek parça arayanlar bu ilanlara bakar." },
      { q: "Mağazadaki televizyon takas kampanyasından farkı ne?", a: "Mağaza kampanyasında eski televizyonunun değeri yeni üründen düşülür ve farkı ödersin. Takasla'da ise ürünler iki kişi arasında, para ödenmeden el değiştirir." },
    ],
    related: ["telefon", "laptop", "ps5", "bilgisayar"],
  },
  {
    slug: "kol-saati",
    name: "Kol Saati",
    category: "Giyim & Moda",
    terms: ["kol saati", "casio", "fossil", "seiko", "citizen", "tissot"],
    exclude: ["hesap makinesi", "klavye", "piyano", "org "],
    title: "Kol Saati Takas İlanları: Casio, Fossil ve Diğer Saatler",
    h1: "Kol saati takas ilanları",
    description:
      "Takaslık kol saati ilanları: Casio, Fossil ve diğer markalar. Takmadığın saati başka bir saatle ya da ihtiyacın olan bir ürünle para ödemeden takas et.",
    intro:
      "Takasa açık kol saatleri. Takmadığın saati başka bir modelle ya da ihtiyacın olan bir eşyayla değiştirebilirsin. Akıllı saat arıyorsan onun ayrı sayfası var.",
    sections: [
      {
        heading: "Saatin orijinal olduğunu kontrol et",
        text: "Arka kapaktaki model ve seri numarasını kutu, garanti kartı ve faturayla karşılaştır. Kadran yazılarının net, kordon bağlantısının sağlam olmasına bak. Değeri yüksek bir saatte değişimden önce yetkili serviste kontrol ettirmeyi teklif et.",
      },
      {
        heading: "Çalışmasını ve durumunu gör",
        text: "Saniye ibresi düzgün ilerlemeli, ayar kolu ve düğmeler takılmadan çalışmalı. Camdaki çizikleri ve kordonun aşınmasını yakından çek. Pili ne zaman değişti, su geçirmezliği hâlâ var mı, ilanda yaz.",
      },
    ],
    faq: [
      { q: "Kol saatimi akıllı saatle takas edebilir miyim?", a: "Evet. İlanında karşılığında akıllı saat istediğini yaz ya da akıllı saat ilanlarına kendi saatinle teklif gönder." },
      { q: "Kutusu ve faturası olmayan saat takas edilir mi?", a: "Edilir. Yine de kutu ve fatura güven verir ve değeri artırır; yoksa arka kapağın ve seri numarasının net fotoğrafını ekle." },
      { q: "Sahte saat ilanı görürsem ne yapmalıyım?", a: "Teklif gönderme ve ilanı uygulamadan bildir. Taklit ürünler topluluk kurallarına aykırıdır." },
    ],
    related: ["akilli-saat", "kiyafet", "telefon", "kulaklik"],
  },
];

export function topicBySlug(slug: string): TakasTopic | undefined {
  return TAKAS_TOPICS.find((t) => t.slug === slug);
}

export function topicsForCategory(category: string): TakasTopic[] {
  return TAKAS_TOPICS.filter((t) => t.category === category);
}
