# eh-Presensi

Extension Chrome Manifest V3 buat bantu pegawai yang struggle di jalanan menuju kantor — spoof device iOS Safari, bypass JS guard, spoof GPS (auto/manual), dan route traffic lewat proxy IP Jakarta.

**Version label** `vX.X.X` ditampilkan di pojok kanan bawah side panel (diambil live dari `manifest.json` via `chrome.runtime.getManifest().version`).

---

## Changelog

### v3.2.4 (2026-12-28)
- **Foto Kehadiran 720x1280 (9:16):**
  - **Kanvas 720x1280:** Saat `capturePhotoFromVideo` berjalan, panggilan pertama `$("video")` diarahkan ke kanvas 720x1280 hasil cover-crop frame kamera dengan fokus tengah. Halaman lalu menyusun kanvas dan seluruh label (termasuk mini-map WFH) pada ukuran 720x1280, sesuai keluaran aplikasi resmi.
  - **Perbaikan Penambalan 9:16:** Penambalan pada 3.2.3 menyasar `getActiveFaceInput` yang tidak ada di halaman presensi live sehingga tidak berpengaruh. Penambalan kini lewat `document.getElementById`, berlaku untuk halaman WFO maupun WFH, dan dikembalikan ke fungsi aslinya setelah capture selesai.

### v3.2.3 (2026-12-27)
- **Foto Kehadiran 9:16:**
  - **Sumber Kamera Dipotong ke 9:16:** Sebelum halaman menyusun foto kehadiran, sumber kamera dipotong cover dengan fokus tengah ke rasio 9:16. Karena ukuran sumber yang dibaca halaman ikut berubah, ukuran kanvas, posisi kotak label, dan watermark menyesuaikan sendiri tanpa terpotong.
  - **Penambalan Bersifat Sementara:** Penggantian `getActiveFaceInput` hanya aktif selama `capturePhotoFromVideo` berjalan dan dikembalikan ke fungsi aslinya setelah capture selesai.

### v3.2.2 (2026-12-27)
- **Redirect Bypass All ke Dashboard Presensi:**
  - **Navigasi Otomatis:** Tombol CTA **Bypass All** kini mengarahkan tab aktif ke `https://presensi.kemendesa.go.id/dashboard` setelah seluruh modul bypass aktif, sehingga konfigurasi User-Agent, script patching, geolokasi, dan proxy langsung berlaku di halaman tujuan.
  - **Penonaktifan Tetap Aman:** Saat tombol ditekan dalam keadaan aktif (Deactivate All), tab hanya dimuat ulang apa adanya tanpa memindahkan halaman.

### v3.2.1 (2026-11-13)
- **Penyelarasan Label Geometri & Watermark Foto Kehadiran WFH:**
  - **Autentikasi Label Watermark Foto:** Mengintersepsi proses rendering teks kanvas (`fillText` & `strokeText`) saat pengambilan foto kehadiran sehingga label pada kotak informasi bawah otomatis menggunakan format resmi `Rumah WFH: ...` dan `Radius WFH: ...`, menggantikan label bawaan `Office: ...` dan `Radius: ...`.
  - **Penyelarasan Pin & Legenda Mini-Map Foto:** Menyelaraskan penanda target lokasi pada kanvas mini-map foto menjadi pin `R` (Rumah) dengan legenda `S: Saya  R: Rumah`, selaras 1:1 dengan standar aplikasi presensi mobile resmi.
  - **Perlindungan Terpadu Dua Lapis:** Menerapkan penyesuaian teks pada level prototipe konteks grafis kanvas sekaligus wrapper fungsi kotak informasi untuk memastikan seluruh foto bukti kehadiran tercetak akurat tanpa mengubah data autentikasi dan token kehadiran.

### v3.2.0 (2026-10-16)
- **Pembersihan Menyeluruh & Penghapusan Fitur Eksperimental Revamp UI:**
  - **Penghapusan Fitur Revamp UI:** Menghapus seluruh modul injeksi antarmuka Revamp UI (skrip manipulasi DOM, observer tata letak, dan gaya antarmuka kustom) demi menjaga keaslian antarmuka bawaan sistem presensi.
  - **Penyederhanaan Arsitektur Ekstensi:** Menghapus berkas skrip injeksi halaman (`content.js`) dan entri `content_scripts` pada manifest, mengembalikan struktur ekstensi ke bentuk yang ramping, efisien, dan bebas interferensi DOM.
  - **Penyelarasan Kontrol Panel Samping:** Mengeliminasi kartu sakelar dan pemantau status Revamp UI pada antarmuka panel samping, serta menyelaraskan alur aktivasi tombol Bypass All.
  - **Pembersihan Penyimpanan:** Membersihkan residu kunci konfigurasi antarmuka eksperimental dari penyimpanan lokal browser secara otomatis saat inisialisasi.

### v3.1.0 (2026-10-16)
- **Penyelesaian Konflik Deklarasi Script Sidepanel:**
  - **Penyatuan Dependensi Script Mandiri:** Menghapus tag script eksternal redundan pada antarmuka panel samping dan memusatkan seluruh logika kalkulasi koordinat di dalam satu file skrip mandiri, menuntaskan kendala *SyntaxError: Identifier already declared*.
  - **Pemulihan Penuh Antarmuka:** Memastikan seluruh komponen panel samping, tombol kontrol, dan sakelar Bypass All dapat dieksekusi secara mulus tanpa gangguan penguraian skrip.

### v3.0.9 (2026-10-16)
- **Hotfix Scope Script Sidepanel (Bypass All Stability):**
  - **Resolusi Definisi Generator Koordinat:** Menyertakan fungsi kalkulasi koordinat micro-jitter secara mandiri pada antarmuka side panel dan memuat dependensi script secara berurutan, menyelesaikan kendala pemanggilan fungsi pada baris evaluasi geolokasi.
  - **Jaminan Kelancaran Bypass All:** Tombol master kini dapat mengaktifkan seluruh modul proteksi (User-Agent, Script Patching, Geolokasi, dan Proteksi Sistem) secara mulus tanpa interupsi error di latar belakang.

### v3.0.8 (2026-10-16)
- **Penyempurnaan Eksekusi Bypass All & Sinkronisasi Lokasi Dinamis:**
  - **Pemulihan Menyeluruh Bypass All:** Memperbaiki penanganan aktivasi serentak agar seluruh modul proteksi (User-Agent, Script Patching, Geolokasi, dan Proteksi Sistem) aktif secara instan dan konsisten tanpa kendala.
  - **Ekstraksi Lokasi Dinamis Berbasis Profil Terdaftar:** Lokasi kehadiran WFH ditarik langsung dari profil kepegawaian pengguna aktif di portal presensi sebagai titik acuan default.
  - **Micro-Jitter Realtime On-The-Fly:** Menghasilkan koordinat acak alami (1-5 meter) langsung di sekitar titik profil terdaftar pada setiap reload halaman dan pembaruan lokasi.
  - **Persistensi Status Service Worker:** Menyelaraskan pemulihan konfigurasi dari storage saat service worker bangun dari kondisi siaga (idle) sehingga status proteksi selalu konsisten.

### v3.0.7 (2026-10-16)
- **Zero Hardcoded Coordinates (Pure Dynamic Profile Extraction):**
  - **Pembersihan Total Hardcode Koordinat:** Menghapus seluruh koordinat statis dari file konfigurasi dan preset agar sistem murni adaptif.
  - **Dynamic Profile Anchor:** Lokasi rumah kini murni ditarik 100% dari data profil kepegawaian pengguna aktif (`latitude_wfh` dan `longitude_wfh`) saat login atau membuka presensi.
  - **Jitter On-The-Fly Realtime:** Menghasilkan variasi jitter alami 1.2 s/d 4.8 meter tepat di sekeliling titik dinamis profil pengguna pada setiap reload.
  - **Informative Unsynced State:** Memberikan status informatif jika akun belum sinkron atau belum memiliki titik lokasi terdaftar di sistem kepegawaian.

### v3.0.6 (2026-10-16)
- **Dynamic Profile-Based Location & On-The-Fly Jitter:**
  - **Ekstraksi Dinamis Profil Pegawai:** Membaca titik koordinat lokasi terdaftar langsung dari data profil login di portal presensi secara otomatis tanpa perlu hardcode.
  - **On-The-Fly Geodesic Micro-Jitter:** Menghasilkan koordinat acak realistis berjarak 1.2 hingga 4.8 meter langsung berpusat pada titik terdaftar masing-masing pengguna di setiap reload atau sesi presensi.
  - **Universal Multi-User Support:** Ekstensi kini otomatis beradaptasi dengan akun pegawai mana pun yang sedang login di browser tanpa risiko salah titik lokasi.
  - **Resilient Fallback Protection:** Mempertahankan fallback koordinat standar jika user belum login atau profil belum dimuat.

### v3.0.5 (2026-10-16)
- **Penyederhanaan Label CTA Lokasi:**
  - **Minimalist Action Label:** Menyederhanakan label tombol buka Google Maps di samping input koordinat kustom menjadi *"Maps"* agar lebih ringkas, proporsional, dan nyaman di mata pada layout side panel.

