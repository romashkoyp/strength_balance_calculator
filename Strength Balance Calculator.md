# Strength Balance Calculator
1. Check biomechanical balance of the arm (biceps, side pressure, wrist, fingers).
2. Check if the arm is strong enough for the athlete's weight category (for competitive athletes). The same biomechanical balance logic applies, but the target numbers are based on the weight category.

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

#### Biceps and side pressure table for weight categories
| Weight category | Biceps = Side pressure (min - max) kg |Wrist (min - max) kg |Fingers (min - max) kg |
| --- | --- | --- | --- |
| Under 80 kg | 45 - 50 | 63 - 70 | 69,3 - 77 |
| Under 90 kg | 50 - 55 | 70 - 77 | 77 - 84,7 |
| Under 100 kg | 55 - 60 | 77 - 84 | 84,7 - 92,4 |
| >=100 kg | >60 | >84 | >92,4 |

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

| Item | Unit Price | Qty | Total | Link |
|---|---:|---:|---:|---|
| [Kattokannake Dinox 19 cm, karabiinilla](https://www.dinox.fi/fi/tuote/yhden-nivelen-kattokannatin) | 14.90 EUR | 2 | 29.80 EUR | - |
| [Asennusruuvisetti](https://www.dinox.fi/fi/tuote/asennusruuvisetti-4-kpl) | 9.90 EUR | 2 | 19.80 EUR | - |
| Toimitus | 5.95 EUR | 1 | 5.95 EUR | - |
| **Total** |  |  | **55.55 EUR** |  |

### Handle Recommendation

For fingers, hook, and wrist work, a thick handle (about 6 cm) is needed, for [example](https://www.temu.com/fi-en/strength-training-equipment-attachment-1-heavy-duty-stainless-steel-d-handle-attachment-with-360-swivel-grip-black-strengthens-fingers-and-wrists-suitable-for-home-gym-fitness-arm-wrestling-training-d-shaped-handle-grip-strength-trainer-g-601099665230117.html).

### Measurement Note

At 106 cm level, isolated wrist, rise, and pronation could be measured if the table is adjustable.
