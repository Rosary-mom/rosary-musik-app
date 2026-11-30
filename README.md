# Rosary Musik

Statische, offline-fähige Web-App (PWA) optimiert mit dem **Sound of Unison**:

- **Chor mit hörbaren Stimmen & Unison Sound Engine** (`assets/unison-sound.js`): Singstimmen- und Chormodul `UnisonChoir` mit echten Singstimmen (Vokal-Formanten A/E/I/O/U, Melodie-Pitch, Vibrato, Sängerformant 2900 Hz) in Latein (liturgisch, kirchliche Vokale), Deutsch (Baumeister & Taizé) und Englisch, plus Kathedral-Chor Formantsynthesizer (menschlicher Vokaltrakt [A]/[O]) in Web Audio.
- **Sound of Unison Engine**: Authentische offene 5-stimmige Akkord-Voicings (Sub-Bass + Tenor-Quinte + Terz/Septime/None) und Chord Progressions aus dem Unison MIDI Pack. Studio-WebAudio mit Stereo-Detune (Unison-Schimmer), diffusem Kathedral-Raum und umschaltbaren Stimmungen (434 Hz Rosary Naturton, 432 Hz Solfeggio, 440 Hz Konzert).
- **Sphärenharfe** (`sphaerenharfe/`): Prototyp mit 3 Melodiesaiten auf D4 (Bünde in D-Dur), Bass D2/G2/E2, Unison Akkord-Begleiter in D-Dur (Lush Pads), 434 Hz Naturton-Tuning, Baumeister-Leitmotiv, Aufnahme als MIDI, Loop-Player für eigene Audiodateien.
- **Music Tree v3** (`music-tree/`): 7 Modi in 12 Tonarten, umschaltbar zwischen klassischen Triaden und Unison Open Voicings sowie Unison Chord Progressions (Basic, Intermediate, Advanced, Bonus), Bridge „Brücke aus Licht“, Meditation, CSV/MIDI-Export (mit vollen 5-stimmigen Unison-Akkorden).
- **Wabenfeld** (`wabe/`): spielbares Sechseckfeld mit D als ruhendem Zentrum und dem Hexachord D–E–Fis–G–A–H (plus Oktave D5), a¹ = 434 Hz über die Unison-Engine. Eigene Formensprache (Sand, Bordeaux, Gold). Quellenhinweis: Idee angeregt durch Áureo Puerta Carreño, thesecretpatternofmusic.com, CC BY-NC 4.0.
- **Dihedral-Generator (D6)** (Rubrik auf der Music-Tree-Seite, direkt vor dem I-Ging-Münzorakel): die zwölf Operationen r^k und r^k·s am Leitmotiv D4–A4–Fis4–D5, einzeln oder nacheinander, wie im Film-Generator.
- **Modus Quinten & Quarten ab D** (ebenfalls auf der Music-Tree-Seite): Quintenreihe aufwärts als Dur-Achse, Quarten gespiegelt als Moll-Achse, D als Spiegelpunkt, Akkorde über die bestehenden Unison-Voicings.
- **WAV-Export** (`assets/wav-export.js`): im Browser mit OfflineAudioContext, 48 kHz/24 bit Stereo, Lautheit als Annäherung an −16 LUFS (BS.1770-K-Gewichtung, ohne Gating), True Peak unter −1 dBTP. Verfügbar für Wabenfeld und D6-Generator.
- **Stimme aufnehmen** (`stimme/`): Gesang zur Begleitung (Satz A oder eigene Datei) aufnehmen, mit Einzähler, Pegelanzeige, Latenzausgleich und mehreren Takes; Download als WebM/Ogg und WAV (Stimme allein oder gemischt, synchron ab Einsatz der Begleitung). Kopfhörer tragen. Die Begleit-MP3 wird nicht offline vorgeladen.
- **Noten schreiben** (`noten/`): einfacher Noteneditor im D-Dur-Raster mit Unison Sound, D-Dur Kadenz, 434 Hz Naturton, Leitmotiv laden, abspielen, als MIDI speichern.
- **Missa Baumeister** (`messe/`): Taizé-Abend in 14 Teilen mit synchronem Karaoke und Notenblatt.

Keine externen Quellen, kein Build-Schritt. Alle Klänge werden im Browser erzeugt.

## Lokal testen
```
python3 -m http.server 8000
```
Dann http://localhost:8000 öffnen.

## Veröffentlichen
Installierbar wird die App nur über HTTPS, z. B. mit Vercel (Projektordner direkt als statische Seite) oder GitHub Pages.
Nach jeder Änderung in `service-worker.js` die Cache-Version hochzählen (aktuell `rosary-musik-v16`).
