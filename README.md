# Kapak Ligi

İçecek kutusundan çıkan 3D futbolcularla oynanan, hamle bazlı kart futbolu demosu.

- Kutudaki QR'ı okut (ya da "Kamerasız dene"), 5 oyunculuk desteni aç.
- Üç koridora oyuncu koy; aldığın koridorlar atağın türünü belirler: ara pası, orta ve kafa, dar açı, uzaktan şut, serbest vuruş, karşı karşıya.
- Savunmada rakibin pasını kes, topu havadayken görüp kalecini uçur.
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