### v3.0.4 (2026-10-16)
- **Penyelarasan Titik Acuan Lokasi Terdaftar & Auto-Marker "R":**
  - **Penyelarasan Titik Acuan Lokasi:** Memperbarui titik acuan lokasi kehadiran ke titik resmi terdaftar di database sistem dan menata sebaran titik acak micro-jitter (1-5m) di sekeliling titik acuan yang sebenarnya.
  - **Proactive Leaflet Marker & Popup Interceptor:** Mencegah marker berlabel "K" muncul di peta saat WFH dengan mencegat pembuatan divIcon ("K" $\rightarrow$ "R") dan popup ("Lokasi kantor" $\rightarrow$ "Rumah WFH") secara instan sejak pemanggilan pertama.
  - **Penyesuaian Label Teks Lokasi & Radius:** Mengganti teks *"Koordinat kantor"* menjadi *"Koordinat rumah"* dan *"Radius kantor"* menjadi *"Radius rumah"* pada halaman cek lokasi WFH.
  - **Auto-Sync Mode Bottom Sheet:** Menyinkronkan pilihan WFH/WFO pada bottom sheet dashboard secara real-time ke mode GPS ekstensi dan storage lokal agar tidak terjadi desinkronisasi koordinat saat berpindah halaman.

### v3.0.3 (2026-10-06)
- **WFH Random Micro-Jitter Generator (50 Titik Acak 1-5 Meter):**
  - **Simulasi GPS Alami Indoor:** Menambahkan 50 titik koordinat acak realistis berjarak 1-5 meter mengelilingi titik pusat rumah WFH terdaftar, mengemulasi fluktuasi satelit smartphone fisik di dalam ruangan.
  - **Perlindungan Audit Anti-Detection:** Mencegah deteksi pola koordinat statis/beku di backend server ePresensi Kemendesa dengan selalu memilih titik acak baru tiap reload atau sesi presensi.
  - **Dukungan Format Multi-Device:** 50 titik WFH tersedia dalam presisi 14 digit desimal (iOS Safari) dan 6-7 digit desimal (Android resmi).

### v3.0.2 (2026-10-06)
- **Perbaikan Integrasi Tombol Buka Google Maps:**
  - **Dukungan Koordinat Preset Default:** Tombol *Buka Google Maps* kini dapat langsung diklik kapan saja tanpa mengharuskan input kustom terisi; jika kosong, peta otomatis membuka titik lokasi aktif (WFO Kalibata/Kalisari atau WFH Rumah).
  - **Dual-Transport Tab Opener:** Mengimplementasikan fallback `window.open` di samping `chrome.tabs.create` agar tautan Google Maps dipastikan selalu terbuka di tab baru tanpa terhambat status ekstensi.
  - **Presisi URL Pin Lokasi:** Menggunakan format standar Google Maps pin query untuk memuat titik koordinat secara langsung dan akurat.

### v3.0.1 (2026-10-06)
- **Penyelarasan Mode GPS & Koordinat Kustom:**
  - **Integrasi Opsi Manual ke WFO dan WFH:** Menghapus pill mode terpisah *Manual* pada kontrol utama dan menyederhanakan pilihan mode menjadi murni WFO dan WFH.
  - **Bidirectional Custom Override:** Menambahkan input *Koordinat Kustom (Opsional)* di bawah mode WFO dan WFH. Jika diisi, koordinat kustom meng-override lokasi secara instan; jika dikosongkan, sistem otomatis kembali ke koordinat preset default (Kalibata/Kalisari untuk WFO, atau titik rumah untuk WFH).
  - **Realtime Dynamic Feedback:** Teks status koordinat otomatis menampilkan label *(Kustom)* saat koordinat manual aktif, dan kembali ke label preset saat dikosongkan.

### v3.0.0 (2026-10-06)
- **Revamp UI Mode (Modern Web Experience):**
  - **Universal Top Navigation:** Menyatukan logo instansi (navigasi langsung ke `/dashboard`), jam digital dan tanggal real-time terpusat di navbar, serta tombol hamburger minimalis icon-only (tanpa background, border, atau shadow) di seluruh rute halaman presensi.
  - **WFO & WFH Selection Bottom Sheet:** Menghadirkan bottom sheet interaktif dengan animasi slide-up dan backdrop blur saat menekan tombol presensi untuk memilih moda kehadiran WFO (`/cek-lokasi`) atau WFH (`/cek-lokasi-wfh`).
  - **Streamlined Dashboard Layout:** Menyembunyikan kartu jam analog redundant dan avatar foto profil lama saat Revamp UI aktif demi tampilan modern yang fokus dan bersih.
  - **Idempotent DOM Architecture:** Mengoptimalkan MutationObserver dengan throttling anti-loop, writer idempoten, dan trailing debounce untuk mencegah lonjakan CPU atau freeze halaman.
  - **Sidepanel Stability & MV3 CSP Hardening:** Memindahkan seluruh script animasi ke `sidepanel.js` untuk mematuhi CSP Manifest V3 tanpa inline script, serta membungkus API navigasi tab dengan safe error handler.

### v2.9.9 (2026-10-04)
- **Pembersihan Deskripsi Changelog:**
  - **Penyelarasan Catatan Rilis:** Merapikan seluruh judul dan deskripsi catatan rilis di seluruh versi agar berfokus murni pada fitur dan peningkatan sistem.
  - **Standarisasi Bahasa Profesional:** Menyeragamkan dokumentasi changelog dengan terminologi fungsional yang lugas, rapi, dan konsisten.

### v2.9.8 (2026-10-04)
- **Light Theme Console Log:**
  - **Unified Light Theme Console:** Merombak terminal log dari dark theme (`#090d16`) menjadi light card surface (putih `#ffffff` dengan soft elevation shadow), selaras 100% dengan estetika Controls dan Changelog.
  - **Categorized Soft Pill Badges:** Menghadirkan badge pil berkode warna lembut untuk tiap kategori log (*STATE* abu-abu, *UA* ungu, *GEO* hijau emerald, *PROXY* amber, *PATCH* cyan, *INJECT* biru, dan *ERROR* merah mawar).
  - **Enhanced Log Row Layout:** Setiap entri log kini dibungkus dalam kartu mikro dengan layout rapi (badge kategori dan timestamp di baris atas, pesan log monospaced di baris bawah).
  - **Light Scrollbar & Empty State:** Menyesuaikan overlay scrollbar thumb ke mode terang dan menambahkan status kosong (*empty state*) yang rapi saat tidak ada log.

### v2.9.7 (2026-10-04)
- **Clean Minimalist Proxy Route Drawer:**
  - **Complete Removal of Target Host & Test Elements:** Menghapus seluruh elemen input *Target Host*, tombol *Test Connection*, dan status text helper dari *Proxy Config* drawer.
  - **Streamlined Workflow:** Konfigurasi *Proxy Route* kini murni terdiri dari input *Proxy URL* yang bersih dan segmented control *Routing Scope* (*Target Host Only* vs *All Traffic*).
  - **Automatic Routing Binding:** Scope *Target Host Only* secara otomatis mengunci lalu lintas ke `presensi.kemendesa.go.id` di level PAC background routing tanpa memerlukan input manual.

### v2.9.6 (2026-10-04)
- **Penyederhanaan Konfigurasi Proxy Route:**
  - **Eliminasi Target Host Box Redundan:** Menghapus input field dan label *Target Host* yang berlebih, karena opsi *Target Host Only* secara otomatis dan konsisten menargetkan `presensi.kemendesa.go.id`, sedangkan *All Traffic* mencakup seluruh lalu lintas browser tanpa pembatasan domain.
  - **Inline Test Connection Button:** Memindahkan tombol uji koneksi (ikon petir) langsung berdampingan secara horizontal dengan input *Proxy URL* dalam satu baris grid fleksibel yang rapi dan proporsional.
  - **Focused Scope Selector:** Segmented control *Routing Scope* (*Target Host Only* vs *All Traffic*) kini menjadi satu-satunya pengendali cakupan rute proxy yang jelas, bersih, dan intuitif.

### v2.9.5 (2026-10-04)
- **Extended Upward Opacity Gradient Dock (100% to 0% Alpha):**
  - **Extended Vertical Gradient:** Mengimplementasikan transisi gradien transparan ke solid (0% opacity di puncak dock hingga 100% solid opacity di dasar dock) dengan ketinggian transisi 72px yang lembut dan bertahap.
  - **Zero Content Bleed-Through:** Latar belakang di bawah tombol aksi (`Bypass All`, `Reload`, `Presensi`, `Developer`, dan `Footer`) dipastikan 100% solid opacity (`#f4f6f9`) sehingga teks/kartu yang di-scroll tidak bertabrakan atau tembus pandang.
  - **Card Fade Transition:** Kartu fitur yang di-scroll ke bawah memudar secara alami ke warna kanvas latar belakang sebelum meluncur di bawah tombol utama.
  - **Trailing Clearance Spacer:** Menambahkan trailing spacer 180px pada kontainer scroll agar kartu terakhir (*Proxy Route*) dapat di-scroll sepenuhnya di atas dock tanpa tertutup gradien.

### v2.9.4 (2026-10-04)
- **Fixed Bottom Action Dock (Unified Container):**
  - **Unified Bottom Container:** Menggabungkan Master Action Row (`Bypass All` dan `Reload`), Secondary Links Row (`Presensi` dan `Developer`), serta App Footer (`Cek Update` dan Versi) ke dalam satu wadah tetap (*fixed on bottom dock*) di dasar ekstensi.
  - **Preserved Order & Symmetry:** Urutan komponen tetap teratur persis seperti sebelumnya (*Master Action* -> *Secondary Links* -> *Footer*), sejajar rapi (*grid-aligned*) dengan margin kartu-kartu di atasnya.
  - **Frosted Glass Blur:** Dilengkapi dengan latar belakang *frosted glass* halus (`backdrop-filter: blur(12px)`) dan translusensi gradien lembut agar kartu yang di-scroll di belakangnya bertransisi secara mulus tanpa pemotongan bayangan (*unclipped diffuse shadows*).

