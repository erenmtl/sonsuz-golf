# Sonsuz Golf — Android Kurulum ve Google Play Store Yayın Rehberi

Proje **Capacitor 7** ile tam yerel Android projesi (`android/`) hâline getirildi ve Google Play Store gereksinimlerine (`targetSdk 35`, dikey ekran kilidi, uyarlanabilir simgeler, açılış ekranı, R8 sıkıştırma, imzalama altyapısı ve mağaza görselleri) göre yapılandırıldı.

---

## 1. Uygulama Kimliğini Kontrol Edin (İlk Yayın Öncesi)
Şu an varsayılan paket kimliği: `com.sonsuzgolf.game`
Google Play Store'a ilk yüklemeden sonra bu kimlik değiştirilemez. Kendi marka/alan adınızı kullanmak isterseniz (ör. `com.adiniz.sonsuzgolf`) şu iki dosyada değiştirip `npm run cap:sync` çalıştırın:
1. `capacitor.config.json` -> `"appId"`
2. `android/app/build.gradle` -> `namespace` ve `applicationId`

---

## 2. Telefonunuza APK Olarak Yükleme

Bu bilgisayarda henüz **Android Studio / JDK** kurulu olmadığı için iki kolay yolunuz var:

### Seçenek A: Android Studio ile (Önerilen — Bilgisayarda)
1. [Android Studio](https://developer.android.com/studio) kurun (kurulumla birlikte Android SDK ve JDK 21 otomatik gelir).
2. Proje klasöründe (`C:\Users\mutlu\.gemini\antigravity\scratch\sonsuz-golf`) terminal açıp çalıştırın:
   ```powershell
   npm.cmd run cap:open
   ```
3. Android Studio açıldığında:
   - **Doğrudan USB ile telefona kurmak için:** Telefonunuzda *Ayarlar -> Geliştirici Seçenekleri -> USB Hata Ayıklama*'yı açın, kabloyla bağlayın ve üstteki yeşil **Run (▶)** düğmesine basın.
   - **APK dosyası almak için:** Menüden **Build -> Build Bundle(s) / APK(s) -> Build APK(s)** seçin. Oluşan `android/app/build/outputs/apk/debug/app-debug.apk` dosyasını telefonunuza aktarıp kurabilirsiniz.

### Seçenek B: Android Studio Kurmadan (GitHub Actions ile Bulutta Derleme)
1. Bu klasörü özel bir GitHub deposuna yükleyin.
2. GitHub'da **Actions -> Android APK & Play Store AAB Build -> Run workflow** düğmesine basın.
3. 2–3 dakika içinde **`sonsuz-golf-debug-apk`** dosyasını indirip doğrudan Android telefonunuza kurabilirsiniz.

---

## 3. Google Play Store İçin İmzalı `.aab` Oluşturma

Google Play Console, APK yerine imzalı **Android App Bundle (`.aab`)** ister.

### A) İmzalama Anahtarı (Keystore) Oluşturun (Sadece 1 Kez)
Android Studio'dan (**Build -> Generate Signed Bundle / APK -> Android App Bundle -> Create new...**) veya komut satırından:
```bash
keytool -genkey -v -keystore android/app/sonsuz-golf-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias sonsuzgolf
```
> **ÖNEMLİ:** Bu `.jks` dosyasını ve şifresini güvenli bir yerde yedekleyin! Kaybederseniz Play Store'a güncelleme gönderemezsiniz. `.gitignore` dosyası bu anahtarların Git'e sızmasını engeller.

### B) `android/keystore.properties` Dosyasını Hazırlayın
`android/keystore.properties.example` dosyasını `android/keystore.properties` adıyla kopyalayıp kendi şifrelerinizi yazın:
```properties
storeFile=sonsuz-golf-release.jks
storePassword=SIFRENIZ
keyAlias=sonsuzgolf
keyPassword=SIFRENIZ
```

### C) İmzalı Play Store `.aab` Dosyasını Derleyin
```powershell
npm.cmd run android:release-aab
```
Çıktı dosyası: `android/app/build/outputs/bundle/release/app-release.aab`

*(Her yeni güncellemede `android/app/build.gradle` içindeki `versionCode` değerini 1 artırın ve `versionName`'i ör. `"1.0.1"` yapın.)*

---

## 4. Google Play Console Yayın Kontrol Listesi
- **Uygulama Simgesi (512x512):** Hazır -> `store/android/play-store-icon-512.png`
- **Öne Çıkan Görsel (1024x500):** Hazır -> `store/android/feature-graphic-1024x500.png`
- **Ekran Görüntüleri:** Telefonunuzdan en az 2 adet dikey oyun içi ekran görüntüsü (Çayır, Çöl, Buz vb.) ekleyin.
- **Gizlilik Politikası:** `PRIVACY_POLICY.md` hazır (GitHub Pages veya basit bir web sayfasında yayınlayıp bağlantısını Play Console'a yapıştırın).
- **Veri Güvenliği (Data Safety):** Oyun hiçbir veri toplamıyor, reklam veya analitik içermiyor -> *"Hayır, kullanıcı verisi toplanmıyor veya paylaşılmıyor"* seçin.
- **İçerik Derecelendirmesi (IARC):** Şiddet/reklam/satın alma yok -> PEGI 3 / Herkes için.
- **Test Gereksinimi:** Yeni bireysel Play Console hesaplarında üretime geçmeden önce **Kapalı Test (Closed Testing)** kanalında en az 12 test kullanıcısının 14 gün boyunca katılması gerekir.
