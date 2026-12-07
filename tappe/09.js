TAPPE.push({
nome: 'Gneiss', tema: 'Memoria dinamica: chiedere e restituire', colore: '#B3A3D6', trama: 'gneiss',
intro: R`Lo gneiss è spesso un granito che il calore e la pressione hanno rimodellato. Qui la tua memoria fa lo stesso: cambia forma mentre il programma è in funzione.

Finora dovevi decidere prima quanta memoria usare: cento caselle, e speriamo che bastino. Qui impari a **chiederla durante l'esecuzione**, esattamente quanta ne serve.

In cambio c'è una responsabilità: quello che prendi, lo devi restituire tu. Nessuno lo farà al posto tuo.`,
zona: 2, comandi: R`quanta memoria del computer ti prendi`,
macchina: R`@malloc@ ti dà altra memoria, e quando la sua scorta finisce la chiede al sistema operativo, che la divide tra tutti i programmi accesi. Da qui in poi puoi riempire la memoria dell'intero computer. Se non restituisci quello che prendi, un programma che resta acceso per mesi la consuma un po' alla volta.`,
usa: {
  Calcare: R`@sizeof@ dice quanti byte chiedere`,
  Marmo: R`@malloc@ ti consegna un indirizzo`,
  Granito: R`puoi chiedere posto per una struct intera`,
},
reperto: { titolo: 'Il cuore che perdeva', testo: R`Nell'aprile 2014 fu resa pubblica una falla in OpenSSL, la libreria C che proteggeva una gran parte dei siti del mondo. Un computer poteva dire «ripetimi questa parola, è lunga 64 mila lettere» mandandone una sola. Il server si fidava, e rispediva la parola insieme a tutto quello che c'era accanto in memoria: password, chiavi segrete, messaggi altrui. La chiamarono Heartbleed. Mancava un confronto tra due lunghezze.` },
es: [
{ tipo: 'scrivi', titolo: 'Su misura',
teoria: R`La memoria di un programma ha due zone principali:

- la **pila** (stack), dove vivono le variabili delle funzioni. Si riempie e si svuota da sola.
- lo **heap**, un grande deposito da cui prendere pezzi quando vuoi.

@malloc(n)@ ti riserva @n@ byte nello heap e restituisce l'indirizzo del primo. @free(p)@ li restituisce. Servono entrambe @#include <stdlib.h>@.

Quanti byte? Si moltiplica il numero di caselle per la dimensione di una:

@@@
int *v = malloc(n * sizeof(int));
@@@

Da quel momento @v[0]@, @v[1]@... funzionano come in un array. Se la memoria è finita, @malloc@ restituisce @NULL@: i programmi seri controllano sempre.`,
esempio: P`
#include <stdlib.h>

int main(void) {
    int n = 4;
    int *v = malloc(n * sizeof(int));
    if (v == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        v[i] = i * i;
    }
    printf("%d\n", v[3]);
    free(v);
    return 0;
}`,
testo: R`Leggi @n@, che può essere qualunque, poi @n@ numeri. Scrivili al contrario, separati da spazi. Usa @malloc@ e alla fine restituisci la memoria con @free@: la verifica controlla anche quello.`,
codice: P`
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);

    return 0;
}`,
prove: ['3\n1 2 3', '1\n9', '12\n1 2 3 4 5 6 7 8 9 10 11 12'],
pulita: true,
regola: [/malloc|calloc/, 'Qui serve la memoria dinamica: usa malloc.'],
sol: P`
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *v = malloc(n * sizeof(int));
    if (v == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", v[i]);
    }
    printf("\n");
    free(v);
    return 0;
}`,
indizi: [R`Dopo la @malloc@ è il vecchio esercizio dell'array al contrario.`, R`@free(v);@ va alla fine, quando non ti serve più niente di quello che c'è dentro.`] },

{ tipo: 'enigma', titolo: 'Il conto dei byte',
testo: R`Un @int@ occupa 4 byte, un @double@ 8, un puntatore 8 (sulle macchine a 64 bit, come quella simulata qui). Che cosa scrive?`,
codice: P`
#include <stdlib.h>

int main(void) {
    int fisso[10];
    int *v = malloc(10 * sizeof(int));
    double *d = v == NULL ? NULL : malloc(3 * sizeof(double));
    printf("%d\n", (int)sizeof(fisso));
    printf("%d\n", (int)sizeof(v));
    printf("%d\n", (int)(3 * sizeof(*d)));
    free(v);
    free(d);
    return 0;
}`,
indizi: [R`@sizeof(v)@ misura @v@, non quello a cui punta. E che cos'è @v@?`],
spiega: R`@sizeof@ di un puntatore dà la dimensione del **biglietto**, non della casa. Per questo la lunghezza di un array dinamico te la devi ricordare tu, in una variabile a parte.` },

{ tipo: 'ripara', titolo: 'La perdita',
teoria: R`Se perdi l'indirizzo di un blocco prima di averlo restituito, quel blocco resta occupato e nessuno può più raggiungerlo: è una **perdita di memoria** (memory leak). Un programma che dura un secondo non se ne accorge. Uno che gira per mesi si gonfia fino a bloccarsi.`,
testo: R`Il programma scrive i risultati giusti ma perde memoria a ogni giro. Correggilo.`,
codice: P`
#include <stdlib.h>

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) {
        int *v = malloc(n * sizeof(int));
        int somma = 0;
        for (int i = 0; i < n; i++) {
            v[i] = i + 1;
        }
        for (int i = 0; i < n; i++) {
            somma += v[i];
        }
        printf("%d\n", somma);
    }
    return 0;
}`,
prove: ['3 4 5', '10', '1 1 1 100'],
pulita: true,
regola: [/malloc/, 'La malloc deve restare: impara a restituire, non a evitare di chiedere.'],
sol: P`
#include <stdlib.h>

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) {
        int *v = malloc(n * sizeof(int));
        int somma = 0;
        for (int i = 0; i < n; i++) {
            v[i] = i + 1;
        }
        for (int i = 0; i < n; i++) {
            somma += v[i];
        }
        printf("%d\n", somma);
        free(v);
    }
    return 0;
}`,
indizi: [R`@v@ nasce a ogni giro del ciclo. Anche la @free@ deve stare dentro il ciclo, quando @v@ non serve più.`] },

{ tipo: 'ripara', titolo: 'La casa demolita',
teoria: R`Le variabili di una funzione spariscono quando la funzione finisce. Se restituisci il loro indirizzo, consegni il biglietto di una casa appena demolita.

Quello che sta nello heap invece sopravvive alla funzione, finché qualcuno non chiama @free@. Di solito tocca a chi ha ricevuto il puntatore.`,
testo: R`La funzione @quadrati@ restituisce l'indirizzo di un array locale. Falla lavorare con memoria dello heap, e ricordati che in @main@ qualcuno dovrà liberarla.`,
codice: P`
#include <stdlib.h>

int *quadrati(int n) {
    int v[100];
    for (int i = 0; i < n; i++) {
        v[i] = i * i;
    }
    return v;
}

int main(void) {
    int n;
    scanf("%d", &n);
    int *q = quadrati(n);
    for (int i = 0; i < n; i++) {
        printf("%d ", q[i]);
    }
    printf("\n");
    return 0;
}`,
prove: ['5', '1', '10'],
pulita: true,
sol: P`
#include <stdlib.h>

int *quadrati(int n) {
    int *v = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) {
        v[i] = i * i;
    }
    return v;
}

int main(void) {
    int n;
    scanf("%d", &n);
    int *q = quadrati(n);
    for (int i = 0; i < n; i++) {
        printf("%d ", q[i]);
    }
    printf("\n");
    free(q);
    return 0;
}`,
indizi: [R`Cambia solo la riga che crea @v@: da array fisso a puntatore riempito da @malloc@.`, R`In @main@, dopo aver scritto i numeri: @free(q);@`] },

{ tipo: 'scrivi', titolo: 'Il gemello',
teoria: R`Per copiare un testo in memoria nuova servono tre passi: misurarlo, chiedere spazio per le lettere **più lo zero finale**, copiare.`,
testo: R`Scrivi @copia@, che riceve una stringa e restituisce un nuovo blocco con lo stesso testo. Il programma modifica la copia per controllare che l'originale resti intatto.`,
codice: P`
#include <stdlib.h>
#include <string.h>

char *copia(const char *s) {

}

int main(void) {
    char parola[50];
    scanf("%49s", parola);
    char *c = copia(parola);
    c[0] = '*';
    printf("%s %s\n", parola, c);
    free(c);
    return 0;
}`,
prove: ['gneiss', 'a', 'metamorfismo'],
pulita: true,
vieta: [/strdup/, 'strdup fa proprio questo: qui la costruisci tu.'],
sol: P`
#include <stdlib.h>
#include <string.h>

char *copia(const char *s) {
    char *c = malloc(strlen(s) + 1);
    if (c != NULL) {
        strcpy(c, s);
    }
    return c;
}

int main(void) {
    char parola[50];
    scanf("%49s", parola);
    char *c = copia(parola);
    c[0] = '*';
    printf("%s %s\n", parola, c);
    free(c);
    return 0;
}`,
indizi: [R`@malloc(strlen(s) + 1)@: il più uno è per lo zero finale. Un @char@ occupa un byte, quindi non serve moltiplicare.`, R`Per copiare usa @strcpy@, e poi restituisci il nuovo puntatore.`] },

{ tipo: 'ordina', titolo: 'Smontare in ordine',
teoria: R`Una tabella di dimensione variabile si può fare con un array di puntatori, uno per riga. @int **m@ punta al primo puntatore, @m[r]@ è la riga @r@, @m[r][c]@ la casella.

Per restituirla bisogna partire dalle righe. Se liberi prima l'array dei puntatori, perdi i biglietti per trovarle.`,
testo: R`Ricostruisci il programma, che crea una tavola pitagorica @n@ × @n@, scrive l'ultima casella e libera tutto. C'è **un intruso**.`,
sol: P`
#include <stdlib.h>
int main(void) {
    int n;
    scanf("%d", &n);
    int **m = malloc(n * sizeof(int *));
    for (int r = 0; r < n; r++) {
        m[r] = malloc(n * sizeof(int));
        for (int c = 0; c < n; c++) {
            m[r][c] = (r + 1) * (c + 1);
        }
    }
    printf("%d\n", m[n - 1][n - 1]);
    for (int r = 0; r < n; r++) {
        free(m[r]);
    }
    free(m);
    return 0;
}`,
intrusi: ['int m[n][n] = malloc(n);'],
prove: ['4', '1', '10'],
pulita: true,
indizi: [R`Prima l'array dei puntatori, poi una riga per ogni puntatore, poi le caselle. Alla fine, il contrario.`] },

{ tipo: 'scrivi', titolo: 'La casa che cresce',
teoria: R`@realloc(p, nuova)@ cambia la dimensione di un blocco. Se non c'è posto lì accanto, sposta tutto altrove e ti dà il **nuovo** indirizzo: per questo il risultato va sempre salvato. Se @p@ è @NULL@ si comporta come @malloc@.

Ingrandire di una casella alla volta è lento. Il trucco classico è **raddoppiare** la capienza quando è piena.`,
testo: R`Leggi numeri fino alla fine dell'ingresso, senza sapere quanti sono, e salvali tutti. Poi scrivi quanti sono e il valore che sta nel mezzo (posizione @n / 2@). Parti da una capienza di 2 e raddoppia.`,
codice: P`
#include <stdlib.h>

int main(void) {
    int n = 0, capienza = 2, x;
    int *v = malloc(capienza * sizeof(int));
    while (scanf("%d", &x) == 1) {

    }
    printf("%d %d\n", n, v[n / 2]);
    free(v);
    return 0;
}`,
prove: ['5 6 7', '1', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17', '8 9 10 11'],
pulita: true,
regola: [/realloc/, 'Usa realloc per far crescere il blocco.'],
sol: P`
#include <stdlib.h>

int main(void) {
    int n = 0, capienza = 2, x;
    int *v = malloc(capienza * sizeof(int));
    while (scanf("%d", &x) == 1) {
        if (n == capienza) {
            capienza *= 2;
            v = realloc(v, capienza * sizeof(int));
        }
        v[n] = x;
        n++;
    }
    printf("%d %d\n", n, v[n / 2]);
    free(v);
    return 0;
}`,
indizi: [R`Prima di scrivere in @v[n]@ chiediti: c'è posto? Il blocco è pieno quando @n == capienza@.`, R`@v = realloc(v, capienza * sizeof(int));@ dopo aver raddoppiato la capienza.`],
spiega: R`Raddoppiando, per arrivare a un milione di elementi bastano una ventina di ingrandimenti. In un programma vero si salva il risultato di @realloc@ in una variabile provvisoria: se fallisce restituisce @NULL@, e con @v = realloc(v, ...)@ perderesti l'unico indirizzo del vecchio blocco.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il vettore elastico',
testo: R`Metti insieme struct, puntatori e memoria dinamica: costruisci un tipo di dato nuovo, un array che cresce da solo. Scrivi le quattro funzioni:

- @crea()@ restituisce un vettore vuoto
- @aggiungi(v, x)@ mette @x@ in fondo, ingrandendo se serve
- @togli(v)@ toglie l'ultimo elemento e lo restituisce
- @distruggi(v)@ restituisce **tutta** la memoria

Il @main@ è già pronto: un numero positivo viene aggiunto, uno 0 toglie l'ultimo e lo scrive.`,
codice: P`
#include <stdlib.h>

typedef struct {
    int *dati;
    int n;
    int capienza;
} Vettore;

Vettore *crea(void) {

}

void aggiungi(Vettore *v, int x) {

}

int togli(Vettore *v) {

}

void distruggi(Vettore *v) {

}

int main(void) {
    Vettore *v = crea();
    int x;
    while (scanf("%d", &x) == 1) {
        if (x > 0) {
            aggiungi(v, x);
        } else {
            printf("%d\n", togli(v));
        }
    }
    printf("restano %d\n", v->n);
    distruggi(v);
    return 0;
}`,
prove: ['1 2 3 0 0 4 0', '7 0', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 0 0', ''],
pulita: true,
sol: P`
#include <stdlib.h>

typedef struct {
    int *dati;
    int n;
    int capienza;
} Vettore;

Vettore *crea(void) {
    Vettore *v = malloc(sizeof(Vettore));
    v->n = 0;
    v->capienza = 4;
    v->dati = malloc(v->capienza * sizeof(int));
    return v;
}

void aggiungi(Vettore *v, int x) {
    if (v->n == v->capienza) {
        v->capienza *= 2;
        v->dati = realloc(v->dati, v->capienza * sizeof(int));
    }
    v->dati[v->n] = x;
    v->n++;
}

int togli(Vettore *v) {
    v->n--;
    return v->dati[v->n];
}

void distruggi(Vettore *v) {
    free(v->dati);
    free(v);
}

int main(void) {
    Vettore *v = crea();
    int x;
    while (scanf("%d", &x) == 1) {
        if (x > 0) {
            aggiungi(v, x);
        } else {
            printf("%d\n", togli(v));
        }
    }
    printf("restano %d\n", v->n);
    distruggi(v);
    return 0;
}`,
indizi: [R`In @crea@ servono **due** @malloc@: una per la struct e una per i dati. Non dimenticare di dare un valore a @n@ e @capienza@.`, R`In @aggiungi@ il codice è lo stesso della «Casa che cresce», ma le variabili stanno dentro la struct: @v->n@, @v->capienza@, @v->dati@.`, R`In @distruggi@ libera prima @v->dati@ e poi @v@. Al contrario leggeresti un campo di una struct già restituita.`],
spiega: R`Chi usa il tuo vettore non deve sapere come è fatto dentro: gli bastano quattro funzioni. Nascondere i dettagli dietro a un'interfaccia è il modo in cui si costruiscono programmi da milioni di righe. Le liste dei linguaggi venuti dopo, come quella di Python, sono in sostanza questo, scritto in C.` },
]});