### v2.9.3 (2026-10-04)
- **Unclipped Shadows & True Floating Overlay Scrollbars:**
  - **Unclipped Card Shadows:** Mematikan container clipping pada tab viewport (`overflow: visible`) dan memperluas horizontal shadow gutter (`padding: 6px 8px 24px 8px`, `margin: -6px -8px 0 -8px`) sehingga seluruh bayangan kartu pada sisi kiri, kanan, atas, dan bawah tetap lembut, alami, dan tidak terpotong garis keras pembatas kontainer.
  - **Zero Layout Shift Overlay Scrollbars:** Menghapus scrollbar bawaan browser pada halaman Controls, Log, dan Changelog (`scrollbar-width: none !important`) untuk mengeliminasi penyusutan lebar layout atau pergeseran padding kartu saat konten di-scroll.
  - **Floating Overlay Scrollbar Indicators:** Menambahkan custom micro-pill scrollbar thumb mengambang (*floating overlay on top*) dengan auto-fade 1.2s dan dukungan drag mouse mulus tanpa mengganggu padding konten.

### v2.9.2 (2026-10-04)
- **Hierarki Section & Segmented Tab Animations:**
  - **Section Titles:** Menambahkan micro-header modern `Security` (mengelompokkan iOS Safari Fingerprint, Security Bypass, iOS Update Blocker, dan WFH v2 Mode) serta `Advance` (mengelompokkan Proxy Route) di bawah hero card GPS Location.
  - **Animated Sliding Gliders:** Mengimplementasikan capsule glider geser animasi pada semua segmented controls (*Mode*, *Device e-Presensi*, *Lokasi Kantor*, dan *Routing Scope*) dengan spring transition physics (`cubic-bezier(0.34, 1.35, 0.64, 1)`), setara dengan navigasi tab utama.
  - **Deactivate All Solid Icon:** Memperbarui icon tombol *Deactivate All* menjadi 100% Solid Shield dengan X Cutout yang simetris, presisi, dan setara bobot visualnya dengan icon Shield Check pada *Bypass All*.
  - **Pembersihan Tab Log:** Menghilangkan badge angka counter pada tab *Log* agar navigasi tab atas lebih bersih, rapi, dan konsisten.
  - **iOS Update Blocker Renaming:** Menyelaraskan penamaan kartu fitur dari *Block iOS Update* menjadi *iOS Update Blocker*.

### v2.9.1 (2026-10-04)
- **Perbaikan Format Karakter & Simbol Changelog:**
  - **Eliminasi Double Bullets:** Menghapus seluruh karakter bullet mentah (`•`, `·`, `-`, `*`) di awal string dan merapikan list dengan bullet point tunggal via CSS custom bullets (`.cl-list li::before`).
  - **Hierarki Judul Rilis:** Baris judul kategori diubah menjadi bold header tanpa bullet point, terpisah rapi dari item-item rilis di bawahnya.
  - **Normalisasi Simbol Tipografi:** Simbol panah ASCII `->` diubah menjadi tanda panah tipografi `→`, dan batasan `panel <=320px` / `ID <=100km` diubah menjadi simbol matematis `≤` yang valid dan aman dari parsing HTML.
  - **Sanitasi Entitas HTML:** Menerapkan escape `&lt;`, `&gt;`, dan `&amp;` serta styling inline `<code>` untuk kode warna, selector, dan nama file.
  - **Container Padding:** Menambah padding bawah kontainer Changelog menjadi 24px agar kartu riwayat terbawah tidak terpotong radius sudut panel.

### v2.9.0 (2026-10-04)
- **Design System & UI Consistency Overhaul:**
  - **100% Solid Fill Icon System:** Seluruh icon (navigation tabs, cards, toggles, accordions, selectors, master actions, secondary links, toolbars, dan status footer) kini 100% menggunakan solid fill vector glyphs tanpa garis stroke outline tipis yang tidak konsisten.
  - **Top Navigation Tabs:** Icon *Controls* diperbarui menjadi solid gear/cog, *Log* solid terminal prompt, dan *Changelog* solid document sheet dengan ukuran optik dan bobot visual yang serasi seimbang.
  - **Secondary Action Buttons:** Icon tautan *Presensi* dan *Developer* menggunakan Heroicons Solid `arrow-top-right-on-square` dengan ketebalan visual yang seimbang dengan teks tombol.
  - **Synchronized Accordion Motion:** Rotasi chevron 180° tersinkronisasi 1:1 dengan ekspansi tinggi WAAPI spring physics (`cubic-bezier(0.16, 1, 0.3, 1)`) tanpa snapping.
  - **Accessible Contrast Toggles:** Kontras track toggle inactive dinaikkan menggunakan warna slate-300 (`#cbd5e1`) agar lolos kriteria kontras aksesibilitas WCAG AA.
  - **Code Hygiene:** Membersihkan banner separator berulang, komentar naratif alur langkah, dan penamaan generik di seluruh source code ekstensi.

### v2.8.6 (2026-10-04)
- **Iconography: standarisasi 100% Solid Fill Vector Icons di seluruh kontrol aksi.**
  - **Selector Device e-Presensi:** Icon Android diganti menjadi solid fill robot dome/head yang proporsional dan selaras dengan Apple logo.
  - **Master Action Row:**
    - Tombol *Bypass All* menggunakan solid shield-check glyph (dan solid power switch glyph saat aktif *Deactivate All*).
    - Tombol *Reload Tab* menggunakan solid rotate arrow yang tebal dan kontras dengan warna `var(--text-main)`.
  - **Secondary Actions:** Tombol *Presensi* dan *Developer* menggunakan solid square glyphs dengan cutout launch arrow (`↗`).
  - Aturan CSS `.ic-fill` dan `svg[fill="currentColor"]` dinormalkan agar tidak tertimpa oleh styling stroke default.

### v2.8.5 (2026-10-04)
- **Layout: terminal Log (`#log-container`) fill 100% tinggi kontainer browser.**
  - Terminal hitam Log kini membentang penuh (*flex: 1*) mengisi seluruh ruang antara toolbar filter dan bottom footer.
- **Floating Overlay Scrollbars (Zero Layout Shift):**
  - Menggunakan `overflow-y: overlay` dan slim scrollbar 4px yang mengambang di atas konten UI.
  - Scrollbar sama sekali tidak memakan lebar layout (*zero gutter width*) dan tidak menggeser atau mempengaruhi padding simetris UI di sisi kanan.
- **Auto-Hide 3 Detik:**
  - Scrollbar otomatis menghilang/transparan setelah 3 detik tidak digulir.
  - Indikator thumb hanya muncul lembut saat halaman digulir (*scrolling*) atau saat kursor diarahkan ke area scrollable.

### v2.8.4 (2026-10-04)
- **Layout: panel antarmuka kini mengisi penuh tinggi kontainer browser (*Fill Container Height*).**
  - Mengubah layout utama menjadi full-height `100vh` dengan `.tab-viewport { flex: 1; min-height: 0; }`.
  - Kartu **Changelog** (`.changelog-container`) dan terminal **Log** (`.log-container`) membentang penuh mengisi seluruh ketinggian jendela Chrome Sidepanel (menghilangkan batasan kaku `max-height: 480px` dan celah kosong di bawah).
  - Ketiga tab memiliki scrolling area independen yang terisolasi dengan scrollbar halus minimalis.
  - **Motion:** Transisi antar tab menggunakan directional slide dan crossfade simultan ala Framer Motion `<AnimatePresence>` pada 60/120 FPS tanpa efek layout shift / jump.

### v2.8.3 (2026-10-04)
- **UI: penyatuan baris Target Host & tombol Test Connection.**
  - Input `#proxy-host` dan tombol `#btn-proxy-test` kini bersanding dalam 1 baris grid yang rapi (`.proxy-host-row`).
  - Tombol `#btn-proxy-test` diubah menjadi *icon button only* (pulse/heartbeat SVG) dengan dimensi presisi 38px matching tinggi field input.
- **Motion: transisi fluid container height pada pergantian tab.**
  - Konten tab dibungkus dalam container `#tab-viewport` yang secara otomatis menganimasikan ketinggiannya (*height auto-resize*) dari 1360px ke 330px menggunakan kurva pegas `cubic-bezier(0.16, 1, 0.3, 1)` tanpa loncatan visual (zero height jerk).
  - Dilengkapi transisi crossfade dan directional slide masuk/keluar ala Framer Motion `<AnimatePresence>`.

### v2.8.2 (2026-10-04)
- **UI: menghapus header aplikasi (`.app-header`) di bagian atas sidepanel.**
  - Menghilangkan header duplikat (icon, title, dan close button `✕`) karena Chrome sidepanel window sudah memiliki header dan tombol close bawaan dari browser.
  - Tab bar segmented navigation (`Controls`, `Log`, `Changelog`) kini langsung berada di bagian paling atas, menghemat ruang vertikal dan membuat tampilan lebih bersih serta efisien.

### v2.8.1 (2026-10-04)
- **Fix: tombol `Bypass All` / `Deactivate All` kebal terhadap pergantian class di runtime.**
  - **Akar masalah:** `updateBypassAllButton()` di `sidepanel.js` menimpa `btn.className = "btn btn-primary"` (atau `"btn btn-deactivate"`), sehingga class `.btn-bypass-master` yang membawa styling `flex: 1`, `height: 46px`, dan `border-radius: 14px` terhapus seketika saat ekstensi berjalan.
  - **Perbaikan:** Aturan CSS sekarang diikat langsung ke ID `#btn-bypass-all` dengan `box-sizing: border-box`, `flex: 1`, dan `height: 46px`, serta `sidepanel.js` tetap menyertakan `.btn-bypass-master` saat mengubah state tombol.
