TAPPE.push({
nome: 'Gabbro', tema: 'Bit: acceso o spento', colore: '#A9B7C6', trama: 'gabbro',
intro: R`Il gabbro ha la stessa composizione del basalto, ma si è raffreddato piano, in profondità: i suoi cristalli si vedono uno per uno. Qui guardi da vicino i numeri che usi da sempre, e trovi i **bit**: interruttori che possono essere solo accesi (1) o spenti (0).

Tutto quello che hai visto finora, numeri, lettere e istruzioni, è fatto di bit. Qui impari a toccarli uno per uno.`,
zona: 3, comandi: R`i singoli bit: acceso o spento`,
macchina: R`Un bit, dentro la macchina, è un filo con o senza tensione. Nei piccoli computer di lavatrici e automobili ogni dispositivo è comandato da pochi bit a un indirizzo preciso: con un puntatore arrivi al byte, con una maschera tocchi il filo giusto.`,
usa: {
  Ghiaia: R`i bit di un numero si passano uno per uno con un ciclo`,
  Calcare: R`una lettera è un numero, e un numero è una fila di bit`,
},
reperto: { titolo: 'Il 19 gennaio 2038', testo: R`Molti sistemi scritti in C contavano il tempo in secondi a partire dal 1970, in un intero di 32 bit con segno. Quel contatore può arrivare a 2 147 483 647, e ci arriva il 19 gennaio 2038 alle 03:14:07, ora di Greenwich. Il secondo dopo diventa negativo, e la macchina crede di essere nel 1901. Chi scrive queste righe vive prima di quella data. Tu sai già come è andata.` },
es: [
{ tipo: 'enigma', titolo: 'Contare con due dita',
teoria: R`Noi contiamo in base dieci: in 472 le cifre valgono 4 centinaia, 7 decine, 2 unità. Ogni posto vale **dieci volte** quello alla sua destra.

In base due è uguale, ma ogni posto vale il **doppio** di quello alla sua destra: 1, 2, 4, 8, 16, 32, 64, 128. E le cifre sono solo 0 e 1.

@@@
posto:   8   4   2   1
bit:     1   0   1   1
valore:  8 +     2 + 1  =  11
@@@

Otto bit fanno un **byte**, che può contenere 256 valori, da 0 a 255.`,
testo: R`Quale numero, in base dieci, è scritto qui in base due?

@@@
101101
@@@`,
risposta: '45',
indizi: [R`I posti, da destra, valgono 1, 2, 4, 8, 16, 32. Somma quelli dove c'è un 1.`],
spiega: R`32 + 8 + 4 + 1 = 45. In C puoi scrivere un numero in base due mettendo @0b@ davanti: @0b101101@.` },

{ tipo: 'scrivi', titolo: 'Vedere i bit',
teoria: R`Due operatori bastano per guardare dentro un numero:

- @n >> k@ fa scorrere i bit di @k@ posti verso destra. Quelli che escono si perdono.
- @n & 1@ tiene solo l'ultimo bit: vale 1 se è acceso, 0 se è spento.

Insieme, @(n >> k) & 1@ dice com'è il bit numero @k@, contando da destra a partire da zero.`,
esempio: M`
int n = 11; // in base due: 1011
printf("%d\n", n >> 1);
printf("bit 0: %d\n", (n >> 0) & 1);
printf("bit 2: %d\n", (n >> 2) & 1);`,
testo: R`Leggi un numero da 0 a 255 e scrivilo in base due, sempre con 8 cifre. Per 5: @00000101@`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['5', '255', '0', '128', '77'],
sol: M`
int n;
scanf("%d", &n);
for (int k = 7; k >= 0; k--) {
    printf("%d", (n >> k) & 1);
}
printf("\n");`,
indizi: [R`Si scrive da sinistra, quindi il primo bit da mostrare è il numero 7 e l'ultimo è lo 0.`, R`Un ciclo con @k@ da 7 a 0 che scrive @(n >> k) & 1@, senza spazi.`] },

{ tipo: 'enigma', titolo: 'Sedici cifre',
teoria: R`Scrivere i bit uno per uno è lungo. Per questo si usa la base **sedici**, l'esadecimale: le cifre sono 0-9 e poi A, B, C, D, E, F, che valgono da 10 a 15.

Il vantaggio è che una cifra esadecimale corrisponde esattamente a **quattro bit**: A è 1010, F è 1111. Un byte sta in due cifre.

In C i numeri esadecimali cominciano con @0x@, e si mostrano con @%x@ o @%X@.`,
testo: R`Che cosa scrive?`,
codice: M`
printf("%d\n", 0x10);
printf("%d\n", 0x2F);
printf("%X\n", 255);
printf("%X\n", 0xA + 0x6);`,
indizi: [R`In base sedici i posti valgono 1, 16, 256... Quindi @0x2F@ è 2 × 16 + 15.`, R`A + 6 fa sedici. Come si scrive sedici in base sedici?`] },

{ tipo: 'enigma', titolo: 'Quattro porte logiche',
teoria: R`Questi operatori lavorano sui bit di due numeri, colonna per colonna:

- @a & b@ (e): 1 se sono accesi **tutti e due**
- @a | b@ (o): 1 se è acceso **almeno uno**
- @a ^ b@ (o esclusivo): 1 se sono **diversi**
- @~a@ (non): ribalta tutti i bit

Non confonderli con @&&@ e @||@, che lavorano su vero e falso e non sui singoli bit.

Dentro il processore queste operazioni sono circuiti veri, fatti di pochi transistor. Li costruirai tu, in fondo allo scavo.`,
testo: R`Metti i due numeri in colonna, in base due: 12 è 1100 e 10 è 1010. Che cosa scrive il programma?`,
codice: M`
int a = 12, b = 10;
printf("%d\n", a & b);
printf("%d\n", a | b);
printf("%d\n", a ^ b);
printf("%d\n", a && b);`,
indizi: [R`1100 e 1010: nella prima colonna da sinistra sono accesi entrambi, nella seconda solo il primo, nella terza solo il secondo.`, R`L'ultima riga non guarda i bit: chiede solo se sono tutti e due diversi da zero.`] },

{ tipo: 'scrivi', titolo: 'Il quadro degli interruttori',
teoria: R`@1 << k@ è un numero con **un solo bit acceso**, il numero @k@. Si chiama **maschera**, e serve a toccare un bit senza disturbare gli altri:

- accendere: @n = n | (1 << k)@
- spegnere: @n = n & ~(1 << k)@
- invertire: @n = n ^ (1 << k)@

Valgono le solite scorciatoie: @n |= x@, @n &= x@, @n ^= x@, @n <<= x@ e @n >>= x@.

Così un solo numero può contenere tanti interruttori. I piccoli computer dentro lavatrici e automobili accendono motori e luci proprio in questo modo.`,
esempio: M`
int luci = 0;
luci = luci | (1 << 3);
luci = luci | (1 << 0);
printf("%d\n", luci);
luci = luci & ~(1 << 3);
printf("%d\n", luci);`,
testo: R`Il quadro parte da 0. Leggi dei comandi, ognuno fatto di due numeri: un'azione e un bit. Azione 1 accende, 2 spegne, 3 inverte. L'azione 0 finisce (e non ha il secondo numero). Scrivi il valore finale del quadro.`,
codice: M`
int quadro = 0, azione, k;
scanf("%d", &azione);
while (azione != 0) {
    scanf("%d", &k);

    scanf("%d", &azione);
}
printf("%d\n", quadro);`,
prove: ['1 0 1 3 0', '1 2 1 2 2 2 0', '3 5 3 5 3 1 0', '2 4 0', '1 7 1 6 2 7 3 0 0'],
sol: M`
int quadro = 0, azione, k;
scanf("%d", &azione);
while (azione != 0) {
    scanf("%d", &k);
    if (azione == 1) {
        quadro |= 1 << k;
    } else if (azione == 2) {
        quadro &= ~(1 << k);
    } else {
        quadro ^= 1 << k;
    }
    scanf("%d", &azione);
}
printf("%d\n", quadro);`,
indizi: [R`Le tre formule sono nella spiegazione: devi solo scegliere quella giusta secondo @azione@.`, R`Non sommare: accendere una luce già accesa deve lasciarla accesa, mentre una somma cambierebbe anche gli altri bit.`] },

{ tipo: 'scrivi', titolo: 'Quanti accesi?',
testo: R`Leggi un numero positivo e scrivi quanti dei suoi bit sono accesi. Per 11 (1011) la risposta è 3.`,
codice: M`
int n;
scanf("%d", &n);
`,
prove: ['11', '0', '255', '1024', '2147483647'],
sol: M`
int n, accesi = 0;
scanf("%d", &n);
while (n > 0) {
    accesi += n & 1;
    n >>= 1;
}
printf("%d\n", accesi);`,
indizi: [R`Guarda l'ultimo bit con @n & 1@, poi buttalo via facendo scorrere il numero di un posto. Finché resta qualcosa.`, R`@n & 1@ vale 1 o 0, quindi puoi aggiungerlo direttamente al conteggio.`],
spiega: R`È lo stesso schema che usavi per le cifre, con 2 al posto di 10: @n & 1@ è come @n % 2@, e @n >> 1@ è come @n / 2@.` },

{ tipo: 'enigma', titolo: 'Il contachilometri',
teoria: R`Ogni tipo ha un numero fisso di bit. Quando il risultato non ci sta, i bit in più **cadono**, come un contachilometri che dopo 999 torna a 000.

- @unsigned char@: 8 bit, da 0 a 255
- @char@: 8 bit con segno (sui computer più comuni), da -128 a 127
- @int@: di solito 32 bit con segno, circa due miliardi in più e in meno
- @unsigned int@: 32 bit senza segno, da 0 a circa quattro miliardi. Si legge e si scrive con @%u@

I numeri negativi sono rappresentati in modo che -1 abbia **tutti i bit accesi**. Così sommando 1 il contachilometri gira, e torna zero.`,
testo: R`Che cosa scrive?`,
codice: M`
unsigned char a = 250;
a = a + 10;
printf("%d\n", a);
unsigned char b = 0;
b = b - 1;
printf("%d\n", b);
unsigned char c = -1;
printf("%d\n", c & 15);
printf("%d\n", ~0);`,
indizi: [R`Dopo 255 viene 0. Quindi 250 + 10 = 260, e 260 - 256 fa...`, R`@~0@ ribalta tutti gli zeri: escono tutti uno. E «tutti uno» in un intero con segno è...`],
spiega: R`Con gli interi **con segno**, però, superare il massimo è un errore di cui il C non garantisce il risultato. Se ti serve il comportamento da contachilometri, usa i tipi @unsigned@.` },

{ tipo: 'ripara', titolo: 'Precedenza assurda',
testo: R`Questo programma dovrebbe dire se l'ultimo bit è spento, cioè se il numero è pari. Risponde sempre @dispari@. Il colpevole è l'ordine in cui vengono eseguite le operazioni: @==@ viene calcolato **prima** di @&@.`,
codice: M`
int n;
scanf("%d", &n);
if (n & 1 == 0) {
    printf("pari\n");
} else {
    printf("dispari\n");
}`,
prove: ['4', '7', '0'],
sol: M`
int n;
scanf("%d", &n);
if ((n & 1) == 0) {
    printf("pari\n");
} else {
    printf("dispari\n");
}`,
indizi: [R`La macchina legge @n & (1 == 0)@. Come la costringi a fare prima la @&@?`],
spiega: R`È una stranezza storica: nei primissimi tempi @&@ faceva anche il lavoro di @&&@, e la precedenza rimase quella per non rompere i programmi già scritti. Attorno agli operatori sui bit metti sempre le parentesi.` },

{ tipo: 'scrivi', titolo: 'Smontare un colore',
teoria: R`Sugli schermi un colore è spesso un solo numero esadecimale di sei cifre, @RRGGBB@: un byte per il rosso, uno per il verde, uno per il blu.

Per estrarre un byte: fai scorrere il numero finché il byte che vuoi è in fondo, poi tienilo con la maschera @0xFF@, che ha otto bit accesi.

@scanf("%x", &n)@ legge un numero esadecimale, e vuole una variabile @unsigned int@.`,
testo: R`Leggi un colore esadecimale e scrivi i tre componenti in base dieci. Per @FF8000@: @255 128 0@`,
codice: M`
unsigned int colore;
scanf("%x", &colore);
`,
prove: ['FF8000', '000000', '8CC7DB', '0000FF'],
sol: M`
unsigned int colore;
scanf("%x", &colore);
int r = (colore >> 16) & 0xFF;
int g = (colore >> 8) & 0xFF;
int b = colore & 0xFF;
printf("%d %d %d\n", r, g, b);`,
indizi: [R`Il blu è già in fondo: @colore & 0xFF@. Il verde è otto bit più su.`, R`@(colore >> 8) & 0xFF@ per il verde, @>> 16@ per il rosso.`] },

{ tipo: 'scrivi', titolo: 'Il solitario',
teoria: R`L'operatore @^@ ha una proprietà quasi magica: **si annulla da solo**. @x ^ x@ fa sempre 0, e @x ^ 0@ fa @x@. E l'ordine non conta.`,
testo: R`Leggi @n@ e poi @n@ numeri. Compaiono tutti due volte, tranne uno. Trovalo, usando **una sola variabile** oltre a quelle per la lettura: niente array.`,
codice: M`
int n, x;
scanf("%d", &n);
`,
prove: ['5\n4 7 9 7 4', '1\n42', '7\n1 2 3 1000 3 2 1'],
vieta: [/\[/, 'Niente array: basta una variabile e l’operatore giusto.'],
sol: M`
int n, x, solo = 0;
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &x);
    solo ^= x;
}
printf("%d\n", solo);`,
indizi: [R`Che cosa succede se combini **tutti** i numeri con @^@, uno dopo l'altro?`, R`Le coppie si annullano e diventano zero, anche se sono lontane tra loro.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Messaggio disturbato',
teoria: R`Quando un segnale viaggia lontano, qualche bit può rovesciarsi. Un trucco antico per accorgersene è il **bit di parità**. I caratteri ASCII usano 7 bit, quindi l'ottavo è libero: chi trasmette lo accende o lo spegne in modo che il numero totale di bit accesi sia sempre **pari**.

Chi riceve conta i bit accesi. Se sono dispari, quel byte si è guastato per strada.`,
testo: R`Leggi @n@ e poi @n@ byte, scritti come numeri da 0 a 255. Per ognuno:

- se i bit accesi (tutti e otto) sono **pari**, il byte è buono: scrivi il carattere formato dai **7 bit bassi**
- se sono dispari scrivi @?@

Alla fine vai a capo.`,
prove: ['4\n195 105 225 111', '4\n195 105 227 111', '5\n83 195 65 86 207', '1\n33'],
sol: P`

int accesi(int n) {
    int quanti = 0;
    for (int k = 0; k < 8; k++) {
        quanti += (n >> k) & 1;
    }
    return quanti;
}

int main(void) {
    int n, b;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &b);
        if (accesi(b) % 2 == 0) {
            printf("%c", b & 127);
        } else {
            printf("?");
        }
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Riusa il conteggio dei bit accesi: mettilo in una funzione.`, R`Una maschera con sette bit accesi è 127, cioè @0x7F@. @b & 127@ toglie il bit di parità.`],
spiega: R`Un solo bit in più e la macchina si accorge dell'errore, anche se non sa correggerlo. Con qualche bit in più, disposto con astuzia, può anche ripararlo da sola: lo mostrò Richard Hamming nel 1950, stanco di vedere i suoi calcoli fermarsi nel fine settimana.` },
]});
