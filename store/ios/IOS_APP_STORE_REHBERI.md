# Sonsuz Golf — iOS (Apple App Store) Yayın Rehberi (Windows & Mac)

iOS projesi (`ios/`), Apple App Store inceleme kurallarına tam uyumlu olacak şekilde eksiksiz hazırlandı:

## Projede Hazır Yapılandırmalar
- **Bundle Identifier:** `com.sonsuzgolf.game` *(Başka geliştirici almışsa GitHub Actions'ta `bundle_id` kutusuna kendi benzersiz ID'nizi ör. `com.mutlu.sonsuzgolf` yazarak tek tıkla değiştirebilirsiniz.)*
- **Hedef Cihaz (`TARGETED_DEVICE_FAMILY = 1`):** iPhone odaklı (iPad için ayrı 13" ekran görüntüsü zorunluluğu ve iPad çoklu pencere reddi riski ortadan kaldırıldı; iPad kullanıcıları yine de indirip oynayabilir).
- **Dikey Ekran Kilidi (`Info.plist`):** Yalnızca dikey (`UIInterfaceOrientationPortrait`) + `UIRequiresFullScreen = true`.
- **Dil Desteği (`CFBundleLocalizations`):** Türkçe (`tr`) ve İngilizce (`en`) kayıtlı.
- **Şifreleme Beyanı (`ITSAppUsesNonExemptEncryption = false`):** App Store ihracat formu otomatik geçilir.
- **Apple Gizlilik Manifestosu (`PrivacyInfo.xcprivacy`):** Xcode projesine (`PBXResourcesBuildPhase`) kayıtlı — ITMS-91053 eksik manifesto hatası vermez.
- **Uygulama Simgesi (`1024×1024` RGB, şeffaflıksız):** `store/ios/app-store-icon-1024.png` ve `Assets.xcassets`.
- **iPhone 6.7" Ekran Görüntüleri (`1290×2796` RGB, şeffaflıksız):** `store/ios/screenshots/` altında 6 adet hazır.
- **Gizlilik Politikası & Destek Web Sayfaları:** `docs/privacy.html` ve `docs/support.html` (GitHub Pages'te ücretsiz yayınlanır).

---

## Adım Adım App Store'a Yayınlama (Windows Bilgisayardan — Mac Gerekmez!)

### Adım 1 — Apple Developer & App Store Connect'te Uygulamayı Oluştur (2 dk)
1. [developer.apple.com/account](https://developer.apple.com/account) → **Certificates, Identifiers & Profiles → Identifiers → (+)** → **App IDs → App**:
   - **Description:** `Sonsuz Golf`
   - **Bundle ID (Explicit):** `com.sonsuzgolf.game` *(alınmışsa ör. `com.mutlu.sonsuzgolf`)* → **Continue → Register**.
2. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **My Apps → (+) → New App**:
   - **Platform:** iOS
   - **Name:** `Sonsuz Golf`
   - **Primary Language:** Turkish
   - **Bundle ID:** Az önce kaydettiğiniz ID
   - **SKU:** `sonsuzgolf001`
   - **User Access:** Full Access → **Create**.

### Adım 2 — App Store Connect API Anahtarı Al (1 dk, .p12 sertifika derdi yok!)
1. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Users and Access → Integrations → App Store Connect API → Team Keys → (+)**.
2. **Name:** `GitHub Actions` • **Access:** `App Manager` (veya `Admin`) → **Generate**.
3. Şu 4 bilgiyi not al (`.p8` dosyasını bir kez indirebilirsin, güvenli sakla):
   - **Team ID:** developer.apple.com → Membership Details içindeki 10 haneli kod
   - **Issuer ID:** API Keys sayfasının üstündeki uzun UUID
   - **Key ID:** Oluşturulan anahtarın 10 haneli ID'si
   - **`.p8` dosya içeriği:** Not Defteri ile açıp `-----BEGIN PRIVATE KEY-----` dahil tamamını kopyala

### Adım 3 — Projeyi GitHub'a Yükle & Gizlilik/Destek Linklerini Aç (2 dk)
1. GitHub'da **private** (veya public) yeni bir depo oluştur (ör. `sonsuz-golf`) ve bu proje klasörünü yükle.
2. **Settings → Pages → Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/docs` → **Save**.
   - 1 dakika içinde ücretsiz canlı linklerin hazır olur:
     - **Support URL:** `https://<kullanici-adin>.github.io/sonsuz-golf/support.html`
     - **Privacy Policy URL:** `https://<kullanici-adin>.github.io/sonsuz-golf/privacy.html`

### Adım 4 — Tek Tıkla İmzala ve App Store Connect'e Yükle! (5 dk)
1. GitHub deposunda **Settings → Secrets and variables → Actions → New repository secret** ile şu 4 sırrı ekle:
   - `APPLE_TEAM_ID`
   - `APP_STORE_CONNECT_API_KEY_ID`
   - `APP_STORE_CONNECT_API_ISSUER_ID`
   - `APP_STORE_CONNECT_API_KEY_P8`
2. GitHub deposunda **Actions → `iOS App Store & TestFlight Release` → Run workflow**:
   - Eğer Adım 1'de farklı bir Bundle ID seçtiysen `bundle_id` kutusuna yaz (yoksa boş bırak).
   - **Run workflow**'a tıkla.
3. Yaklaşık 4-6 dakika sonra Xcode (`macos-15`) otomatik olarak uygulamayı imzalayıp **doğrudan App Store Connect → TestFlight & App Store** bölümüne yükler!

### Adım 5 — Mağaza Bilgilerini Yapıştır ve İncelemeye Gönder!
1. App Store Connect'te uygulamanı aç:
   - **Screenshots (iPhone 6.7" / 6.9"):** `store/ios/screenshots/` içindeki 6 PNG'yi sürükle-bırak.
   - **Description, Subtitle, Keywords, Promotional Text, What's New:** `store/MAGAZA_YAYIN_PAKETI.md` dosyasından kopyala-yapıştır.
   - **Support URL & Privacy Policy URL:** Adım 3'teki GitHub Pages linklerini yapıştır.
   - **Build:** Az önce yüklenen build'i (`1.0.0`) seç.
   - **App Privacy:** *No, we do not collect data from this app.*
   - **Age Rating:** Tümüne `None / No` → `4+`.
2. **Add for Review → Submit to App Review** butonuna tıkla!

---

## Alternatif: Mac Bilgisayarınız Varsa
```bash
npm install
npx cap sync ios
cd ios/App && pod install
open App.xcworkspace
```
Xcode'da **Signing & Capabilities → Team** seçin → **Product → Archive → Distribute App → App Store Connect**.