- **Motion: transisi motion pada pergantian tab (Framer Motion style).**
  - **Floating Glider Capsule (`.tab-glider`):** Kapsul putih berbayang halus meluncur fisik (*spring overshoot physics* `cubic-bezier(0.34, 1.35, 0.64, 1)`) tepat di bawah tombol tab yang aktif.
  - **Direction-Aware Slide Content:** Konten tab meluncur masuk secara mulus mengikuti arah navigasi (`.slide-right` saat maju ke Log/Changelog, `.slide-left` saat kembali ke Controls).

### v2.8.0 (2026-10-04)
- **Redesign Total Modern UI (Apple / Vercel Minimalist Light):**
  - **Zero Border-Line UI:** Menghapus semua garis tepi (*border stroke 1px*) abu-abu kaku. Kedalaman dan hirarki visual dibangun melalui *layered surfaces*, kontras latar neutral (`#F4F6F9`) vs kartu putih (`#FFFFFF`), sudut membulat organik (`20px`), dan *soft diffuse shadows*.
  - **Native App Header:** Dilengkapi modern dark app icon, title `eh-Presensi`, subtitle `Tools & konfigurasi presensi`, serta *circular close button* (`✕`) bergaya native macOS.
  - **Floating Capsule Segmented Tabs:** Navigasi `Controls`, `Log [0]`, dan `Changelog` mengambang di atas track neutral lembut.
  - **GPS Location Hero Card:** Dipindah ke posisi paling atas sebagai controller utama presensi.
  - **Device e-Presensi Control:** Dilengkapi icon siluet Apple (iOS) dan robot Android dengan label minimalis bersih (*tanpa teks kurung digit*).
  - **Unified Icon System:** Semua kartu fitur memakai container warna *soft blue* (`#EFF6FF`) seragam dengan ikon *rich royal blue solid fill* (`#2563EB`) bergaya Phosphor / Heroicons solid.
  - **WAAPI & CSS Spring Motion:** Transisi accordion ekspansi dinamis berbasis *Web Animations API* (zero runtime dependency), *staggered card entrance* beruntun, serta *tactile spring knob stretch* pada toggle switch saat ditekan.
  - **Quick Action Links:** Tombol diperbarui menjadi `Presensi` dan `Developer` dengan ikon panah keluar `↗`.
  - **Master Action Pill:** Tombol master `Bypass All` dan status destruktif `Deactivate All` berbentuk kapsul presisi 46px dengan bayangan lembut terkalibrasi.

### v2.7.1 (2026-10-03)
- **Fix: tombol `Buka Google Maps` benar-benar sejajar dengan kolom koordinat.**
  - **Akar masalahnya specificity, bukan tinggi.** Aturan `.btn` dideklarasikan **setelah** `.btn-maps` di stylesheet dengan specificity yang sama (satu class), sehingga `margin-top: 6px` dan `padding: 9px` dari `.btn` menang. Kedua elemen tetap **sama-sama 38px**, tapi tombol terdorong **6px ke bawah** — dan_itulah yang bikin *"gak sama"* secara visual.
  - Perbaikan: selector jadi `.btn.btn-maps` (dua class) sehingga menang dari `.btn` (satu class) apa pun urutan sumber.
  - Diperbaiki juga selector ikon: `.geo-manual-grid .btn-maps .ic`.
- **Fix kedua (ketemu saat sweep lebar):** di panel `≤320px`, media query sempat mengulang `grid-auto-rows: auto`, sehingga input kehilangan tinggi eksplisitnya dan menyusut ke **17px** sementara tombol tetap **38px**. Row height sekarang tetap `38px` di semua lebar.

  Diverifikasi di browser dengan `sidepanel.html` asli pada lebar 280/300/320/340/360/400px:

  | lebar | input | tombol | offset atas | hasil |
  |---|---|---|---|---|
  | 280px | 38px | 38px | — (stacked) | ✅ |
  | 300px | 38px | 38px | — (stacked) | ✅ |
  | 320px | 38px | 38px | — (stacked) | ✅ |
  | 340px | 38px | 38px | 0px | ✅ |
  | 360px | 38px | 38px | 0px | ✅ |
  | 400px | 38px | 38px | 0px | ✅ |

### v2.7.0 (2026-10-03)
- **UI: hapus 4 baris status kecil di bawah deskripsi card.**
  - Dihapus: `blocker: nonaktif`, `off` (WFH v2 Mode), baris koordinat GPS, dan `manual / off` (Proxy Route).
  - **Deskripsi card dan toggle switch tetap utuh** — yang dihapus hanya baris status monospace kecilnya, supaya tiap card lebih bersih.
- Semua penulisan status dipusatkan ke `setCardSub(id, text)`, yang aman terhadap node yang tidak ada:
  ```js
  function setCardSub(id, text) {
    const el = $(id);
    if (el) el.textContent = text;
  }
  ```
  Sebelumnya 12 call site menulis `$("...").textContent` tanpa guard — begitu elemennya dihapus, semuanya akan jadi `TypeError` dan mematikan `render()`.
- Verifikasi: panel di-load headless dengan shim `chrome.*`, lalu semua toggle, radio, dan tombol Maps diklik — **0 error** baik saat load maupun saat interaksi.

### v2.6.1 (2026-10-03)
- **Fix: tinggi kolom koordinat dan tombol `Buka Google Maps` sekarang sama persis.**
  - Grid memakai tinggi baris eksplisit `grid-auto-rows: 38px` dengan `align-items: stretch`, jadi input dan tombol mengikuti tinggi yang sama alih-alih menjumlahkan `font-size` + `padding` yang berbeda.
  - `box-sizing: border-box` pada input memastikan `height: 100%` tepat 38px — tanpa itu border 1px menambah 2px dan input melewati tombol.
  - **Font input diperbesar dari 11px ke 13px**, sesuai font tombol, supaya koordinat lebih mudah dibaca.
  - Ikon centang koordinat valid sekarang di-center vertikal (`top: 50%` + `translateY(-50%)`) terhadap input yang lebih tinggi.
- Terverifikasi lewat pengukuran DOM di browser, bukan perkiraan CSS:

  | | input | tombol | selisih |
  |---|---|---|---|
  | sebelum | 26.5px | 31px | **4.5px** |
  | sesudah | 38px | 38px | **0px** |

### v2.6.0 (2026-10-03)
- **Tombol CTA `Buka Google Maps` di samping kolom koordinat manual.**
  - Kolom `Koordinat (lat, lng)` menjadi layout 2 kolom: input di kiri, tombol di kanan.
  - **Titik yang dibuka adalah koordinat yang benar-benar aktif.** Handler memakai `parseGeoCoord()` lalu `applyGeoStyle()` — fungsi yang sama dengan jalur validasi input — sehingga titik di Google Maps identik dengan koordinat yang dikirim ke halaman. Untuk mode iOS ini penting, karena digit trailing longitude ditambahkan oleh `applyGeoStyle()`; membuka koordinat mentah akan menunjuk tempat yang berbeda.
  - Format `koma`, `tab`, dan `spasi` semuanya didukung.
  - **Koordinat kosong atau tidak valid tidak membuka tab.** Muncul pesan di `input-hint` dan input ditandai `geo-invalid`, lalu state kembali normal setelah 2,6 detik.
  - Di panel sempit (`<320px`) tombol turun ke bawah (`grid-template-columns` 1 kolom) supaya tidak terpotong.

### v2.5.1 (2026-10-03)
- **UI: card `WFH v2 Mode` dipindahkan ke atas card `GPS Location`.** Toggle mode WFH sekarang lebih mudah ditemukan, karena berada sebelum pengaturan GPS.
- Deskripsi card `WFH v2 Mode` diperbarui — kini menyebut bahwa request ikut divalidasi ke lokasi rumah terdaftar, sesuai perilaku yang diperbaiki di v2.5.0.

### v2.5.0 (2026-10-03)
- **Perbaikan: request WFH divalidasi ke lokasi RUMAH, bukan KANTOR.**
  - **Root cause (terverifikasi di akun nyata, bukan dugaan):** `POST /api/absensi/cek-lokasi` (v1) membandingkan lokasi user dengan koordinat **kantor**. Pada koordinat yang sama:
    - v1 → `distance_meter: 17787.30`, `office_latitude: -6.343319`, `allowed: false` → *Anda berada di luar radius lokasi kerja*
    - v2 → `distance_meter: 0.57`, `office_latitude: -6.2547387`, `allowed: true` → *Anda berada di dalam radius rumah WFH*
  - **Fix:** satu rewrite URL pada `fetch` dari `/api/absensi/cek-lokasi` → `/api/absensi/v2/cek-lokasi`. Hanya di halaman lama, hanya saat `WFH v2 Mode` aktif.
  - **Kenapa ini cukup:** parser halaman sudah punya `ambilAbsenTokenDariResponse()` yang membaca `d.absen_token` / `d.absen_token_expired_at` — field yang **hanya dikirim v2**. Jadi begitu URL-nya diarahkan ke v2, halaman otomatis mendapat `absen_token` dan payload submit ke `/api/proxy/addpresensi-ios` ikut membawa token sesi yang valid. Tidak ada parsing yang perlu diubah.
- **Endpoint lain tidak pernah disentuh:** `/liveness/liveness/check`, `/proxy/uploadfotoabsensi`, `/proxy/addpresensi-ios`, `/pegawai/by-enroll`, `/absensi/wfh-radius`, `/absensi/dev/check`, `/absensi/dev/submit`.
- **UI: `Lokasi Kantor` disembunyikan saat mode WFH atau Manual.**
  - WFH → titik acuan diambil otomatis dari lokasi rumah yang sudah didaftarkan user (`/api/pegawai/by-enroll` → `latitude_wfh`/`longitude_wfh`).
  - Manual → koordinat ditentukan user sendiri.
  - Hanya WFO yang masih memakai anchor Kalibata/Kalisari.
