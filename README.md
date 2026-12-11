# Strength Balance Calculator
1. Check biomechanical balance of each arm separately (Left and Right: biceps, side pressure, wrist, fingers).
2. Check if the arm is strong enough for the athlete's weight category and gender (Men and Women, using SKVL senior women's weight classes for competitive athletes).
3. Save dated check-ins locally on your device, export/restore timestamped `.json` backups (Merge or Replace), and inspect progress dynamics or any Left/Right/date pair via pure-SVG charts.

## Features
- **4-Tab Mobile-First UI with Hash Routing (Zero External Libraries):** `Measure` (`#/measure`), `Compare` (`#/compare`), `History` (`#/history`), and `About` (`#/about`) built with vanilla HTML, CSS, and pure inline SVG.
- **English & Finnish (`EN / FI`) Localization:** Header language switcher persisted in `localStorage` (`sbc_lang_v1`), with automatic Finnish detection on first visit and full UI/About/chart translation (while keeping the **Armwrestling Balance Calculator** title intact).
- **Left & Right Arm Sessions:** Switch between Right Arm and Left Arm within a dated check-in (save either or both arms), with equal-width `Save` / `Clear` buttons that activate once data is entered.
- **Men & Women Competitive Standards:** Choose **Biomechanical Balance** (internal proportionality independent of body weight) or **Competitive Standards** with **Men** (`<80`, `<90`, `<100`, `100+ kg`) and **Women** (`<57`, `<63`, `<70`, `<78`, `78+ kg`, SKVL/IFA classes with provisional kg benchmarks).
- **Compare View (100% Mobile-Width Charts):**
  - **Compare Any Two** (default): Dropdown preset selector (`Right: Latest vs Prev`, `Left: Latest vs Prev`, `Latest L vs R`, `Custom`) + `Swap A ↔ B` and paired horizontal delta bars.
  - **Dynamics Over Time:** Dropdown controls for `Arm`, `Movement` (`Biceps`, `Side Pressure`, `Wrist`, `Fingers`), `Target Line` (`None`, `Balanced`, `Competitive`), and `Date Range` (`Last 6`, `Last 12`, `All`, `Custom` From/To). Renders a smooth curved area chart with `kg` Y-axis, left-aligned dashed target lines, and `DD.MM.YYYY` dates.
- **History & JSON Backup:** Dedicated History tab (`DD.MM.YYYY` dates) backed by browser `localStorage` (`sbc_state_v1`), with timestamped `.json` Export and Import (Merge or Replace). Ready-to-import sample files are in `examples/` (`man-competitive.json`, `man-biomech.json`, `woman-competitive.json`, `woman-biomech.json`).
- **About Tab & Mobile QR Share:** Explains mode purposes, calculation formulas, Men/Women reference tables, movement setup notes, and displays a mobile-only QR code (`images/qrcode.png`) at the end of the page.

## Project Structure & Local Testing
- `index.html`, `styles.css`, `i18n.js`, `app.js` — Static zero-build application
- `examples/` — Sample JSON backup files for Men/Women and Competitive/Biomechanical modes
- `tests/app.test.js` — Node built-in unit tests (`node --test tests/app.test.js`)

To test locally on your PC or a connected mobile device:
```powershell
py -m http.server 8080 --bind 0.0.0.0
```
For USB-connected Android (`adb reverse tcp:8080 tcp:8080`), open `http://localhost:8080` on the phone; over Wi-Fi, open `http://<YOUR_PC_IPV4>:8080`.

## Base calculation logic
1. Take the average of biceps and side pressure as a base number.
2. Calculate wrist as base number * 1.4.
3. Calculate fingers as wrist * 1.1.

### Calculation logic without weight category comparison
Given numbers for an athlete and for his right arm:
- Body weight = 85 kg
- Biceps = 40 kg
- Side pressure = 30 kg
- Wrist = 30 kg
- Fingers = 45 kg

#### Biceps and side pressure balance calculation
Biceps and side pressure should be as close as possible.
If they are not, then the stronger one should be trained to match the weaker one.
We need to understand difference between them: 40 - 30 = 10 kg, biceps is 10 kg stronger than side pressure.
To balance them, side pressure should be trained to increase by 10 kg.
In this case the strongest movement will be chosen as a starting point for balance calculation, which is biceps with 40 kg.

#### Base number calculation
Base number is the average of biceps and side pressure.
In this case the average is (40 + 30) / 2 = 35 kg.

#### Wrist calculation
Wrist should be 40% stronger than the average of biceps and side pressure, which is 35 kg in this case.
Ideal wrist strength should be 35 * 1.4 = 49 kg.
Real wrist strength is 30 kg, which is 19 kg weaker than ideal wrist strength.

#### Fingers calculation
Fingers should be 10% stronger than the wrist, which is 49 kg in this case.
Ideal fingers strength should be 49 * 1.1 = 53.9 kg.
Real fingers strength is 45 kg, which is 8.9 kg weaker than ideal fingers strength.

