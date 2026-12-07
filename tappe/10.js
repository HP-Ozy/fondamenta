TAPPE.push({
nome: 'Basalto', tema: 'Liste, pile, alberi: organizzare per trovare', colore: '#7DB8AC', trama: 'basalto',
intro: R`Il basalto si raffredda in colonne regolari, e la sua forza sta in come è organizzato. Vale lo stesso per i dati: la **forma** in cui li disponi decide quanto è facile aggiungerli, toglierli e ritrovarli.

Qui costruisci le forme classiche dell'informatica, quelle che stanno dentro a ogni programma grande.`,
zona: 2, comandi: R`quanti passi servono per trovare un dato`,
macchina: R`La stessa ricerca può costare un milione di letture oppure venti: dipende dalla forma che dai ai dati. Nessun processore più veloce recupera quella differenza. C'è però un prezzo: i nodi di una lista sono sparsi nella memoria, e la cache aiuta meno che con un array.`,
usa: {
  Argilla: R`un albero si visita con funzioni che richiamano se stesse`,
  Marmo: R`le frecce tra i nodi sono puntatori`,
  Granito: R`un nodo è una struct`,
  Gneiss: R`ogni nodo nasce con @malloc@ e finisce con @free@`,
},
reperto: { titolo: 'Sedici anni per una ricerca', testo: R`La ricerca binaria sta in dieci righe. Eppure, racconta Donald Knuth, la prima versione fu pubblicata nel 1946 e la prima corretta per ogni lunghezza solo nel 1962. Nel 2006 si scoprì che anche la versione della libreria ufficiale di Java, usata da milioni di programmi, aveva un difetto: con array enormi la somma @inizio + fine@ superava il massimo di un intero. Era lì da circa nove anni.` },
es: [
{ tipo: 'scrivi', titolo: 'La catena',
teoria: R`Una **lista concatenata** è una catena di nodi sparsi nello heap. Ogni nodo contiene un valore e l'indirizzo del nodo dopo. L'ultimo punta a @NULL@.

@@@
typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;

testa -> [ 7 | * ] -> [ 3 | * ] -> [ 9 | NULL ]
@@@

Per visitarla si parte dalla testa e si salta da un nodo all'altro: @for (Nodo *p = testa; p != NULL; p = p->dopo)@.

Aggiungere in cima è velocissimo: il nuovo nodo punta alla vecchia testa e diventa la nuova testa. Non si sposta niente.`,
testo: R`Scrivi @in_cima@: crea un nodo con il valore dato, lo aggancia davanti alla lista e restituisce la nuova testa. Il resto del programma legge numeri e li scrive: usciranno al contrario.`,
codice: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;

Nodo *in_cima(Nodo *testa, int x) {

}

int main(void) {
    Nodo *testa = NULL;
    int x;
    while (scanf("%d", &x) == 1) {
        testa = in_cima(testa, x);
    }
    for (Nodo *p = testa; p != NULL; p = p->dopo) {
        printf("%d ", p->valore);
    }
    printf("\n");
    return 0;
}`,
prove: ['9 3 7', '1', '1 2 3 4 5 6'],
sol: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;

Nodo *in_cima(Nodo *testa, int x) {
    Nodo *n = malloc(sizeof(Nodo));
    n->valore = x;
    n->dopo = testa;
    return n;
}

int main(void) {
    Nodo *testa = NULL;
    int x;
    while (scanf("%d", &x) == 1) {
        testa = in_cima(testa, x);
    }
    for (Nodo *p = testa; p != NULL; p = p->dopo) {
        printf("%d ", p->valore);
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Quattro righe: chiedi memoria per un @Nodo@, riempi @valore@, riempi @dopo@, restituisci il nuovo nodo.`, R`A che cosa deve puntare @dopo@ del nuovo nodo? A quella che fino a un attimo fa era la testa.`],
spiega: R`Guardala in **Passo passo**: nel riquadro dello heap si vedono i nodi e le frecce. Questo programma non libera la memoria, di proposito: è il compito del prossimo esercizio.` },

{ tipo: 'ripara', titolo: 'Segare il ramo',
testo: R`Per distruggere una lista bisogna liberare i nodi uno per uno. Questa funzione però libera un nodo e **poi** gli chiede dove sta il prossimo. Correggila.`,
codice: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;

void distruggi(Nodo *testa) {
    while (testa != NULL) {
        free(testa);
        testa = testa->dopo;
    }
}

int main(void) {
    Nodo *testa = NULL;
    int x, n = 0;
    while (scanf("%d", &x) == 1) {
        Nodo *nuovo = malloc(sizeof(Nodo));
        nuovo->valore = x;
        nuovo->dopo = testa;
        testa = nuovo;
        n++;
    }
    distruggi(testa);
    printf("liberati %d nodi\n", n);
    return 0;
}`,
prove: ['1 2 3', '5', ''],
pulita: true,
sol: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;

void distruggi(Nodo *testa) {
    while (testa != NULL) {
        Nodo *prossimo = testa->dopo;
        free(testa);
        testa = prossimo;
    }
}

int main(void) {
    Nodo *testa = NULL;
    int x, n = 0;
    while (scanf("%d", &x) == 1) {
        Nodo *nuovo = malloc(sizeof(Nodo));
        nuovo->valore = x;
        nuovo->dopo = testa;
        testa = nuovo;
        n++;
    }
    distruggi(testa);
    printf("liberati %d nodi\n", n);
    return 0;
}`,
indizi: [R`Salva l'indirizzo del prossimo nodo in una variabile **prima** di liberare quello corrente.`] },

{ tipo: 'enigma', titolo: 'Chirurgia di una lista',
testo: R`Disegna i nodi e le frecce, poi segui le modifiche una per una. Che cosa scrive?`,
codice: P`

typedef struct Nodo {
    char lettera;
    struct Nodo *dopo;
} Nodo;

int main(void) {
    Nodo d = {'O', NULL};
    Nodo c = {'T', &d};
    Nodo b = {'X', &c};
    Nodo a = {'R', &b};
    Nodo e = {'E', &c};
    a.dopo = &e;
    c.dopo->lettera = 'I';
    Nodo *testa = &a;
    while (testa != NULL) {
        printf("%c", testa->lettera);
        testa = testa->dopo;
    }
    printf("\n");
    return 0;
}`,
indizi: [R`All'inizio la catena è R → X → T → O. Dopo @a.dopo = &e@ il nodo X è ancora in memoria, ma nessuno lo raggiunge più.`, R`@c.dopo->lettera@ è la lettera del nodo che viene dopo T.`],
spiega: R`Per sostituire un pezzo a metà lista è bastato cambiare una freccia. In un array avresti dovuto spostare caselle. In compenso in una lista non puoi saltare direttamente al centesimo elemento.` },

{ tipo: 'scrivi', titolo: 'La pila di piatti',
teoria: R`Una **pila** (stack) ha una regola sola: l'ultimo che entra è il primo che esce, come con i piatti. Basta un array e un contatore:

- mettere: @pila[n++] = x;@ scrive in posizione @n@, poi aumenta @n@
- togliere: @x = pila[--n];@ diminuisce @n@, poi legge

È la stessa struttura con cui la macchina tiene in ordine le chiamate alle funzioni.`,
testo: R`Leggi una riga con parentesi tonde, quadre e graffe, anche mescolate ad altro testo. Scrivi @bilanciata@ se ogni parentesi si chiude nel modo giusto, altrimenti @errore@. @([)]@ è un errore, @{[()]}@ va bene.

Ogni compilatore comincia facendo questo controllo.`,
codice: M`
char pila[200];
int n = 0, c, ok = 1;
while ((c = getchar()) != EOF && c != '\n') {

}
`,
prove: ['int main(void) { v[0] = (1 + 2); }', '([)]', '((', '{[()]}', ')', 'niente parentesi'],
sol: M`
char pila[200];
int n = 0, c, ok = 1;
while ((c = getchar()) != EOF && c != '\n') {
    if (c == '(' || c == '[' || c == '{') {
        pila[n++] = c;
    } else if (c == ')' || c == ']' || c == '}') {
        char attesa = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (n == 0 || pila[--n] != attesa) {
            ok = 0;
            break;
        }
    }
}
if (ok && n == 0) {
    printf("bilanciata\n");
} else {
    printf("errore\n");
}`,
indizi: [R`Quando una parentesi si apre, mettila sulla pila. Quando una si chiude, deve corrispondere all'ultima che era stata aperta, cioè a quella in cima.`, R`Ci sono tre modi di sbagliare: si chiude quella sbagliata, si chiude quando la pila è vuota, alla fine resta qualcosa sulla pila.`, R`Controlla che @n@ non sia 0 **prima** di togliere, o leggerai fuori dall'array.`],
spiega: R`Nella soluzione torna la scorciatoia dell'Argilla, @condizione ? a : b@, usata due volte di fila: serve a scegliere tra tre parentesi.` },

{ tipo: 'scrivi', titolo: 'La fila circolare',
teoria: R`In una **coda** il primo che entra è il primo che esce, come allo sportello. Con un array c'è un problema: servendo dalla testa, lo spazio libero si accumula davanti.

La soluzione è piegare l'array ad anello. Dopo l'ultima casella si torna alla prima, e il resto della divisione lo fa da solo: @(i + 1) % DIM@.

Tastiere, schede audio e reti si scambiano i dati con code circolari.`,
testo: R`La coda ha **4 posti**. Leggi numeri: uno positivo entra in fondo (se è piena scrivi @piena@), uno 0 fa uscire il primo e lo scrive (se è vuota scrivi @vuota@).`,
codice: P`
#define DIM 4

int main(void) {
    int coda[DIM], primo = 0, n = 0, x;
    while (scanf("%d", &x) == 1) {

    }
    return 0;
}`,
prove: ['1 2 3 0 0 4 5 6 0 0 0 0', '0', '1 2 3 4 5 0 6 0 0 0 0 0', '1 0 2 0 3 0 4 0 5 0 6 0'],
sol: P`
#define DIM 4

int main(void) {
    int coda[DIM], primo = 0, n = 0, x;
    while (scanf("%d", &x) == 1) {
        if (x > 0) {
            if (n == DIM) {
                printf("piena\n");
            } else {
                coda[(primo + n) % DIM] = x;
                n++;
            }
        } else if (n == 0) {
            printf("vuota\n");
        } else {
            printf("%d\n", coda[primo]);
            primo = (primo + 1) % DIM;
            n--;
        }
    }
    return 0;
}`,
indizi: [R`@primo@ è la posizione di chi esce, @n@ è quanti sono in coda. Dove va messo il nuovo arrivato?`, R`Il primo posto libero è @(primo + n) % DIM@.`] },

{ tipo: 'scrivi', titolo: 'Tagliare a metà',
teoria: R`Se i dati sono **in ordine**, cercare diventa velocissimo. Guarda l'elemento in mezzo: se è troppo grande, butta via tutta la metà destra; se è troppo piccolo, butta via la sinistra. Ripeti.

È la **ricerca binaria**. È come cercare una parola nel dizionario aprendolo a metà.`,
testo: R`Leggi @n@, poi @n@ numeri già in ordine crescente, poi un numero da cercare. Scrivi la posizione dove si trova, oppure -1. Dopo, a capo, scrivi **quanti elementi hai guardato**.

Per avere gli stessi conteggi: tieni due indici @a@ e @b@, estremi compresi, e guarda sempre @m = a + (b - a) / 2@.`,
codice: M`
int n, v[1000], x;
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}
scanf("%d", &x);
int a = 0, b = n - 1;
`,
prove: ['7\n1 3 5 7 9 11 13\n11', '7\n1 3 5 7 9 11 13\n7', '5\n2 4 6 8 10\n5', '1\n4\n4', '16\n1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16\n16'],
sol: M`
int n, v[1000], x;
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}
scanf("%d", &x);
int a = 0, b = n - 1;
int dove = -1, guardati = 0;
while (a <= b) {
    int m = a + (b - a) / 2;
    guardati++;
    if (v[m] == x) {
        dove = m;
        break;
    }
    if (v[m] < x) {
        a = m + 1;
    } else {
        b = m - 1;
    }
}
printf("%d\n%d\n", dove, guardati);`,
indizi: [R`Il ciclo continua finché tra @a@ e @b@ resta qualcosa: @a <= b@.`, R`Se @v[m]@ è troppo piccolo, il numero può stare solo dopo: @a = m + 1@. Altrimenti @b = m - 1@.`, R`Se dimentichi il @+ 1@ o il @- 1@, quando restano due elementi il ciclo può non finire mai.`],
spiega: R`La formula @a + (b - a) / 2@ invece di @(a + b) / 2@ evita proprio il difetto scoperto nel 2006: con indici enormi la somma non starebbe in un @int@.` },

{ tipo: 'enigma', titolo: 'Il prezzo della ricerca',
testo: R`Un archivio ordinato ha un milione di schede (1 000 000). Ogni volta la ricerca binaria dimezza quelle rimaste. Questo programma conta quanti dimezzamenti servono per arrivare a zero. Che cosa scrive?

Puoi farlo a mano, o ragionare: 2 moltiplicato per se stesso 10 volte fa circa mille.`,
codice: M`
int schede = 1000000, passi = 0;
while (schede > 0) {
    schede /= 2;
    passi++;
}
printf("%d\n", passi);`,
indizi: [R`Dieci dimezzamenti dividono per 1024. Dopo venti, da un milione...`, R`Mille volte mille fa un milione, e 2 alla 20 è un po' più di un milione. L'ultimo passo porta da 1 a 0.`],
spiega: R`Venti sguardi invece di un milione. Se le schede fossero un miliardo ne servirebbero trenta. Si dice che la ricerca lineare costa **n** e quella binaria costa **log n**: è il modo in cui si confrontano gli algoritmi.` },

{ tipo: 'scrivi', titolo: 'L’albero',
teoria: R`Un **albero binario di ricerca** unisce i vantaggi: si aggiunge facilmente come in una lista e si cerca in fretta come nella ricerca binaria. Ogni nodo ha due figli. A sinistra stanno tutti i valori più piccoli, a destra quelli più grandi.

@@@
        50
       /  \
     30    70
    /  \     \
  10    40    90
@@@

Ogni ramo è a sua volta un albero, quindi la ricorsione è la lingua naturale. Per scrivere tutto **in ordine**: prima il ramo sinistro, poi il nodo, poi il ramo destro.`,
testo: R`Completa @inserisci@ e @scrivi@. I doppioni vanno ignorati.`,
codice: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *sx, *dx;
} Nodo;

// aggiunge x all'albero e restituisce la radice
Nodo *inserisci(Nodo *r, int x) {
    if (r == NULL) {
        Nodo *n = malloc(sizeof(Nodo));
        n->valore = x;
        n->sx = NULL;
        n->dx = NULL;
        return n;
    }

    return r;
}

// scrive tutti i valori in ordine crescente
void scrivi(Nodo *r) {

}

void distruggi(Nodo *r) {
    if (r != NULL) {
        distruggi(r->sx);
        distruggi(r->dx);
        free(r);
    }
}

int main(void) {
    Nodo *radice = NULL;
    int x;
    while (scanf("%d", &x) == 1) {
        radice = inserisci(radice, x);
    }
    scrivi(radice);
    printf("\n");
    distruggi(radice);
    return 0;
}`,
prove: ['50 30 70 10 40 90', '5', '3 1 2 3 1 2', '9 8 7 6 5 4'],
pulita: true,
sol: P`
#include <stdlib.h>

typedef struct Nodo {
    int valore;
    struct Nodo *sx, *dx;
} Nodo;

// aggiunge x all'albero e restituisce la radice
Nodo *inserisci(Nodo *r, int x) {
    if (r == NULL) {
        Nodo *n = malloc(sizeof(Nodo));
        n->valore = x;
        n->sx = NULL;
        n->dx = NULL;
        return n;
    }
    if (x < r->valore) {
        r->sx = inserisci(r->sx, x);
    } else if (x > r->valore) {
        r->dx = inserisci(r->dx, x);
    }
    return r;
}

// scrive tutti i valori in ordine crescente
void scrivi(Nodo *r) {
    if (r == NULL) {
        return;
    }
    scrivi(r->sx);
    printf("%d ", r->valore);
    scrivi(r->dx);
}

void distruggi(Nodo *r) {
    if (r != NULL) {
        distruggi(r->sx);
        distruggi(r->dx);
        free(r);
    }
}

int main(void) {
    Nodo *radice = NULL;
    int x;
    while (scanf("%d", &x) == 1) {
        radice = inserisci(radice, x);
    }
    scrivi(radice);
    printf("\n");
    distruggi(radice);
    return 0;
}`,
indizi: [R`Se @x@ è minore del valore del nodo, va inserito nel ramo sinistro, che è un albero anche lui: @r->sx = inserisci(r->sx, x);@`, R`In @scrivi@ il caso base è l'albero vuoto: se @r@ è @NULL@ non c'è niente da fare.`],
spiega: R`Hai ordinato dei numeri senza mai scambiarne due. Se però arrivano già in ordine, come nell'ultima prova, l'albero diventa una lunga catena e perde il suo vantaggio. Le versioni usate nei sistemi veri si riequilibrano da sole.` },

{ tipo: 'ordina', titolo: 'Invertire le frecce',
teoria: R`Un classico assoluto: rovesciare una lista concatenata senza creare nodi nuovi, solo girando le frecce. Si cammina tenendo tre puntatori: quello appena fatto, quello su cui si sta, e quello che viene dopo.`,
testo: R`Ricostruisci la funzione @inverti@ e il programma che la usa. C'è **un intruso**.`,
sol: P`
typedef struct Nodo {
    int valore;
    struct Nodo *dopo;
} Nodo;
Nodo *inverti(Nodo *qui) {
    Nodo *prima = NULL;
    while (qui != NULL) {
        Nodo *poi = qui->dopo;
        qui->dopo = prima;
        prima = qui;
        qui = poi;
    }
    return prima;
}
int main(void) {
    Nodo c = {3, NULL}, b = {2, &c}, a = {1, &b};
    for (Nodo *p = inverti(&a); p != NULL; p = p->dopo) {
        printf("%d ", p->valore);
    }
    return 0;
}`,
intrusi: ['qui = qui->dopo;'],
indizi: [R`Prima di girare la freccia di @qui@ devi salvare dove portava, o perdi il resto della lista.`, R`Nel ciclo: salva il prossimo, gira la freccia, poi fai avanzare prima @prima@ e poi @qui@.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Il labirinto',
teoria: R`Come si trova la strada **più corta**? Immagina di versare acqua all'ingresso. Al primo istante bagna le caselle vicine, al secondo le vicine delle vicine. Il momento in cui l'acqua tocca l'uscita è la distanza minima.

Per simularla serve una **coda**: prendi la prima casella, guarda le quattro vicine, e metti in fondo alla coda quelle libere e ancora asciutte, segnando la loro distanza. Si chiama **visita in ampiezza**. I navigatori che calcolavano i percorsi partivano da questa idea.`,
testo: R`Leggi righe e colonne (al massimo 20 × 20), poi la mappa: @#@ muro, @.@ passaggio, @S@ partenza, @U@ uscita. Scrivi il minimo numero di passi da S a U, muovendoti in orizzontale e in verticale, oppure @nessuna via@.`,
codice: P`

int main(void) {
    int righe, colonne;
    char mappa[20][21];
    int dist[20][20];      // -1 = casella ancora asciutta
    scanf("%d %d", &righe, &colonne);
    for (int r = 0; r < righe; r++) {
        scanf("%20s", mappa[r]);
    }

    return 0;
}`,
prove: ['3 4\nS..#\n.#..\n...U', '3 3\nS#U\n.#.\n...', '2 3\nS#U\n.#.', '1 2\nSU', '6 8\nS.#.....\n..#.###.\n#...#...\n.####.#.\n......#.\n.####.#U'],
sol: P`

int main(void) {
    int righe, colonne;
    char mappa[20][21];
    int dist[20][20];      // -1 = casella ancora asciutta
    scanf("%d %d", &righe, &colonne);
    for (int r = 0; r < righe; r++) {
        scanf("%20s", mappa[r]);
    }
    int coda[400], primo = 0, ultimo = 0, risposta = -1;
    for (int r = 0; r < righe; r++) {
        for (int c = 0; c < colonne; c++) {
            dist[r][c] = -1;
            if (mappa[r][c] == 'S') {
                dist[r][c] = 0;
                coda[ultimo++] = r * colonne + c;
            }
        }
    }
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    while (primo < ultimo) {
        int r = coda[primo] / colonne;
        int c = coda[primo] % colonne;
        primo++;
        if (mappa[r][c] == 'U') {
            risposta = dist[r][c];
            break;
        }
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nr >= righe || nc < 0 || nc >= colonne) {
                continue;
            }
            if (mappa[nr][nc] == '#' || dist[nr][nc] != -1) {
                continue;
            }
            dist[nr][nc] = dist[r][c] + 1;
            coda[ultimo++] = nr * colonne + nc;
        }
    }
    if (risposta == -1) {
        printf("nessuna via\n");
    } else {
        printf("%d\n", risposta);
    }
    return 0;
}`,
indizi: [R`Comincia riempiendo @dist@ di -1 e cercando la S. La sua distanza è 0, ed è la prima in coda.`, R`Una casella in coda si può rappresentare con un solo numero: @r * colonne + c@. Per tornare indietro usa @/@ e @%@.`, R`I quattro vicini si scrivono bene con due piccoli array: @dr = {-1, 1, 0, 0}@ e @dc = {0, 0, -1, 1}@.`, R`Prima di entrare in una casella controlla, in quest'ordine: è dentro la mappa? non è un muro? è ancora asciutta?`],
spiega: R`Coda, griglia, divisione con resto, confini controllati: hai usato quasi tutti gli strati che hai attraversato. Qui finisce la zona della memoria. Sotto cominciano i pezzi della macchina.` },
]});
