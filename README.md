# Was kochen wir heute?

Eine kleine, private Rezeptauswahl-App für Familie und Haushalt. Die Anwendung läuft vollständig als statische Website. Sie benötigt kein Konto, kein Backend und keine Datenbank.

## Was die Anwendung macht

Die App führt in drei Schritten durch die Auswahl:

1. Kohlenhydratquelle, zum Beispiel Reis oder Nudeln
2. Proteinquelle, zum Beispiel Tofu oder Hähnchen
3. Gemüse oder Beilage

Alle Auswahlmöglichkeiten werden aus `data/recipes.json` ermittelt. Es werden nur Kombinationen angeboten, für die mindestens ein Rezept vorhanden ist. Danach werden alle passenden Rezepte als Karten angezeigt.

Rezepte können als TXT- oder PDF-Datei hinterlegt werden. TXT-Rezepte werden direkt in einem Fenster gelesen. PDF-Rezepte werden eingebettet, sofern der Browser dies unterstützt, und können immer über den Original-Link geöffnet oder heruntergeladen werden.

## Dateien und Struktur

- `index.html` – Startseite und Benutzeroberfläche
- `css/style.css` – Gestaltung und responsives Layout
- `js/app.js` – Datenladen, Filterlogik und Navigation
- `data/recipes.json` – zentrale Rezeptliste und Metadaten
- `recipes/` – TXT- und PDF-Rezeptdateien
- `README.md` – diese Anleitung

## Die App lokal starten

Ein lokaler Webserver wird empfohlen. Browser laden JavaScript und JSON zuverlässiger über einen Webserver als direkt aus einer lokalen Datei. Außerdem werden TXT-Dateien auf diese Weise korrekt gelesen.

### Mit Python

Wenn Python installiert ist, öffne ein Terminal im Repository-Ordner und starte:

```powershell
python -m http.server 8000
```

Danach öffne im Browser:

```text
http://localhost:8000/
```

### Mit Node.js

Wenn Node.js installiert ist, kann der kleine Entwicklungsserver `npx serve` verwendet werden:

```powershell
npx serve .
```

Die angezeigte lokale Adresse im Terminal öffnen.

### Mit Visual Studio

Die Dateien können auch über die Vorschau oder einen lokalen Entwicklungsserver von Visual Studio gestartet werden. Wichtig ist, dass die Adresse mit `/index.html` oder `/` aufgerufen wird und nicht als einfache `file://`-Adresse.

## Aufbau der Rezeptdatei

`data/recipes.json` enthält eine Liste unter dem Schlüssel `recipes`:

```json
{
  "recipes": [
    {
      "id": "eindeutige-id",
      "title": "Name des Gerichts",
      "carbs": ["Reis"],
      "proteins": ["Tofu"],
      "vegetables": ["Asiatisches Gemüse"],
      "description": "Kurze Beschreibung.",
      "file": "recipes/dateiname.txt",
      "fileType": "txt"
    }
  ]
}
```

Bedeutung der Felder:

- `id`: Eindeutige Kennung. Sollte einmalig und mit Kleinbuchstaben sowie Bindestrichen geschrieben werden.
- `title`: Name, der in der Rezeptkarte angezeigt wird.
- `carbs`: Mindestens eine Kohlenhydratquelle als Liste.
- `proteins`: Mindestens eine Proteinquelle als Liste.
- `vegetables`: Mindestens eine Gemüse- oder Beilagenoption als Liste.
- `description`: Optionaler kurzer Beschreibungstext.
- `file`: Pfad zur Rezeptdatei, relativ zur Website.
- `fileType`: Entweder `txt` oder `pdf`.

Alle Kombinationen der Einträge in `carbs`, `proteins` und `vegetables` gelten als gültige Treffer. Mehrere Einträge pro Kategorie sind möglich:

```json
"carbs": ["Reis", "Quinoa"],
"proteins": ["Tofu", "Hähnchen"],
"vegetables": ["Brokkoli", "Karotten"]
```

## Neues Rezept hinzufügen