### Calculation logic with weight category comparison (for competitive athletes)
Additionally to the base calculation logic, we need to take the weight category into account.
Weight category is determined by the athlete's weight.

#### Men — Weight Category Targets
| Weight category | Biceps = Side pressure (min - max) kg | Wrist (min - max) kg | Fingers (min - max) kg |
| --- | --- | --- | --- |
| Under 80 kg | 45 - 50 | 63 - 70 | 69.3 - 77 |
| Under 90 kg | 50 - 55 | 70 - 77 | 77 - 84.7 |
| Under 100 kg | 55 - 60 | 77 - 84 | 84.7 - 92.4 |
| >=100 kg | >60 | >84 | >92.4 |

#### Women — SKVL / IFA Weight Categories (Provisional Benchmarks)
| Weight category | Biceps = Side pressure (min - max) kg | Wrist (min - max) kg | Fingers (min - max) kg |
| --- | --- | --- | --- |
| Under 57 kg | 22 - 26 | 30.8 - 36.4 | 33.9 - 40.0 |
| Under 63 kg | 26 - 30 | 36.4 - 42.0 | 40.0 - 46.2 |
| Under 70 kg | 30 - 35 | 42.0 - 49.0 | 46.2 - 53.9 |
| Under 78 kg | 35 - 40 | 49.0 - 56.0 | 53.9 - 61.6 |
| >=78 kg | >40 | >56.0 | >61.6 |

#### Biceps and side pressure balance calculation
Logic is the same, but for target numbers we need to take the weight category into account.
For example, if the athlete weighs 85 kg, then his weight category is "Under 90 kg".
For this weight category, the ideal biceps and side pressure should be between 50 and 55 kg.
In this case, the athlete's biceps is 40 kg and side pressure is 30 kg, which is below the ideal range.
To balance them, we need to train both biceps and side pressure to reach at least 50 kg, which is the minimum for this weight category.

#### Base number calculation
Calculation is the same.

#### Wrist calculation
Calculation is the same, but target number is based on the weight category.
For example, if the athlete weighs 85 kg, then his weight category is "Under 90 kg".
For this weight category, the ideal wrist strength should be between 70 and 77 kg.
In this case, the athlete's wrist strength is 30 kg, which is below the ideal range by 40 kg.

#### Fingers calculation
Calculation is the same, but target number is based on the weight category.
For example, if the athlete weighs 85 kg, then his weight category is "Under 90 kg".
For this weight category, the ideal fingers strength should be between 77 and 84,7 kg.
In this case, the athlete's fingers strength is 45 kg, which is below the ideal range by 32,3 kg.

## Sources
1. [Treskunov Arm](https://www.youtube.com/watch?v=m3B7NHjuWEU)
2. [Ivan Matyushenko](https://www.youtube.com/watch?v=deWFsbYfOaI)

## Visual examples how to measure the strength of different movements

### Biceps
![](/images/angle.png)


### Side pressure
![](/images/side_pressure.png)


### Wrist
![](/images/wrist.png)


### Fingers
![](/images/fingers.png)

## Arm Wrestling Measurement Setup

### Layout

<pre>
Wall (side view)
   |
   |
146 cm  [O]  High-Middle bracket
   |          - Side pressure
   |          - Fingers
   |          - Hook
   |
106 cm  [O]  Middle bracket
   |          - Wrist
   |          - Fingers
   |
   |
   |
   | 
 10 cm  [O]  Bottom bracket
   |          - Angle (biceps)
   |          - Rise
   |          - Pronation
  0 cm  ------------------------------------ Floor
</pre>

### Costs

| Item | Unit Price | Qty | Total |
|---|---:|---:|---:|
| [Kattokannake Dinox 19 cm, karabiinilla](https://www.dinox.fi/fi/tuote/yhden-nivelen-kattokannatin) | 14.90 EUR | 2 | 29.80 EUR |
| [Asennusruuvisetti](https://www.dinox.fi/fi/tuote/asennusruuvisetti-4-kpl) | 9.90 EUR | 2 | 19.80 EUR |
| Toimitus | 5.95 EUR | 1 | 5.95 EUR |
| **Total** |  |  | **55.55 EUR** |

### Handle Recommendation

For fingers, hook, and wrist work, a thick handle (about 6 cm) is needed, for [example](https://www.temu.com/fi-en/strength-training-equipment-attachment-1-heavy-duty-stainless-steel-d-handle-attachment-with-360-swivel-grip-black-strengthens-fingers-and-wrists-suitable-for-home-gym-fitness-arm-wrestling-training-d-shaped-handle-grip-strength-trainer-g-601099665230117.html).

### Measurement Note

At 106 cm level, isolated wrist, rise, and pronation could be measured if the table is adjustable.
