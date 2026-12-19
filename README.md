# Rosary Musik

Statische, offline-fähige Web-App (PWA) optimiert mit dem **Sound of Unison**:

- **Chor mit hörbaren Stimmen & Unison Sound Engine** (`assets/unison-sound.js`): Singstimmen- und Chormodul `UnisonChoir` mit echten Singstimmen (Vokal-Formanten A/E/I/O/U, Melodie-Pitch, Vibrato, Sängerformant 2900 Hz) in Latein (liturgisch, kirchliche Vokale), Deutsch (Baumeister & Taizé) und Englisch, plus Kathedral-Chor Formantsynthesizer (menschlicher Vokaltrakt [A]/[O]) in Web Audio.
- **Sound of Unison Engine**: Authentische offene 5-stimmige Akkord-Voicings (Sub-Bass + Tenor-Quinte + Terz/Septime/None) und Chord Progressions aus dem Unison MIDI Pack. Studio-WebAudio mit Stereo-Detune (Unison-Schimmer), diffusem Kathedral-Raum und umschaltbaren Stimmungen (434 Hz Rosary Naturton, 432 Hz Solfeggio, 440 Hz Konzert).
- **Sphärenharfe** (`sphaerenharfe/`): Prototyp mit 3 Melodiesaiten auf D4 (Bünde in D-Dur), Bass D2/G2/E2, Unison Akkord-Begleiter in D-Dur (Lush Pads), 434 Hz Naturton-Tuning, Baumeister-Leitmotiv, Aufnahme als MIDI, Loop-Player für eigene Audiodateien.
- **Music Tree v3** (`music-tree/`): 7 Modi in 12 Tonarten, umschaltbar zwischen klassischen Triaden und Unison Open Voicings sowie Unison Chord Progressions (Basic, Intermediate, Advanced, Bonus), Bridge „Brücke aus Licht“, Meditation, CSV/MIDI-Export (mit vollen 5-stimmigen Unison-Akkorden).
- **Quintenzirkel** (`quintenzirkel/`): Fünfeck in Bordeaux-Glut (Bach C-Dur, Film-Cues, freies Spiel, Lissajous D–A, Motive, Engel-Blues). Eigenständige Web-Audio-Seite, a¹ = 434 Hz gleichstufig; Klang und Stimmungsrechnung unverändert aus dem lokalen Prototyp. Latenzwahl Stabil (Standard, Vorlauf etwa 2 s) oder Reaktionsschnell (kurzer Vorlauf), kombinierbar mit dem Sparmodus. „Als Begleitspur speichern“ rendert das Stück auf dem Gerät (WAV-Download und IndexedDB). Wallpaper über `?modus=wallpaper`.
- **Stimme aufnehmen** (`stimme/`): Gesang zur Begleitung (Satz A, eine lokal gespeicherte Quintenzirkel- oder Kompositions-Spur oder eine eigene Datei) aufnehmen, mit Einzähler, Pegelanzeige, Latenzausgleich und mehreren Takes; Download als WebM/Ogg und WAV (Stimme allein oder gemischt, synchron ab Einsatz der Begleitung). Kopfhörer tragen. Die Begleit-MP3 wird nicht offline vorgeladen. `?spur=` wählt eine eben gespeicherte Spur aus.
- **Noten schreiben** (`noten/`): einfacher Noteneditor im D-Dur-Raster mit Unison Sound, D-Dur Kadenz, 434 Hz Naturton, Leitmotiv laden, abspielen, als MIDI speichern.
- **Missa Baumeister** (`messe/`): Taizé-Abend in 14 Teilen mit synchronem Karaoke und Notenblatt.
- **Eigene Kompositionen** (`kompositionen/`): Liste aus `kompositionen.json` (Titel, Fassung, Dauer, Datum, Notiz, Lizenz). Aktuell der SATB-Choral „Im Hain der Weisen“ in drei Fassungen; die Sphärenharfe-Fassung auf a¹ = 434 Hz ist als Favorit markiert. Player und Download streamen die MP3s, sie werden nicht vom Service Worker vorgeladen. „Als Begleitspur verwenden“ legt die Datei in denselben IndexedDB-Speicher wie der Quintenzirkel und öffnet `stimme/?spur=…`.
- **Der Kartoffel-Chor** (`kartoffel-chor/`): wiederverwendbare Stimmen- und Klangbibliothek für Clips und Filme. Label, Hörreise (etwa 4:12), Demo-Fabel „Knolla, die singende Kartoffel“, 24 Emotionsfamilien mit je einer ♀- und ♂-Hörprobe (Satz, Stimm-Kennung, Tempo), neun animierte GIFs und eine durchsuchbare Liste von 153 Emotionen. Das Stimmgeschlecht ist geprüft (29 ♀, 30 ♂); 14 unklare Stimmen werden nicht verwendet. MP3s, GIFs, JSON und Markdown liegen unter `kartoffel-chor/audio`, `kartoffel-chor/gifs` und im Seitenordner; die Audiodateien werden nicht vorgeladen. Pflicht-Namensnennung: [*Kartoffel-TinyVoca von SebastianBodza (CC-BY-4.0)](https://huggingface.co/SebastianBodza/Kartoffel-TinyVoca-v0.4).

Keine externen Quellen, kein Build-Schritt. Alle Klänge werden im Browser erzeugt.

## Lokal testen
```
python3 -m http.server 8000
```
Dann http://localhost:8000 öffnen.

## Veröffentlichen
Installierbar wird die App nur über HTTPS, z. B. mit Vercel (Projektordner direkt als statische Seite) oder GitHub Pages.
Nach jeder Änderung in `service-worker.js` die Cache-Version hochzählen (aktuell `rosary-musik-v22`).
