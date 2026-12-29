# WatchStock

Aplikacija za evidenciju zaliha satova u trgovini.

Tim: 390/24 --> Iva Batur

Fakultet informatike u Puli: https://fipu.unipu.hr

Kolegij: Programsko inženjerstvo, http://ntankovic.unipu.hr/pi

Mentor: doc. dr. sc. Nikola Tanković, http://ntankovic.unipu.hr/

## Opis

Aplikaciju koriste djelatnici trgovine satovima. Svaki djelatnik ima svoju prijavu (email i lozinka), a račune unaprijed kreira administrator, pa registracije nema. Tako se za svaku promjenu na zalihi zna tko ju je napravio.

Funkcionalnosti:

- prijava i odjava djelatnika
- pregled svih satova (marka, model, referentni broj, cijena, količina) s ukupnom vrijednošću i količinom zalihe
- pretraga po marki ili modelu
- dodavanje novog sata
- ulaz i izlaz robe; izlaz ne može biti veći od stanja, ni kad više djelatnika radi u isto vrijeme (Firestore transakcija)
- povijest promjena: za svaki ulaz, izlaz i korekciju sprema se datum, vrsta, količina, staro i novo stanje te djelatnik
- inventura: djelatnik upiše izbrojano stanje, a razlika se zapisuje kao korekcija
- arhiviranje satova kojih više nema na stanju (ne brišu se)
- izvještaj promjena za odabrano razdoblje, s filtrom po djelatniku

Tehnologije: Vue 3, Vue Router, Pinia, Tailwind CSS, Firebase Authentication, Firestore

## Prototip

[Figma prototip](https://www.figma.com/proto/ZeDtxUAtAKv7gzaNBYlXnd/WatchStock?node-id=0-1&t=JF4xd9VonKECrASJ-1)

## Demo

[Netlify](https://watchstock-pi.netlify.app)
