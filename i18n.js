(function (root) {
  'use strict';

  const SUPPORTED_LANGS = ['en', 'fi'];
  const LANG_STORAGE_KEY = 'sbc_lang_v1';

  const TRANSLATIONS = {
    en: {
      'header.badge': 'Strength Analysis Tool',
      'header.langLabel': 'Language',
      'header.subtitle': 'Track Left & Right arm strength, balance ratios, and progress over time',

      'tabs.ariaLabel': 'Calculator sections',
      'tabs.measure': 'Measure',
      'tabs.compare': 'Compare',
      'tabs.history': 'History',
      'tabs.about': 'About',

      'lifts.biceps': 'Biceps',
      'lifts.sidePressure': 'Side Pressure',
      'lifts.wrist': 'Wrist',
      'lifts.fingers': 'Fingers',
      'lifts.bicepsShort': 'B',
      'lifts.sidePressureShort': 'S',
      'lifts.wristShort': 'W',
      'lifts.fingersShort': 'F',

      'categories.under80': 'Under 80 kg',
      'categories.under90': 'Under 90 kg',
      'categories.under100': 'Under 100 kg',
      'categories.over100': '100+ kg',
      'categories.under57': 'Under 57 kg',
      'categories.under63': 'Under 63 kg',
      'categories.under70': 'Under 70 kg',
      'categories.under78': 'Under 78 kg',
      'categories.over78': '78+ kg',

      'measure.editingBanner': 'Editing saved session ({date})',
      'measure.cancelEdit': 'Cancel edit',
      'measure.cardLabel': 'Athlete Measurements',
      'measure.evalModeLabel': 'Evaluation mode',
      'measure.modeBiomechHtml': 'Biomechanical<br>Balance',
      'measure.modeCompetitiveHtml': 'Competitive<br>Standards',
      'measure.genderGroupLabel': 'Competitive gender category',
      'measure.genderMen': 'Men',
      'measure.genderWomen': 'Women',
      'measure.dateLabel': 'Date',
      'measure.weightLabel': 'Body Weight',
      'measure.weightLabelRequired': 'Body Weight *',
      'measure.armGroupLabel': 'Measured arm',
      'measure.rightArm': 'Right Arm',
      'measure.leftArm': 'Left Arm',
      'measure.rightShort': 'Right',
      'measure.leftShort': 'Left',
      'measure.rightInitial': 'R',
      'measure.leftInitial': 'L',
      'measure.armGeneric': 'Arm',
      'measure.armHint': 'Fill Right, Left, or both arms. Switch arms anytime before saving.',
      'measure.bicepsGuideLabel': 'How to measure Biceps',
      'measure.sidePressureGuideLabel': 'How to measure Side Pressure',
      'measure.wristGuideLabel': 'How to measure Wrist',
      'measure.fingersGuideLabel': 'How to measure Fingers',
      'measure.save': 'Save',
      'measure.update': 'Update',
      'measure.clear': 'Clear',
      'measure.assessmentTitle': 'Balance Assessment — {arm}',
      'measure.biomechShort': 'Biomechanical',
      'measure.balanced': 'Balanced',
      'measure.aboveTarget': 'Above target by {delta} kg',
      'measure.belowTarget': 'Below target by {delta} kg',
      'measure.targetLabel': 'target {value} kg',

      'errors.missingLift': '{arm} {lift} is missing.',
      'errors.nonPositiveLift': '{arm} {lift} must be greater than 0 kg.',
      'errors.exceedsMaxLift': '{arm} {lift} exceeds {max} kg.',
      'errors.invalidWeight': 'Body weight must be between 1 and {max} kg.',
      'errors.invalidDate': 'Please choose a valid measurement date.',
      'errors.weightRequired': 'Body weight is required in Competitive Standards mode.',
      'errors.needOneArm': 'Enter all 4 lifts for at least one arm (Right or Left) before saving.',

      'importErrors.notJson': 'File is not valid JSON.',
      'importErrors.missingSessions': 'Invalid backup format: missing "sessions" array.',
      'importErrors.sessionNotObject': 'Session #{num} is not a valid object.',
      'importErrors.invalidDate': 'Session #{num} has an invalid date (expected YYYY-MM-DD).',
      'importErrors.invalidBodyWeight': 'Session {date} has invalid body weight.',
      'importErrors.armError': 'Session {date}: {error}',
      'importErrors.needOneArm': 'Session {date} must include at least one complete arm (Right or Left).',
      'importErrors.invalidBackupFallback': 'Invalid backup file.',

      'compare.cardLabel': 'Visual Comparison',
      'compare.viewGroupLabel': 'Comparison view',
      'compare.subviewPair': 'Compare Any Two',
      'compare.subviewDynamics': 'Dynamics Over Time',
      'compare.presetLabel': 'Comparison Preset',
      'compare.presetRightPrev': 'Right: Latest vs Prev',
      'compare.presetLeftPrev': 'Left: Latest vs Prev',
      'compare.presetLR': 'Latest L vs R',
      'compare.presetCustom': 'Custom',
      'compare.swapBtn': 'Swap A ↔ B',
      'compare.baselineLabel': 'Baseline (A)',
      'compare.comparisonLabel': 'Comparison (B)',
      'compare.armLabel': 'Arm',
      'compare.movementLabel': 'Movement',
      'compare.targetLineLabel': 'Target Line',
      'compare.targetOff': 'None',
      'compare.targetBalanced': 'Balanced',
      'compare.targetCompetitive': 'Competitive',
      'compare.dateRangeLabel': 'Date Range',
      'compare.range6': 'Last 6',
      'compare.range12': 'Last 12',
      'compare.rangeAll': 'All',
      'compare.rangeCustom': 'Custom',
      'compare.fromLabel': 'From',
      'compare.toLabel': 'To',
      'compare.emptyDynamics': 'No saved {arm} measurements yet. Save a measurement on the Measure tab or import a JSON backup.',
      'compare.emptyDateRange': 'No measurements found in this date range. Adjust the From/To dates above.',
      'compare.emptyPair': 'Save at least two arm measurements (for example Left & Right, or two dates) to compare them side by side.',
      'compare.missingWeightHint': 'Add body weight to a measurement to show the Competitive target line.',
      'compare.targetBalancedLabel': 'Balanced: {value} kg',
      'compare.targetCompetitiveMinOnly': 'Competitive ({gender} · {category}): >{min} kg',
      'compare.targetCompetitiveRange': 'Competitive ({gender} · {category}): {min}–{max} kg',
      'compare.draftLabel': 'Draft ({date}) · {arm}',
      'compare.draftShort': 'Draft {armShort}',
      'compare.pairAria': 'Paired comparison chart between {a} and {b}',
      'compare.dynamicsHeader': '{arm} · {lift}',
      'compare.dynamicsAria': '{header} dynamics chart',

      'history.cardLabel': 'Saved Measurements & Backup',
      'history.exportBtn': 'Export JSON',
      'history.importBtn': 'Import JSON',
      'history.description': 'Measurements are saved on this device in your browser. Export a JSON backup file anytime to keep a copy or restore on another phone or computer.',
      'history.empty': 'No saved sessions on this device yet.',
      'history.bwEmpty': 'BW —',
      'history.editBtn': 'Load / Edit',
      'history.deleteBtn': 'Delete',

      'about.modes.label': 'Modes & Their Purpose',
      'about.modes.biomechTitle': 'Biomechanical Balance (Non-Competitive)',
      'about.modes.biomechDesc': 'Evaluates how well the four key movements of one arm match each other proportionally, regardless of body weight or competition division. Use this mode to spot weak links (for example, side pressure or wrist lagging behind biceps), guide balanced training, and reduce overload injury risk.',
      'about.modes.compTitle': 'Competitive Standards (Men & Women)',
      'about.modes.compDesc': 'Compares your measured arm values against target ranges for your gender and body weight class while applying the same internal balance ratios. Use this mode when preparing for tournaments or checking how close each movement is to competitive benchmarks in your division.',

      'about.formula.label': 'How Balance Is Calculated',
      'about.formula.intro': 'Both modes use the same anatomical proportionality chain for each arm individually (Left and Right are assessed separately):',
      'about.formula.step1': '1. Upper-arm parity: Biceps and Side Pressure should stay close; the stronger one sets the upper-arm target.',
      'about.formula.step2': '2. Base = (Biceps + Side Pressure) / 2',
      'about.formula.step3': '3. Target Wrist = Base × 1.4 (+40% stronger than Base)',
      'about.formula.step4': '4. Target Fingers = Target Wrist × 1.1 (+10% stronger than Wrist)',
      'about.formula.step5': '5. Biomechanical balanced zone: within ±1.0 kg of the target.',

      'about.standards.label': 'Competitive Standards Reference',
      'about.standards.menCaption': 'Men — Weight Class Targets',
      'about.standards.womenNoteHtml': '<strong>Women — SKVL / IFA Weight Classes (Provisional Benchmarks):</strong> Standardized Finnish women\'s pull numbers are not officially published. The table below uses Finland\'s 5 senior women\'s SKVL/IFA weight classes with ~65% weight-adjusted Biceps/Side estimates and the same +40% Wrist / +10% Fingers ratios as a practical training reference.',
      'about.standards.womenCaption': 'Women — SKVL Weight Classes (Provisional)',
      'about.standards.colWeightClass': 'Weight Class',
      'about.standards.colBicepsSide': 'Biceps / Side',
      'about.standards.colWrist': 'Wrist (+40%)',
      'about.standards.colFingers': 'Fingers (+10%)',

      'about.guide.label': 'How to Measure Each Movement & Setup',
      'about.guide.bicepsTitle': 'Biceps',
      'about.guide.bicepsDesc': 'Pull upward/back from the bottom bracket at your match elbow angle without leaning your body weight backward.',
      'about.guide.bicepsAlt': 'Biceps angle pull setup on an armwrestling table using a strap from a low pulley',
      'about.guide.sidePressureTitle': 'Side Pressure',
      'about.guide.sidePressureDesc': 'Pull laterally across the table line from the high-middle bracket with elbow anchored on the pad.',
      'about.guide.sidePressureAlt': 'Side pressure lateral pull setup on an armwrestling table with elbow anchored on the pad',
      'about.guide.wristTitle': 'Wrist',
      'about.guide.wristDesc': 'Cup a thick handle from the middle bracket, flexing the wrist cleanly while keeping the elbow fixed.',
      'about.guide.wristAlt': 'Wrist cupping setup on an armwrestling table using a thick handle from a middle pulley',
      'about.guide.fingersTitle': 'Fingers',
      'about.guide.fingersDesc': 'Hold/curl a thick handle with fingertips and upper phalanges from the middle or high-middle bracket.',
      'about.guide.fingersAlt': 'Fingers containment setup with extended arm holding a thick handle from a pulley',

      'about.sources.label': 'Sources & Privacy',
      'about.sources.item1Html': 'Methodology references: <a href="https://www.youtube.com/watch?v=m3B7NHjuWEU" target="_blank" rel="noopener noreferrer">Treskunov Arm</a> and <a href="https://www.youtube.com/watch?v=deWFsbYfOaI" target="_blank" rel="noopener noreferrer">Ivan Matyushenko</a>.',
      'about.sources.item2': 'Women\'s competition divisions align with Suomen Kädenvääntöliitto (SKVL) / IFA senior weight classes.',
      'about.sources.item3': 'Privacy: All entries stay locally in your browser storage on this device. Nothing is sent to any server; use Export JSON to back up or transfer your records.',

      'about.qr.label': 'Share App',
      'about.qr.imgAlt': 'QR code to open Strength Balance Calculator',
      'about.qr.caption': 'Scan this QR code to open the calculator on another phone.',

      'footer.developedBy': 'Developed by',

      'dialogs.importTitle': 'Restore from Backup File',
      'dialogs.importSummary': 'Found {count} valid session(s){hint}. Merge new/updated sessions with your current {current} session(s), or replace everything?',
      'dialogs.importExportedHint': ' (exported {date})',
      'dialogs.importMerge': 'Merge (Keep Existing)',
      'dialogs.importReplace': 'Replace All',
      'dialogs.cancel': 'Cancel',
      'dialogs.deleteTitle': 'Delete Saved Session?',
      'dialogs.deleteSummary': 'This removes the measurement session from this device.',
      'dialogs.deleteConfirmSummary': 'Delete session from {date}? This cannot be undone.',
      'dialogs.deleteBtn': 'Delete',
      'dialogs.close': 'Close',

      'toasts.cleared': 'Inputs cleared',
      'toasts.updated': 'Session updated',
      'toasts.saved': 'Measurement saved to device',
      'toasts.exported': 'Exported {count} session(s)',
      'toasts.exportFailed': 'Export failed on this browser.',
      'toasts.merged': 'Merged: {added} added, {updated} updated',
      'toasts.restored': 'Restored {count} session(s)',
      'toasts.deleted': 'Session deleted'
    },
    fi: {
      'header.badge': 'Voima-analyysityökalu',
      'header.langLabel': 'Kieli',
      'header.subtitle': 'Seuraa vasemman ja oikean käden voimaa, tasapainosuhteita ja kehitystä ajan mittaan',

      'tabs.ariaLabel': 'Laskurin osiot',
      'tabs.measure': 'Mittaus',
      'tabs.compare': 'Vertailu',
      'tabs.history': 'Historia',
      'tabs.about': 'Tietoja',

      'lifts.biceps': 'Hauis',
      'lifts.sidePressure': 'Sivupaine',
      'lifts.wrist': 'Ranne',
      'lifts.fingers': 'Sormet',
      'lifts.bicepsShort': 'H',
      'lifts.sidePressureShort': 'SP',
      'lifts.wristShort': 'R',
      'lifts.fingersShort': 'S',

      'categories.under80': 'Alle 80 kg',
      'categories.under90': 'Alle 90 kg',
      'categories.under100': 'Alle 100 kg',
      'categories.over100': '100+ kg',
      'categories.under57': 'Alle 57 kg',
      'categories.under63': 'Alle 63 kg',
      'categories.under70': 'Alle 70 kg',
      'categories.under78': 'Alle 78 kg',
      'categories.over78': '78+ kg',

      'measure.editingBanner': 'Muokataan tallennettua mittausta ({date})',
      'measure.cancelEdit': 'Peruuta muokkaus',
      'measure.cardLabel': 'Urheilijan mittaukset',
      'measure.evalModeLabel': 'Arviointitapa',
      'measure.modeBiomechHtml': 'Biomekaaninen<br>tasapaino',
      'measure.modeCompetitiveHtml': 'Kilpailu-<br>standardit',
      'measure.genderGroupLabel': 'Kilpailusarja',
      'measure.genderMen': 'Miehet',
      'measure.genderWomen': 'Naiset',
      'measure.dateLabel': 'Päivämäärä',
      'measure.weightLabel': 'Kehonpaino',
      'measure.weightLabelRequired': 'Kehonpaino *',
      'measure.armGroupLabel': 'Mitattava käsi',
      'measure.rightArm': 'Oikea käsi',
      'measure.leftArm': 'Vasen käsi',
      'measure.rightShort': 'Oikea',
      'measure.leftShort': 'Vasen',
      'measure.rightInitial': 'O',
      'measure.leftInitial': 'V',
      'measure.armGeneric': 'Käsi',
      'measure.armHint': 'Täytä oikea, vasen tai molemmat kädet. Voit vaihtaa kättä milloin tahansa ennen tallennusta.',
      'measure.bicepsGuideLabel': 'Miten hauis mitataan',
      'measure.sidePressureGuideLabel': 'Miten sivupaine mitataan',
      'measure.wristGuideLabel': 'Miten ranne mitataan',
      'measure.fingersGuideLabel': 'Miten sormet mitataan',
      'measure.save': 'Tallenna',
      'measure.update': 'Päivitä',
      'measure.clear': 'Tyhjennä',
      'measure.assessmentTitle': 'Tasapainoarvio — {arm}',
      'measure.biomechShort': 'Biomekaaninen',
      'measure.balanced': 'Tasapainossa',
      'measure.aboveTarget': 'Yli tavoitteen {delta} kg',
      'measure.belowTarget': 'Alle tavoitteen {delta} kg',
      'measure.targetLabel': 'tavoite {value} kg',

      'errors.missingLift': '{arm}: {lift} puuttuu.',
      'errors.nonPositiveLift': '{arm}: {lift} tulee olla yli 0 kg.',
      'errors.exceedsMaxLift': '{arm}: {lift} ylittää {max} kg rajan.',
      'errors.invalidWeight': 'Kehonpainon tulee olla 1–{max} kg.',
      'errors.invalidDate': 'Valitse kelvollinen mittauspäivämäärä.',
      'errors.weightRequired': 'Kehonpaino vaaditaan Kilpailustandardit-tilassa.',
      'errors.needOneArm': 'Syötä kaikki 4 liikettä vähintään yhdelle kädelle (oikea tai vasen) ennen tallennusta.',

      'importErrors.notJson': 'Tiedosto ei ole kelvollista JSON-muotoa.',
      'importErrors.missingSessions': 'Virheellinen varmuuskopion muoto: "sessions"-taulukko puuttuu.',
      'importErrors.sessionNotObject': 'Mittaus #{num} ei ole kelvollinen objekti.',
      'importErrors.invalidDate': 'Mittauksella #{num} on virheellinen päivämäärä (odotettu VVVV-KK-PP).',
      'importErrors.invalidBodyWeight': 'Mittauksella {date} on virheellinen kehonpaino.',
      'importErrors.armError': 'Mittaus {date}: {error}',
      'importErrors.needOneArm': 'Mittauksen {date} tulee sisältää vähintään yksi täydellinen käsi (oikea tai vasen).',
      'importErrors.invalidBackupFallback': 'Virheellinen varmuuskopiotiedosto.',

      'compare.cardLabel': 'Visuaalinen vertailu',
      'compare.viewGroupLabel': 'Vertailunäkymä',
      'compare.subviewPair': 'Vertaa kahta',
      'compare.subviewDynamics': 'Kehitys ajan mittaan',
      'compare.presetLabel': 'Vertailun pikavalinta',
      'compare.presetRightPrev': 'Oikea: Uusin vs edellinen',
      'compare.presetLeftPrev': 'Vasen: Uusin vs edellinen',
      'compare.presetLR': 'Uusin V vs O',
      'compare.presetCustom': 'Mukautettu',
      'compare.swapBtn': 'Vaihda A ↔ B',
      'compare.baselineLabel': 'Vertailukohta (A)',
      'compare.comparisonLabel': 'Vertailtava (B)',
      'compare.armLabel': 'Käsi',
      'compare.movementLabel': 'Liike',
      'compare.targetLineLabel': 'Tavoiteviiva',
      'compare.targetOff': 'Ei mitään',
      'compare.targetBalanced': 'Tasapaino',
      'compare.targetCompetitive': 'Kilpailutaso',
      'compare.dateRangeLabel': 'Aikaväli',
      'compare.range6': 'Viimeiset 6',
      'compare.range12': 'Viimeiset 12',
      'compare.rangeAll': 'Kaikki',
      'compare.rangeCustom': 'Mukautettu',
      'compare.fromLabel': 'Alkaen',
      'compare.toLabel': 'Päättyen',
      'compare.emptyDynamics': 'Tallennettuja mittauksia ({arm}) ei vielä ole. Tallenna mittaus Mittaus-välilehdellä tai tuo JSON-varmuuskopio.',
      'compare.emptyDateRange': 'Tällä aikavälillä ei ole mittauksia. Säädä yllä olevia päivämääriä.',
      'compare.emptyPair': 'Tallenna vähintään kaksi käsimittausta (esim. vasen ja oikea tai kaksi eri päivää) vertaillaksesi niitä rinnakkain.',
      'compare.missingWeightHint': 'Lisää kehonpaino mittaukseen nähdäksesi kilpailutason tavoiteviivan.',
      'compare.targetBalancedLabel': 'Tasapaino: {value} kg',
      'compare.targetCompetitiveMinOnly': 'Kilpa ({gender} · {category}): >{min} kg',
      'compare.targetCompetitiveRange': 'Kilpa ({gender} · {category}): {min}–{max} kg',
      'compare.draftLabel': 'Luonnos ({date}) · {arm}',
      'compare.draftShort': 'Luonnos {armShort}',
      'compare.pairAria': 'Parivertailukaavio: {a} ja {b}',
      'compare.dynamicsHeader': '{arm} · {lift}',
      'compare.dynamicsAria': '{header} -kehityskaavio',

      'history.cardLabel': 'Tallennetut mittaukset ja varmuuskopio',
      'history.exportBtn': 'Vie JSON',
      'history.importBtn': 'Tuo JSON',
      'history.description': 'Mittaukset tallennetaan paikallisesti tämän laitteen selaimeen. Voit viedä JSON-varmuuskopion milloin tahansa säilytystä tai toiselle laitteelle siirtoa varten.',
      'history.empty': 'Tällä laitteella ei ole vielä tallennettuja mittauksia.',
      'history.bwEmpty': 'Paino —',
      'history.editBtn': 'Lataa / Muokkaa',
      'history.deleteBtn': 'Poista',

      'about.modes.label': 'Tilat ja niiden tarkoitus',
      'about.modes.biomechTitle': 'Biomekaaninen tasapaino (ei-kilpailullinen)',
      'about.modes.biomechDesc': 'Arvioi, kuinka hyvin saman käden neljä pääliikettä vastaavat toisiaan suhteellisesti kehonpainosta tai kilpailusarjasta riippumatta. Käytä tätä tilaa heikkojen kohtien tunnistamiseen (esim. sivupaine tai ranne jää jälkeen hauiksesta), harjoittelun tasapainottamiseen ja ylikuormitusvammojen ehkäisyyn.',
      'about.modes.compTitle': 'Kilpailustandardit (Miehet & Naiset)',
      'about.modes.compDesc': 'Vertaa mitattuja käsiarvojasi sukupuolesi ja painoluokkasi tavoitealueisiin samalla soveltaen samoja sisäisiä tasapainosuhteita. Käytä tätä tilaa kilpailuihin valmistautuessa tai tarkistaessasi, kuinka lähellä kukin liike on sarjasi kilpailutavoitteita.',

      'about.formula.label': 'Miten tasapaino lasketaan',
      'about.formula.intro': 'Molemmat tilat käyttävät samaa anatomista suhdeketjua kummallekin kädelle erikseen (vasen ja oikea arvioidaan erikseen):',
      'about.formula.step1': '1. Yläraajan tasapaino: Hauiksen ja sivupaineen tulisi pysyä lähellä toisiaan; vahvempi määrittää yläraajan tavoitteen.',
      'about.formula.step2': '2. Perusarvo = (Hauis + Sivupaine) / 2',
      'about.formula.step3': '3. Tavoiteranne = Perusarvo × 1,4 (+40 % vahvempi kuin perusarvo)',
      'about.formula.step4': '4. Tavoitesormet = Tavoiteranne × 1,1 (+10 % vahvemmat kuin ranne)',
      'about.formula.step5': '5. Biomekaaninen tasapainoalue: ±1,0 kg tavoitteen sisällä.',

      'about.standards.label': 'Kilpailustandardien viitearvot',
      'about.standards.menCaption': 'Miehet — Painoluokkien tavoitteet',
      'about.standards.womenNoteHtml': '<strong>Naiset — SKVL / IFA -painoluokat (alustavat viitearvot):</strong> Naisten virallisia standardoituja vetolukuja ei ole julkaistu Suomessa. Alla olevassa taulukossa käytetään Suomen 5 yleisen sarjan SKVL/IFA-painoluokkaa noin 65 % painosovitetuilla hauis/sivupaine-arvioilla sekä samoilla +40 % ranne / +10 % sormet -suhteilla käytännön harjoitteluviitteenä.',
      'about.standards.womenCaption': 'Naiset — SKVL-painoluokat (alustava)',
      'about.standards.colWeightClass': 'Painoluokka',
      'about.standards.colBicepsSide': 'Hauis / Sivu',
      'about.standards.colWrist': 'Ranne (+40 %)',
      'about.standards.colFingers': 'Sormet (+10 %)',

      'about.guide.label': 'Liikkeiden mittausohjeet ja välineet',
      'about.guide.bicepsTitle': 'Hauis',
      'about.guide.bicepsDesc': 'Vedä ylös ja taaksepäin alakiinnikkeestä ottelun kyynärkulmassa nojaamatta kehonpainolla taaksepäin.',
      'about.guide.bicepsAlt': 'Hauiskulman vetomittaus kädenvääntöpöydällä remmillä alataljasta',
      'about.guide.sidePressureTitle': 'Sivupaine',
      'about.guide.sidePressureDesc': 'Vedä sivuttain pöydän linjan yli keski-yläkiinnikkeestä kyynärpään pysyessä tyynyllä.',
      'about.guide.sidePressureAlt': 'Sivupaineen vetomittaus kädenvääntöpöydällä kyynärpää tuettuna tyynyyn',
      'about.guide.wristTitle': 'Ranne',
      'about.guide.wristDesc': 'Kierrä paksua kahvaa keskikiinnikkeestä koukistaen rannetta puhtaasti kyynärpään pysyessä paikallaan.',
      'about.guide.wristAlt': 'Ranteen koukistusmittaus kädenvääntöpöydällä paksulla kahvalla keskitaljasta',
      'about.guide.fingersTitle': 'Sormet',
      'about.guide.fingersDesc': 'Pidä tai koukista paksua kahvaa sormenpäillä ja kärkinivelillä keski- tai keski-yläkiinnikkeestä.',
      'about.guide.fingersAlt': 'Sormien pitovoiman mittaus ojennetulla kädellä paksulla kahvalla taljasta',

      'about.sources.label': 'Lähteet ja tietosuoja',
      'about.sources.item1Html': 'Menetelmälähteet: <a href="https://www.youtube.com/watch?v=m3B7NHjuWEU" target="_blank" rel="noopener noreferrer">Treskunov Arm</a> ja <a href="https://www.youtube.com/watch?v=deWFsbYfOaI" target="_blank" rel="noopener noreferrer">Ivan Matyushenko</a>.',
      'about.sources.item2': 'Naisten kilpailusarjat noudattavat Suomen Kädenvääntöliiton (SKVL) / IFA:n yleisen sarjan painoluokkia.',
      'about.sources.item3': 'Tietosuoja: Kaikki tiedot tallentuvat vain tämän laitteen selaimen paikalliseen muistiin. Mitään ei lähetetä palvelimelle; käytä Vie JSON -toimintoa varmuuskopiointiin tai siirtoon.',

      'about.qr.label': 'Jaa sovellus',
      'about.qr.imgAlt': 'QR-koodi voimatasapainolaskurin avaamiseen',
      'about.qr.caption': 'Skannaa tämä QR-koodi avataksesi laskurin toisella puhelimella.',

      'footer.developedBy': 'Kehittänyt',

      'dialogs.importTitle': 'Palauta varmuuskopiosta',
      'dialogs.importSummary': 'Löydettiin {count} kelvollista mittausta{hint}. Yhdistetäänkö uudet/päivitetyt mittaukset nykyisiin {current} mittaukseen vai korvataanko kaikki?',
      'dialogs.importExportedHint': ' (viety {date})',
      'dialogs.importMerge': 'Yhdistä (säilytä nykyiset)',
      'dialogs.importReplace': 'Korvaa kaikki',
      'dialogs.cancel': 'Peruuta',
      'dialogs.deleteTitle': 'Poistetaanko tallennettu mittaus?',
      'dialogs.deleteSummary': 'Tämä poistaa mittauksen tästä laitteesta.',
      'dialogs.deleteConfirmSummary': 'Poistetaanko mittaus päivältä {date}? Toimintoa ei voi perua.',
      'dialogs.deleteBtn': 'Poista',
      'dialogs.close': 'Sulje',

      'toasts.cleared': 'Syötteet tyhjennetty',
      'toasts.updated': 'Mittaus päivitetty',
      'toasts.saved': 'Mittaus tallennettu laitteelle',
      'toasts.exported': 'Viety {count} mittausta',
      'toasts.exportFailed': 'Vienti epäonnistui tässä selaimessa.',
      'toasts.merged': 'Yhdistetty: {added} lisätty, {updated} päivitetty',
      'toasts.restored': 'Palautettu {count} mittausta',
      'toasts.deleted': 'Mittaus poistettu'
    }
  };

  function normalizeLang(code) {
    if (typeof code !== 'string') return 'en';
    return code.trim().toLowerCase().startsWith('fi') ? 'fi' : 'en';
  }

  function detectInitialLanguage(storedLang, browserLanguages) {
    if (typeof storedLang === 'string') {
      const cleaned = storedLang.trim().toLowerCase();
      if (cleaned === 'en' || cleaned === 'fi') {
        return cleaned;
      }
    }

    const candidates = Array.isArray(browserLanguages)
      ? browserLanguages
      : (browserLanguages ? [browserLanguages] : []);

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().toLowerCase().startsWith('fi')) {
        return 'fi';
      }
    }
    return 'en';
  }

  function t(lang, key, params = {}) {
    const normalized = normalizeLang(lang);
    const dict = TRANSLATIONS[normalized] || TRANSLATIONS.en;
    const template = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(TRANSLATIONS.en, key) ? TRANSLATIONS.en[key] : key);

    return String(template).replace(/\{(\w+)\}/g, (_, token) => {
      return Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : `{${token}}`;
    });
  }

  const exportsObj = {
    SUPPORTED_LANGS,
    LANG_STORAGE_KEY,
    TRANSLATIONS,
    normalizeLang,
    detectInitialLanguage,
    t
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  } else {
    root.StrengthBalanceI18n = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
