// Håndskrevet tekst til afdelingssiderne. Tal, ledere og enheder kommer fra verden.mjs.
export const afdelingstekster = {
  ledelse: {
    intro:
      'Generaldirektøren har det redaktionelle og økonomiske ansvar over for bestyrelsen. Sekretariatet sørger for, at strategi, kontrakt og hverdag hænger sammen.',
    dag: 'Mandag kl. 9 mødes direktionen på Samsø. Mødet er lagt efter færgen, og derfor er det sjældent forsinket, men ofte kort.',
    samspil: [
      'Får kontrakttal fra Måleren hvert kvartal.',
      'Lytternes Ombud henter klager i Postkassen, men svarer uafhængigt af direktionen.',
      'Sekretariatet godkender øvelsesplanen for Sirenen.',
    ],
    kendt:
      'Direktionslokalet har et rundt bord, så ingen sidder for bordenden. Der er alligevel altid én stol, som ingen sætter sig i.',
  },
  nyheder: {
    intro:
      'DPS Nyheder leverer nyheder til alle flader. Redaktionen arbejder efter princippet "én historie, flere formater": en historie har én fælles kerne og udkommer i udgaver til tv, radio, web og sociale medier.',
    dag: 'Redaktionsmøder kl. 7.30, 13.00 og 17.15. Det sidste møde låser køreplanen til Kvart i Syv, som går i luften kl. 18.45. Torsdag eftermiddag er reserveret til vejrforliget.',
    samspil: [
      'Kilden modtager tip og telegrammer, som kontrolleres af Verificering og data.',
      'Pulten samler historier og køreplaner. En anden end forfatteren skal godkende.',
      'DPS Regioner deler historier med Centralredaktionen begge veje.',
    ],
    kendt:
      'Vejrredaktionen har to værter på skærmen: én, der læser det vedtagne vejr op, og én, der kigger ud ad vinduet.',
  },
  indhold: {
    intro:
      'DPS Indhold bestiller, producerer og køber programmer, der ikke er nyheder. Omkring 70 % af pengene går til dansk indhold, og resten til indkøb og koproduktion.',
    dag: 'En egenproduceret dramaserie tager tre til fire år fra idé til premiere. En indkøbt serie kan være på skærmen efter tre uger, hvis rettigheder, teknisk kontrol og undertekster er på plads.',
    samspil: [
      'Kurven følger projektet fra idé til bestilling.',
      'Jura og rettigheder registrerer kontrakten i Hjemmel.',
      'Kanalplanlægning vælger tidspunkt i Tavlen sammen med redaktørerne.',
    ],
    kendt: 'Dramaafdelingen har en lysmåler hængende ved kaffemaskinen som en venlig påmindelse.',
  },
  lyd: {
    intro:
      'DPS Lyd og Musik driver fire landsdækkende radiokanaler, podcast, DPS Symfonikerne og DPS Koret. Afdelingen har ansvar for mangfoldighed og danskandel i musikken.',
    dag: 'Musikredaktionen lægger playlister i Pladetasken dagen før. Værterne kan ændre rækkefølgen live, så længe danskandelen holder over døgnet.',
    samspil: [
      'Pladetasken indberetter spillet musik til rettighedsselskabet Tonekassen.',
      'Koncerter optages i samarbejde med DPS Produktion og bevares i Magasinet.',
      'Podcast udgives samtidig i DPS Lyt og på web.',
    ],
    kendt:
      'Triangelspilleren har samme pauserum som slagtøjsgruppen, men egen kaffekop, egen forsikring og egen parkeringsplads.',
  },
  regioner: {
    intro:
      'Syv redaktioner laver lokal radio og regionale nyheder. De sender selv fra kl. 6 til 18 og deler DPS Strøm om aftenen og natten. Hver redaktion har lokal redaktionel frihed og fælles it.',
    dag: 'Kl. 18.00 sender DPS Ét programmet Syv på stribe med ét indslag fra hver region. Dogger leverer indslaget på forhånd i de uger, hvor udsendelsen falder på højvande.',
    samspil: [
      'Redaktionerne arbejder i samme Pulten som DPS Nyheder.',
      'Masten afvikler alle syv kanaler centralt, men hver region kan tage over lokalt.',
      'Sirenen kan varsle en enkelt region.',
    ],
    kendt: 'Redaktion Dogger har Danmarks eneste studie med bundprop.',
  },
  produktion: {
    intro:
      'DPS Produktion ejer studier, udstyr og sendeafvikling. Afdelingen er intern leverandør til alle redaktioner og afregnes efter faste, enkle priser.',
    dag: 'Sendeafviklingen er bemandet døgnet rundt med tre vagthold. En vagthavende har ansvar for alle 15 kanaler og må altid skifte til Pausekartoflen uden at spørge nogen.',
    samspil: [
      'Nøgleskabet booker studier, hold og udstyr.',
      'Værkstedet klargør filer til udsendelse.',
      'Masten afvikler sendeplanen fra Tavlen.',
    ],
    kendt:
      'Rekvisitlageret låner lænestole ud til Under hammeren i Hobro og køber dem nogle gange tilbage ved et uheld.',
  },
  publikum: {
    intro:
      'DPS Publikum og Flader har ansvar for mødet med borgerne: kanalplaner, web, apps, analyse, markedsføring og henvendelser.',
    dag: 'Kanalplanlægningen låser tv-planen 14 dage før udsendelse, men ændrer den stort set hver dag. Digitale produktteams udgiver ny kode, når den er klar, dog ikke mellem kl. 18.30 og 19.30.',
    samspil: [
      'Tavlen er fælles for flow og on demand.',
      'Forsiden udgiver til web og alle apps.',
      'Postkassen giver redaktionerne en ugentlig oversigt over ros og klager.',
    ],
    kendt:
      'Publikumskontakt modtager hvert år cirka 1.100 klager over, at Kvart i Syv er begyndt kl. 18.45.',
  },
  teknologi: {
    intro:
      'DPS Teknologi bygger og driver it og medieteknologi. Organisationen består af produktteams, som ejer deres systemer fra idé til drift, og platformteams, som gør det let at gøre det rigtige.',
    dag: 'Teams tager selv vagten for de systemer, de bygger. Arkitektur og integration holder åbent hus hver onsdag, hvor alle kan få en beslutning eller en bolle.',
    samspil: [
      'Rørposten forbinder alle systemer.',
      'Vagttårnet viser drift på tværs, også fra DPS Produktion.',
      'Platform, DevEx og cybersikkerhed holder alle 26 systemer opdaterede mod CVE’er gennem fælles byggelinjer, SBOM’er og faste patch-frister.',
      'Hvert forretningssystem har en systemejer i den afdeling, der bruger det.',
    ],
    kendt:
      'Arkitekturens åbne hus har løst flere integrationsproblemer end nogen workshop. Bollerne får en del af æren.',
  },
  drift: {
    intro:
      'DPS Drift og Økonomi sørger for penge, mennesker, aftaler, bygninger og beredskab. Standardprocesser er en dyd, bortset fra færgen.',
    dag: 'Fakturaer betales hver fredag. Løn udbetales sidste bankdag i måneden.',
    samspil: [
      'Husholdningen er fælles for økonomi, HR og løn.',
      'Hjemmel bruges af jura, indkøb, planlægning og streaming.',
      'Beredskab og Sendeafviklingen øver Sirenen den første onsdag i maj og november.',
    ],
    kendt: 'M/F Sendefladen er bogført som både transportmiddel, mødelokale og kantine.',
  },
};
