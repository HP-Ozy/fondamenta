TAPPE.push({
nome: 'Camino', tema: 'Alberi e grafi: seguire i collegamenti', colore: '#D3A184', trama: 'camino',
intro: R`Il magma sale per un camino che si ramifica in filoni, si ricongiunge, trova strade chiuse. È una rete. Anche le strade, gli amici, i siti web e i pezzi di un programma sono reti.

In informatica una rete si chiama **grafo**: dei nodi, e dei collegamenti tra nodi. Un albero è un grafo senza giri. Chi sa percorrerli bene ha in mano metà dei problemi del mondo reale.`,
zona: 5, comandi: R`la strada da seguire in una rete, senza provarle tutte`,
macchina: R`Un grafo può avere miliardi di strade possibili, e provarle tutte non finirebbe mai. I metodi di questo strato toccano ogni nodo poche volte, perché **segnano** dove sono già passati. Un bit di memoria per nodo ti risparmia un tempo infinito.`,
usa: {
  Argilla: R`esplorare un ramo è una funzione che richiama se stessa`,
  Gneiss: R`i nodi di un albero si creano con @malloc@`,
  Basalto: R`hai già esplorato un labirinto con una coda`,
  Diamante: R`si ragiona sul numero di nodi e di collegamenti`,
  Magma: R`per la rete al minor costo si parte ordinando i cavi`,
},
reperto: { titolo: 'Venti minuti al caffè', testo: R`Nel 1956 Edsger Dijkstra era ad Amsterdam a fare spese con la fidanzata. Stanchi, si sedettero a un caffè, e lui si chiese quale fosse la strada più breve tra due città. Trovò il metodo in una ventina di minuti, senza carta né penna. Disse poi che era stato un vantaggio: senza carta si è quasi costretti a evitare ogni complicazione evitabile. I navigatori usano ancora i discendenti di quell'idea.` },
es: [
{ tipo: 'enigma', titolo: 'Un albero in un array',
teoria: R`Un **heap** è un albero in cui ogni padre è più piccolo dei suoi figli. Il minimo, quindi, è sempre in cima. Gli altri non sono ordinati, e non serve che lo siano.

Non ha bisogno di puntatori, perché sta in un array. I figli della casella @i@ sono in @2i + 1@ e @2i + 2@, e il padre è in @(i - 1) / 2@.

Per aggiungere un elemento lo si mette in fondo, poi lo si fa **salire** finché il padre è più grande di lui.`,
testo: R`Nell'heap entra il numero 3. Che cosa scrive?`,
codice: M`
int v[6] = {2, 5, 4, 9, 6};
int i = 5;
v[i] = 3;
while (i > 0 && v[(i - 1) / 2] > v[i]) {
    int padre = (i - 1) / 2;
    int t = v[padre];
    v[padre] = v[i];
    v[i] = t;
    i = padre;
}
for (int k = 0; k < 6; k++) {
    printf("%d ", v[k]);
}
printf("\n");`,
indizi: [R`Il 3 parte dalla casella 5. Il suo padre è in (5 - 1) / 2 = 2, e vale 4.`],
spiega: R`Un albero di un milione di nodi è alto solo 20 livelli. Aggiungere costa al massimo 20 scambi.` },

{ tipo: 'scrivi', titolo: 'La coda con precedenza',
teoria: R`In un pronto soccorso non passa chi è arrivato prima, ma chi è più grave. È una **coda con precedenza**, e l'heap è il modo migliore di farla.

Per togliere il minimo: prendi quello in cima, porta al suo posto l'**ultimo**, e fallo **scendere**. A ogni passo lo scambi con il figlio più piccolo, finché tutti e due i figli sono più grandi di lui.`,
testo: R`In ingresso arrivano numeri. Uno positivo va aggiunto. Lo @0@ chiede di togliere il più piccolo e scriverlo, e @-1@ finisce. Non arriva mai uno 0 con la coda vuota. Scrivi @metti@ e @togli@.`,
...coppia(P`

int v[1000], n = 0;

void scambia(int i, int j) {
    int t = v[i];
    v[i] = v[j];
    v[j] = t;
}

void metti(int x) {
    «¦int i = n++;
    v[i] = x;
    while (i > 0 && v[(i - 1) / 2] > v[i]) {
        scambia(i, (i - 1) / 2);
        i = (i - 1) / 2;
    }»
}

int togli(void) {
    «¦int cima = v[0], i = 0;
    v[0] = v[--n];
    while (2 * i + 1 < n) {
        int f = 2 * i + 1;
        if (f + 1 < n && v[f + 1] < v[f]) {
            f++;
        }
        if (v[i] <= v[f]) {
            break;
        }
        scambia(i, f);
        i = f;
    }
    return cima;»
}

int main(void) {
    int x;
    while (scanf("%d", &x) == 1 && x != -1) {
        if (x == 0) {
            printf("%d\n", togli());
        } else {
            metti(x);
        }
    }
    return 0;
}`),
prove: ['5 3 8 0 0 1 0 0 -1', '7 0 -1', '2 2 2 0 0 0 -1', `${serie(500, i => 1000 - i * 2 + i % 3)} ${serie(500, () => 0)} -1`],
passi: 110000,
indizi: [R`@metti@ è l'enigma di prima, messo in una funzione. La posizione di partenza è @n@, che poi aumenta.`, R`In @togli@ scegli il figlio più piccolo, ma controlla che il secondo figlio **esista**.`, R`Fermati quando non ci sono figli, oppure quando il padre è già più piccolo del figlio scelto.`] },

{ tipo: 'ripara', titolo: 'Il controllo ingenuo',
teoria: R`In un albero di ricerca **tutto** il ramo sinistro è più piccolo del nodo, e tutto il destro è più grande. Non solo i figli: anche i nipoti e i pronipoti.

L'albero in ingresso è scritto così: prima il nodo, poi il ramo sinistro, poi il destro. Il valore @-1@ vuol dire «qui non c'è niente».`,
testo: R`Questa funzione dice se un albero è di ricerca, ma guarda solo i figli diretti. Con @10 5 -1 20 -1 -1 15 -1 -1@ risponde @si@, anche se il 20 sta a sinistra del 10. Correggila: ogni nodo deve sapere tra **quali confini** può stare.`,
...coppia(P`
#include <stdlib.h>

typedef struct Nodo {
    int v;
    struct Nodo *sx, *dx;
} Nodo;

Nodo *leggi(void) {
    int x;
    scanf("%d", &x);
    if (x == -1) {
        return NULL;
    }
    Nodo *r = malloc(sizeof(Nodo));
    r->v = x;
    r->sx = leggi();
    r->dx = leggi();
    return r;
}

«int valido(Nodo *r) {
    if (r == NULL) {
        return 1;
    }
    if (r->sx != NULL && r->sx->v >= r->v) {
        return 0;
    }
    if (r->dx != NULL && r->dx->v <= r->v) {
        return 0;
    }
    return valido(r->sx) && valido(r->dx);¦int valido(Nodo *r, int min, int max) {
    if (r == NULL) {
        return 1;
    }
    if (r->v <= min || r->v >= max) {
        return 0;
    }
    return valido(r->sx, min, r->v) && valido(r->dx, r->v, max);»
}

int main(void) {
    Nodo *r = leggi();
    printf("%s\n", valido(«r¦r, -1, 1000000») ? "si" : "no");
    return 0;
}`),
prove: ['10 5 -1 20 -1 -1 15 -1 -1', '10 5 2 -1 -1 7 -1 -1 15 -1 -1', '8 3 -1 -1 12 5 -1 -1 14 -1 -1', '4 -1 -1', '-1'],
indizi: [R`Aggiungi due parametri, @min@ e @max@. Un nodo è a posto se sta tra i due.`, R`Scendendo a sinistra cambia il massimo, che diventa il valore del nodo. Scendendo a destra cambia il minimo.`, R`I valori sono tutti positivi: si può partire da -1 e da un numero enorme.`] },

{ tipo: 'scrivi', titolo: 'L’albero delle lettere',
teoria: R`Un **trie** è un albero in cui ogni ramo è una lettera. Per trovare una parola si scende una lettera alla volta. Le parole che cominciano allo stesso modo condividono il pezzo iniziale di strada. È così che una tastiera ti propone le parole mentre scrivi.

Per creare nodi vuoti è comodo @calloc(1, sizeof(Nodo))@. È come @malloc@, ma mette a zero tutto quello che dà: contatori a 0 e puntatori a @NULL@.`,
testo: R`Leggi @n@ e @n@ parole di lettere minuscole, poi @q@ e @q@ inizi di parola. Per ogni inizio scrivi **quante** parole cominciano così. Parole e inizi hanno al massimo 19 lettere.`,
...coppia(P`
#include <stdlib.h>

typedef struct Nodo {
    struct Nodo *figli[26];
    int parole;    // quante parole passano di qui
} Nodo;

int main(void) {
    Nodo *radice = calloc(1, sizeof(Nodo));
    int n, q;
    char s[20];
    scanf("%d", &n);
    while (n-- > 0) {
        scanf("%19s", s);
        «¦Nodo *p = radice;
        for (int i = 0; s[i] != '\0'; i++) {
            int f = s[i] - 'a';
            if (p->figli[f] == NULL) {
                p->figli[f] = calloc(1, sizeof(Nodo));
            }
            p = p->figli[f];
            p->parole++;
        }»
    }
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%19s", s);
        «¦Nodo *p = radice;
        for (int i = 0; s[i] != '\0' && p != NULL; i++) {
            p = p->figli[s[i] - 'a'];
        }
        printf("%d\n", p == NULL ? 0 : p->parole);»
    }
    return 0;
}`),
prove: ['4\nmarmo mare malta sale\n4\nma mar sale z', '2\naa aa\n2\na aaa', `250\n${serie(250, i => 'abcdefghij'[i % 10] + 'klmno'[i % 5] + 'pqrstuvwxyz'[i % 11] + 'abc'[i % 3])}\n250\n${serie(250, i => 'abcdefghij'[i % 10] + 'klmno'[i % 5])}`],
passi: 30000,
indizi: [R`Per aggiungere: parti dalla radice e per ogni lettera scendi nel figlio giusto, creandolo se manca. Al passaggio aumenta il suo contatore.`, R`Per rispondere scendi nello stesso modo, ma senza creare. Se la strada finisce la risposta è 0.`] },

{ tipo: 'scrivi', titolo: 'Le sacche di magma',
teoria: R`Nel Basalto hai esplorato una mappa a cerchi, con una coda: è la visita **in ampiezza**. L'altro modo è andare fino in fondo a una strada e poi tornare indietro: la visita **in profondità**. Basta una funzione che richiama se stessa sui vicini.

La cosa da non dimenticare mai è **segnare** dove sei passato. Altrimenti giri in tondo per sempre.`,
testo: R`Leggi righe e colonne (al massimo 12) e la mappa, dove @#@ è magma e @.@ è roccia. Due caselle di magma fanno parte della stessa sacca se si toccano su un lato. Scrivi quante sacche ci sono e quanto è grande la più grande.`,
...coppia(P`

int righe, colonne;
char mappa[12][13];

// quante caselle di magma si raggiungono da qui; le cancella mentre passa
int riempi(int r, int c) {
    «¦if (r < 0 || c < 0 || r >= righe || c >= colonne || mappa[r][c] != '#') {
        return 0;
    }
    mappa[r][c] = '.';
    return 1 + riempi(r - 1, c) + riempi(r + 1, c) + riempi(r, c - 1) + riempi(r, c + 1);»
}

int main(void) {
    int sacche = 0, massima = 0;
    scanf("%d %d", &righe, &colonne);
    for (int r = 0; r < righe; r++) {
        scanf("%12s", mappa[r]);
    }
    for (int r = 0; r < righe; r++) {
        for (int c = 0; c < colonne; c++) {
            int grande = riempi(r, c);
            if (grande > 0) {
                sacche++;
            }
            if (grande > massima) {
                massima = grande;
            }
        }
    }
    printf("%d %d\n", sacche, massima);
    return 0;
}`),
prove: ['4 5\n##..#\n#...#\n..#..\n.###.', '1 1\n.', '1 1\n#', '3 3\n#.#\n.#.\n#.#', '3 4\n####\n#..#\n####'],
indizi: [R`Prima i casi in cui non c'è niente da fare: fuori dalla mappa, o casella che non è magma. Restituisci 0.`, R`Altrimenti cancella la casella, **prima** di visitare i vicini, e restituisci 1 più quello che trovano i quattro vicini.`] },

{ tipo: 'scrivi', titolo: 'Prima questo, poi quello',
teoria: R`Non puoi mettere il tetto prima dei muri. Quando certi lavori devono venire prima di altri, i lavori sono nodi e ogni vincolo è una **freccia**. Metterli in un ordine che rispetti tutte le frecce si chiama **ordinamento topologico**.

Il metodo: conta quante frecce **entrano** in ogni lavoro. Uno che ne ha zero si può fare subito. Quando l'hai fatto, le frecce che partono da lui spariscono, e forse liberano altri lavori. Se a un certo punto nessuno è libero c'è un giro, e il problema è impossibile.`,
testo: R`Leggi @n@ lavori (al massimo 50, numerati da 0) e @m@ vincoli @a b@, cioè «a prima di b». Scrivi un ordine valido, scegliendo ogni volta il lavoro libero con il numero più piccolo. Se non esiste scrivi solo @impossibile@.`,
...coppia(M`
int n, m, freccia[50][50] = {{0}}, entrano[50] = {0}, ordine[50];
scanf("%d %d", &n, &m);
for (int i = 0; i < m; i++) {
    int a, b;
    scanf("%d %d", &a, &b);
    if (!freccia[a][b]) {
        freccia[a][b] = 1;
        entrano[b]++;
    }
}
«¦int fatti = 0;
while (fatti < n) {
    int x = 0;
    while (x < n && entrano[x] != 0) {
        x++;
    }
    if (x == n) {
        printf("impossibile\n");
        return 0;
    }
    ordine[fatti++] = x;
    entrano[x] = -1;
    for (int b = 0; b < n; b++) {
        if (freccia[x][b]) {
            entrano[b]--;
        }
    }
}
for (int i = 0; i < n; i++) {
    printf("%d ", ordine[i]);
}
printf("\n");»`),
prove: ['4 3\n3 1\n1 0\n2 0', '3 3\n0 1\n1 2\n2 0', '3 0', '5 5\n4 0\n4 1\n0 2\n1 2\n2 3', '1 1\n0 0'],
indizi: [R`Ripeti @n@ volte: cerca il più piccolo con @entrano@ uguale a 0, mettilo in @ordine@ e togli le sue frecce.`, R`Un lavoro già fatto non deve essere scelto di nuovo. Metti il suo @entrano@ a -1.`, R`Non scrivere niente finché non sei sicuro di arrivare in fondo.`],
spiega: R`Lo fanno i programmi che compilano progetti con migliaia di file, e i fogli di calcolo quando aggiorni una casella. L'errore «riferimento circolare» è il tuo @impossibile@.` },

{ tipo: 'scrivi', titolo: 'La strada meno cara',
teoria: R`Se ogni strada ha un costo, la coda semplice non basta più. Il metodo di Dijkstra tiene per ogni nodo il costo migliore **trovato finora**, e ripete:

- scegli, tra i nodi non ancora chiusi, quello con il costo più basso
- **chiudilo**: nessuno potrà più migliorarlo, perché tutti gli altri partono già più cari
- guarda i suoi vicini, e se passando da lui costano meno aggiorna il loro costo

Funziona solo se nessun costo è negativo.`,
testo: R`Leggi @n@ città (al massimo 50, numerate da 0) e @m@ strade @a b costo@, percorribili nei due sensi. Scrivi il costo minimo per andare dalla città 0 alla città @n - 1@, oppure @irraggiungibile@.`,
...coppia(P`
#define MAI 1000000000

int main(void) {
    int n, m, strada[50][50], costo[50], chiuso[50] = {0};
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) {
        costo[i] = MAI;
        for (int j = 0; j < n; j++) {
            strada[i][j] = MAI;
        }
    }
    for (int i = 0; i < m; i++) {
        int a, b, c;
        scanf("%d %d %d", &a, &b, &c);
        if (c < strada[a][b]) {
            strada[a][b] = c;
            strada[b][a] = c;
        }
    }
    costo[0] = 0;
    «¦for (int giro = 0; giro < n; giro++) {
        int x = -1;
        for (int i = 0; i < n; i++) {
            if (!chiuso[i] && costo[i] < MAI && (x == -1 || costo[i] < costo[x])) {
                x = i;
            }
        }
        if (x == -1) {
            break;
        }
        chiuso[x] = 1;
        for (int i = 0; i < n; i++) {
            if (strada[x][i] < MAI && costo[x] + strada[x][i] < costo[i]) {
                costo[i] = costo[x] + strada[x][i];
            }
        }
    }»
    if (costo[n - 1] == MAI) {
        printf("irraggiungibile\n");
    } else {
        printf("%d\n", costo[n - 1]);
    }
    return 0;
}`),
prove: ['4 5\n0 1 1\n1 2 2\n0 2 9\n2 3 1\n0 3 10', '3 1\n0 1 5', '1 0', '5 6\n0 1 10\n0 2 3\n2 1 4\n1 3 2\n2 3 8\n3 4 1', '2 2\n0 1 7\n1 0 4'],
indizi: [R`Al massimo @n@ giri. In ognuno cerca il nodo aperto con il costo più basso. Se non ce n'è nessuno raggiungibile, fermati.`, R`Per ogni vicino @i@ del nodo scelto @x@: se @costo[x] + strada[x][i]@ è meno di @costo[i]@, aggiorna.`],
spiega: R`Per cercare ogni volta il più economico hai scorso tutti i nodi. Con una coda con precedenza il metodo regge reti con milioni di nodi.` },

{ tipo: 'enigma', titolo: 'Chi è il capo',
teoria: R`Spesso serve sapere solo se due cose sono **collegate**, non come. C'è una struttura minuscola per questo: ognuno indica un capo, e chi indica se stesso è il capo del gruppo.

- per sapere a che gruppo appartieni, segui i capi fino in cima
- per unire due gruppi, il capo di uno comincia a indicare il capo dell'altro`,
testo: R`Che cosa scrive? Disegna le frecce dopo ogni unione.`,
codice: P`

int capo[6] = {0, 1, 2, 3, 4, 5};

int trova(int x) {
    while (capo[x] != x) {
        x = capo[x];
    }
    return x;
}

void unisci(int a, int b) {
    capo[trova(a)] = trova(b);
}

int main(void) {
    unisci(0, 1);
    unisci(2, 3);
    unisci(0, 2);
    unisci(4, 5);
    printf("%d\n", trova(0));
    printf("%d\n", trova(4));
    printf("%d\n", trova(1) == trova(2));
    printf("%d\n", trova(3) == trova(5));
    return 0;
}`,
indizi: [R`@unisci(0, 2)@ non cambia la freccia dello 0. Cambia quella del suo capo, che è 1.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'La rete al minor costo',
testo: R`Devi collegare @n@ villaggi (al massimo 100, numerati da 0) in modo che da ognuno si possa raggiungere ogni altro, anche passando per villaggi intermedi. Conosci il costo di @m@ cavi possibili (al massimo 1000).

Leggi @n@, @m@ e i cavi @a b costo@. Scrivi il costo totale minimo, oppure @impossibile@ se i cavi non bastano a collegare tutti.

L'idea sembra troppo semplice per essere giusta, e invece lo è: prendi i cavi dal più economico, e scarta quelli che uniscono due villaggi **già collegati**.`,
...coppia(P`
#include <stdlib.h>

typedef struct {
    int a, b, costo;
} Cavo;

«¦int capo[100];

int trova(int x) {
    while (capo[x] != x) {
        x = capo[x];
    }
    return x;
}

int confronta(const void *p, const void *q) {
    const Cavo *x = p, *y = q;
    if (x->costo < y->costo) {
        return -1;
    }
    return x->costo > y->costo;
}

»int main(void) {
    int n, m;
    Cavo cavi[1000];
    scanf("%d %d", &n, &m);
    for (int i = 0; i < m; i++) {
        scanf("%d %d %d", &cavi[i].a, &cavi[i].b, &cavi[i].costo);
    }
    «¦for (int i = 0; i < n; i++) {
        capo[i] = i;
    }
    qsort(cavi, m, sizeof(Cavo), confronta);
    int totale = 0, gruppi = n;
    for (int i = 0; i < m; i++) {
        int x = trova(cavi[i].a), y = trova(cavi[i].b);
        if (x != y) {
            capo[x] = y;
            totale += cavi[i].costo;
            gruppi--;
        }
    }
    if (gruppi == 1) {
        printf("%d\n", totale);
    } else {
        printf("impossibile\n");
    }»
    return 0;
}`),
prove: ['4 5\n0 1 1\n1 2 2\n0 2 3\n2 3 4\n0 3 9', '3 1\n0 1 5', '1 0', '4 4\n0 1 7\n1 2 7\n2 3 7\n3 0 7', '6 9\n0 1 4\n0 2 1\n1 2 2\n1 3 5\n2 3 8\n3 4 3\n4 5 6\n3 5 7\n2 5 9'],
indizi: [R`I pezzi ci sono già tutti: @qsort@ con un confronto sul costo, e la struttura dei capi.`, R`All'inizio i gruppi sono @n@. Ogni cavo tenuto ne unisce due. Alla fine deve restarne uno.`],
spiega: R`Prendere sempre la scelta migliore del momento si chiama metodo **goloso**. Quasi sempre è un errore, e per questo va dimostrato caso per caso. Qui la dimostrazione esiste, e la pubblicò Joseph Kruskal nel 1956.` },
]});
