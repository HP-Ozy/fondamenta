TAPPE.push({
nome: 'Granito', tema: 'Strutture: dare forma ai dati', colore: '#EE9A8C', trama: 'granito',
intro: R`Il granito è fatto di minerali diversi saldati insieme. Anche i dati del mondo reale sono così: una persona ha un nome, un'età e un'altezza, e le tre cose vanno tenute unite.

Una **struct** è un tipo inventato da te, che mette insieme campi diversi.`,
zona: 2, comandi: R`la disposizione dei dati, byte per byte`,
macchina: R`Una struct è un disegno della memoria: questo campo qui, quest'altro quattro byte più avanti. Disegni di questo tipo servono anche per parlare con le schede e con la rete, dove ogni byte deve stare al suo posto. E l'ordine dei campi cambia lo spazio occupato.`,
usa: {
  Arenaria: R`un catalogo è un array di struct`,
  Calcare: R`i nomi dentro le schede sono stringhe`,
  Marmo: R`per modificare una struct da una funzione serve il suo indirizzo`,
},
reperto: { titolo: 'Un gioco fatto di struct', testo: R`Nel 1993 uscì Doom, un videogioco scritto quasi tutto in C. Mostri, proiettili e oggetti da raccogliere erano la stessa struct, chiamata @mobj_t@, con posizione, velocità, energia e un puntatore a quello che l'oggetto stava inseguendo. Nel 1997 gli autori pubblicarono il codice. Era scritto in modo così portabile che la gente lo fece funzionare dappertutto, per sfida: calcolatrici, stampanti, perfino trattori.` },
es: [
{ tipo: 'scrivi', titolo: 'Un punto nello spazio',
teoria: R`Prima si descrive la forma, di solito in cima al file. Attenzione al punto e virgola finale, si dimentica sempre:

@@@
struct Punto {
    int x;
    int y;
};
@@@

Questo non crea niente: è un disegno. Poi @struct Punto p;@ crea una variabile con quella forma, e i campi si raggiungono con il **punto**: @p.x@, @p.y@.

Si può riempire subito: @struct Punto p = {3, 4};@`,
esempio: P`

struct Punto {
    int x;
    int y;
};

int main(void) {
    struct Punto p = {3, 4};
    p.x = p.x + 10;
    printf("(%d, %d)\n", p.x, p.y);
    return 0;
}`,
testo: R`Descrivi una @struct Reperto@ con due campi interi, @anno@ e @peso@. Leggine uno e scrivi @anno A, peso P@.`,
codice: P`

// descrivi qui la struct

int main(void) {
    struct Reperto r;
    scanf("%d %d", &r.anno, &r.peso);
    printf("anno %d, peso %d\n", r.anno, r.peso);
    return 0;
}`,
prove: ['1972 35', '-300 4'],
sol: P`

struct Reperto {
    int anno;
    int peso;
};

int main(void) {
    struct Reperto r;
    scanf("%d %d", &r.anno, &r.peso);
    printf("anno %d, peso %d\n", r.anno, r.peso);
    return 0;
}`,
indizi: [R`È uguale all'esempio, con altri nomi. Controlla il @;@ dopo l'ultima graffa.`] },

{ tipo: 'scrivi', titolo: 'Un nome più corto',
teoria: R`Scrivere sempre @struct Punto@ stanca. @typedef@ dà un nuovo nome a un tipo:

@@@
typedef struct {
    int x;
    int y;
} Punto;
@@@

Da lì in poi basta @Punto p;@. Le struct si possono passare alle funzioni, restituire e copiare con @=@, come i numeri.`,
testo: R`Scrivi la funzione @distanza2@, che riceve due punti e restituisce il **quadrato** della loro distanza: (differenza delle x)² + (differenza delle y)².`,
codice: P`

typedef struct {
    int x;
    int y;
} Punto;

// scrivi qui distanza2

int main(void) {
    Punto a, b;
    scanf("%d %d %d %d", &a.x, &a.y, &b.x, &b.y);
    printf("%d\n", distanza2(a, b));
    return 0;
}`,
prove: ['0 0 3 4', '1 1 1 1', '-2 5 4 -3'],
sol: P`

typedef struct {
    int x;
    int y;
} Punto;

int distanza2(Punto a, Punto b) {
    int dx = a.x - b.x;
    int dy = a.y - b.y;
    return dx * dx + dy * dy;
}

int main(void) {
    Punto a, b;
    scanf("%d %d %d %d", &a.x, &a.y, &b.x, &b.y);
    printf("%d\n", distanza2(a, b));
    return 0;
}`,
indizi: [R`L'intestazione è @int distanza2(Punto a, Punto b)@.`, R`In C non esiste un segno per «al quadrato»: salva la differenza in una variabile e moltiplicala per se stessa. (@^@ è l'o esclusivo!)`] },

{ tipo: 'enigma', titolo: 'Copia o originale?',
testo: R`Una struct passata a una funzione viene **copiata** tutta, array interni compresi. Che cosa scrive?`,
codice: P`

typedef struct {
    int vita;
    int colpi[2];
} Robot;

void ferisci(Robot r) {
    r.vita -= 50;
    r.colpi[0] = 0;
}

void ripara(Robot *r) {
    (*r).vita += 5;
}

int main(void) {
    Robot a = {100, {3, 4}};
    Robot b = a;
    b.colpi[1] = 9;
    ferisci(a);
    ripara(&a);
    printf("%d %d %d\n", a.vita, a.colpi[0], a.colpi[1]);
    printf("%d %d\n", b.vita, b.colpi[1]);
    return 0;
}`,
indizi: [R`@ferisci@ lavora su una copia. @ripara@ riceve un indirizzo.`, R`@b = a@ ha copiato anche i due numeri di @colpi@. Da quel momento i due robot sono indipendenti.`] },

{ tipo: 'scrivi', titolo: 'La freccia',
teoria: R`@scanf@ restituisce **quanti valori è riuscita a leggere**. Perciò @while (scanf("%d %d", &dx, &dy) == 2)@ va avanti finché arrivano coppie di numeri.

Se @p@ è un puntatore a una struct, il campo si raggiunge con @(*p).x@. È così comune che esiste una scorciatoia fatta a freccia: @p->x@.

Riassunto: **punto** se hai la struct, **freccia** se hai il suo indirizzo.

Di solito le struct si passano per indirizzo. Serve per modificarle, e fa risparmiare la copia quando sono grandi.`,
testo: R`Scrivi @sposta@, che muove un punto di @dx@ e @dy@. Deve modificare l'originale.`,
codice: P`

typedef struct {
    int x, y;
} Punto;

void sposta(Punto *p, int dx, int dy) {

}

int main(void) {
    Punto p = {0, 0};
    int dx, dy;
    while (scanf("%d %d", &dx, &dy) == 2) {
        sposta(&p, dx, dy);
    }
    printf("%d %d\n", p.x, p.y);
    return 0;
}`,
prove: ['1 2 3 4', '5 0 -5 0 0 7', '10 -10'],
sol: P`

typedef struct {
    int x, y;
} Punto;

void sposta(Punto *p, int dx, int dy) {
    p->x += dx;
    p->y += dy;
}

int main(void) {
    Punto p = {0, 0};
    int dx, dy;
    while (scanf("%d %d", &dx, &dy) == 2) {
        sposta(&p, dx, dy);
    }
    printf("%d %d\n", p.x, p.y);
    return 0;
}`,
indizi: [R`@p->x += dx;@`],
spiega: R`Hai visto la condizione del @while@? @scanf@ restituisce **quanti** valori è riuscita a leggere. Quando non ce ne sono più due, il ciclo finisce da solo: nessuna sentinella.` },

{ tipo: 'scrivi', titolo: 'Il catalogo',
teoria: R`Un array di struct è una tabella vera e propria: ogni casella è una scheda con tutti i suoi campi. @v[i].anno@ è l'anno della scheda numero @i@.`,
testo: R`Leggi @n@ (al massimo 50) e poi @n@ schede, ognuna con un nome di una parola e un anno. Scrivi il nome del reperto **più antico**. A pari anno vince il primo letto.`,
codice: P`

typedef struct {
    char nome[30];
    int anno;
} Reperto;

int main(void) {
    Reperto v[50];
    int n;
    scanf("%d", &n);

    return 0;
}`,
prove: ['3\nanfora -450\nmoneta 120\nsigillo -2100', '1\nvalvola 1946', '4\na 5\nb 3\nc 3\nd 9'],
sol: P`

typedef struct {
    char nome[30];
    int anno;
} Reperto;

int main(void) {
    Reperto v[50];
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%29s %d", v[i].nome, &v[i].anno);
    }
    int p = 0;
    for (int i = 1; i < n; i++) {
        if (v[i].anno < v[p].anno) {
            p = i;
        }
    }
    printf("%s\n", v[p].nome);
    return 0;
}`,
indizi: [R`Per leggere una scheda: @scanf("%29s %d", v[i].nome, &v[i].anno);@. Il nome è un array, quindi niente @&@.`, R`Cerca la **posizione** del minimo, come nella Vetta. Alla fine scrivi @v[p].nome@.`] },

{ tipo: 'scrivi', titolo: 'Il semaforo',
teoria: R`@enum@ crea un gruppo di costanti con un nome, numerate da zero:

@@@
enum Luce { VERDE, GIALLO, ROSSO };
@@@

Adesso @VERDE@ vale 0, @GIALLO@ 1 e @ROSSO@ 2. Il programma è identico a uno fatto con i numeri, ma chi lo legge capisce.

Un sistema che passa da uno stato all'altro seguendo regole fisse si chiama **macchina a stati**. Semafori, ascensori, lavatrici e protocolli di rete sono fatti così.`,
testo: R`Scrivi @prossima@: dopo il verde viene il giallo, dopo il giallo il rosso, dopo il rosso di nuovo il verde. Il programma parte da @VERDE@ e fa @n@ passi.`,
codice: P`

enum Luce { VERDE, GIALLO, ROSSO };

enum Luce prossima(enum Luce l) {

}

int main(void) {
    const char *nomi[] = {"verde", "giallo", "rosso"};
    enum Luce l = VERDE;
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        l = prossima(l);
    }
    printf("%s\n", nomi[l]);
    return 0;
}`,
prove: ['1', '2', '3', '0', '100'],
sol: P`

enum Luce { VERDE, GIALLO, ROSSO };

enum Luce prossima(enum Luce l) {
    switch (l) {
        case VERDE:
            return GIALLO;
        case GIALLO:
            return ROSSO;
        default:
            return VERDE;
    }
}

int main(void) {
    const char *nomi[] = {"verde", "giallo", "rosso"};
    enum Luce l = VERDE;
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        l = prossima(l);
    }
    printf("%s\n", nomi[l]);
    return 0;
}`,
indizi: [R`Uno @switch@ con un @return@ per ogni stato. Dopo un @return@ il @break@ non serve.`] },

{ tipo: 'enigma', titolo: 'Gli spazi vuoti',
teoria: R`La macchina legge la memoria a blocchi, e trova più in fretta un @int@ (4 byte) se sta a un indirizzo multiplo di 4. Perciò il compilatore lascia dei **buchi** tra i campi di una struct quando serve ad allinearli. Può aggiungerne anche in fondo, perché la struct successiva in un array cominci nel punto giusto.

L'ordine dei campi lo scegli tu, e cambia la dimensione.`,
testo: R`Disegna i byte su un foglio a quadretti, quattro per riga. Che cosa scrive il programma?`,
codice: P`

struct A {
    char x;
    int n;
    char y;
};

struct B {
    int n;
    char x;
    char y;
};

int main(void) {
    printf("%d %d\n", (int)sizeof(struct A), (int)sizeof(struct B));
    return 0;
}`,
indizi: [R`In A, dopo @x@ (1 byte), @n@ deve cominciare da un multiplo di 4: quanti byte si saltano?`, R`La dimensione totale deve essere un multiplo di 4. In A, anche @y@ si porta dietro tre byte vuoti.`],
spiega: R`Stessi campi, 12 byte contro 8. Con cento milioni di schede sono 400 megabyte risparmiati solo cambiando l'ordine di tre righe.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il magazzino',
testo: R`Costruisci il registro di un magazzino. Il programma legge comandi, uno per riga:

- @metti NOME N@ aggiunge N pezzi (se il nome è nuovo, crea la voce)
- @togli NOME N@ toglie N pezzi. Se non ce ne sono abbastanza, o il nome non esiste, scrive @non basta@ e non cambia niente
- @conta NOME@ scrive quanti pezzi ci sono (0 se il nome non esiste)
- @fine@ scrive tutte le voci con almeno un pezzo, nell'ordine in cui sono state create, come @pala 3@, e termina

Al massimo 50 nomi diversi, di al massimo 19 lettere.`,
codice: P`
#include <string.h>

typedef struct {
    char nome[20];
    int pezzi;
} Voce;

// restituisce la posizione del nome, oppure -1
int cerca(Voce v[], int n, char nome[]) {

}

int main(void) {
    Voce v[50];
    int n = 0;

    return 0;
}`,
prove: ['metti pala 3\nmetti corda 10\ntogli pala 1\nconta pala\ntogli corda 11\nfine', 'conta nulla\ntogli nulla 1\nfine', 'metti a 1\nmetti b 2\nmetti a 4\ntogli b 2\nconta a\nfine', 'metti x 5\ntogli x 5\nconta x\nmetti x 1\nfine'],
sol: P`
#include <string.h>

typedef struct {
    char nome[20];
    int pezzi;
} Voce;

// restituisce la posizione del nome, oppure -1
int cerca(Voce v[], int n, char nome[]) {
    for (int i = 0; i < n; i++) {
        if (strcmp(v[i].nome, nome) == 0) {
            return i;
        }
    }
    return -1;
}

int main(void) {
    Voce v[50];
    int n = 0, quanti;
    char comando[20], nome[20];
    while (scanf("%19s", comando) == 1 && strcmp(comando, "fine") != 0) {
        scanf("%19s", nome);
        int p = cerca(v, n, nome);
        if (strcmp(comando, "conta") == 0) {
            if (p == -1) {
                printf("0\n");
            } else {
                printf("%d\n", v[p].pezzi);
            }
            continue;
        }
        scanf("%d", &quanti);
        if (strcmp(comando, "metti") == 0) {
            if (p == -1) {
                p = n;
                strcpy(v[p].nome, nome);
                v[p].pezzi = 0;
                n++;
            }
            v[p].pezzi += quanti;
        } else if (p == -1 || v[p].pezzi < quanti) {
            printf("non basta\n");
        } else {
            v[p].pezzi -= quanti;
        }
    }
    for (int i = 0; i < n; i++) {
        if (v[i].pezzi > 0) {
            printf("%s %d\n", v[i].nome, v[i].pezzi);
        }
    }
    return 0;
}`,
indizi: [R`Comincia da @cerca@: scorre le @n@ voci usate e confronta i nomi con @strcmp@. Quasi ogni comando parte da lì.`, R`Leggi il comando come parola, poi confrontalo: @if (strcmp(comando, "metti") == 0)@.`, R`Per creare una voce nuova: copia il nome in @v[n].nome@ con @strcpy@, metti i pezzi a zero e aumenta @n@.`, R`Fai funzionare prima @metti@ e @fine@, provandoli con **Esegui**. Poi aggiungi gli altri, uno alla volta.`],
spiega: R`Comandi, ricerca, dati, regole: hai appena scritto una piccola base di dati. Quelle vere hanno gli stessi ingredienti, con modi più veloci di cercare. Li vedrai tra due strati.` },
]});
