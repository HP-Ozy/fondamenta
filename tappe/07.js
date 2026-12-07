TAPPE.push({
nome: 'Marmo', tema: 'Puntatori: l’indirizzo delle cose', colore: '#D9ABCB', trama: 'marmo',
intro: R`Il marmo è calcare trasformato dalla pressione: stessa materia, aspetto nuovo. Qui ritrovi gli array e le stringhe di prima, e scopri che cosa c'era sotto: **indirizzi**.

Questo è lo strato che spaventava tutti. Non serve avere paura: un **puntatore** è solo una variabile che contiene un indirizzo, cioè il numero di una casella di memoria.

Se una variabile è una casa, il puntatore è un biglietto con scritto l'indirizzo. Con il biglietto puoi andarci, guardare dentro e spostare i mobili.`,
zona: 2, comandi: R`gli indirizzi: ogni casella del tuo programma`,
macchina: R`La memoria conosce solo indirizzi: i nomi delle variabili servono a te. Con un puntatore le parli come fa il processore. Nei piccoli computer senza sistema operativo certi indirizzi sono collegati a motori, luci e sensori, e scrivere a quell'indirizzo li accende.`,
usa: {
  Argilla: R`con un indirizzo una funzione può cambiare le variabili di chi la chiama`,
  Arenaria: R`passare un array vuol dire passare l’indirizzo della prima casella`,
  Calcare: R`una stringa passata a una funzione è un puntatore alla prima lettera`,
},
reperto: { titolo: 'L’errore da un miliardo di dollari', testo: R`Nel 1965 l'informatico Tony Hoare aggiunse a un linguaggio l'idea di un riferimento «nullo», che non indica niente, perché era facile da realizzare. Nel 2009 la chiamò il suo «errore da un miliardo di dollari», per tutti i guasti che ne erano venuti. In C si chiama @NULL@: seguire un puntatore nullo è uno dei modi più comuni di far crollare un programma.` },
es: [
{ tipo: 'scrivi', titolo: 'Il biglietto',
teoria: R`Tre segni da imparare:

- @&x@ è **l'indirizzo** di @x@ («dove sta x?»)
- @int *p;@ crea una variabile @p@ che contiene l'indirizzo di un intero
- @*p@ è **la cosa che sta** a quell'indirizzo («vai lì»)

Se @p@ contiene l'indirizzo di @x@, allora @*p@ e @x@ sono la stessa casella con due nomi. Puoi leggerla, e puoi scriverci.

Apri l'esempio in **Passo passo**: nel riquadro della memoria vedrai la freccia.`,
esempio: M`
int x = 5;
int *p = &x;
printf("%d\n", *p);
*p = 80;
printf("%d\n", x);`,
testo: R`Il programma legge @x@. Fai in modo che alla fine @x@ valga il triplo, ma **senza mai scrivere** @x = ...@: modificala attraverso il puntatore.`,
codice: M`
int x;
scanf("%d", &x);
int *p;

printf("%d\n", x);`,
prove: ['5', '-2', '0'],
vieta: [/\bx\s*([-+*\/]?=[^=])|x\+\+/, 'Non toccare x direttamente: passa dal puntatore.'],
regola: [/\*\s*p/, 'Serve *p per raggiungere la variabile attraverso il puntatore.'],
sol: M`
int x;
scanf("%d", &x);
int *p;
p = &x;
*p = *p * 3;
printf("%d\n", x);`,
indizi: [R`Prima riempi il biglietto: @p = &x;@`, R`Poi usa @*p@ al posto di @x@, sia per leggere sia per scrivere.`],
spiega: R`@*p = *p * 3@ contiene due asterischi diversi: quelli attaccati a @p@ vogliono dire «vai a quell'indirizzo», quello in mezzo è una moltiplicazione.` },

{ tipo: 'enigma', titolo: 'Due biglietti',
testo: R`Disegna le caselle @a@ e @b@, e le frecce che partono da @p@ e @q@. Sposta le frecce quando serve. Che cosa scrive?`,
codice: M`
int a = 1, b = 2;
int *p = &a, *q = &b;
*p = 10;
p = q;
*p = 20;
*q = *q + 1;
printf("%d %d %d\n", a, b, *p);`,
indizi: [R`@p = q;@ copia l'indirizzo: da quel momento i due biglietti portano alla stessa casa.`, R`@*p = ...@ cambia la casa. @p = ...@ cambia il biglietto.`] },

{ tipo: 'scrivi', titolo: 'Lo scambio possibile',
teoria: R`Ricordi che una funzione riceve **copie**, e non può toccare gli originali? Adesso hai la soluzione: invece del valore le dai l'**indirizzo**. Copiare un biglietto non è un problema, perché porta comunque alla stessa casa.

Ecco perché @scanf@ voleva la @&@.`,
esempio: P`

void azzera(int *p) {
    *p = 0;
}

int main(void) {
    int x = 7;
    azzera(&x);
    printf("%d\n", x);
    return 0;
}`,
testo: R`Scrivi la funzione @scambia@, che scambia i valori di due variabili di chi la chiama.`,
codice: P`

void scambia(int *a, int *b) {

}

int main(void) {
    int x, y;
    scanf("%d %d", &x, &y);
    scambia(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}`,
prove: ['3 8', '-1 1', '5 5'],
sol: P`

void scambia(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x, y;
    scanf("%d %d", &x, &y);
    scambia(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}`,
indizi: [R`È il gioco dei tre bicchieri di prima, ma ogni volta che vuoi il contenuto devi mettere l'asterisco.`, R`Se scrivi @a = b;@ senza asterischi scambi i biglietti della funzione, e le case restano com'erano.`] },

{ tipo: 'ripara', titolo: 'Biglietto in bianco',
teoria: R`Un puntatore appena creato contiene spazzatura: un indirizzo qualunque. Scrivere a un indirizzo a caso è uno degli errori più gravi che si possano fare in C. Se non sai ancora dove farlo puntare, dagli @NULL@, che significa «da nessuna parte», e controlla prima di usarlo: @if (p != NULL)@.`,
testo: R`Il programma legge tre numeri e fa puntare @migliore@ al più grande. Ci sono **due errori** con i puntatori. Trovali.`,
codice: M`
int a, b, c;
scanf("%d %d %d", &a, &b, &c);
int *migliore;
if (b > *migliore) {
    migliore = &b;
}
if (c > *migliore) {
    *migliore = c;
}
printf("%d (a=%d b=%d c=%d)\n", *migliore, a, b, c);`,
prove: ['1 2 3', '9 2 3', '1 8 3'],
sol: M`
int a, b, c;
scanf("%d %d %d", &a, &b, &c);
int *migliore = &a;
if (b > *migliore) {
    migliore = &b;
}
if (c > *migliore) {
    migliore = &c;
}
printf("%d (a=%d b=%d c=%d)\n", *migliore, a, b, c);`,
indizi: [R`Il primo: da dove parte @migliore@? Deve puntare a qualcosa prima del primo confronto.`, R`Il secondo: con @1 2 3@ il massimo è giusto, ma guarda quanto vale @b@ alla fine. Una riga cambia la casa invece del biglietto.`] },

{ tipo: 'scrivi', titolo: 'Due risposte in una volta',
teoria: R`@return@ restituisce un valore solo. Se una funzione deve dare più risposte, chi la chiama le passa gli indirizzi dove scriverle.`,
testo: R`Scrivi la funzione @estremi@, che trova il minimo e il massimo di un array e li scrive agli indirizzi ricevuti.`,
codice: P`

void estremi(int v[], int n, int *min, int *max) {

}

int main(void) {
    int n, v[100], a, b;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    estremi(v, n, &a, &b);
    printf("%d %d\n", a, b);
    return 0;
}`,
prove: ['5\n3 9 -2 7 0', '1\n4', '3\n-5 -1 -9'],
sol: P`

void estremi(int v[], int n, int *min, int *max) {
    *min = v[0];
    *max = v[0];
    for (int i = 1; i < n; i++) {
        if (v[i] < *min) {
            *min = v[i];
        }
        if (v[i] > *max) {
            *max = v[i];
        }
    }
}

int main(void) {
    int n, v[100], a, b;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    estremi(v, n, &a, &b);
    printf("%d %d\n", a, b);
    return 0;
}`,
indizi: [R`Dentro la funzione il minimo corrente è @*min@ e il massimo è @*max@. Falli partire dalla prima casella.`] },

{ tipo: 'enigma', titolo: 'Passi lungo l’array',
teoria: R`Il nome di un array, usato da solo, diventa **l'indirizzo della sua prima casella**. Quindi @int *p = v;@ va benissimo.

Se sommi 1 a un puntatore non vai al byte dopo, ma alla **casella** dopo: il C sa quanto è grande un @int@ e fa il passo giusto.

Da qui una rivelazione: @v[i]@ è solo un altro modo di scrivere @*(v + i)@. Ecco perché si conta da zero: l'indice è la **distanza** dall'inizio.`,
testo: R`Che cosa scrive?`,
codice: M`
int v[5] = {10, 20, 30, 40, 50};
int *p = v;
printf("%d\n", *(p + 2));
p = p + 3;
printf("%d %d\n", *p, p[-1]);
*p = 7;
printf("%d\n", v[3] + p[1]);
printf("%d\n", (int)(p - v));`,
indizi: [R`Dopo @p = p + 3@ il puntatore sta sulla casella 3. Da lì @p[-1]@ è la casella prima e @p[1]@ quella dopo.`, R`La differenza tra due puntatori conta le caselle che li separano.`] },

{ tipo: 'scrivi', titolo: 'Camminare con un puntatore',
teoria: R`Un tratto di memoria si può descrivere con due puntatori: l'**inizio** e il punto **subito dopo** l'ultima casella. Si parte dall'inizio e si avanza con @p++@ finché non si raggiunge la fine.`,
esempio: M`
int v[3] = {5, 6, 7};
for (int *p = v; p < v + 3; p++) {
    printf("%d\n", *p);
}`,
testo: R`Scrivi @somma(da, a)@, che somma tutti gli interi dall'indirizzo @da@ (compreso) all'indirizzo @a@ (escluso). Non usare parentesi quadre nella funzione. Il programma la usa per sommare solo una fetta dell'array.`,
codice: P`

int somma(int *da, int *a) {

}

int main(void) {
    int v[8] = {1, 2, 4, 8, 16, 32, 64, 128};
    int i, j;
    scanf("%d %d", &i, &j);
    printf("%d\n", somma(v + i, v + j));
    return 0;
}`,
prove: ['0 8', '2 5', '3 3', '7 8'],
sol: P`

int somma(int *da, int *a) {
    int s = 0;
    while (da < a) {
        s += *da;
        da++;
    }
    return s;
}

int main(void) {
    int v[8] = {1, 2, 4, 8, 16, 32, 64, 128};
    int i, j;
    scanf("%d %d", &i, &j);
    printf("%d\n", somma(v + i, v + j));
    return 0;
}`,
indizi: [R`Puoi far camminare direttamente @da@: è una copia, l'originale non si muove.`, R`Finché @da < a@: aggiungi @*da@, poi @da++@.`] },

{ tipo: 'scrivi', titolo: 'Cercare nel testo',
teoria: R`Una stringa passata a una funzione è un @char *@, cioè l'indirizzo della prima lettera. Tutto il resto viene dopo, fino allo zero.

Una funzione può anche **restituire** un puntatore. Quando non trova quello che cerca, per convenzione restituisce @NULL@.

@const char *s@ significa «prometto di non modificare questo testo».

La funzione che stai per scrivere esiste già: si chiama @strchr@ e sta in @string.h@.`,
testo: R`Scrivi @trova@, che cerca un carattere in una stringa e restituisce un puntatore alla prima volta che compare, oppure @NULL@. Il programma stampa il testo da quel punto in poi.`,
codice: P`

const char *trova(const char *s, char c) {

}

int main(void) {
    char parola[50], c;
    scanf("%49s %c", parola, &c);
    const char *p = trova(parola, c);
    if (p == NULL) {
        printf("assente\n");
    } else {
        printf("%s\n", p);
    }
    return 0;
}`,
prove: ['puntatore t', 'marmo z', 'sasso s', 'fine e'],
vieta: [/strchr/, 'strchr fa proprio questo: qui la ricostruisci.'],
sol: P`

const char *trova(const char *s, char c) {
    while (*s != '\0') {
        if (*s == c) {
            return s;
        }
        s++;
    }
    return NULL;
}

int main(void) {
    char parola[50], c;
    scanf("%49s %c", parola, &c);
    const char *p = trova(parola, c);
    if (p == NULL) {
        printf("assente\n");
    } else {
        printf("%s\n", p);
    }
    return 0;
}`,
indizi: [R`Fai avanzare @s@ finché @*s@ non è lo zero finale. Se @*s@ è il carattere cercato, restituisci @s@ stesso.`],
spiega: R`Un puntatore a metà di una stringa è a sua volta una stringa: comincia da lì e finisce allo stesso zero. Nessuna lettera è stata copiata.` },

{ tipo: 'enigma', titolo: 'Il biglietto del biglietto',
teoria: R`Un puntatore è una variabile, quindi anche lui sta in memoria e ha un indirizzo. Un @int **@ contiene l'indirizzo di un @int *@. Ogni asterisco è un passo in più da seguire.`,
testo: R`Che cosa scrive?`,
codice: M`
int a = 1, b = 2;
int *p = &a;
int **pp = &p;
**pp = 5;
*pp = &b;
*p = 9;
printf("%d %d %d\n", a, b, **pp);`,
indizi: [R`@**pp@ arriva fino all'intero. @*pp@ si ferma un passo prima: è il puntatore @p@.`, R`Dopo @*pp = &b;@ dove punta @p@?`] },

{ tipo: 'scrivi', titolo: 'Funzioni in viaggio',
teoria: R`Anche il codice sta in memoria, quindi anche una funzione ha un indirizzo. Un puntatore a funzione si dichiara così:

@@@
int (*f)(int)
@@@

Si legge: @f@ è un puntatore a una funzione che riceve un @int@ e restituisce un @int@. Si usa come una funzione normale: @f(5)@.

In questo modo puoi consegnare a una funzione non solo dei dati, ma un **comportamento**.`,
esempio: P`

int doppio(int x) { return x * 2; }
int meno(int x) { return -x; }

int main(void) {
    int (*f)(int) = doppio;
    printf("%d\n", f(5));
    f = meno;
    printf("%d\n", f(5));
    return 0;
}`,
testo: R`Scrivi @applica@, che sostituisce ogni elemento dell'array con il risultato di @f@ su quell'elemento.`,
codice: P`

int quadrato(int x) { return x * x; }
int meta(int x) { return x / 2; }

void applica(int v[], int n, int (*f)(int)) {

}

int main(void) {
    int v[4];
    for (int i = 0; i < 4; i++) {
        scanf("%d", &v[i]);
    }
    applica(v, 4, quadrato);
    applica(v, 4, meta);
    for (int i = 0; i < 4; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}`,
prove: ['1 2 3 4', '10 0 -6 7'],
sol: P`

int quadrato(int x) { return x * x; }
int meta(int x) { return x / 2; }

void applica(int v[], int n, int (*f)(int)) {
    for (int i = 0; i < n; i++) {
        v[i] = f(v[i]);
    }
}

int main(void) {
    int v[4];
    for (int i = 0; i < 4; i++) {
        scanf("%d", &v[i]);
    }
    applica(v, 4, quadrato);
    applica(v, 4, meta);
    for (int i = 0; i < 4; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Dentro il ciclo basta @v[i] = f(v[i]);@`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Parole a rovescio',
teoria: R`@scanf@ con @%s@ si ferma allo spazio. Per leggere una riga intera c'è @fgets(s, 200, stdin)@: l'array, quante caselle ha, e da dove leggere. @stdin@ è l'ingresso del programma.

@fgets@ conserva anche l'a capo finale. Per toglierlo lo si cerca con @strchr@ e al suo posto si mette lo zero di fine stringa.`,
testo: R`Leggi una riga e riscrivila con le **parole** in ordine inverso, ma ogni parola leggibile. Per @sotto il marmo dorme@ scrivi @dorme marmo il sotto@.

Le parole sono separate da un solo spazio. Fallo **sul posto**, dentro lo stesso array: un secondo array sarebbe troppo facile.

C'è un'idea bellissima nascosta qui. Prova a trovarla prima di aprire gli indizi.`,
codice: P`
#include <string.h>

// ribalta le lettere dall'indirizzo i all'indirizzo j, compresi
void ribalta(char *i, char *j) {

}

int main(void) {
    char s[200];
    fgets(s, 200, stdin);       // legge una riga intera
    if (strchr(s, '\n') != NULL) {
        *strchr(s, '\n') = '\0'; // toglie l'a capo finale
    }

    printf("%s\n", s);
    return 0;
}`,
prove: ['sotto il marmo dorme', 'sola', 'a b c', 'chi cerca trova'],
regola: [/char\s+s\s*\[\s*200\s*\]/, 'Lavora dentro l’array s che c’era già.'],
sol: P`
#include <string.h>

// ribalta le lettere dall'indirizzo i all'indirizzo j, compresi
void ribalta(char *i, char *j) {
    while (i < j) {
        char t = *i;
        *i = *j;
        *j = t;
        i++;
        j--;
    }
}

int main(void) {
    char s[200];
    fgets(s, 200, stdin);       // legge una riga intera
    if (strchr(s, '\n') != NULL) {
        *strchr(s, '\n') = '\0'; // toglie l'a capo finale
    }
    int n = (int)strlen(s);
    ribalta(s, s + n - 1);
    char *inizio = s;
    for (char *p = s; p <= s + n; p++) {
        if (*p == ' ' || *p == '\0') {
            ribalta(inizio, p - 1);
            inizio = p + 1;
        }
    }
    printf("%s\n", s);
    return 0;
}`,
indizi: [R`Che cosa ottieni se ribalti **tutta** la riga, lettera per lettera? Le parole sono nell'ordine giusto, ma...`, R`...ognuna è scritta al contrario. E tu hai già una funzione che ribalta.`, R`Dopo aver ribaltato tutto, scorri la riga: ogni volta che trovi uno spazio, o lo zero finale, ribalta la parola appena finita.`, R`Tieni un puntatore @inizio@ alla prima lettera della parola corrente. L'ultima è quella prima dello spazio, @p - 1@.`],
spiega: R`Ribaltare due volte, una volta tutto e una volta a pezzi: nessuna memoria in più, nessun caso speciale. Le soluzioni migliori spesso nascono dal riusare due volte la stessa operazione semplice.` },
]});
