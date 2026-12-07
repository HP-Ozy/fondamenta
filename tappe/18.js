TAPPE.push({
nome: 'Magma', tema: 'Ordinare e cercare sul serio', colore: '#F6906B', trama: 'magma',
intro: R`Quando il magma si raffredda piano, i cristalli più pesanti affondano e quelli leggeri restano in alto. Si **ordina** da solo.

Nell'Arenaria hai ordinato confrontando tutti con tutti. Con cento numeri va bene, con un milione no. Qui impari i metodi usati davvero, e scopri quante cose diventano facili quando i dati sono in ordine.`,
zona: 5, comandi: R`l'ordine dei dati, e quindi la velocità di tutto quello che viene dopo`,
macchina: R`Ordinare un milione di numeri confrontando tutte le coppie richiede circa 500 miliardi di confronti. I metodi di questo strato ne fanno circa 20 milioni. C'è di più: quando i dati sono in ordine il processore li percorre di fila, e la cache lavora al meglio.`,
usa: {
  Argilla: R`i metodi veloci dividono il problema a metà con funzioni che richiamano se stesse`,
  Marmo: R`@qsort@ vuole un puntatore alla funzione che confronta`,
  Granito: R`si ordinano anche schede intere, scegliendo il campo`,
  Basalto: R`riparti dalla ricerca binaria e la spingi molto più in là`,
  Diamante: R`qui ogni prova si gioca sul numero di passi`,
},
reperto: { titolo: 'Il primo programma', testo: R`Nel 1945 John von Neumann scrisse a mano un programma per una macchina che non era ancora stata costruita, l'EDVAC. Voleva capire se le istruzioni che aveva immaginato bastassero per un lavoro diverso dal calcolo. Scelse di ordinare dati, fondendo file già ordinate. È lo stesso metodo che scrivi in questo strato, ed è uno dei programmi più antichi arrivati fino a noi.` },
es: [
{ tipo: 'enigma', titolo: 'Fondere due file',
teoria: R`Due file già ordinate si fondono in una passata: guardi le due teste, prendi la più piccola e vai avanti. Quando una fila finisce, l'altra si copia com'è.

Con @n@ elementi in tutto bastano meno di @n@ confronti. È il mattone dell'ordinamento per **fusione**.`,
testo: R`Il programma conta anche i confronti. Che cosa scrive?`,
codice: M`
int a[3] = {1, 4, 9};
int b[4] = {2, 3, 10, 11};
int i = 0, j = 0, confronti = 0;
while (i < 3 && j < 4) {
    confronti++;
    if (a[i] < b[j]) {
        printf("%d ", a[i++]);
    } else {
        printf("%d ", b[j++]);
    }
}
while (i < 3) { printf("%d ", a[i++]); }
while (j < 4) { printf("%d ", b[j++]); }
printf("\n%d\n", confronti);`,
indizi: [R`I confronti sono 1 con 2, 4 con 2, 4 con 3... Quando la prima fila finisce, i confronti si fermano.`] },

{ tipo: 'scrivi', titolo: 'Ordinare fondendo',
teoria: R`L'ordinamento per fusione sta in tre frasi: **dividi** a metà, **ordina** ogni metà con lo stesso metodo, **fondi** le due metà. Una fila di un elemento è già ordinata, e lì ci si ferma.

I dimezzamenti sono log n, e a ogni livello si fondono @n@ elementi. In tutto O(n log n).`,
testo: R`La funzione @ordina@ c'è già. Scrivi @fondi@: le caselle da @da@ a @mezzo - 1@ sono ordinate, quelle da @mezzo@ ad @a - 1@ anche. Alla fine deve essere ordinato tutto il tratto. Usa @aiuto@ come tavolo di lavoro e poi ricopia.`,
...coppia(P`

int v[1000], aiuto[1000];

void fondi(int da, int mezzo, int a) {
    «¦int i = da, j = mezzo;
    for (int k = da; k < a; k++) {
        if (j >= a || (i < mezzo && v[i] <= v[j])) {
            aiuto[k] = v[i++];
        } else {
            aiuto[k] = v[j++];
        }
    }
    for (int k = da; k < a; k++) {
        v[k] = aiuto[k];
    }»
}

void ordina(int da, int a) {
    if (a - da < 2) {
        return;
    }
    int mezzo = (da + a) / 2;
    ordina(da, mezzo);
    ordina(mezzo, a);
    fondi(da, mezzo, a);
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    ordina(0, n);
    for (int i = 0; i < n; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}`),
prove: ['6\n5 2 9 1 5 6', '1\n3', '5\n5 4 3 2 1', '4\n-1 -1 0 -1', `600\n${serie(600, i => i * 7919 % 10007)}`],
passi: 80000,
indizi: [R`Un indice @i@ per la prima metà, uno @j@ per la seconda, uno @k@ per @aiuto@.`, R`Prendi dalla prima metà se la seconda è finita, oppure se la prima non è finita e ha l'elemento più piccolo.`, R`L'ordine dei controlli conta: guarda sempre se una metà è finita **prima** di leggerne un elemento.`],
spiega: R`Con @<=@ invece di @<@, due elementi uguali restano nell'ordine in cui erano. Un ordinamento così si dice **stabile**, e serve quando ordini schede prima per nome e poi per età.` },

{ tipo: 'enigma', titolo: 'Il perno',
teoria: R`Il **quicksort** fa il contrario della fusione. Prima separa: sceglie un elemento, il **perno**, e porta i più piccoli a sinistra e gli altri a destra. Adesso il perno è al suo posto definitivo, e si ripete sulle due parti.

In media è O(n log n) e non ha bisogno di un secondo array. Ma se il perno è sempre il peggiore possibile diventa O(n²). Succede, per esempio, se prendi sempre l'ultimo elemento e i dati sono **già ordinati**.`,
testo: R`Il perno è l'ultimo elemento. Che cosa scrive, dopo una sola separazione?`,
codice: M`
int v[6] = {5, 2, 8, 1, 9, 4};
int perno = v[5], i = 0;
for (int j = 0; j < 5; j++) {
    if (v[j] < perno) {
        int t = v[i];
        v[i] = v[j];
        v[j] = t;
        i++;
    }
}
v[5] = v[i];
v[i] = perno;
for (int k = 0; k < 6; k++) {
    printf("%d ", v[k]);
}
printf("\n%d\n", i);`,
indizi: [R`@i@ è il primo posto dove non c'è ancora un numero piccolo. Gli scambi avvengono solo quando @j@ trova 2 e quando trova 1.`, R`Dopo il ciclo l'array è 2 1 8 5 9 4. Poi il perno si scambia con la casella @i@.`] },

{ tipo: 'ripara', titolo: 'Il confronto che trabocca',
teoria: R`In @stdlib.h@ c'è un ordinamento già pronto, che va bene per qualunque tipo di dato:

@@@
qsort(v, n, sizeof(v[0]), confronta);
@@@

Non sapendo che cosa c'è nell'array, chiede a te come confrontare due elementi. La tua funzione riceve due @const void *@, cioè indirizzi **senza tipo**: prima di leggerli li trasformi nel tipo giusto, per esempio con @*(const int *)a@. Restituisce un numero negativo, zero o positivo.`,
testo: R`Questo confronto usa una sottrazione: breve, elegante e sbagliata. Con numeri grandi e di segno opposto il risultato non sta in un @int@, e l'ordine salta. Riscrivilo senza sottrarre.`,
...coppia(P`
#include <stdlib.h>

int confronta(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    «return x - y;¦if (x < y) {
        return -1;
    }
    return x > y;»
}

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    qsort(v, n, sizeof(v[0]), confronta);
    for (int i = 0; i < n; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}`),
prove: ['4\n2000000000 -2000000000 1 -1', '3\n3 1 2', '5\n-2147483647 2147483647 0 5 -5', '4\n7 7 7 7'],
indizi: [R`Servono tre risposte: -1 se @x@ è più piccolo, 1 se è più grande, 0 se sono uguali.`],
spiega: R`È lo stesso tipo di errore rimasto nascosto per anni nella ricerca binaria di Java. I programmi sembrano giusti finché i numeri sono piccoli.` },

{ tipo: 'scrivi', titolo: 'Il bordo giusto',
teoria: R`La ricerca binaria serve a molto più che trovare un elemento. Trova un **bordo**: il punto in cui una risposta passa da «no» a «sì».

Il trucco per non sbagliare è tenere sempre vera una frase, l'**invariante**. Per esempio: «tutto quello che sta prima di @i@ è troppo piccolo, tutto quello che sta da @j@ in poi va bene». Si parte con @i = 0@ e @j = n@, ci si avvicina, e quando si incontrano il bordo è lì.`,
testo: R`Leggi @n@ (fino a 1000) e @n@ numeri in ordine crescente, con possibili ripetizioni. Poi leggi @q@ e @q@ numeri. Per ognuno scrivi **quanti** elementi dell'array sono più piccoli di lui.`,
...coppia(P`

// la prima posizione il cui valore non è più piccolo di x
int bordo(const int v[], int n, int x) {
    «¦int i = 0, j = n;
    while (i < j) {
        int m = i + (j - i) / 2;
        if (v[m] < x) {
            i = m + 1;
        } else {
            j = m;
        }
    }
    return i;»
}

int main(void) {
    int n, q, x, v[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &x);
        printf("%d\n", bordo(v, n, x));
    }
    return 0;
}`),
prove: ['5\n1 3 3 3 8\n4\n3 4 0 9', '1\n5\n2\n5 6', `500\n${serie(500, i => i * 3)}\n500\n${serie(500, i => 1500 - i)}`],
passi: 50000,
indizi: [R`Guarda il mezzo. Se è troppo piccolo, il bordo è dopo: @i = m + 1@. Altrimenti è lì o prima: @j = m@.`, R`Non cercare mai l'uguaglianza. Il ciclo finisce da solo quando @i@ e @j@ coincidono.`],
spiega: R`@i + (j - i) / 2@ dà lo stesso risultato di @(i + j) / 2@, ma non trabocca mai. È la correzione dell'errore raccontato nel reperto del Basalto.` },

{ tipo: 'scrivi', titolo: 'Cercare la risposta',
teoria: R`A volte l'array ordinato non c'è, ma le **risposte possibili** sono in ordine. Se un carrello da 50 chili basta, basta anche uno da 60. Se uno da 30 non basta, non basta nemmeno uno da 20. Da qualche parte c'è un bordo, e la ricerca binaria lo trova.

Ti serve solo una funzione che risponda: «con questa portata ce la faccio?»`,
testo: R`Ci sono @n@ massi (fino a 200), da portare via nell'ordine dato, in al massimo @g@ viaggi. In ogni viaggio si caricano massi consecutivi finché la portata lo permette. Leggi @n@, @g@ e i pesi. Scrivi la **portata più piccola** che basta.`,
...coppia(P`

int n, g, peso[200];

// 1 se con questa portata bastano g viaggi
int basta(int portata) {
    «¦int viaggi = 1, carico = 0;
    for (int i = 0; i < n; i++) {
        if (peso[i] > portata) {
            return 0;
        }
        if (carico + peso[i] > portata) {
            viaggi++;
            carico = 0;
        }
        carico += peso[i];
    }
    return viaggi <= g;»
}

int main(void) {
    int totale = 0;
    scanf("%d %d", &n, &g);
    for (int i = 0; i < n; i++) {
        scanf("%d", &peso[i]);
        totale += peso[i];
    }
    «¦int i = 0, j = totale;
    while (i < j) {
        int m = i + (j - i) / 2;
        if (basta(m)) {
            j = m;
        } else {
            i = m + 1;
        }
    }
    printf("%d\n", i);»
    return 0;
}`),
prove: ['5 2\n7 2 5 10 8', '3 3\n4 9 2', '3 1\n4 9 2', '4 10\n1 1 1 1', `200 9\n${serie(200, i => i * 37 % 90 + 10)}`],
passi: 40000,
indizi: [R`In @basta@ simula: carica finché ci sta, e quando non ci sta comincia un viaggio nuovo. Attento al masso che da solo supera la portata.`, R`La risposta sta tra 0 e la somma di tutti i pesi. È la ricerca del bordo, con @basta(m)@ al posto del confronto.`],
spiega: R`Con la somma di 10 000 chili fai circa 14 simulazioni invece di migliaia. Questo schema, «indovina la risposta e controlla», risolve un numero sorprendente di problemi.` },

{ tipo: 'ordina', titolo: 'Contare invece di confrontare',
teoria: R`Nessun metodo basato sui confronti può scendere sotto O(n log n): è dimostrato. Ma se i valori possibili sono pochi si può fare a meno dei confronti. Si **conta** quante volte compare ognuno, e poi si riscrivono in ordine. Costa O(n).`,
testo: R`I numeri vanno da 0 a 9. Rimetti in ordine le righe. Una non serve.`,
sol: M`
int n, x, conta[10] = {0};
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &x);
    conta[x]++;
}
for (int c = 0; c < 10; c++) {
    for (int k = 0; k < conta[c]; k++) {
        printf("%d ", c);
    }
}
printf("\n");`,
prove: ['7\n3 1 4 1 5 9 2', '3\n0 0 0', '1\n9'],
intrusi: ['conta[c]++;'],
indizi: [R`Prima si legge e si conta, poi si scorrono le dieci cifre e si scrive ognuna tante volte quante è stata contata.`] },

{ tipo: 'scrivi', titolo: 'Turni sovrapposti',
teoria: R`Molti problemi confusi diventano semplici appena **ordini**. Se i turni di lavoro sono in ordine di inizio, per sapere se uno si attacca al gruppo precedente basta guardare dove finisce il gruppo. Tutti gli altri non contano più.`,
testo: R`Leggi @n@ turni (da 1 a 500), ognuno con ora di inizio e di fine. Unisci quelli che si sovrappongono o si toccano, e scrivi i turni risultanti in ordine, uno per riga. Con 1-3, 2-5 e 8-9 scrivi @1 5@ e poi @8 9@.`,
...coppia(P`
#include <stdlib.h>

typedef struct {
    int da, a;
} Turno;

int confronta(const void *p, const void *q) {
    const Turno *x = p, *y = q;
    «¦if (x->da < y->da) {
        return -1;
    }
    return x->da > y->da;»
}

int main(void) {
    int n;
    Turno t[500];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &t[i].da, &t[i].a);
    }
    qsort(t, n, sizeof(Turno), confronta);
    «¦Turno ora = t[0];
    for (int i = 1; i < n; i++) {
        if (t[i].da <= ora.a) {
            if (t[i].a > ora.a) {
                ora.a = t[i].a;
            }
        } else {
            printf("%d %d\n", ora.da, ora.a);
            ora = t[i];
        }
    }
    printf("%d %d\n", ora.da, ora.a);»
    return 0;
}`),
prove: ['3\n8 9\n1 3\n2 5', '2\n1 10\n2 3', '2\n1 2\n2 4', '1\n5 6', '5\n20 30\n1 2\n25 26\n3 4\n29 40'],
indizi: [R`Tieni un turno «corrente». Se il prossimo comincia prima che il corrente finisca, allungalo. Altrimenti scrivi il corrente e ricomincia da lui.`, R`Allungare vuol dire tenere la fine **più grande** delle due: un turno può stare tutto dentro un altro.`, R`Dopo il ciclo resta da scrivere l'ultimo gruppo.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'L’archivio ruotato',
testo: R`Un archivio ordinato, con numeri tutti diversi, è stato tagliato in un punto sconosciuto, e la seconda parte è finita davanti alla prima. Per esempio: 40 50 60 10 20 30.

Leggi @n@ (fino a 1000) e l'archivio, poi @q@ e @q@ numeri da cercare. Per ognuno scrivi la posizione, contata da zero, oppure @-1@. Scorrere l'archivio a ogni domanda supera il limite: serve ancora O(log n).`,
...coppia(P`

int cerca(const int v[], int n, int x) {
    «¦int i = 0, j = n - 1;
    while (i <= j) {
        int m = i + (j - i) / 2;
        if (v[m] == x) {
            return m;
        }
        if (v[i] <= v[m]) {
            if (v[i] <= x && x < v[m]) {
                j = m - 1;
            } else {
                i = m + 1;
            }
        } else if (v[m] < x && x <= v[j]) {
            i = m + 1;
        } else {
            j = m - 1;
        }
    }
    return -1;»
}

int main(void) {
    int n, q, x, v[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d", &x);
        printf("%d\n", cerca(v, n, x));
    }
    return 0;
}`),
prove: ['6\n40 50 60 10 20 30\n4\n10 60 40 35', '1\n7\n2\n7 8', '2\n9 3\n2\n9 3', '5\n1 2 3 4 5\n3\n1 5 6', `500\n${serie(500, i => (i + 180) % 500 * 2)}\n500\n${serie(500, i => i * 2 + i % 2)}`],
passi: 60000,
indizi: [R`Taglia a metà. Il punto di rottura sta in **una sola** delle due parti, quindi l'altra è ordinata normalmente. Come capisci quale?`, R`Se @v[i] <= v[m]@, la parte sinistra è quella ordinata.`, R`Nella parte ordinata puoi dire con certezza se @x@ ci può stare, guardando solo i due estremi. Se non ci sta, vai nell'altra.`],
spiega: R`Non serviva un array tutto ordinato. Bastava poter **scartare metà** a ogni passo. Cercare che cosa si può scartare è spesso la domanda giusta.` },
]});
