TAPPE.push({
nome: 'Laguna', tema: 'Dati che sopravvivono', colore: '#93D6D0', trama: 'laguna',
intro: R`Dietro la barriera l'acqua è calma. Quello che cade sul fondo si deposita piano, uno strato sopra l'altro, e resta.

I tuoi programmi finora dimenticavano tutto alla fine. Qui i dati devono durare anni, resistere a un blackout nel momento peggiore e rispondere in fretta anche quando sono miliardi. Un programma che fa questo si chiama **database**.`,
zona: 7, comandi: R`che cosa resta scritto quando la corrente se ne va`,
macchina: R`La memoria si svuota senza corrente, il disco no. Ma il disco è migliaia di volte più lento, e scrive a blocchi: la corrente può mancare a metà. Un database è l'arte di stare tra i due senza perdere niente.`,
usa: {
  Granato: R`anche le tabelle si collegano passando da un'impronta`,
  Magma: R`un indice è un elenco ordinato in cui si cerca a metà`,
  Camino: R`gli indici su disco sono alberi molto larghi`,
  Corallo: R`più persone leggono e scrivono gli stessi dati nello stesso momento`,
},
reperto: { titolo: 'L’idea lasciata nel cassetto', testo: R`Nel 1970 Edgar Codd, che lavorava all'IBM, propose di conservare i dati in semplici tabelle, e di chiedere **che cosa** si vuole invece di spiegare come trovarlo. L'azienda vendeva già un altro prodotto e non ebbe fretta. Altri lessero i suoi articoli. Nel 1979 una piccola società della California mise in vendita uno dei primi database fatti così. Oggi si chiama Oracle.` },
es: [
{ tipo: 'enigma', titolo: 'Il diario',
teoria: R`Se la corrente manca mentre stai modificando dei dati, restano mezzi vecchi e mezzi nuovi. La cura è il **diario** (in inglese **log**): prima di toccare i dati si scrive in fondo al diario che cosa si sta per fare.

Aggiungere in fondo è veloce e non rovina quello che c'era. Dopo un blackout si riparte da una copia vecchia e si **rileggono** le righe del diario, dalla prima all'ultima.`,
testo: R`Che cosa scrive, dopo aver riletto il diario?`,
codice: P`

typedef struct {
    int casella, valore;
} Riga;

int main(void) {
    int dati[4] = {5, 5, 5, 5};
    Riga diario[6] = {{0, 7}, {2, 1}, {0, 9}, {3, 0}, {2, 4}, {3, 8}};
    for (int volta = 1; volta <= 2; volta++) {
        for (int i = 0; i < 6; i++) {
            dati[diario[i].casella] = diario[i].valore;
        }
        printf("%d %d %d %d\n", dati[0], dati[1], dati[2], dati[3]);
    }
    return 0;
}`,
indizi: [R`Per ogni casella conta solo l'ultima riga che la riguarda. Una casella non compare mai.`],
spiega: R`Rileggere il diario due volte dà lo stesso risultato, perché ogni riga dice il valore finale. Se dicesse «aggiungi 2», sarebbe un disastro. Così, se la corrente manca anche durante il recupero, basta ricominciare.` },

{ tipo: 'scrivi', titolo: 'Dopo il buio',
teoria: R`Molte operazioni sono fatte di più scritture che hanno senso solo **tutte insieme**: togliere da un conto e aggiungere a un altro. Un gruppo così si chiama **transazione**, e finisce con una **conferma** (in inglese **commit**).

La riga di conferma nel diario è lo spartiacque. Se c'è, il gruppo è successo. Se manca, non è mai successo.`,
testo: R`È mancata la corrente. Le 5 caselle del database, da 0 a 4, ripartono da zero. Leggi il diario fino alla fine. Contiene righe @scrivi t casella valore@ e @conferma t@, dove @t@ è il numero della transazione (da 1 a 99). Le righe sono al massimo 200.

Applica, nell'ordine in cui sono nel diario, solo le scritture delle transazioni confermate. Poi scrivi le 5 caselle su una riga.`,
...coppia(P`
#include <string.h>

typedef struct {
    int t, casella, valore;
} Scrittura;

int main(void) {
    Scrittura s[200];
    int n = 0, confermata[100] = {0}, dati[5] = {0}, t;
    char ordine[10];
    while (scanf("%9s %d", ordine, &t) == 2) {
        «¦if (strcmp(ordine, "conferma") == 0) {
            confermata[t] = 1;
        } else {
            s[n].t = t;
            scanf("%d %d", &s[n].casella, &s[n].valore);
            n++;
        }»
    }
    «¦for (int i = 0; i < n; i++) {
        if (confermata[s[i].t]) {
            dati[s[i].casella] = s[i].valore;
        }
    }»
    for (int i = 0; i < 5; i++) {
        printf("%d ", dati[i]);
    }
    printf("\n");
    return 0;
}`),
prove: ['scrivi 1 0 50 scrivi 1 1 70 conferma 1 scrivi 2 0 99', 'scrivi 1 2 5 scrivi 2 2 6 conferma 2 conferma 1', 'scrivi 1 2 5 scrivi 2 2 6 conferma 1', 'scrivi 7 4 1', 'scrivi 3 0 1 conferma 3 scrivi 4 0 2 scrivi 4 1 2 scrivi 5 3 3 conferma 5'],
indizi: [R`Quando leggi una scrittura non sai ancora se verrà confermata. Mettila da parte.`, R`Servono due giri: nel primo scopri chi è confermato, nel secondo applichi.`] },

{ tipo: 'scrivi', titolo: 'Raggruppare',
teoria: R`Ai database si parla in **SQL**, una lingua in cui descrivi il risultato e non il procedimento. Questa frase chiede il totale delle vendite di ogni città, in ordine alfabetico:

@@@
SELECT citta, SUM(importo)
FROM vendite
GROUP BY citta
ORDER BY citta
@@@

Come arrivarci lo decide il database. Per capire quanto costa una domanda, però, devi sapere che cosa succede sotto.`,
testo: R`Scrivi il programma che esegue quella frase. In ingresso arrivano righe @citta importo@. Le città diverse sono al massimo 50, con nomi di al massimo 19 lettere.`,
...coppia(P`
#include <stdlib.h>
#include <string.h>

typedef struct {
    char citta[20];
    int totale;
} Gruppo;

«¦int per_nome(const void *a, const void *b) {
    const Gruppo *x = a, *y = b;
    return strcmp(x->citta, y->citta);
}

»int main(void) {
    Gruppo g[50];
    int n = 0, importo;
    char citta[20];
    while (scanf("%19s %d", citta, &importo) == 2) {
        «¦int i = 0;
        while (i < n && strcmp(g[i].citta, citta) != 0) {
            i++;
        }
        if (i == n) {
            strcpy(g[n].citta, citta);
            g[n++].totale = 0;
        }
        g[i].totale += importo;»
    }
    «¦qsort(g, n, sizeof(Gruppo), per_nome);»
    for (int i = 0; i < n; i++) {
        printf("%s %d\n", g[i].citta, g[i].totale);
    }
    return 0;
}`),
prove: ['Roma 10\nBari 5\nRoma 7', 'Pisa 1', 'Como 3\nAsti 2\nComo 4\nAsti 1\nBra 9\nComo 1', 'Roma 5\nRoma -5'],
indizi: [R`Cerca la città tra i gruppi. Se non c'è, aggiungine uno con totale zero. In ogni caso, poi, somma.`, R`Per ordinare usa @qsort@ con un confronto basato su @strcmp@.`],
spiega: R`I database veri scelgono tra due strade: una tabella hash per i gruppi, oppure prima ordinare e poi sommare i vicini. Adesso le sai scrivere entrambe.` },

{ tipo: 'enigma', titolo: 'Due tabelle',
teoria: R`I dati non si ripetono: il nome di una persona sta in un posto solo, e gli ordini riportano il suo numero. Quando servono insieme, si **uniscono** le due tabelle. In SQL:

@@@
SELECT nome, importo
FROM persone JOIN ordini ON ordini.persona = persone.id
@@@`,
testo: R`Ecco l'unione nella sua forma più semplice. Che cosa scrive?`,
codice: P`

typedef struct {
    int id;
    const char *nome;
} Persona;

typedef struct {
    int persona, importo;
} Ordine;

int main(void) {
    Persona persone[3] = {{1, "Ada"}, {2, "Ugo"}, {3, "Eva"}};
    Ordine ordini[4] = {{2, 50}, {1, 20}, {2, 5}, {4, 70}};
    for (int p = 0; p < 3; p++) {
        for (int o = 0; o < 4; o++) {
            if (ordini[o].persona == persone[p].id) {
                printf("%s %d\n", persone[p].nome, ordini[o].importo);
            }
        }
    }
    return 0;
}`,
indizi: [R`Non tutte le persone hanno ordini, e un ordine riporta una persona che non esiste.`],
spiega: R`Chi non ha un corrispondente **sparisce** dal risultato, e nessuno ti avvisa. È una delle cause più comuni di totali sbagliati nei rapporti delle aziende.` },

{ tipo: 'scrivi', titolo: 'L’indice',
teoria: R`Una tabella sta sul disco nell'ordine in cui è stata riempita. Cercare una riga vuol dire leggerle tutte. Un **indice** è un elenco a parte, ordinato, che dice dove si trova ogni riga. Come in fondo a un libro: le pagine non si spostano.`,
testo: R`Leggi una tabella di @n@ righe (al massimo 1000), ognuna con un codice e un prezzo, in disordine. Poi leggi dei codici fino alla fine. Per ognuno scrivi il prezzo, oppure @manca@.

Riempi @indice@ con i numeri delle righe ordinati per codice, e usalo per cercare a metà. I codici sono tutti diversi.`,
...coppia(P`
#include <stdlib.h>

int codice[1000], prezzo[1000], indice[1000];

int per_codice(const void *a, const void *b) {
    int x = codice[*(const int *)a], y = codice[*(const int *)b];
    return (x > y) - (x < y);
}

int main(void) {
    int n, cercato;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &codice[i], &prezzo[i]);
        «¦indice[i] = i;»
    }
    «¦qsort(indice, n, sizeof(int), per_codice);»
    while (scanf("%d", &cercato) == 1) {
        «¦int da = 0, a = n;
        while (da < a) {
            int meta = da + (a - da) / 2;
            if (codice[indice[meta]] < cercato) {
                da = meta + 1;
            } else {
                a = meta;
            }
        }
        if (da < n && codice[indice[da]] == cercato) {
            printf("%d\n", prezzo[indice[da]]);
        } else {
            printf("manca\n");
        }»
    }
    return 0;
}`),
prove: ['3\n50 1 20 2 90 3\n20 90 50 60', '1\n5 100\n4 5 6', `400\n${serie(400, i => `${i * 7919 % 10007} ${i}`)}\n${serie(400, i => i * 7919 * 3 % 10007)}`],
passi: 60000,
indizi: [R`All'inizio @indice[i]@ vale @i@. Dopo @qsort@ con @per_codice@, la riga con il codice più piccolo è @indice[0]@.`, R`Nella ricerca a metà confronta @codice[indice[meta]]@ con il codice cercato: si passa sempre dall'indice.`],
spiega: R`Un indice rende veloce la ricerca e un po' più lenta ogni scrittura, perché va tenuto in ordine. Decidere quali indici creare è metà del lavoro di chi cura un database.` },

{ tipo: 'enigma', titolo: 'Alberi larghi',
teoria: R`Cercare a metà in un miliardo di righe richiede 30 letture. In memoria è niente, su un disco sono 30 attese. Ma un disco legge sempre un **blocco** intero, quindi conviene riempirlo: invece di un codice per nodo, cento codici per nodo. È l'idea del **B-albero**, usato da quasi tutti i database.

Un nodo con 100 codici divide il resto in 101 parti, quindi ha 101 figli.`,
testo: R`La radice contiene 100 codici. Il secondo livello ha 101 nodi da 100 codici. Il terzo ne ha 101 per 101, sempre da 100 codici.

Quanti livelli servono per contenere **un milione** di codici?`,
risposta: '3',
indizi: [R`Primo livello 100. Con il secondo si arriva a 100 + 10 100. Quanti ne aggiunge il terzo?`],
spiega: R`Tre letture da disco invece di venti. E siccome i primi livelli sono piccoli e stanno in memoria, spesso ne basta una.` },

{ tipo: 'ripara', titolo: 'Il bonifico a metà',
teoria: R`Da una transazione si pretendono quattro cose. Che avvenga **tutta o niente**. Che lasci i dati **sensati**. Che non veda i lavori a metà degli **altri**. Che, una volta confermata, **resti**. In inglese le iniziali fanno **ACID**.

La prima si perde facilmente anche dentro un solo programma: basta cominciare a modificare prima di aver controllato.`,
testo: R`Ci sono 5 conti, numerati da 1 a 5, con 100 monete ciascuno. Arrivano spostamenti @da a quanto@. Se il denaro non basta, o se il conto di arrivo non esiste, lo spostamento va annullato e **niente** deve cambiare. Invece le monete spariscono. Correggi @sposta@.`,
...coppia(P`

int sposta(int conto[], int da, int a, int quanto) {
    «conto[da] -= quanto;
    if (conto[da] < 0) {
        return 0;
    }
    if (a < 1 || a > 5) {
        return 0;
    }¦if (a < 1 || a > 5 || conto[da] < quanto) {
        return 0;
    }
    conto[da] -= quanto;»
    conto[a] += quanto;
    return 1;
}

int main(void) {
    int conto[6] = {0, 100, 100, 100, 100, 100}, da, a, quanto;
    while (scanf("%d %d %d", &da, &a, &quanto) == 3) {
        if (!sposta(conto, da, a, quanto)) {
            printf("annullato\n");
        }
    }
    for (int i = 1; i <= 5; i++) {
        printf("%d ", conto[i]);
    }
    printf("\n");
    return 0;
}`),
prove: ['1 2 30', '1 2 130', '1 9 30', '1 2 100 1 2 1 2 1 200', '3 3 50 4 0 10 5 4 100'],
indizi: [R`Da quale punto della funzione in poi non si può più tornare indietro?`, R`Fai **tutti** i controlli prima di cambiare qualunque cosa.`] },

{ tipo: 'scrivi', titolo: 'Fotografie del passato',
teoria: R`Un rapporto lungo legge milioni di righe, e intanto altri scrivono. Se li blocchi, si ferma tutto. Se non li blocchi, leggi un miscuglio di prima e dopo.

I database moderni non cancellano i valori vecchi: aggiungono una **versione** con il suo istante. Chi legge vede i dati come erano nel momento in cui ha cominciato, e nessuno aspetta nessuno.`,
testo: R`Arrivano righe @scrivi istante casella valore@, con istanti sempre crescenti, e @leggi istante casella@. Per ogni lettura scrivi il valore che la casella aveva **in quell'istante**, cioè l'ultimo scritto prima o proprio allora. Se non ce n'era nessuno scrivi @vuota@. Una lettura può guardare nel passato. Le scritture sono al massimo 200.`,
...coppia(P`
#include <string.h>

typedef struct {
    int istante, casella, valore;
} Versione;

int main(void) {
    Versione v[200];
    int n = 0, istante, casella;
    char ordine[10];
    while (scanf("%9s %d %d", ordine, &istante, &casella) == 3) {
        «¦if (strcmp(ordine, "scrivi") == 0) {
            v[n].istante = istante;
            v[n].casella = casella;
            scanf("%d", &v[n].valore);
            n++;
        } else {
            int i = n - 1;
            while (i >= 0 && (v[i].casella != casella || v[i].istante > istante)) {
                i--;
            }
            if (i < 0) {
                printf("vuota\n");
            } else {
                printf("%d\n", v[i].valore);
            }
        }»
    }
    return 0;
}`),
prove: ['scrivi 10 1 100 scrivi 20 1 200 leggi 15 1 leggi 20 1 leggi 5 1', 'leggi 9 3 scrivi 10 3 7 leggi 99 3 leggi 99 4', 'scrivi 1 1 5 scrivi 2 2 6 scrivi 3 1 7 scrivi 4 2 8 leggi 2 1 leggi 3 2 leggi 3 1 leggi 4 2'],
indizi: [R`Le versioni sono già in ordine di tempo. Parti dall'**ultima** e torna indietro.`, R`La prima che trovi con la casella giusta e un istante non successivo è la risposta.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Il tuo database',
testo: R`Costruisci un piccolo database in memoria, con le transazioni annidate. Ogni voce ha un nome (al massimo 19 lettere) e un numero. Arrivano questi ordini:

- @metti nome valore@
- @togli nome@
- @leggi nome@: scrive il valore, oppure @niente@
- @inizia@: apre una transazione. Se ce n'è già una aperta, la nuova sta **dentro** quella
- @annulla@: chiude l'ultima transazione aperta, e tutto torna com'era quando è cominciata
- @conferma@: chiude l'ultima transazione aperta tenendo le modifiche. Se era dentro un'altra, annullando quella di fuori si annullano anche queste

Se non c'è nessuna transazione aperta, @annulla@ e @conferma@ scrivono @nessuna transazione@.

I nomi diversi sono al massimo 50, le modifiche al massimo 500, le transazioni aperte insieme al massimo 50. Copiare tutto a ogni @inizia@ funziona, ma c'è una strada migliore: il diario, usato **al contrario**.`,
...coppia(P`
#include <string.h>

typedef struct {
    char nome[20];
    int presente, valore;
} Voce;

Voce voci[50];
int quante = 0;

«¦typedef struct {
    int quale;
    Voce prima;
} Modifica;

Modifica diario[500];
int righe = 0, inizio[50], aperte = 0;

// la posizione della voce; se il nome è nuovo la crea, non presente
int trova(const char *nome) {
    for (int i = 0; i < quante; i++) {
        if (strcmp(voci[i].nome, nome) == 0) {
            return i;
        }
    }
    strcpy(voci[quante].nome, nome);
    voci[quante].presente = 0;
    voci[quante].valore = 0;
    return quante++;
}

void cambia(int i, int presente, int valore) {
    if (aperte > 0) {
        diario[righe].quale = i;
        diario[righe].prima = voci[i];
        righe++;
    }
    voci[i].presente = presente;
    voci[i].valore = valore;
}

»int main(void) {
    char ordine[20], nome[20];
    int valore;
    while (scanf("%19s", ordine) == 1) {
        «¦if (strcmp(ordine, "metti") == 0) {
            scanf("%19s %d", nome, &valore);
            cambia(trova(nome), 1, valore);
        } else if (strcmp(ordine, "togli") == 0) {
            scanf("%19s", nome);
            cambia(trova(nome), 0, 0);
        } else if (strcmp(ordine, "leggi") == 0) {
            scanf("%19s", nome);
            int i = trova(nome);
            if (voci[i].presente) {
                printf("%d\n", voci[i].valore);
            } else {
                printf("niente\n");
            }
        } else if (strcmp(ordine, "inizia") == 0) {
            inizio[aperte++] = righe;
        } else if (aperte == 0) {
            printf("nessuna transazione\n");
        } else {
            aperte--;
            if (strcmp(ordine, "annulla") == 0) {
                while (righe > inizio[aperte]) {
                    righe--;
                    voci[diario[righe].quale] = diario[righe].prima;
                }
            } else if (aperte == 0) {
                righe = 0;
            }
        }»
    }
    return 0;
}`),
prove: ['metti oro 5 leggi oro togli oro leggi oro leggi ferro', 'metti oro 5 inizia metti oro 9 metti oro 10 leggi oro annulla leggi oro annulla', 'metti a 1 inizia metti a 2 inizia metti a 3 togli b conferma leggi a annulla leggi a conferma', 'inizia metti a 1 conferma leggi a inizia togli a leggi a annulla leggi a', 'metti a 1 metti b 2 inizia metti b 20 inizia metti a 10 togli b annulla leggi a leggi b conferma leggi b annulla'],
indizi: [R`Prima di ogni modifica scrivi in un elenco **com'era** la voce prima. Per annullare, percorri l'elenco dalla fine e rimetti tutto a posto.`, R`@inizia@ deve solo ricordare quanto è lungo l'elenco in quel momento. Serve una pila di lunghezze, perché le transazioni si annidano.`, R`@conferma@ dentro un'altra transazione non tocca l'elenco: così quella di fuori potrà ancora annullare tutto.`],
spiega: R`Il diario in avanti rifà, il diario all'indietro disfa. Con queste due idee i database resistono ai blackout e agli errori, e con la seconda funziona anche il tasto «annulla» dei programmi che usi.` },
]});
