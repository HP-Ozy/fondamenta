TAPPE.push({
nome: 'Corallo', tema: 'Tante mani sulle stesse cose', colore: '#F7A8B8', trama: 'corallo',
intro: R`Intorno all'isola cresce una barriera. La costruiscono milioni di animali minuscoli, tutti insieme, senza nessuno che dia ordini.

Anche un programma può fare più cose nello stesso momento, divise tra **fili** di esecuzione (in inglese **thread**). Condividono la stessa memoria, ed è lì che nascono gli errori più difficili che esistano: compaiono una volta su un milione, e spariscono quando li cerchi.

In questa pagina i fili li imiti tu, passo per passo. Così vedi ogni intreccio possibile, anche quelli rari.`,
zona: 6, comandi: R`in quale ordine più nuclei del processore toccano la stessa memoria`,
macchina: R`Un processore moderno contiene più nuclei, e ognuno lavora per conto suo. La memoria però è una sola. Per questo esistono istruzioni speciali che leggono e scrivono una casella in un colpo unico, senza che gli altri possano mettersi in mezzo. Tutte le protezioni di questo strato poggiano su quelle.`,
usa: {
  Peridotite: R`una riga di C diventa più istruzioni, e tra una e l'altra può succedere di tutto`,
  Camino: R`chi aspetta chi è un grafo, e un cerchio vuol dire blocco`,
  Pomice: R`per essere sicuri si provano tutti gli intrecci`,
  Isola: R`è il sistema operativo a decidere quando un filo si ferma`,
},
reperto: { titolo: 'La sonda che si riavviava', testo: R`Nel luglio del 1997 la sonda Pathfinder arrivò su Marte e, dopo qualche giorno, cominciò a riavviarsi da sola. Un compito urgente aspettava una risorsa tenuta da uno poco importante, e quello non riusciva a finire perché altri compiti gli passavano davanti. I tecnici riprodussero il guasto sulla copia rimasta a terra. Poi mandarono la correzione via radio: in pratica, accendere un'opzione già prevista, per cui chi aspetta presta la sua urgenza a chi lo blocca. Il guasto si era già visto nelle prove prima del lancio, ma così di rado che era stato messo da parte.` },
es: [
{ tipo: 'enigma', titolo: 'L’aggiornamento perduto',
teoria: R`La riga @conto = conto + 50@ sembra un gesto solo. Per il processore sono tre: leggere il conto in un registro, sommare, riscrivere. Un altro filo può infilarsi in mezzo.`,
testo: R`Sul conto ci sono 100 monete. Il filo A ne versa 50, il filo B ne toglie 30. Alla fine dovrebbero essere 120. Qui sotto le istruzioni si sono intrecciate così. Che cosa scrive?`,
codice: M`
int conto = 100;
int registroA, registroB;
registroA = conto;
registroB = conto;
registroA = registroA + 50;
conto = registroA;
registroB = registroB - 30;
conto = registroB;
printf("%d\n", conto);`,
indizi: [R`Che numero ha letto B? E quando lo usa, è ancora quello giusto?`],
spiega: R`Il versamento è scomparso, e nessuna riga è sbagliata. Questo errore si chiama **race condition**: il risultato dipende da chi arriva prima.` },

{ tipo: 'scrivi', titolo: 'Tutti gli intrecci',
teoria: R`Due fili aggiungono 1 allo stesso contatore, @n@ volte ciascuno. Ogni aggiunta è fatta di due istruzioni: **leggi** il contatore nel tuo registro, poi **scrivi** il registro più 1 nel contatore.

A ogni istante può avanzare l'uno o l'altro. Provarli tutti è il backtracking che conosci già: scegli chi avanza, vai avanti, torna e scegli l'altro.`,
testo: R`Leggi @n@ (da 1 a 4) e scrivi il valore finale più piccolo e quello più grande possibili. Completa @prova@: riceve quante istruzioni ha già fatto ogni filo, i due registri e il contatore.`,
...coppia(P`

int n, minimo, massimo;

void prova(int fattiA, int fattiB, int registroA, int registroB, int conto) {
    «¦if (fattiA == 2 * n && fattiB == 2 * n) {
        if (conto < minimo) {
            minimo = conto;
        }
        if (conto > massimo) {
            massimo = conto;
        }
        return;
    }
    if (fattiA < 2 * n) {
        if (fattiA % 2 == 0) {
            prova(fattiA + 1, fattiB, conto, registroB, conto);
        } else {
            prova(fattiA + 1, fattiB, registroA, registroB, registroA + 1);
        }
    }
    if (fattiB < 2 * n) {
        if (fattiB % 2 == 0) {
            prova(fattiA, fattiB + 1, registroA, conto, conto);
        } else {
            prova(fattiA, fattiB + 1, registroA, registroB, registroB + 1);
        }
    }»
}

int main(void) {
    scanf("%d", &n);
    minimo = 2 * n;
    massimo = 0;
    prova(0, 0, 0, 0, 0);
    printf("%d %d\n", minimo, massimo);
    return 0;
}`),
prove: ['1', '2', '3', '4'],
indizi: [R`Quando un filo ha fatto un numero **pari** di istruzioni, la prossima è una lettura. Altrimenti è una scrittura.`, R`Leggere vuol dire richiamare @prova@ con il registro uguale al contatore. Scrivere vuol dire richiamarla con il contatore uguale al registro più 1.`, R`Quando entrambi hanno fatto @2 * n@ istruzioni, aggiorna il minimo e il massimo.`],
spiega: R`Otto aggiunte, e il contatore può finire a 2. Anche con un milione di aggiunte a testa il caso peggiore resterebbe 2. Non capita quasi mai, ed è proprio questo il guaio.` },

{ tipo: 'scrivi', titolo: 'La chiave del bagno',
teoria: R`La difesa più usata è la **chiave** (in inglese **mutex** o **lock**). Chi vuole toccare i dati condivisi prende la chiave. Se ce l'ha un altro, si ferma e aspetta. Quando ha finito la lascia, e passa il prossimo.

Nei programmi veri per il C si scrive @pthread_mutex_lock@ e @pthread_mutex_unlock@. Qui costruisci quello che c'è dietro.`,
testo: R`Arrivano righe @prendi t@ e @lascia t@, dove @t@ è il numero di un filo.

- @prendi@: se la chiave è libera scrivi @t entra@. Altrimenti scrivi @t aspetta@, e il filo si mette in fila
- @lascia@: se la chiave non è di @t@ scrivi @errore@. Altrimenti la chiave passa al primo della fila, e scrivi che entra. Se non aspetta nessuno scrivi @libera@

I fili in attesa, in tutto, non saranno mai più di 100.`,
...coppia(P`
#include <string.h>

int main(void) {
    char ordine[10];
    int t, padrone = 0, fila[100], primo = 0, ultimo = 0;
    while (scanf("%9s %d", ordine, &t) == 2) {
        «¦if (strcmp(ordine, "prendi") == 0) {
            if (padrone == 0) {
                padrone = t;
                printf("%d entra\n", t);
            } else {
                fila[ultimo++] = t;
                printf("%d aspetta\n", t);
            }
        } else if (padrone != t) {
            printf("errore\n");
        } else if (primo == ultimo) {
            padrone = 0;
            printf("libera\n");
        } else {
            padrone = fila[primo++];
            printf("%d entra\n", padrone);
        }»
    }
    return 0;
}`),
prove: ['prendi 1 prendi 2 prendi 3 lascia 1 lascia 2 lascia 3', 'lascia 1 prendi 4 lascia 5 lascia 4 prendi 5', 'prendi 1 prendi 2 lascia 2 lascia 1 prendi 1 lascia 2 lascia 1'],
indizi: [R`Con @padrone == 0@ la chiave è libera.`, R`Passando la chiave direttamente al primo della fila, nessuno può rubargli il posto mentre si sveglia.`] },

{ tipo: 'enigma', titolo: 'Due posti soltanto',
teoria: R`Un **semaforo** è una chiave con un contatore. Parte dal numero di posti disponibili. Chi entra lo abbassa di 1, e se è già a zero aspetta. Chi esce lo rialza, oppure cede il posto a chi aspetta.

Serve quando la risorsa non è una sola, per esempio tre stampanti o dieci collegamenti.`,
testo: R`In questo programma 1 vuol dire «arriva qualcuno» e 0 vuol dire «esce qualcuno». Che cosa scrive?`,
codice: M`
int posti = 2, attesa = 0;
int eventi[8] = {1, 1, 1, 1, 0, 1, 0, 0};
for (int i = 0; i < 8; i++) {
    if (eventi[i] == 1) {
        if (posti > 0) {
            posti--;
        } else {
            attesa++;
        }
    } else if (attesa > 0) {
        attesa--;
    } else {
        posti++;
    }
    printf("%d", attesa);
}
printf("\n%d\n", posti);`,
indizi: [R`I primi due entrano. Il terzo e il quarto aspettano. Quando uno esce, il suo posto va subito a uno che aspetta, quindi @posti@ non cambia.`],
spiega: R`Il semaforo fu inventato da Edsger Dijkstra all'inizio degli anni Sessanta. Con un posto solo funziona come la chiave del bagno.` },

{ tipo: 'ripara', titolo: 'L’abbraccio mortale',
teoria: R`Con due chiavi nasce un pericolo nuovo. Un filo ha la prima e aspetta la seconda, un altro ha la seconda e aspetta la prima. Nessuno lascerà mai niente. Si chiama **deadlock**.

La cura è semplice: decidere un **ordine** tra le chiavi, e prenderle sempre in quell'ordine. Se tutti cominciano dalla più piccola, il cerchio non si può chiudere.`,
testo: R`Due fili spostano denaro tra i conti. Ognuno ha bisogno della chiave di tutti e due i conti, e le prende nell'ordine «da» e poi «a». Con gli spostamenti 1 verso 2 e 2 verso 1 si bloccano. Correggi @sposta@.`,
...coppia(P`

typedef struct {
    int prima, seconda, prese;
} Filo;

int chiave[10] = {0};

Filo sposta(int da, int a) {
    «Filo f = {da, a, 0};¦Filo f = {da < a ? da : a, da < a ? a : da, 0};»
    return f;
}

// il filo prova a prendere la sua prossima chiave: 1 se ci riesce
int avanza(Filo *f, int numero) {
    if (f->prese == 2) {
        return 0;
    }
    int serve = f->prese == 0 ? f->prima : f->seconda;
    if (chiave[serve] != 0) {
        return 0;
    }
    chiave[serve] = numero;
    f->prese++;
    if (f->prese == 2) {
        chiave[f->prima] = 0;
        chiave[f->seconda] = 0;
        printf("filo %d: fatto\n", numero);
    }
    return 1;
}

int main(void) {
    int da, a;
    scanf("%d %d", &da, &a);
    Filo x = sposta(da, a);
    scanf("%d %d", &da, &a);
    Filo y = sposta(da, a);
    while (x.prese < 2 || y.prese < 2) {
        int mosse = avanza(&x, 1);
        mosse += avanza(&y, 2);
        if (mosse == 0) {
            printf("bloccati\n");
            return 0;
        }
    }
    return 0;
}`),
prove: ['1 2 2 1', '1 2 3 4', '7 3 3 7', '1 2 1 2', '5 4 6 5'],
indizi: [R`@prima@ e @seconda@ dicono in quale ordine il filo prenderà le chiavi. Non devono per forza essere «da» e «a».`, R`Metti in @prima@ il numero più piccolo e in @seconda@ il più grande.`] },

{ tipo: 'scrivi', titolo: 'Il cerchio delle attese',
teoria: R`I database non possono imporre un ordine a chi li usa. Allora lasciano che il blocco avvenga, lo **riconoscono** e annullano uno dei contendenti.

Per riconoscerlo si disegna una freccia da chi aspetta a chi lo fa aspettare. Se seguendo le frecce torni al punto di partenza, quei fili sono bloccati per sempre.`,
testo: R`Leggi @n@ fili (al massimo 50), poi per ognuno il numero di quello che sta aspettando, oppure 0 se non aspetta nessuno. Scrivi, in ordine e uno per riga, i fili che fanno parte di un cerchio. Se non ce ne sono scrivi @nessun blocco@.

Attento: chi aspetta un filo bloccato è fermo anche lui, ma **non** fa parte del cerchio.`,
...coppia(M`
int n, aspetta[51], trovati = 0;
scanf("%d", &n);
for (int i = 1; i <= n; i++) {
    scanf("%d", &aspetta[i]);
}
«¦for (int i = 1; i <= n; i++) {
    int x = aspetta[i];
    for (int passo = 1; passo < n && x != 0 && x != i; passo++) {
        x = aspetta[x];
    }
    if (x == i) {
        printf("%d\n", i);
        trovati++;
    }
}
if (trovati == 0) {
    printf("nessun blocco\n");
}»`),
prove: ['4\n2 3 1 1', '3\n2 3 0', '2\n2 1', '6\n2 1 4 5 3 5', '5\n2 3 4 5 4'],
indizi: [R`Per ogni filo segui le frecce. Se trovi 0 la catena finisce. Se ritrovi lui, è in un cerchio.`, R`Potresti finire in un cerchio di cui il filo di partenza non fa parte, e girare per sempre. Dopo @n@ passi fermati.`] },

{ tipo: 'scrivi', titolo: 'Riprova finché ci riesci',
teoria: R`Si può fare a meno della chiave? I processori hanno un'istruzione che, in un colpo solo, dice: «se qui c'è ancora il valore che ho letto, scrivi quello nuovo; altrimenti non toccare niente e avvisami». In inglese è **compare and swap**.

Con quella si lavora con ottimismo: leggi, calcoli, provi a scrivere. Se nel frattempo qualcuno ha cambiato il valore, **ricominci dalla lettura**.`,
testo: R`Scrivi @aggiungi@ usando solo @leggi@ e @cambia_se@. Qui un altro filo dispettoso si mette in mezzo durante le prime letture. Nessuna delle sue modifiche deve andare persa.`,
...coppia(P`

int conto = 0, dispetti;

int leggi(void) {
    int valore = conto;
    if (dispetti > 0) {
        dispetti--;
        conto += 1000;      // l'altro filo è passato proprio adesso
    }
    return valore;
}

// scrive nuovo solo se c'è ancora atteso: 1 se ha scritto
int cambia_se(int atteso, int nuovo) {
    if (conto != atteso) {
        return 0;
    }
    conto = nuovo;
    return 1;
}

void aggiungi(int x) {
    «cambia_se(leggi(), leggi() + x);¦int v;
    do {
        v = leggi();
    } while (!cambia_se(v, v + x));»
}

int main(void) {
    int x;
    scanf("%d", &dispetti);
    while (scanf("%d", &x) == 1) {
        aggiungi(x);
    }
    printf("%d\n", conto);
    return 0;
}`),
prove: ['0 5 6', '1 5 6', '3 1', '7 1 2 3', '2 -1000 4'],
vieta: [/void aggiungi[\s\S]*\b(conto|dispetti)\b[\s\S]*int main/, 'In aggiungi non toccare le variabili condivise: usa solo leggi e cambia_se.'],
indizi: [R`Serve un ciclo che ripete finché @cambia_se@ restituisce 1.`, R`Il valore letto va conservato: serve sia per calcolare il nuovo, sia per dire che cosa ti aspetti di trovare. Se leggi due volte, potresti leggere due valori diversi.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Lettori e scrittori',
teoria: R`Leggere non rovina niente: cento fili possono leggere insieme. Chi scrive invece deve stare da solo. Una chiave che conosce la differenza fa lavorare molti più fili.

Ma attenzione alla giustizia. Se i lettori entrano sempre, uno scrittore può aspettare per sempre. La regola giusta è la **fila**: se qualcuno aspetta, chi arriva dopo si mette dietro.`,
testo: R`Arrivano righe @leggi t@, @scrivi t@ e @fine t@.

- @leggi@: entra subito se non c'è uno scrittore dentro **e** la fila è vuota
- @scrivi@: entra subito se non c'è nessuno dentro (e quindi la fila è vuota)
- chi non può entrare va in fondo alla fila
- @fine@: il filo esce. Poi, dal primo della fila, entrano tutti quelli che possono, fermandosi al primo che non può

Scrivi @t entra@ oppure @t aspetta@ per ogni richiesta, e @t entra@ ogni volta che uno lascia la fila. Le richieste sono al massimo 100, e @fine@ arriva solo da chi è dentro.`,
...coppia(P`
#include <string.h>

«¦typedef struct {
    int numero, scrive;
} Richiesta;

Richiesta fila[100];
int primo = 0, ultimo = 0, lettori = 0, scrittore = 0;

int entra(Richiesta r) {
    if (scrittore || (r.scrive && lettori > 0)) {
        return 0;
    }
    if (r.scrive) {
        scrittore = 1;
    } else {
        lettori++;
    }
    printf("%d entra\n", r.numero);
    return 1;
}

»int main(void) {
    char ordine[10];
    int t;
    while (scanf("%9s %d", ordine, &t) == 2) {
        «¦if (strcmp(ordine, "fine") == 0) {
            if (scrittore) {
                scrittore = 0;
            } else {
                lettori--;
            }
            while (primo < ultimo && entra(fila[primo])) {
                primo++;
            }
        } else {
            Richiesta r = {t, strcmp(ordine, "scrivi") == 0};
            if (primo < ultimo || !entra(r)) {
                fila[ultimo++] = r;
                printf("%d aspetta\n", t);
            }
        }»
    }
    return 0;
}`),
prove: ['leggi 1 leggi 2 scrivi 3 leggi 4 fine 1 fine 2 fine 3', 'scrivi 1 leggi 2 leggi 3 scrivi 4 leggi 5 fine 1 fine 3 fine 2 fine 4 fine 5', 'scrivi 1 scrivi 2 scrivi 3 fine 1 fine 2 fine 3 leggi 4', 'leggi 1 scrivi 2 leggi 3 leggi 4 fine 1 fine 2'],
indizi: [R`Ti bastano due cose per sapere chi è dentro: quanti lettori ci sono, e se c'è uno scrittore.`, R`La fila deve ricordare, per ogni filo, anche **che cosa** voleva fare.`, R`Scrivi una funzione che prova a far entrare una richiesta e dice se ci è riuscita. La usi sia quando arriva, sia quando qualcuno esce.`],
spiega: R`Adesso conosci i tre modi di proteggere dati condivisi: uno alla volta, riprovare, distinguere chi legge da chi scrive. Ce n'è un quarto, spesso il migliore: **non condividerli**.` },
]});
