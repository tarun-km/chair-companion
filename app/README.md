# Chair Companion: first slice

A static, offline-capable web app (PWA). No build step, no server-side code, no accounts.

## What this slice does

- **Measure** (MOB-099): helper enters two readings each of hip width and thigh length. Readings must agree within 1 cm. Shows a suggested seat width and depth range. Saved only on the device.
- **Maintain** (MOB-097): checklist of tyres, quick-release, bearings, brakes, bolts and frame, cleaning. Tap "Done" to set a reminder interval on the device.
- **Used chairs** (MOB-093): reads `data/chairs.json` (NGO-curated) and marks which chairs fit the saved measurement.
- English and Hindi. Read-aloud through the phone's built-in speech.

## Not in this slice

- Illustrations and short videos (text placeholders only)
- Languages beyond English and Hindi
- A way for NGOs to add listings (edit `data/chairs.json` for now)
- Clinical fitting, payments, repair marketplace (out of scope for v1)

## Before anyone relies on the sizing

The allowances in `sizing.js` (`ALLOWANCE`) are starting values from general wheelchair-seating practice. They must be checked against the ISWP measuring guide by a wheelchair service professional and tested with helpers, as the success metric requires (8 of 10 within 1 cm of a clinician).

The Hindi text in `strings.js` is a first draft and needs review by a native speaker.

## Run it

Serve the folder over HTTP (service workers do not run from `file://`):

```powershell
cd "app"
npx --yes serve -l 8080 .
```

Then open http://localhost:8080 in Chrome.

## Test

```powershell
node --test app/test/
```
