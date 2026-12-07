TAPPE.push({
nome: 'Granato', tema: 'Hash: trovare al primo colpo', colore: '#E9A0A4', trama: 'granato',
intro: R`Il granato cresce nel mantello in cristalli dalle molte facce regolari. Immagina di dare a ogni dato la sua faccia: per ritrovarlo non cercheresti, andresti **dritto lì**.

È quello che fa una **tabella hash**. Un calcolo trasforma il dato nel numero di una casella. È una delle idee più usate in assoluto: i dizionari di Python, gli indici, le cache e i compilatori ci lavorano sopra.`,
zona: 5, comandi: R`l'indirizzo dove andrà un dato, calcolandolo dal dato stesso`,
macchina: R`Saltare a un indirizzo qualsiasi costa un solo accesso alla memoria, quanto siano grandi i dati non importa. La tabella hash sfrutta proprio questo: scambia un po' di memoria, lasciando caselle vuote, con moltissimo tempo.`,
usa: {
  Calcare: R`l'impronta di una parola si calcola lettera per lettera`,
  Marmo: R`per togliere un nodo si lavora con un puntatore a puntatore`,
  Gabbro: R`l'impronta gira come un contachilometri, e va bene così`,
  Basalto: R`quando due dati finiscono nella stessa casella, si mettono in lista`,
  Diamante: R`si passa da O(n) a O(1) per ogni ricerca`,
},
reperto: { titolo: 'La nota di Luhn', testo: R`Nel gennaio 1953 Hans Peter Luhn, un ingegnere dell'IBM che prima si era occupato di tessuti, scrisse una nota interna. Proponeva di mettere le informazioni in cassetti numerati, calcolando il numero del cassetto dall'informazione stessa. Il nome arrivò dopo: in inglese «to hash» vuol dire tritare. È sua anche la formula con cui, per decenni, si è controllato se un numero di carta di credito era stato copiato bene.` },
es: [
{ tipo: 'enigma', titolo: 'L’impronta',
teoria: R`Una **funzione hash** prende un dato e restituisce un numero piccolo, la sua impronta. Deve avere due qualità:

- lo stesso dato dà **sempre** la stessa impronta
- dati diversi si spargono il più possibile

Per una parola si fa così: si parte da 0 e per ogni lettera si moltiplica e si aggiunge. Alla fine il resto della divisione per il numero di caselle dice dove andare. Moltiplicare serve perché conti anche l'**ordine** delle lettere.`,
testo: R`Qui la lettera «a» vale 0, «b» vale 1, e così via. Che cosa scrive?`,
codice: P`

int impronta(const char *s) {
    int h = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        h = (h * 2 + (s[i] - 'a')) % 10;
    }
    return h;
}

int main(void) {
    printf("%d\n", impronta("ab"));
    printf("%d\n", impronta("ba"));
    printf("%d\n", impronta("cg"));
    printf("%d\n", impronta("a"));
    return 0;
}`,
indizi: [R`Per «cg»: dopo la «c» @h@ vale 2. Poi 2 × 2 + 6 fa 10, e il resto diviso 10...`],
spiega: R`«cg» e «a» hanno la stessa impronta. Si chiama **collisione**, e non si può evitare: le parole possibili sono infinite e le caselle no. Una buona tabella non le impedisce, le gestisce.` },

{ tipo: 'enigma', titolo: 'Due nello stesso posto',
teoria: R`Primo modo di gestire una collisione: se la casella è occupata, prova quella **dopo**, e poi quella dopo ancora. Arrivati in fondo si ricomincia da capo.

Per cercare si fa la stessa strada: si parte dall'impronta e si va avanti finché si trova il dato, oppure una casella **vuota**. La casella vuota dice «se ci fosse, l'avresti già incontrato».`,
testo: R`La tabella ha 7 caselle e -1 vuol dire vuota. Che cosa scrive?`,
codice: M`
int tab[7], dati[4] = {10, 3, 17, 5};
for (int i = 0; i < 7; i++) {
    tab[i] = -1;
}
for (int i = 0; i < 4; i++) {
    int p = dati[i] % 7;
    while (tab[p] != -1) {
        p = (p + 1) % 7;
    }
    tab[p] = dati[i];
}
for (int i = 0; i < 7; i++) {
    printf("%d ", tab[i]);
}
printf("\n");`,
indizi: [R`10, 3 e 17 danno tutti resto 3. Il primo prende la casella 3, gli altri scivolano avanti.`, R`Il 5 vorrebbe la casella 5, ma chi c'è già?`],
spiega: R`Il 5 è stato spinto fuori da un numero che non c'entrava niente. Quando la tabella si riempie questi ingorghi crescono in fretta. Per questo si tiene sempre almeno un terzo delle caselle libero.` },

{ tipo: 'scrivi', titolo: 'Già visto?',
testo: R`Leggi @n@ (fino a 1000) e poi @n@ numeri, da 0 a un miliardo. Scrivi quanti sono **diversi** tra loro. Confrontare ogni numero con tutti i precedenti supera il limite: usa la tabella, che è già pronta e vuota.`,
...coppia(M`
int n, x, diversi = 0;
int tab[2003];
for (int i = 0; i < 2003; i++) {
    tab[i] = -1;
}
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &x);
    «¦int p = x % 2003;
    while (tab[p] != -1 && tab[p] != x) {
        p = (p + 1) % 2003;
    }
    if (tab[p] == -1) {
        tab[p] = x;
        diversi++;
    }»
}
printf("%d\n", diversi);`),
prove: ['6\n4 7 4 1 7 4', '1\n0', '4\n5 2008 4011 5', `900\n${serie(900, i => i * 7919 % 1000003)}`],
passi: 30000,
indizi: [R`Parti dalla casella @x % 2003@ e vai avanti finché la casella è occupata da un numero **diverso** da @x@.`, R`Quando ti fermi i casi sono due. Se la casella è vuota il numero è nuovo: mettilo e contalo. Altrimenti l'avevi già visto.`],
spiega: R`2003 è un numero primo. Non è un caso: con un primo i dati che hanno una regolarità, come i multipli di 10, si spargono meglio.` },

{ tipo: 'ripara', titolo: 'La casella svuotata',
teoria: R`Togliere un dato è più delicato che metterlo. Una casella vuota significa «qui la strada finisce». Se ne crei una in mezzo a una strada, chi veniva dopo **sparisce**, anche se è ancora nella tabella.

Il rimedio è lasciare un segno diverso: «qui c'era qualcuno, continua a cercare».`,
testo: R`I comandi sono @1 x@ (metti), @2 x@ (togli) e @3 x@ (cerca). Lo 0 finisce. Metti 3 e 14, che hanno la stessa impronta, poi togli 3 e cerca 14: il programma dice che non c'è. Correggilo.`,
...coppia(P`
#define VUOTA -1
#define TOLTA -2

// la casella dove si trova x, oppure -1
int trova(int tab[], int x) {
    int p = x % 11;
    while (tab[p] != VUOTA) {
        if (tab[p] == x) {
            return p;
        }
        p = (p + 1) % 11;
    }
    return -1;
}

int main(void) {
    int tab[11], comando, x;
    for (int i = 0; i < 11; i++) {
        tab[i] = VUOTA;
    }
    while (scanf("%d", &comando) == 1 && comando != 0) {
        scanf("%d", &x);
        int dove = trova(tab, x);
        if (comando == 1 && dove == -1) {
            int p = x % 11;
            while (tab[p] != VUOTA) {
                p = (p + 1) % 11;
            }
            tab[p] = x;
        } else if (comando == 2 && dove != -1) {
            tab[dove] = «VUOTA¦TOLTA»;
        } else if (comando == 3) {
            printf("%s\n", dove == -1 ? "no" : "si");
        }
    }
    return 0;
}`),
prove: ['1 3 1 14 2 3 3 14 0', '1 5 3 5 2 5 3 5 0', '1 1 1 12 1 23 2 12 3 23 3 1 3 12 0', '3 7 0'],
indizi: [R`Segui la ricerca del 14 dopo aver tolto il 3: da quale casella parte, e che cosa ci trova?`, R`In cima al programma c'è un nome che nessuno usa.`] },

{ tipo: 'scrivi', titolo: 'Le stesse lettere',
teoria: R`A volte l'impronta è perfetta e non ci sono collisioni. Le lettere minuscole sono 26: un array di 26 contatori, con posizione @lettera - 'a'@, è la tabella hash più semplice del mondo.`,
testo: R`Leggi due parole di lettere minuscole, lunghe al massimo 999. Scrivi @si@ se una si ottiene mescolando le lettere dell'altra, altrimenti @no@.`,
...coppia(M`
char a[1000], b[1000];
scanf("%999s %999s", a, b);
«¦int conta[26] = {0}, diverse = 0;
for (int i = 0; a[i] != '\0'; i++) {
    conta[a[i] - 'a']++;
}
for (int i = 0; b[i] != '\0'; i++) {
    conta[b[i] - 'a']--;
}
for (int i = 0; i < 26; i++) {
    if (conta[i] != 0) {
        diverse = 1;
    }
}
printf("%s\n", diverse ? "no" : "si");»`),
prove: ['marmo ramom', 'marmo ramo', 'aab abb', 'x x', `${'abcde'.repeat(120)} ${'edcba'.repeat(120)}`],
passi: 8000,
indizi: [R`Conta le lettere della prima parola. Poi scorri la seconda e **scala** i contatori.`, R`Se alla fine sono tutti a zero, le lettere erano le stesse.`] },

{ tipo: 'scrivi', titolo: 'Il primo solitario',
testo: R`Leggi una parola di lettere minuscole, lunga al massimo 1999. Scrivi la prima lettera che compare **una volta sola**, oppure @-@ se non ce n'è nessuna.`,
...coppia(M`
char s[2000];
scanf("%1999s", s);
«¦int conta[26] = {0};
for (int i = 0; s[i] != '\0'; i++) {
    conta[s[i] - 'a']++;
}
char prima = '-';
for (int i = 0; s[i] != '\0' && prima == '-'; i++) {
    if (conta[s[i] - 'a'] == 1) {
        prima = s[i];
    }
}
printf("%c\n", prima);»`),
prove: ['sassofono', 'abab', 'z', 'aabbc', 'ab'.repeat(500) + 'c'],
passi: 12000,
indizi: [R`Una passata per contare e una per cercare. La seconda passata va fatta sulla **parola**, non sui contatori, perché conta l'ordine.`],
spiega: R`Due passate una dopo l'altra sono ancora O(n). Non c'è niente di male nel leggere i dati due volte.` },

{ tipo: 'scrivi', titolo: 'L’impronta che scorre',
teoria: R`Cercare una parola dentro un testo, lettera per lettera, può costare O(n × m). L'idea di Michael Rabin e Richard Karp: confrontare le **impronte**, e guardare le lettere solo quando sono uguali.

Il bello è che l'impronta della finestra seguente si ottiene da quella di adesso, senza rifarla. Si toglie il contributo della lettera che esce, si moltiplica per la base e si aggiunge quella che entra:

@@@
h = (h + MOD - s[i] * potenza % MOD) % MOD;
h = (h * 31 + s[i + m]) % MOD;
@@@

Qui @potenza@ è 31 moltiplicato per sé stesso @m - 1@ volte. Il @+ MOD@ serve a non scendere sotto zero.`,
testo: R`Leggi un testo e una parola, senza spazi. Scrivi quante volte la parola compare nel testo, anche sovrapposta a sé stessa. Le prime impronte sono già calcolate: scrivi il ciclo.`,
...coppia(P`
#include <string.h>
#define MOD 1000003

int main(void) {
    char s[2001], p[501];
    scanf("%2000s %500s", s, p);
    int n = (int)strlen(s), m = (int)strlen(p);
    if (m > n) {
        printf("0\n");
        return 0;
    }
    int cercata = 0, h = 0, potenza = 1, quante = 0;
    for (int i = 0; i < m; i++) {
        cercata = (cercata * 31 + p[i]) % MOD;
        h = (h * 31 + s[i]) % MOD;
        if (i > 0) {
            potenza = potenza * 31 % MOD;
        }
    }
    «¦for (int i = 0; i + m <= n; i++) {
        if (h == cercata) {
            int k = 0;
            while (k < m && s[i + k] == p[k]) {
                k++;
            }
            if (k == m) {
                quante++;
            }
        }
        if (i + m < n) {
            h = (h + MOD - s[i] * potenza % MOD) % MOD;
            h = (h * 31 + s[i + m]) % MOD;
        }
    }»
    printf("%d\n", quante);
    return 0;
}`),
prove: ['banana ana', 'abc abcd', 'aaaa a', 'granatogranito gran', `${'a'.repeat(1500)} ${'a'.repeat(299)}b`],
passi: 20000,
indizi: [R`Il ciclo va da @i = 0@ finché @i + m <= n@. A ogni giro: confronta le impronte, poi fai scorrere.`, R`Impronte uguali non garantiscono parole uguali: controlla le lettere prima di contare.`, R`All'ultimo giro non entra nessuna lettera nuova. Fai scorrere solo se @i + m < n@.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Il dizionario',
teoria: R`Secondo modo di gestire le collisioni: ogni casella è la testa di una **lista concatenata**, e chi ha la stessa impronta si accoda lì. Togliere diventa facile, e la tabella non si riempie mai.

Se le caselle sono tante quanto i dati, in media ogni lista ha un elemento solo.`,
testo: R`Costruisci un dizionario da parole a numeri. Le parole hanno al massimo 19 lettere. I comandi sono:

- @metti parola numero@: aggiunge, oppure cambia il numero se la parola c'è già
- @leggi parola@: scrive il numero, oppure @assente@
- @togli parola@: la cancella, se c'è
- @fine@: scrive quante parole restano

Alla fine tutta la memoria va restituita. Una lista sola, senza tabella, supera il limite di passi.`,
...coppia(P`
#include <stdlib.h>
#include <string.h>
#define CASELLE 211

typedef struct Nodo {
    char parola[20];
    int numero;
    struct Nodo *dopo;
} Nodo;

int impronta(const char *s) {
    unsigned int h = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        h = h * 31 + s[i];
    }
    return h % CASELLE;
}

int main(void) {
    Nodo *tab[CASELLE] = {NULL};
    char comando[20], parola[20];
    int quante = 0;
    while (scanf("%19s", comando) == 1 && strcmp(comando, "fine") != 0) {
        scanf("%19s", parola);
        «¦Nodo **p = &tab[impronta(parola)];
        while (*p != NULL && strcmp((*p)->parola, parola) != 0) {
            p = &(*p)->dopo;
        }
        if (strcmp(comando, "metti") == 0) {
            if (*p == NULL) {
                *p = malloc(sizeof(Nodo));
                strcpy((*p)->parola, parola);
                (*p)->dopo = NULL;
                quante++;
            }
            scanf("%d", &(*p)->numero);
        } else if (strcmp(comando, "leggi") == 0) {
            if (*p == NULL) {
                printf("assente\n");
            } else {
                printf("%d\n", (*p)->numero);
            }
        } else if (*p != NULL) {
            Nodo *via = *p;
            *p = via->dopo;
            free(via);
            quante--;
        }»
    }
    printf("%d\n", quante);
    «¦for (int i = 0; i < CASELLE; i++) {
        while (tab[i] != NULL) {
            Nodo *via = tab[i];
            tab[i] = via->dopo;
            free(via);
        }
    }
    »return 0;
}`),
prove: ['metti rame 29 metti ferro 26 leggi rame leggi oro fine', 'metti a 1 metti a 2 leggi a togli a leggi a togli a fine', 'fine', 'metti sale 5 metti pepe 6 togli sale leggi pepe leggi sale metti sale 7 leggi sale fine', `${serie(400, i => `metti k${i} ${i}`)} ${serie(400, i => `leggi k${i}`)} ${serie(200, i => `togli k${i * 2}`)} fine`],
passi: 60000, pulita: true,
indizi: [R`Prima trova la casella e cerca la parola nella sua lista. Ti serve in tutti e tre i comandi: falla una volta sola, in cima.`, R`Se cerchi con un puntatore a puntatore, @Nodo **p@, alla fine @*p@ è il nodo trovato oppure il @NULL@ in fondo. In tutti e due i casi sai già dove attaccare o staccare.`, R`Per togliere: salva il nodo, fai puntare @*p@ a quello dopo, poi @free@.`],
spiega: R`Hai costruito il pezzo che sta dentro quasi ogni linguaggio moderno. In Python basta scrivere @d["rame"] = 29@, ma sotto succede questo.` },
]});
