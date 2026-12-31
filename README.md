# Kapak Ligi

İçecek kutusundan çıkan 3D futbolcularla oynanan, hamle bazlı kart futbolu demosu.

- Kutudaki QR'ı okut, 5 oyunculuk desteni aç. Kamera yoksa oyun sanal kutuyla devam eder. Yazdırılabilir kutu etiketi: `index.html?etiket`.
- Üç koridora oyuncu koy; aldığın koridorlar atağın türünü belirler: ara pası, orta ve kafa, dar açı, uzaktan şut, serbest vuruş, karşı karşıya, çalım, korner.
- Koridoru gücü yüksek kart alır; üstün rol, kurucu desteği, maç olayı ve kaptan güç ekler. Dört taktiğin her biri maçta bir kez kullanılır.
- Rakip şut, pas, çalım ya da ortayla gelir: pasını kes, çalımında topu kap, ortasını uzaklaştır; olmazsa kalecini uçur.
- **Arkadaşınla oyna:** biri oda kurar, 4 haneli kodu ya da linki yollar. Kartlar aynı anda açılır, atakları karşılıklı oynarsınız. Bağlantısı kopan 20 saniye içinde dönebilir, dönmezse yerine bilgisayar oynar.
- Kart dizmek, karar vermek ve nişan almak süreli. Maç iki yarı, 90 dakika; eşitlikte penaltılar.
- Maçlardan kazandığın kapaklarla oyuncularını geliştir, 10 basamaklı ligi tırman.

Kurulum yok: `index.html` bir web sunucusundan açılınca çalışır. Örnek: `python3 -m http.server`.

| Dosya | Ne yapar |
| --- | --- |
| `kurallar.js` | Oyunun bütün sayıları ve kuralları |
| `oyun.js` | Ekranlar ve maç akışı |
| `sahne.js` | 3D sahne, animasyonlar, AR |
| `stadyum.js` | Tribün, seyirci, çim, gökyüzü |
| `karakterler.js` | Karakterleri ve topu tarayıcıda, yalnızca kodla üretir |
| `test-denge.js` | Zorluk benzetimi (`node test-denge.js 1`) |

Karakterler ve formalar bu oyun için üretildi; gerçek futbolcu, kulüp ya da marka içermez.

Arayüz stili, Albina'nın Figma Community'deki "Mobile Game UI" çalışmasından uyarlandı (CC BY 4.0).

Oda sunucusu `oda-sunucusu.js` dosyasında: Cloudflare Workers ve Durable Objects üzerinde çalışır.
