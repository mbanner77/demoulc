# ULC TimeTrack

Zeiterfassungs-App für IT-Beratungsunternehmen mit Budgetverwaltung.

## Features

- **Dashboard** - Übersicht mit KPIs, Schnell-Zeiterfassung und letzten Einträgen
- **Kundenverwaltung** - Kunden mit Firma und Kontaktdaten anlegen
- **Bestellungen/Projekte** - Budgets in Stunden und Stundensätze definieren
- **Zeiterfassung** - Arbeitszeit pro Projekt erfassen mit Filter und CSV-Export
- **Budget-Tracking** - Visuelle Fortschrittsanzeige mit Warnungen bei Überschreitung

## Tech Stack

- React 19 + TypeScript
- Vite (Build Tool)
- TailwindCSS (Styling)
- Lucide React (Icons)
- LocalStorage (Datenpersistenz)

## Lokale Entwicklung

```bash
# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npm run dev

# Produktions-Build erstellen
npm run build
```

## Deployment auf Render.com

### Option 1: Blueprint (empfohlen)

1. Repository auf GitHub verbinden
2. In Render Dashboard: **New** → **Blueprint**
3. Repository auswählen - `render.yaml` wird automatisch erkannt
4. Deploy starten

### Option 2: Manuell

1. In Render Dashboard: **New** → **Static Site**
2. Repository verbinden
3. Einstellungen:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Deploy starten

## Lizenz

MIT