### TXT-Rezept

1. Eine neue Textdatei im Ordner `recipes/` anlegen, zum Beispiel `recipes/reis-tofu-brokkoli.txt`.
2. Rezept mit normalen Absätzen und Zeilenumbrüchen schreiben.
3. Einen neuen Eintrag in `data/recipes.json` hinzufügen.
4. Bei `fileType` den Wert `txt` eintragen.
5. Bei `file` den vollständigen relativen Pfad eintragen, zum Beispiel `recipes/reis-tofu-brokkoli.txt`.

Die TXT-Datei wird beim Öffnen direkt auf der Website angezeigt. Zusätzlich erscheint ein Link zum Originaltext.

### PDF-Rezept

1. Die PDF-Datei im Ordner `recipes/` ablegen, zum Beispiel `recipes/mein-rezept.pdf`.
2. Einen Eintrag in `data/recipes.json` ergänzen.
3. Bei `fileType` den Wert `pdf` eintragen.
4. Bei `file` den Pfad `recipes/mein-rezept.pdf` eintragen.

PDF-Dateien werden in einem eingebetteten Bereich angezeigt, sofern der Browser dies unterstützt. Der Link zum Öffnen oder Herunterladen des Originals ist immer vorhanden.

## Rezept ändern oder entfernen

Zum Ändern:

- Titel, Beschreibung oder Kategorien in `data/recipes.json` bearbeiten.
- TXT- oder PDF-Inhalt in `recipes/` bearbeiten.
- Nach Änderungen die Seite neu laden.

Zum Entfernen:

- Den kompletten Rezeptobjekt-Block aus dem Array `recipes` in `data/recipes.json` löschen.
- Optional die zugehörige Datei aus `recipes/` entfernen.

Zwischen zwei Einträgen muss ein Komma stehen. Nach dem letzten Eintrag darf kein Komma stehen.

## Häufige Fehler beim Eintragen

- Fehlendes oder zu viel Komma in der JSON-Datei
- Vergessene Anführungszeichen um Text
- `[` oder `]` statt `{` oder `}` verwendet
- `fileType` nicht als `txt` oder `pdf` geschrieben
- Dateiname in `file` stimmt nicht genau mit der Datei überein
- Groß-/Kleinschreibung oder Leerzeichen im Dateinamen stimmen nicht
- Rezeptdatei liegt nicht in `recipes/`
- Eine Kategorie ist keine Liste, zum Beispiel `"proteins": "Tofu"` statt `"proteins": ["Tofu"]`
- Eine vorhandene Rezeptdatei kann nicht geladen werden

Bei einem JSON-Fehler kann die Website keine Daten laden. Deshalb sollte die Datei nach Änderungen in einem JSON-Validator geprüft werden oder ein JSON-Editor verwendet werden.

## GitHub Pages aktivieren

1. Änderungen auf den Branch `main` committen und auf GitHub pushen.
2. Auf GitHub das Repository öffnen.
3. `Settings` auswählen.
4. Im Menü `Pages` öffnen.
5. Bei `Source` `Deploy from a branch` wählen.
6. Branch `main` und Ordner `/ (root)` wählen.
7. Mit `Save` bestätigen.

Nach dem Deploy erscheint in den GitHub-Pages-Einstellungen eine öffentliche URL. Die App verwendet relative Pfade und funktioniert dadurch auch unter einem Repository-Unterverzeichnis.

Ein eigener Commit oder Push wird durch diese Anleitung nicht vorgenommen.

## Hinweise zur Pflege

- Neue Optionen erscheinen automatisch, sobald sie in mindestens einem gültigen Rezept enthalten sind.
- Auswahlmöglichkeiten werden alphabetisch sortiert.
- Rezepte mit mehreren Kategorien werden für alle gültigen Kombinationen berücksichtigt.
- Ungültige Rezeptdaten werden einzeln ignoriert, damit die Anwendung nicht abstürzt.
- Die Auswahl wird nur während des Seitenbesuchs im Arbeitsspeicher gehalten.
