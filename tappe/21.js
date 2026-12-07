TAPPE.push({
nome: 'Ossidiana', tema: 'Programmi che reggono', colore: '#A9B0C4', trama: 'ossidiana',
intro: R`L'ossidiana è vetro di vulcano. Per migliaia di anni, scheggiandola, ci si sono fatte lame affilatissime. Un **attrezzo** non è una pietra qualsiasi: ha un manico, un uso chiaro, e non si rompe al primo colpo.

Finora i tuoi programmi dovevano funzionare una volta, con dati corretti. Qui impari quello che distingue chi programma per mestiere: codice che si può provare, che resiste ai dati sbagliati e che altri possono usare senza leggerlo.`,
zona: 6, comandi: R`che cosa succede quando qualcosa va storto`,
macchina: R`Il processore non sa che cosa volevi fare. Se un programma continua dopo un errore, scrive valori sbagliati con la stessa velocità di quelli giusti, e il guasto si vede molto più avanti, lontano dalla causa. Fermarsi presto e dirlo chiaramente è l'unico modo per mantenere il controllo.`,
usa: {
  Marmo: R`i puntatori a funzione permettono di cambiare pezzo senza smontare il resto`,
  Granito: R`uno strumento è una struct con le funzioni che la usano`,
  Gneiss: R`chi prende memoria deve restituirla anche quando esce per un errore`,
  Magma: R`@qsort@ è già un esempio di attrezzo che accetta la tua regola`,
},
reperto: { titolo: 'Trentasette secondi', testo: R`Il 4 giugno 1996 partì per la prima volta il razzo Ariane 5. Dopo trentasette secondi i suoi computer di guida si arresero, e poco dopo il razzo si distrusse. Un pezzo di programma, ereditato dal razzo precedente, trasformava un numero grande in un intero di 16 bit. L'Ariane 5 era più veloce, il numero non ci stava, e nessuno aveva previsto quel caso. Il computer di riserva, con lo stesso programma, si era fermato un istante prima per lo stesso motivo. Il codice era stato provato a lungo, ma per un altro razzo.` },
es: [
{ tipo: 'enigma', titolo: 'L’ingresso che la smaschera',
teoria: R`Provare un programma non vuol dire vedere se funziona. Vuol dire cercare di **romperlo**. I punti buoni dove cercare sono i bordi: zero, uno, il massimo, il vuoto, i valori uguali, i negativi, e ogni regola che ha un'eccezione.`,
testo: R`Questa funzione deve dire se un anno è bisestile. Lo è se è divisibile per 4, tranne quando è divisibile per 100. Ma se è divisibile per 400 lo è lo stesso.

@@@
int bisestile(int anno) {
    return anno % 4 == 0 && anno % 100 != 0;
}
@@@

Qual è il **primo anno dopo il 1600** in cui sbaglia?`,
risposta: '2000',
indizi: [R`Quale delle tre regole manca nel codice?`],
spiega: R`Provandola con gli anni dal 1901 al 1999 sarebbe sembrata perfetta. Un collaudo fatto solo di casi comodi non dimostra niente.` },

{ tipo: 'scrivi', titolo: 'Il collaudo',
teoria: R`Un **collaudo** è un programma che prova un altro programma. Si scrive una volta, e poi ogni modifica si controlla in un secondo.

C'è uno strumento apposta, @assert(condizione)@, in @assert.h@. Se la condizione è falsa il programma si ferma e dice in quale riga. Qui però ti serve una risposta, non una fermata.

Come si capisce se un collaudo è buono? Gli si dà da esaminare del codice **rotto di proposito**: deve accorgersene.`,
testo: R`Ci sono quattro versioni di una funzione che deve restituire il più grande di tre numeri. Una sola è giusta. Scrivi @collauda@, che riceve una versione e restituisce 1 se passa tutte le tue prove, 0 se ne sbaglia almeno una. Non puoi scriverci dentro i nomi delle versioni.`,
...coppia(P`

int uno(int a, int b, int c) { return a > b ? a : (b > c ? b : c); }
int due(int a, int b, int c) { int m = 0; if (a > m) m = a; if (b > m) m = b; if (c > m) m = c; return m; }
int tre(int a, int b, int c) { int m = a; if (b > m) m = b; if (c > m) m = c; return m; }
int quattro(int a, int b, int c) { if (a > b && a > c) return a; if (b > a && b > c) return b; return c; }

int collauda(int (*f)(int, int, int)) {
    «¦if (f(1, 2, 3) != 3 || f(1, 3, 2) != 3 || f(3, 1, 2) != 3) {
        return 0;
    }
    if (f(2, 1, 3) != 3 || f(-3, -1, -2) != -1) {
        return 0;
    }
    return f(5, 5, 1) == 5 && f(5, 1, 5) == 5 && f(1, 5, 5) == 5;»
}

int main(void) {
    printf("%d %d %d %d\n", collauda(uno), collauda(due), collauda(tre), collauda(quattro));
    return 0;
}`),
vieta: [/int collauda[\s\S]*\b(uno|due|tre|quattro)\b[\s\S]*int main/, 'Il collaudo non deve sapere chi sta esaminando: prova solo i risultati.'],
indizi: [R`@f(1, 2, 3)@ chiama la versione da esaminare. Se il risultato non è quello giusto, @return 0;@.`, R`Metti il più grande in ognuna delle tre posizioni. Poi prova tutti negativi. Poi due uguali.`, R`@quattro@ sbaglia solo quando i **due più grandi** sono uguali e stanno davanti.`],
spiega: R`Le versioni sbagliate si chiamano **mutanti**. Se un mutante passa il collaudo, il collaudo ha un buco. Anche questo percorso è stato controllato così.` },

{ tipo: 'scrivi', titolo: 'Errori che si spiegano',
teoria: R`@atoi@ ha un difetto grave: con «ciao» restituisce 0, e non puoi distinguerlo da uno zero vero. Una funzione fatta bene restituisce **due** cose: com'è andata, e il risultato.

In C lo schema più usato è questo. Il valore di ritorno dice l'esito, di solito 0 se è andata bene. Il risultato finisce in un indirizzo passato da chi chiama, e si tocca **solo** se è andata bene.`,
testo: R`Scrivi @converti@, che trasforma una stringa in un numero da 0 a 1 000 000. Restituisce:

- @0@ se è tutto a posto, e mette il numero in @*n@
- @1@ se contiene qualcosa che non è una cifra
- @2@ se sono tutte cifre ma il numero supera 1 000 000

Attento: un numero con cento cifre non deve far traboccare niente.`,
...coppia(P`

int converti(const char *s, int *n) {
    «¦int valore = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] < '0' || s[i] > '9') {
            return 1;
        }
        if (valore <= 1000000) {
            valore = valore * 10 + (s[i] - '0');
        }
    }
    if (valore > 1000000) {
        return 2;
    }
    *n = valore;
    return 0;»
}

int main(void) {
    char s[200];
    while (scanf("%199s", s) == 1) {
        int n = -1;
        int esito = converti(s, &n);
        printf("%d %d\n", esito, n);
    }
    return 0;
}`),
prove: ['42 ciao 1000000', '1000001 0 007', '12a -5 99999999999999999999999999999999999999999999x', '99999999999999999999999999999999999999999999 1'],
vieta: [/atoi|sscanf|strtol/, 'Costruiscila tu: è l’unico modo per controllare ogni caso.'],
indizi: [R`Quando il valore ha già superato il massimo, smetti di moltiplicare ma continua a **controllare** le cifre.`, R`Scrivi in @*n@ solo alla fine, quando sei sicuro.`] },

{ tipo: 'scrivi', titolo: 'La porta e la stanza',
teoria: R`Un buon attrezzo ha una **porta** piccola e una stanza nascosta. Chi lo usa conosce solo le funzioni: nuova, metti, togli, libera. Come è fatto dentro non lo riguarda, e così un giorno potrai cambiarlo senza toccare il resto.

In C si ottiene con una struct e un gruppo di funzioni che cominciano con lo stesso nome. Chi la usa non tocca mai i campi.`,
testo: R`Completa la pila. @pila_metti@ la fa crescere quando serve, raddoppiando. @pila_togli@ restituisce 1 e mette il valore in @*x@, oppure 0 se la pila è vuota. @pila_libera@ restituisce tutta la memoria. Il @main@ non va toccato.`,
...coppia(P`
#include <stdlib.h>

typedef struct {
    int *v;
    int n, posti;
} Pila;

Pila *pila_nuova(void) {
    «¦Pila *p = malloc(sizeof(Pila));
    p->v = NULL;
    p->n = 0;
    p->posti = 0;
    return p;»
}

void pila_metti(Pila *p, int x) {
    «¦if (p->n == p->posti) {
        p->posti = p->posti == 0 ? 4 : p->posti * 2;
        p->v = realloc(p->v, p->posti * sizeof(int));
    }
    p->v[p->n++] = x;»
}

int pila_togli(Pila *p, int *x) {
    «¦if (p->n == 0) {
        return 0;
    }
    *x = p->v[--p->n];
    return 1;»
}

void pila_libera(Pila *p) {
    «¦free(p->v);
    free(p);»
}

int main(void) {
    Pila *p = pila_nuova();
    int x;
    while (scanf("%d", &x) == 1) {
        if (x != 0) {
            pila_metti(p, x);
        } else if (pila_togli(p, &x)) {
            printf("%d\n", x);
        } else {
            printf("vuota\n");
        }
    }
    pila_libera(p);
    return 0;
}`),
prove: ['1 2 0 0 0', '0', '5 6 7', `${serie(40, i => i + 1)} ${serie(41, () => 0)}`],
pulita: true,
indizi: [R`@realloc(NULL, n)@ si comporta come @malloc(n)@. Quindi puoi partire con @v@ a @NULL@ e zero posti.`, R`Zero raddoppiato resta zero: il primo ingrandimento va trattato a parte.`, R`@pila_libera@ deve restituire due cose, e nell'ordine giusto.`] },

{ tipo: 'enigma', titolo: 'Forme che sanno calcolarsi',
teoria: R`Se ogni oggetto porta con sé **la funzione che lo riguarda**, il resto del programma può usarlo senza sapere che cos'è. È l'idea alla base della programmazione a oggetti, e in C si fa con un puntatore a funzione dentro una struct.

Il vantaggio si vede quando aggiungi una forma nuova: il ciclo che le usa non cambia di una virgola.`,
testo: R`Che cosa scrive?`,
codice: P`

typedef struct Forma {
    int a, b;
    int (*area)(const struct Forma *);
} Forma;

int rettangolo(const Forma *f) {
    return f->a * f->b;
}

int triangolo(const Forma *f) {
    return f->a * f->b / 2;
}

int main(void) {
    Forma v[3] = {{3, 4, rettangolo}, {3, 4, triangolo}, {5, 5, rettangolo}};
    int totale = 0;
    for (int i = 0; i < 3; i++) {
        int area = v[i].area(&v[i]);
        printf("%d\n", area);
        totale += area;
    }
    v[0].area = triangolo;
    printf("%d %d\n", totale, v[0].area(&v[0]));
    return 0;
}`,
indizi: [R`@v[i].area(&v[i])@ chiama la funzione che quella forma ha dentro, e le passa la forma stessa.`],
spiega: R`Il sistema operativo Linux è scritto in C e usa questo schema dappertutto. Un disco, una tastiera e una rete sono struct con dentro le loro funzioni di lettura e scrittura.` },

{ tipo: 'scrivi', titolo: 'La tabella dei comandi',
teoria: R`Un programma che riconosce venti comandi con venti @else if@ è faticoso da leggere e facile da rompere. Se invece metti i comandi in una **tabella**, con il nome e la funzione, aggiungerne uno vuol dire aggiungere una riga di dati.`,
testo: R`La tabella ha già tre comandi. Aggiungi @massimo@ e @potenza@ (il primo numero moltiplicato per sé stesso tante volte quante dice il secondo; con esponente 0 fa 1). Poi scrivi il ciclo che cerca il comando e lo esegue. In ingresso arrivano righe @comando a b@. Se il comando non esiste scrivi @comando sconosciuto: nome@.`,
...coppia(P`
#include <string.h>

int somma(int a, int b) { return a + b; }
int differenza(int a, int b) { return a - b; }
int prodotto(int a, int b) { return a * b; }
«¦int massimo(int a, int b) { return a > b ? a : b; }
int potenza(int a, int b) {
    int r = 1;
    while (b-- > 0) {
        r *= a;
    }
    return r;
}
»
typedef struct {
    const char *nome;
    int (*esegui)(int, int);
} Comando;

Comando tabella[] = {
    {"somma", somma},
    {"differenza", differenza},
    {"prodotto", prodotto},«¦
    {"massimo", massimo},
    {"potenza", potenza},»
};

int main(void) {
    int quanti = sizeof(tabella) / sizeof(tabella[0]), a, b;
    char nome[30];
    while (scanf("%29s %d %d", nome, &a, &b) == 3) {
        «¦int i = 0;
        while (i < quanti && strcmp(tabella[i].nome, nome) != 0) {
            i++;
        }
        if (i == quanti) {
            printf("comando sconosciuto: %s\n", nome);
        } else {
            printf("%d\n", tabella[i].esegui(a, b));
        }»
    }
    return 0;
}`),
prove: ['somma 3 4\npotenza 2 10\nmassimo -5 -9', 'volo 1 2\nprodotto 6 7', 'differenza 3 10\npotenza 5 0\nmassimo 4 4'],
regola: [/"potenza"\s*,/, 'Aggiungi i comandi nuovi come righe della tabella.'],
indizi: [R`Cerca nella tabella con un ciclo e @strcmp@. Dopo il ciclo capisci se l'hai trovato guardando dove si è fermato l'indice.`, R`La funzione si chiama con @tabella[i].esegui(a, b)@.`] },

{ tipo: 'ripara', titolo: 'L’uscita di emergenza',
teoria: R`La memoria si perde quasi sempre nelle strade che nessuno prova: quelle degli errori. Ogni @return@ in mezzo a una funzione è un'uscita di emergenza, e da ogni uscita bisogna portare fuori **tutto** quello che si era preso.`,
testo: R`Questa funzione copia un elenco di numeri e restituisce @NULL@ se ne trova uno negativo. I risultati sono giusti, ma quando rifiuta un elenco lascia memoria mai restituita. Correggila.`,
...coppia(P`
#include <stdlib.h>

int *copia(const int v[], int n) {
    int *nuovo = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) {
        if (v[i] < 0) {
            «¦free(nuovo);
            »return NULL;
        }
        nuovo[i] = v[i];
    }
    return nuovo;
}

int main(void) {
    int n, v[100];
    while (scanf("%d", &n) == 1) {
        for (int i = 0; i < n; i++) {
            scanf("%d", &v[i]);
        }
        int *c = copia(v, n);
        if (c == NULL) {
            printf("rifiutato\n");
        } else {
            printf("copiati %d\n", n);
        }
        free(c);
    }
    return 0;
}`),
prove: ['3 1 2 3', '3 1 -2 3', '2 -1 -1 1 5 4 1 2 3 -4'],
pulita: true,
indizi: [R`Che cosa ha già preso la funzione quando incontra un negativo? E chi potrebbe restituirlo, dopo che lei ha risposto @NULL@?`],
spiega: R`@free(NULL)@ non fa niente, ed è permesso. Per questo il @main@ può chiamare @free(c)@ in ogni caso, senza controllare.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il distributore',
teoria: R`Molti apparecchi si descrivono bene con uno **stato** e una regola per ogni evento. Scrivere la regola completa, anche per gli eventi fuori luogo, è quello che rende solido un programma: chi usa la macchina premerà sempre il tasto sbagliato.`,
testo: R`Costruisci il programma di un distributore. Vende tre prodotti, numerati da 1 a 3. In ingresso arrivano i prezzi e le quantità iniziali (tre coppie), poi gli eventi:

- @moneta x@: si accettano 10, 20, 50, 100, 200. Scrivi @credito c@, oppure @rifiutata@ lasciando il credito com'è
- @scegli p@: se il prodotto non esiste scrivi @errore@. Se è finito scrivi @esaurito@. Se il credito non basta scrivi @mancano m@. Altrimenti scrivi @ecco p resto r@, e il credito torna a zero
- @annulla@: scrivi @resto r@ e azzera il credito
- @fine@: scrivi @incasso i@, cioè i soldi guadagnati con le vendite

I controlli di @scegli@ vanno fatti in quest'ordine.`,
...coppia(P`
#include <string.h>

int main(void) {
    int prezzo[3], quanti[3], credito = 0, incasso = 0, x;
    char evento[20];
    for (int i = 0; i < 3; i++) {
        scanf("%d %d", &prezzo[i], &quanti[i]);
    }
    while (scanf("%19s", evento) == 1 && strcmp(evento, "fine") != 0) {
        «¦if (strcmp(evento, "moneta") == 0) {
            scanf("%d", &x);
            if (x == 10 || x == 20 || x == 50 || x == 100 || x == 200) {
                credito += x;
                printf("credito %d\n", credito);
            } else {
                printf("rifiutata\n");
            }
        } else if (strcmp(evento, "annulla") == 0) {
            printf("resto %d\n", credito);
            credito = 0;
        } else {
            scanf("%d", &x);
            if (x < 1 || x > 3) {
                printf("errore\n");
            } else if (quanti[x - 1] == 0) {
                printf("esaurito\n");
            } else if (credito < prezzo[x - 1]) {
                printf("mancano %d\n", prezzo[x - 1] - credito);
            } else {
                printf("ecco %d resto %d\n", x, credito - prezzo[x - 1]);
                incasso += prezzo[x - 1];
                quanti[x - 1]--;
                credito = 0;
            }
        }»
    }
    printf("incasso %d\n", incasso);
    return 0;
}`),
prove: ['80 1 100 5 150 0\nmoneta 50 scegli 1 moneta 50 scegli 1 scegli 1 fine', '80 1 100 5 150 0\nscegli 3 scegli 4 scegli 0 moneta 5 moneta 200 annulla annulla fine', '10 2 20 2 30 2\nmoneta 10 scegli 1 moneta 20 scegli 2 moneta 50 scegli 3 fine', '50 1 50 1 50 1\nfine'],
indizi: [R`Scrivi e prova un evento alla volta. Comincia da @moneta@.`, R`I prodotti vanno da 1 a 3, gli array da 0 a 2. Controlla il numero **prima** di usarlo come indice.`, R`L'incasso cresce del prezzo, non del credito: il resto torna al cliente.`],
spiega: R`Metà del programma tratta casi che non dovrebbero succedere. Nei programmi veri la proporzione è spesso questa.` },
]});