- **Data yang dibutuhkan sudah terverifikasi:** `is_allow_presensi_wfh: 1`, `status_lokasi_wfh: 1`, radius WFH `80` meter.

### v2.4.0 (2026-10-03)
- **Fitur baru: `WFH v2 Mode` (toggle, default OFF):**
  - Menyamakan tampilan halaman **Presensi Lama** dengan aplikasi resmi v1.0.13 saat mode ini dinyalakan — tanpa pindah halaman.
  - Yang berubah: badge marker peta `K` → **`R`**, popup `Lokasi kantor` → **`Lokasi rumah WFH`**, teks `Jarak ke kantor` → **`Jarak ke rumah`**.
  - **Angka jarak tidak diubah** — hanya teks labelnya. Koordinat, radius, dan seluruh payload API tetap persis seperti yang dihitung halaman.
  - **Cuma halaman lama.** `/cek-lokasi-wfh` dan `/cek-lokasi-wfa` saja. Halaman `/absen-dev/*` yang sudah benar dari server **tidak pernah disentuh** — di sana `R` memang output resmiKemendesa, dan menimpanya berisiko merusak tampilan yang sudah benar.
  - **WFO tidak pernah disentuh.** Di `/cek-lokasi` (WFO), `K` memang benar.
  - Ikut aktif otomatis saat `Bypass All` dinyalakan.
- **Prinsip desain:** fitur ini sengaja **tidak** mengubah endpoint API maupun koordinat acuan. Kontrak `/absensi/v2/cek-lokasi` tidak terdokumentasi, dan kegagalan di sana bisa muncul sebagai `unit_kerja_id` null atau submit ditolak. Karena itu v2.4.0 hanya menangani lapisan label — bagian yang tidak mungkin membuat proses absensi gagal.

### v2.3.1 (2026-10-03)
- **Fix: marker "R" tidak muncul di v2.3.0:**
  - **Root cause:** `spoof.js` didaftarkan dengan `world: "MAIN"`, di mana `chrome.storage` **tidak tersedia** — API itu hanya tersedia pada content script ber-ISOLATED world. `loadGeoCfg()` pun gagal diam-diam di dalam `try/catch`, `_geoCfgCache` tetap `null`, dan `getGeoCfg()` jatuh ke `window.__EH_GEO__` yang isinya hanya `mode: "auto" | "manual"`. Akibatnya `isWfhModeActive()` tidak pernah bernilai `true` dan relabel tidak pernah terjadi. Komentar lama di kode ("Content scripts have storage access") hanya benar untuk ISOLATED world.
  - **Penusan `geoMode`:** `background.js` kini membaca `geoMode` dari storage lewat `readGeoMode()` dan menyuntikkannya ke `window.__EH_GEO__` melalui `buildGeoCfg()` — pada `registerSpoofOnce()`, event `chrome.tabs.onUpdated`, dan saat geo dimatikan.
  - **Prioritas konfigurasi:** Konfigurasi yang di-inject selalu menang. Fallback berbasis path halaman (`/cek-lokasi-wfh`, `/cek-lokasi-wfa`) hanya dipakai selagi background belum menyuntikkan apa pun, sehingga tidak pernah menimpa status `disabled` maupun pilihan mode `wfo`.
  - **`loadGeoCfg()` tidak lagi menimpa** `window.__EH_GEO__` yang sudah ada, supaya nilai otoritatif dari background tidak tertimpa.

### v2.3.0 (2026-10-03)
- **WFH Marker "R" (Rumah) — Sinkron dengan App Resmi v1.0.13:**
  - Bedah XAPK `ePresensi+KemendesPDT_1.0.13_APKPure.apk` menunjukkan aplikasi resmi sudah mengganti marker peta WFH menjadi `createDivIcon("#dc2626", "R")` dengan popup `"Rumah WFH"`, sementara build web yang masih ter-deploy masih hardcode `"K"` / `"Lokasi kantor"`.
  - **Relabel Marker Peta:** Saat mode GPS WFH aktif, ekstensi mengganti badge `.leaflet-marker-icon` dari `K` → `R` dan popup `Lokasi kantor` → `Rumah WFH`.
  - **Gated pada Mode WFH:** Relabel hanya aktif di halaman WFH/WFA. Mode WFO dan Manual tidak tersentuh, marker tetap `K`.
  - **Sifatnya kosmetik:** Koordinat, radius, `jarak ke kantor`, dan seluruh payload API (`/api/absensi/cek-lokasi`, `/api/proxy/addpresensi-wfh`) tetap apa adanya — tidak ada data yang dimanipulasi, hanya label visual.
  - **Hoisting `getGeoCfg`:** Fungsi `getGeoCfg()`/`loadGeoCfg()` dipindahkan dari dalam blok `try { ... }` ke root scope IIFE. Sebelumnya blok tersebut bersifat block-scoped di bawah `"use strict"`, sehingga helper baru seperti `isWfhModeActive()` akan memicu `ReferenceError` yang sama seperti bug v2.2.1.

### v2.2.3 (2026-09-21)
- **Permanent Gatekeeper Dismissal ('ePresensi Versi Web Sudah Tidak Digunakan'):**
  - **In-Page Persistence (localStorage):** Menyimpan status `__EH_GATE_BLOCK__` di storage halaman sehingga module penutup modal aktif secara sinkron di `document_start` tanpa menunggu handshake asynchronous background service worker.
  - **Reload & Navigation Auto-Sync:** Menambahkan injeksi status Gate Block pada event `chrome.tabs.onUpdated` (`info.status === "loading"`) di background worker agar modal tetap tertutup rapat saat halaman direfresh (F5 / Command+R / klik navigasi).
  - **Multi-Layer Purge & Poller:** Menyertakan poller 200ms pasca-load untuk menghancurkan SweetAlert tertunda, memanggil `Swal.close()` bawaan untuk mereset state machine SweetAlert secara bersih, dan mengembalikan overflow body/html.
  - **Awaited Bypass All:** Tombol master `Bypass All` menunggu konfirmasi penyimpanan storage sebelum memicu reload tab untuk mencegah *race condition*.

### v2.2.2 (2026-09-21)
- **Restore Baseline iPhone Safari Fingerprint:**
  - Mengembalikan User-Agent default dan instance navigator ke format Safari iPhone resmi (`Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1`).
  - **Bypass security-guard.js:** Menghilangkan penyebab pesan blokir *"Akses Dibatasi. Akses developer tools tidak diperbolehkan pada aplikasi ini. Browser/perangkat juga tidak sesuai. Gunakan Safari di iPhone/iPad"* karena guard website Kemendesa secara ketat mewajibkan token `Safari` dan platform `iPhone`.
  - Mempertahankan seluruh fitur GPS dual-style (14 digit float iOS vs 6-7 digit Android) dan pencegah popup SweetAlert (*Block iOS Update*).

### v2.2.1 (2026-09-21)
- **Hotfix Scoping getGeoCfg (spoof.js:48):**
  - Mengatasi `ReferenceError: getGeoCfg is not defined` yang terjadi di `spoof.js:48` pada mode strict saat browser memuat `https://presensi.kemendesa.go.id/dashboard`.
  - Memindahkan deklarasi fungsi `getGeoCfg()` dan `loadGeoCfg()` ke root scope IIFE `spoof.js` sehingga dapat diakses secara sinkron dan aman oleh fungsi `getActiveProfile()` maupun getter `navigator.userAgent/platform/vendor`.
  - Menambahkan fallback *try-catch* menyeluruh pada inisialisasi profil perangkat agar tidak pernah memutus rantai eksekusi content script.

### v2.2.0 (2026-09-21)
- **Native In-App WebView Fingerprint (Reverse Engineering APK Resmi):**
  - Mengadaptasi arsitektur asli aplikasi ePresensi Kementerian Desa (`id.go.kemendesa.presensi` v1.0.8 Apache Cordova) yang dibongkar dari bundle APK resmi.
  - **Mode iOS (In-App WKWebView):** Menghapus token `Safari/604.1` dan `Version/...` sehingga request terbaca otentik sebagai aplikasi ePresensi iOS resmi dari App Store (`Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148`) dan tidak lagi memicu modal SweetAlert pemblokir.
  - **Mode Android (Cordova System WebView):** Menggunakan User-Agent resmi Android WebView (`Mozilla/5.0 (Linux; U; Android 14; SM-S918B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/128.0.6613.88 Mobile Safari/537.36`), platform `Linux armv8l`, dan vendor `Google Inc.`.
  - **Auto-Sync Device e-Presensi:** Memilih radio `iOS` atau `Android` pada opsi *Device e-Presensi* secara otomatis menyinkronkan User-Agent, platform navigator, dan format presisi GPS (14 desimal vs 6-7 desimal) secara bersamaan.
  - **Migrasi Otomatis UA Usang:** Pengguna dengan cache User-Agent Safari lama otomatis dimigrasikan ke profil Native In-App WebView saat ekstensi dibuka.
  - **Pembaruan Label:** Label card disempurnakan menjadi **Device Fingerprint** dengan deskripsi dukungan Native App (iOS/Android).

### v2.1.3 (2026-09-21)
- **Sinkronisasi Master Bypass All & Block iOS Update:**
  - Menyelaraskan tombol CTA **Bypass All** sehingga saat diklik aktif (*Armed*), fitur **Block iOS Update** ikut aktif secara otomatis (status 4/4 modul aktif: iOS Safari Fingerprint, Security Bypass, GPS Location, dan Block iOS Update).
  - Status default saat ekstensi pertama kali dipasang atau diaktifkan tetap terjaga **non-aktif (OFF)**.

### v2.1.2 (2026-09-21)
- **Penyederhanaan Label UI:**
  - `security-guard.js Bypass` → `Security Bypass`
  - `Block iOS AppStore Gate` → `Block iOS Update`
  - `Proxy Route (IP Jakarta)` → `Proxy Route`
  - `Anchor` → `Lokasi Kantor`
  - `GPS Style` → `Device e-Presensi`
