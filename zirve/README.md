# Zirveye Tırmanış

Tarayıcıda oynanan, çok oyunculu 3B tırmanma oyunu. Derleme adımı yok; GitHub Pages klasörü olduğu gibi yayınlar.

| Dosya | Görev |
|---|---|
| `index.html` | Arayüz iskeleti |
| `css/ek.css` | Joystick, sosyal panel, karakter ekranları |
| `js/save.js` | Kayıt, iki yedek, taşıma kodu |
| `js/net.js` | Odalar, şifreleme, yeniden bağlanma, açık oda listesi |
| `js/game.js` | Dünya, hareket, canavarlar, mağazalar, petler |
| `js/progress.js` | Seviye, yetenekler, başarımlar, unvanlar |
| `js/lobby.js` | Oda ve sohbet arayüzü |
| `js/paintball.js` | Paintball: saha, silahlar, robotlar, hakemlik, skor |
| `js/flight.js` | Wingsuit ve jetpack uçuş fiziği (dalış, yükseliş, stall) |
| `js/controls.js` | Joystick, koşma, kontrol ayarları |
| `js/vendor/` | three.js r128, mqtt.js |

Modüller oyuna `window.ZT` köprüsüyle bağlanır. Dosya değişince `index.html` içindeki `?v=` numarasını artır.

**Dış servis:** herkese açık MQTT aracıları (EMQX, HiveMQ, Mosquitto). Hesap ve gizli anahtar yok. Oda içeriği, oda kodu ve şifreden türetilen anahtarla (PBKDF2 + AES-GCM) şifrelenir. Hizmet garantisi yoktur.

**Sunucu gerektirenler (henüz yok):** hesap, bulut kaydı, dünya sıralaması, hilesiz ticaret.

Aşama 0 yedeği: `yedek-asama0` dalı.