- **Reposisi Quick Nav CTA:**
  - Menukar posisi dua tombol navigasi bawah: **Buka Presensi Lama** kini berada di sebelah kiri, dan **Buka Absen-Dev** di sebelah kanan.

### v2.1.1 (2026-09-21)
- **Block iOS AppStore Gate Default Non-Aktif:**
  - Status awal (default) fitur Block iOS AppStore Gate diubah menjadi non-aktif (OFF) saat ekstensi baru dipasang atau diaktifkan di browser.
  - Mengeluarkan toggle Gate Blocker dari master button *Bypass All* agar tidak aktif secara otomatis dan murni berada di bawah kendali manual pengguna.
  - Menyelaraskan status default pada sidepanel UI, background service worker, dan content script injection.

### v2.1.0 (2026-09-18)
- **Fitur GPS Location Style (iOS & Android):**
  - **iOS Style:** Emulasi format presisi tinggi Apple CoreLocation / WebKit 64-bit IEEE 754 double precision (14 digit desimal, misal: `-6.34294464805416, 106.859012539737`).
  - **Android Style:** Format presisi standar FusedLocationProvider / Chromium Android (6-7 digit desimal, misal: `-6.254742, 106.7249454`).
  - **Dynamic Conversion & Flexible Parsing:** Input manual koordinat kini mendukung pemisah koma, tab (`\t`), atau spasi, serta otomatis mengkonversi ke gaya perangkat yang dipilih.
  - **Dual Preset Engine:** Tersedia 30 titik acak WFO Kalibata & Kalisari khusus untuk mode iOS dan Android.

### v2.0.5 (2026-09-14)
- **Pembaruan Label UI/UX:**
  - Label CTA update GitHub diubah menjadi "Update latest version".
  - Judul fitur card diubah menjadi "GPS Location" (sebelumnya "GPS Location Spoof").
  - Deskripsi disempurnakan menjadi lebih netral: "Mengubah koordinat GPS..." (menggantikan kata "Memalsukan").

### v2.0.4 (2026-09-14)
- **Normalisasi Desimal GPS (7 Digit):** Seluruh koordinat GPS pada preset WFO (Kalibata & Kalisari), anchor, spoof engine, dan input manual distandardisasi menjadi tepat 7 digit desimal (misalnya `-6.2547403, 106.7249433`).
- **Natural Sensor Emulation:** Menghapus artefak kalkulasi floating-point 14-16 desimal yang tidak wajar agar data koordinat yang dikirim ke API presensi terbaca otentik seperti sensor GPS fisik smartphone.

### v2.0.3 (2026-09-14)
- **Startup Dynamic Script Purge:** Pembersihan total cache registrasi dynamic content script (`chrome.scripting.unregisterContentScripts`) pada saat background worker startup. Hal ini menjamin pembaharuan kode `spoof.js` langsung dieksekusi secara instan oleh browser tanpa tersangkut cache internal LevelDB per tab.
- **Hardened Injection Synchronization:** Sinkronisasi bersih modul spoofing iOS Safari dan anti-gatekeeper SweetAlert2 di setiap refresh tab.

### v2.0.2 (2026-09-14)
- **Hotfix Swal Proxy Scoping:** Memindahkan fungsi report logger ke root scope IIFE di `spoof.js` guna mencegah exception `ReferenceError: report is not defined` saat gatekeeper modal dicegah pada halaman ubah password (`/ubah-password`).
- **Zero-Interruption Page Lifecycle:** Memastikan alur ganti password dan pemanggilan SweetAlert status presensi berjalan mulus tanpa hambatan error konsol.

### v2.0.1 (2026-09-14)
- **Stability & Blocker Hardening:** Selektor bedah khusus untuk iOS AppStore Gatekeeper tanpa merusak modal dialog SweetAlert lainnya (konfirmasi kehadiran, dialog radius, notifikasi error).
- **CDP Request Recovery:** Penanganan error `-32602` (`Invalid InterceptionId`) saat reload/navigasi cepat agar tidak memicu unhandled promise exception.
- **UI Refinements:** Tombol Reload Tab dipindah ke samping kanan tombol Bypass All sebagai icon button mandiri dengan animasi spin interaktif.
- **Transparent ES6 Proxy Hooking:** Mengganti monkey-patching `Swal` dengan ES6 `Proxy` untuk kompatibilitas penuh method dan prototype SweetAlert bawaan website.

### v2.0.0 (2026-09-14)
- **Block iOS AppStore Gate:** Menambahkan modul pemblokir modal SweetAlert2 ("ePresensi Versi Web Sudah Tidak Digunakan") dan backdrop overlay-nya agar presensi tetap lancar saat spoofing iOS Safari. Dilengkapi toggle ON/OFF independen di Side Panel dan integrasi ke master Bypass All.
- **Dual Direct Navigation CTA:** Shortcut 2 kolom di bawah tombol Bypass All untuk navigasi instan tab aktif ke `https://presensi.kemendesa.go.id/absen-dev/dashboard` ("Buka Absen-Dev") dan `https://presensi.kemendesa.go.id/dashboard` ("Buka Presensi Lama").
- **Engine Hardening:** Pembersihan otomatis script registrasi dinamis saat background worker startup.

### v1.4.39 (2026-08-30)
- **Instant Real-Time OTA Fetcher:** Menggunakan GitHub Releases REST API (/releases/latest) dengan bypass cache CDN agar rilis baru terdeteksi secara instan.
- **Dynamic Release Notes Accordion:** Render catatan rilis langsung di banner warning update tanpa perlu berpindah tab.

### v1.4.38 (2026-08-30)
- **Bypass All Module Isolation:** Tombol master hanya menghitung 3 modul inti (iOS Safari UA, Guard Neutralizer, GPS Spoof), sepenuhnya independen dari Proxy Route.
- **Deactivate All State:** Tombol bertransformasi menjadi 'Deactivate All' dengan style merah saat 3 modul aktif.

### v1.4.29 (2026-08-30)
- **Full Manual Proxy Route (UI/UX Polish):** Menghapus preset hardcoded AWS, menyediakan input langsung yang responsif (`socks5://..` atau `http://..`) dengan input hint, inline testing button, dan real-time error indicator.
- **Routing Scope Selector:** Tetap menyediakan pilihan `Target Host Only` vs `All Traffic`.

### v1.4.28 (2026-08-30)
- **UI Consistency Polish:** Menyeragamkan ukuran `min-height` dan padding button-pill Anchor (Kalibata / Kalisari) agar proporsional dan konsisten dengan seluruh form control.

### v1.4.27 (2026-08-30)
- **Upgrade Proxy Route & Live Health-Check:** Preset AWS Jakarta (`socks5://43.218.127.193:443`) dan Manual Custom via button-pill group. Pilihan routing scope (`Target Host Only` vs `All Traffic`). Tombol **Test Connection** dengan pengujian latency (ms) dan deteksi IP keluar real-time. Hapus scraper auto publik yang lambat/rentan mati.

### v1.4.26 (2026-08-30)
- **Modernisasi UI shadcn:** Mode GPS (`WFO`/`WFH`/`Manual`) dan Anchor (`Kalibata`/`Kalisari`) menggunakan Button/Radio-Pill group.
- **Porting GPS Location Spoof:** 30 titik acak Kalibata (-6.2549, 106.8514) dan Kalisari (-6.3430, 106.8590) radius 20m, WFH koordinat, dan validasi koordinat manual.
- **Rollback Baseline Core v1.4.23:** Memulihkan core background dan document_start spoofing ke basis v1.4.23 yang teruji 100% bypass fingerprint iOS Safari dan security guard.

### v1.4.36 (2026-08-29)
- **Fix crash + spoof reliability:** sidepanel.js:1136 gak lagi baca `$("geo-mode").value` (ID sudah jadi radio `name=geo-mode`) — pakai `state.geoMode`. spoof.js gate polling 3s di `document_start` biar iOS Safari fingerprint jalan pas reload/Bypass All (storage belum ready).

### v1.4.35 (2026-08-29)
- **Icon extension:** logoipsum-353 (biru #1D3AA7) → `icon-16/48/128.png`, register di `action.default_icon` + `icons`. GPS UI: label "Free" → "Manual".

### v1.4.34 (2026-08-29)
- **spoof.js GATED by toggle:** UA (iOS Safari fingerprint) patch ONLY kalau `ua` ada di storage; GPS patch ONLY kalau `!geoDisabled`. Toggle OFF → spoof.js gak patch apa-apa (page liat Chrome asli). Fix "spoof jalan padahal belum toggle".

### v1.4.33 (2026-08-29)
- **Auto-persist spoof (fix "harus bypass lagi tiap reload"):** `spoof.js` sekarang static `content_script` (`document_start`, MAIN world) untuk `presensi.kemendesa.go.id` — auto-jalan tiap page load walau service worker restart. Geo + UA config auto-apply dari `chrome.storage.local` di `onUpdated` (gak nunggu klik). `spoof.js` fix mode `wfo/wfh/free` + `geoAnchor` (WFO_PRESETS 60 titik, WFH cache storage).

### v1.4.32 (2026-08-22)
- **GPS UI redesign (Shadcn-style):** Geo Config selalu terbuka (gak collapsible). Radio group jadi pill (`.radio-pill`) dengan `FieldSet`/`legend` + `aria-label`, focus-visible ring. Display coords: `WFO · Kalibata · -6.254909, 106.851431`. Manual input: `aria-invalid` + check icon class-based + hint caption.

### v1.4.31 (2026-08-22)
- **GPS spoof redesign:** Mode WFO / WFH / Free + anchor Kalibata / Kalisari. WFO = 30 titik precompute radius 20m. WFH = 30 titik max 45km divalidasi Nominatim (bukan jalan/sungai), cache di storage. Free = input manual bebas.

### v1.4.30 (2026-08-09)
- **UI overhaul: Lucide outline-only.** Semua icon jadi stroke `currentColor`, `fill: none` (style Lucide murni). Hapus emoji 🗑️⚡💀🔑⏳✅, chevron `▼` → Lucide `chevron-down`, tab Controls → `sliders-horizontal` asli.
- Proxy profil: tombol test/hapus pakai Lucide (`zap`/`trash`), indikator mati `alert-circle` (merah), auth `lock`.
- **Import/Export proxy list.** Paste banyak proxy sekaligus (satu per baris, format `host:port` / `socks5://host:port`, note setelah `#`) → auto-parse jadi profil. Export semua profil ke clipboard.
- **Latency + one-click test.** Tiap profil nunjukkin `ms` (disimpan `latencyMap`), tombol ⚡ buat test cepat tanpa activate. Toast notif HIDUP/DEAD di pojok bawah.
- **Round-robin antar proxy hidup.** Toggle di UI → ganti proxy tiap 5 menit ke proxy hidup berbeda (alarm `proxyRr`).
- **Auto mode simpan proxy sukses** (`lastAutoProxy`) buat fallback/reuse.
- **Konfirmasi hapus profil** (gak salah hapus).
- **Proxy health checker otomatis.** Alarm tiap 60 detik cek proxy aktif masih hidup (via tab stealth). Kalau mati → auto-failover ke preset lain yang hidup, terakhir fallback AWS `43.218.127.193:443`. Log + badge update otomatis.
- **Tombstone dead proxies.** Host:port yang gagal live-test ditandai mati (cooldown 30 menit). Auto mode langsung skip yang barusan mati (gak buang waktu test), profil list nunjukin 💀.
- **Auto-activate preset default (AWS Jakarta).** Saat load, kalau belum ada profil aktif, preset pertama (AWS) langsung di-activate → proxy stabil jalan tanpa klik.
- **Clean renderProxyDetail:** guard null elemen `proxy-url` (anti-crash kalau DOM berubah).
- **FIX crash sidepanel.js:706.** Tambah helper `escapeHtml()` (sebelumnya undefined → error pas render list profil proxy). Sekarang preset list + manual detail jalan normal.
- **Preset proxy ke local storage.** Daftar profil otomatis terisi: AWS `43.218.127.193:443` (stabil) + 3 proxy ID hidup (`157.66.192.115:8080`, `180.148.25.190:3128`, `114.141.54.221:8080`). Klik item → activate, 🗑️ → delete. Flag `profilesSeeded` cegah inject ulang.
- **Proxy hidup terverifikasi:** AWS stabil 24/7; 3 ID http hidup saat dicek (free, umur pendek → auto-fallback AWS kalau mati).
- **Upgrade proxy engine (adapt season-framework/proxy-switcher).**
  - **Saved proxy profiles**: simpan beberapa proxy manual (list, klik activate, 🗑️ delete). Tombol "+ Simpan proxy ini".
  - **Manual detail info**: saat proxy AKTIF, card bawah nunjukkin `Protokol · Latency (ms) · IP keluar · Lokasi (city, ISP, country)`.
  - **Policy mode**: Whitelist (cuma Target Host lewat proxy) / Blacklist (semua trafik lewat proxy, domain di-bypass).
  - **Auth credentials**: centang "Proxy ber-auth" → isi username/password → auto-login via `onAuthRequired`.
  - **Badge indicator**: icon toolbar nunjukkin `ON` (blacklist) / `WL` (whitelist) warna hijau saat proxy aktif.
  - **Live state restore**: proxy tetap nyala setelah restart Chrome.
  - **Proxy-error detection**: kalau proxy mati → auto-fallback ke AWS `43.218.127.193:443`.
- **Proxy langsung tanpa tunnel (otomatis, gak perlu setup manual).** Default `socks5://43.218.127.193:443` (SOCKS di port 443, tembus ISP). 3proxy di-compile di AWS (port 443, systemd persistent). Instance lama `16.78.6.181` dibuang (egress TCP rusak).
- **Proxy Route conditional (site-specific).** Default Target Host = `presensi.kemendesa.go.id` → cuma site itu lewat proxy, sisanya DIRECT. Kosongkan = semua trafik. Field Target Host TETAP kelihatan di Auto mode.
- **Auto proxy (proxy ID gratis ≤100km).** Anchor = GPS spoof AKTIF (auto random 50 preset ATAU manual input), fallback titik default. Filter `haversineKm(anchor, proxyGeo) ≤ 100km`, live-test lewat tab stealth, PAC conditional dari Target Host.
- **Auto UI progress.** Checklist 5 tahap (① ambil daftar ② filter radius ③ test ④ terapkan ⑤ verifikasi IP) muncul SATU PER SATU + delay 3 detik, spinner muter, auto-reload tab pas AKTIF. Hint: mylocation.org gak berubah kalau Target Host = presensi (site-specific).
- **iOS Safari fingerprint clean.** DNR strip `sec-ch-ua*` (Client Hints) saat UA Spoof ON → server fallback ke UA iPhone Safari. Butuh permission `declarativeNetRequestWithHostAccess` + hapus `"fetch"` dari resourceTypes (MV3 invalid).
- **Proxy status real-time + migration.** Card update langsung pas ketik/toggle/mode. Auto-migrate storage lama `127.0.0.1:1080` / `16.78.6.181` → AWS. MV3 keep-alive alarm + guard `lastError` (fix "message port closed").
- **Proxy Config Manual/Auto.** Manual → input URL + Target Host; Auto → disable manual + tombol Auto (ID ≤100km). applyAll hormati proxy-mode.
- **Bypass All CTA auto-reload.** Klik Bypass All → `applyAll()` lalu auto-reload tab aktif biar seluruh config (UA/JS/Geo/Proxy) langsung jalan di halaman.
- **Catatan:** "Mode development aktif" di website = environment server (bukan extension). Free proxy (Auto) umur pendek → pakai Manual AWS untuk IP stabil.

### v1.4.1 (2026-08-06)
- **Console Log fill container height.**
  - Hapus `min-height: 320px` / `max-height: 480px` di `.log-container`.
  - Pakai `flex: 1; min-height: 0` → kotak log otomatis mentok ke bawah side panel, tanpa ruang kosong.

### v1.4.0 (2026-08-06)
- **Geo Manual: hapus label "Valid & Aktif".**
  - Text + icon checklist terpisah di samping label dihapus.
  - Feedback validasi tetap di dalam field input (border hijau + icon checklist pojok kanan).

### v1.3.9 (2026-08-06)
- **Console Log jadi 2-row layout.**
  - Row 1: `[Time]` + badge kategori.
  - Row 2: deskripsi pesan (full text, bisa wrap).

### v1.3.8 (2026-08-06)
- **CTA Bypass All dapat state Active / Deactivate.**
  - Belum semua nyala → tombol biru "Bypass All" (shield icon).
  - Ke-4 toggle ON → tombol merah "Deactivate" (power-off icon); klik untuk matiin semua.
  - State dihitung otomatis di `render()` berdasarkan `count === 4`.

### v1.3.7 (2026-08-06)
- **Short information di tiap card fitur.**
  - iOS Safari Fingerprint: "Mengubah user-agent menjadi iPhone serta melakukan purge window.chrome agar tidak terdeteksi sebagai simulator atau browser desktop."
  - security-guard.js Bypass: "Menyisipkan patch di awal file JS untuk menetralkan pemeriksaan debugger dan anti-inspect agar halaman tetap bisa dimuat normal."
  - GPS Location: "Mengubah koordinat GPS melalui intercept Geolocation API dan Permissions agar terbaca sebagai lokasi Jakarta yang dipilih."
  - Proxy Route (IP Jakarta): "Mengalirkan seluruh traffic browser melalui proxy SOCKS5 Jakarta agar alamat IP terbaca berasal dari Indonesia."
  - Deskripsi yang tadinya `nowrap` diubah jadi wrap.

### v1.3.6 (2026-08-06)
- **Console Log menampilkan kemampuan ke-4 fungsi utama.**
  - `INJECT`: iOS Safari fingerprint armed + GPS Location Spoof armed.
  - `PATCH`: security-guard.js bypass armed.
  - `PROXY`: "Proxy Route (IP Jakarta) active".
  - `UA`: iOS Safari fingerprint active.

### v1.3.5 (2026-08-06)
- **Console Log menampilkan respon ekstensi ke halaman.**
  - `spoof.js` kirim laporan via `chrome.runtime.sendMessage({action:"INJECT_LOG"})`.
  - Background log sebagai kategori baru `INJECT` (badge cyan).
  - Contoh: `getCurrentPosition intercepted → -6.343261, 106.858887`, `permissions.query(geolocation) → granted (spoofed)`.

### v1.3.4 (2026-08-06)
- **FIX krusial: Toggle Geo Spoof ON/OFF sekarang beneran jalan.**
  - Root cause: `registerSpoofOnce` di background tiap reload tab selalu inject `{mode:"auto"}` ke `window.__EH_GEO__`, menimpa state disabled. Akibatnya matiin toggle geo gak pernah mati karena reload balik nyala.
  - Tambah flag state `geoEnabled` di background (terpisah dari koordinat `geo`).
  - `registerSpoofOnce` & handler `onUpdated` reload sekarang inject config berdasarkan `geoEnabled` beneran: ON → koordinat, OFF → `{mode:"off", disabled:true}`.
  - `geoSet`/`geoClear` set `geoEnabled` true/false.
- Version label `vX.X.X` sekarang tampil di side panel (bukan hardcoded).

### v1.3.3 (2026-08-06)
- **FIX Toggle Geo OFF tidak mengembalikan GPS asli.**
  - `spoof.js` simpan referensi native (`_origGetCurrentPosition`, `_origWatchPosition`, `_origPermissionsQuery`).
  - Saat `disabled:true` / `mode:"off"`, spoof.js panggil fungsi native browser → GPS kembali asli 100%.
  - `geoClear` inject `{mode:"off",disabled:true}` + set `geoDisabled:true` di storage + reload tab.

### v1.3.2 (2026-08-06)
- Preset GPS diubah jadi **50 koordinat acak** dalam radius 30m (diameter 60m) dari titik pusat `-6.343295, 106.858673`.
- Applied ke `background.js`, `sidepanel.js`, `spoof.js`, `popup.js`.

### v1.3.1 (2026-08-06)
- **FIX input manual GPS tidak berfungsi + visual feedback.**
  - `parseGeoCoord` diperketat dengan validasi range lat/lng.
  - `validateAndApplyGeoManual()`: saat input valid → field jadi hijau + icon checklist hijau `✓` + badge "Valid & Aktif" + koordinat langsung di-apply real-time ke tab aktif (tanpa toggle ulang).
  - Setiap ketik di `geo-manual` atau ganti mode ke Manual → kalau toggle GPS ON, koordinat langsung push via `GEO_SET`.

### v1.3.0 (2026-08-06)
- **Side Panel + Console Log.**
  - `manifest.json`: tambah permission `sidePanel`, `side_panel.default_path = sidepanel.html`, hapus `default_popup`.
  - `background.js`: `chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})` — klik icon extension langsung buka side panel.
  - Logging engine `addLog(category, message, level)` → simpan 100 log terbaru di `chrome.storage.local` + broadcast `LOG_EVENT`.
  - `sidepanel.html` / `sidepanel.js`: 2 tab (Controls + Console Log) dengan filter kategori, Clear/Copy log.
  - `popup.html` di-redirect jadi pesan arahan ke Side Panel.

### v1.2.x (sebelumnya)
- GPS spoof dari `geospoof` open-source: override `Geolocation.prototype`, `Permissions.prototype.query`, prototype-matched `GeolocationPosition`/`GeolocationCoordinates`.
- Strong iOS spoof (hapus sinyal Chromium: `window.chrome`, `navigator.userAgentData`).
- JS Response Override via CDP Fetch (prepend patch `security-guard.js`).

---

## Fitur

1. **JS Response Override** — intercept response JS via CDP Fetch, prepend patch ke `security-guard.js`.
2. **Strong iOS Spoof** — content script MAIN-world patch `navigator`/`screen`/touch + hapus sinyal Chromium sebelum page script jalan. Plus **Client Hints stripping**: `sec-ch-ua*` di-REMOVE via declarativeNetRequest saat UA Spoof ON, jadi server fallback ke UA iPhone Safari (gak deteksi "Chromium"). Native iOS Safari clean di Network Inspector.
3. **Geolocation Spoof** — 50 preset acak (radius 60m) atau manual (`lat, lng`), toggle ON/OFF beneran.
4. **Proxy Route** — route traffic via proxy IP Indonesia. Di Proxy Config ada selector **Mode**: **Manual** (isi `socks5://host:port` / `host:port` + Target Host, wajib diisi) atau **Auto** (input manual di-disable, extension cari proxy ID hidup dalam radius 100km dari titik GPS spoof, test koneksi beneran, lalu set yang jalan). Default Manual: `socks5://43.218.127.193:443` + Target Host `presensi.kemendesa.go.id` (HANYA site itu yang lewat proxy, sisanya DIRECT). Kosongkan Target Host = semua trafik lewat proxy.
5. **Side Panel UI** — Controls + Console Log real-time.
6. **Bypass All** — nyalain/matiin semua toggle sekaligus (state Active/Deactivate).

---

## Proxy Sendiri (Direct SOCKS — otomatis, gak perlu setup)

Extension connect **langsung** ke SOCKS proxy di AWS Jakarta via port 443 (yang tembus ISP, gak kayak port 1080/8443 yang sering diblokir DPI). Gak perlu SSH tunnel, gak perlu script manual, gak perlu setup di OS lain.

**Cara pakai:**
1. Buka Proxy Config → Mode: **Manual**
2. Proxy URL: `socks5://43.218.127.193:443` (sudah default)
3. Toggle Proxy Route ON → IP keluar = `43.218.127.193` (Jakarta)

**Infra:** Instance `i-0c86dec9fd612a9f1` (PublicIP `43.218.127.193`, t3.micro free tier, ap-southeast-3c). 3proxy di-compile dari source, bind port 443, systemd persistent (`WantedBy=multi-user.target` → otomatis jalan saat instance reboot).

**Cross-device:** Install extension di laptop/Windows lain → proxy tetap `socks5://43.218.127.193:443` → IP keluar sama (43.218.127.193). Gak perlu bawa apa-apa selain extension.

---

## Cara Load (Unpacked)
1. Buka `chrome://extensions`
2. Aktifkan **Developer mode** (kanan atas)
3. Klik **Load unpacked** → pilih folder `eh-presensi`
4. Klik icon extension di toolbar → Side Panel langsung kebuka di kanan

---

## Tutorial Penggunaan

### A. Bypass Presensi (Cepat — Rekomendasi)
1. Buka `presensi.kemendesa.go.id` di tab.
2. Klik icon extension → Side Panel kebuka.
3. Klik tombol besar **Bypass All** (biru).
   - Semua toggle (UA Spoof, JS Override, Geo Spoof, Proxy) nyala sekaligus.
   - Tab otomatis **reload** → config langsung jalan di halaman.
4. Cek Console Log (tab Log): harus ada badge `INJECT`, `PATCH`, `PROXY`, `UA`, `GEO`.
5. Lakukan presensi seperti biasa. Selesai.

Untuk matiin semua: klik tombol merah **Deactivate**.

### B. Spoof Device jadi iOS Safari (Agar gak ke-deteksi Chromium)
1. Di card **iOS Safari Fingerprint**, toggle **ON**.
2. Extension hapus sinyal Chromium (`window.chrome`, `navigator.userAgentData`) + strip `sec-ch-ua*` via DNR.
3. Cek di DevTools → Network → buka request ke `presensi.kemendesa.go.id` → header `sec-ch-ua` **tidak ada**, `user-agent` = iPhone Safari.

### C. Spoof GPS Lokasi
1. Di card **GPS Location Spoof**, toggle **ON**.
2. Pilih mode:
   - **Auto**: koordinat acak dalam radius 60m dari titik pusat Jakarta (otomatis tiap reload).
   - **Manual**: isi `lat, lng` (misal `-6.343295, 106.858673`) → field jadi hijau + centang ✓ = valid & aktif.
3. Buka situs yang butuh lokasi → bakal baca koordinat spoof, bukan GPS asli.

Catatan: Proxy Auto (bagian D) pakai titik GPS spoof ini sebagai **anchor radius 100km** untuk cari proxy. Jadi set GPS dulu sebelum Auto proxy biar akurat.

### D. Proxy IP Jakarta
**Manual (stabil, rekomendasi untuk presensi beneran):**
1. Proxy Config → Mode: **Manual**.
2. Proxy URL: `socks5://43.218.127.193:443` (sudah default).
3. Target Host: `presensi.kemendesa.go.id` (cuma site itu lewat proxy) — atau **kosongkan** kalau mau semua trafik (Blacklist mode).
4. Toggle **Proxy Route** ON → card bawah nampilin detail: `Protokol: socks5 · Latency: 120ms · IP keluar: 43.218.127.193 · Lokasi: Jakarta, Amazon, ID`.
5. Icon toolbar nunjukkin badge hijau `WL` (whitelist) atau `ON` (blacklist).
6. Klik **"+ Simpan proxy ini"** → proxy masuk ke list profil tersimpan. Next time tinggal klik list item untuk activate.
7. Kalau proxy butuh auth: centang **"Proxy ber-auth"** → isi username/password → otomatis login (gak ada prompt).

**Auto (gratis, experiment):**
1. Proxy Config → Mode: **Auto**.
2. Target Host tetap kelihatan (default `presensi.kemendesa.go.id`). Kosongkan kalau mau tes IP di semua situs.
3. Klik **Auto (ID ≤100km)**.
4. Checklist 5 tahap muncul satu per satu (delay 3 detik):
   ```
   ⏳ ① Mengambil daftar proxy ID
   ✅ ① ...
   ⏳ ② Memfilter radius 100km
   ...
   ✅ ⑤ Memverifikasi IP keluar
   ```
5. Kalau dapat proxy → tab reload otomatis, card nampilin `AKTIF: http x.x.x.x:port (Ykm, IP z.z.z.z)`.
6. Catatan: proxy gratisan umur pendek. Kalau mylocation.org tetap IP asli → proxy mati, pakai Manual AWS.

### E. Cek Status Real-time
- Card **Proxy Route** bawah: update langsung pas lo ketik URL / ganti mode / toggle.
- Tab **Log**: semua event (INJECT/PATCH/PROXY/UA/GEO) muncul real-time dengan timestamp + badge kategori.

---

## File
- `manifest.json` — config + version
- `background.js` — service worker: CDP Fetch, Emulation, geo state, logging, side panel
- `sidepanel.html` / `sidepanel.js` — UI side panel (Controls, Console Log, Changelog)
- `spoof.js` — MAIN-world device fingerprint, geolocation patch, proactive marker, SweetAlert dismissal
- `gps_presets.js` — preset geolokasi dan kalkulasi geodesik acak (1–5 meter)
