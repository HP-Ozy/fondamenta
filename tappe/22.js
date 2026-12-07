TAPPE.push({
nome: 'Isola', tema: 'Il sistema operativo: dividere una macchina sola', colore: '#A9CF8F', trama: 'isola',
intro: R`Il vulcano è uscito dall'acqua. Dopo qualche anno arrivano i licheni, poi i semi, poi gli uccelli. Su un'isola lo spazio è poco e tutti devono starci insieme.

Anche il tuo computer è uno solo, e ci vivono centinaia di programmi. Ognuno crede di avere il processore e la memoria tutti per sé. Chi mantiene l'illusione è il **sistema operativo**. Qui ne costruisci i pezzi principali.`,
zona: 6, comandi: R`quale programma usa il processore, e quale pezzo di memoria vede`,
macchina: R`Il sistema operativo è un programma come gli altri, con un privilegio. Un orologio dentro il computer interrompe chiunque stia lavorando, molte volte al secondo, e ridà il comando a lui. Senza quel filo che arriva dall'orologio, un solo ciclo infinito bloccherebbe tutto.`,
usa: {
  Gneiss: R`hai usato @malloc@ per tutto il viaggio: adesso lo costruisci`,
  Basalto: R`i programmi pronti aspettano in una fila circolare`,
  Nucleo: R`il processore che hai costruito esegue una cosa sola alla volta`,
  Ossidiana: R`un sistema deve reggere anche i programmi scritti male`,
},
reperto: { titolo: 'Le parole d’ordine di tutti', testo: R`All'inizio degli anni Sessanta, al MIT, vicino a Boston, nacque uno dei primi sistemi che facevano usare un computer a molte persone insieme. Aveva anche le parole d'ordine. Un giorno chi si collegava trovò sullo schermo, al posto del messaggio di benvenuto, l'elenco delle parole d'ordine di tutti. Due amministratori avevano modificato due file nello stesso momento, e il programma usava per entrambi un file provvisorio con lo stesso nome. Era stato pensato per una persona sola.` },
es: [
{ tipo: 'enigma', titolo: 'A turno',
teoria: R`Un processore solo, tanti programmi. Il trucco più semplice è il **turno**: ogni programma lavora per un tempo breve, poi va in fondo alla fila e passa il successivo. I turni durano pochi millesimi di secondo, e a te sembra che tutto avanzi insieme.

Il turno si chiama **quanto**. Se un programma finisce prima, il successivo comincia subito.`,
testo: R`Tre programmi sono in fila all'istante 0, in quest'ordine: A deve lavorare 5 millesimi, B 2, C 4. Il quanto è di 2 millesimi.

A quale istante finisce **C**?`,
risposta: '10',
indizi: [R`Disegna una riga del tempo. Da 0 a 2 lavora A, da 2 a 4 lavora B, e ha finito.`, R`Dopo B la fila è: C, A. Ad A mancano 3 millesimi, a C ne mancano 4.`],
spiega: R`A e C insieme impiegano lo stesso tempo che se andassero uno dopo l'altro. Il turno non fa risparmiare lavoro: fa in modo che nessuno aspetti troppo.` },

{ tipo: 'scrivi', titolo: 'Il direttore dei turni',
teoria: R`La parte del sistema operativo che sceglie il prossimo si chiama **scheduler**. Il suo compito più delicato è non dimenticare nessuno.`,
testo: R`Leggi quanti programmi ci sono (al massimo 20), il quanto e il tempo di lavoro di ognuno. Sono tutti in fila dall'istante 0. Scrivi, una riga per programma e nell'ordine in cui **finiscono**, il suo numero (da 1) e l'istante.`,
...coppia(M`
int n, quanto, manca[20];
scanf("%d %d", &n, &quanto);
for (int i = 0; i < n; i++) {
    scanf("%d", &manca[i]);
}
«¦int ora = 0, finiti = 0;
while (finiti < n) {
    for (int i = 0; i < n; i++) {
        if (manca[i] == 0) {
            continue;
        }
        int lavora = manca[i] < quanto ? manca[i] : quanto;
        ora += lavora;
        manca[i] -= lavora;
        if (manca[i] == 0) {
            finiti++;
            printf("%d %d\n", i + 1, ora);
        }
    }
}»`),
prove: ['3 2\n5 2 4', '1 10\n3', '4 1\n3 3 3 3', '3 100\n30 20 10', '5 3\n9 1 6 3 12'],
indizi: [R`Nessuno arriva dopo, quindi la fila gira sempre nello stesso ordine. Basta scorrere l'array più volte, saltando chi ha finito.`, R`Ognuno lavora per il più piccolo tra il quanto e quello che gli manca.`] },

{ tipo: 'scrivi', titolo: 'La memoria finta',
teoria: R`Gli indirizzi che hai visto finora non sono quelli veri. Ogni programma ha una sua numerazione, e il processore la traduce a ogni accesso. Si chiama **memoria virtuale**.

La memoria è divisa in **pagine** tutte uguali. Una tabella dice, per ogni pagina finta, dove sta quella vera. La posizione dentro la pagina non cambia. Con pagine da 256 byte, l'indirizzo 600 è nella pagina 2, posizione 88.

Se la pagina non è nella tabella il processore si ferma e avvisa il sistema operativo, che di solito chiude il programma. È l'errore che in C si vede più spesso: **segmentation fault**.`,
testo: R`Leggi la tabella di un programma: 8 numeri, la pagina vera di ogni pagina finta, oppure @-1@ se non c'è. Poi leggi gli indirizzi finti fino alla fine. Per ognuno scrivi l'indirizzo vero, oppure @vietato@. Le pagine sono da 256 byte.`,
...coppia(M`
int tabella[8], indirizzo;
for (int i = 0; i < 8; i++) {
    scanf("%d", &tabella[i]);
}
while (scanf("%d", &indirizzo) == 1) {
    «¦int pagina = indirizzo / 256;
    if (indirizzo < 0 || pagina >= 8 || tabella[pagina] == -1) {
        printf("vietato\n");
    } else {
        printf("%d\n", tabella[pagina] * 256 + indirizzo % 256);
    }»
}`),
prove: ['5 -1 9 -1 -1 -1 -1 0\n600 0 255 256', '5 -1 9 -1 -1 -1 -1 0\n1792 2047 2048 -1 100000', '0 1 2 3 4 5 6 7\n1000 1 2047'],
indizi: [R`La pagina è la divisione per 256, la posizione dentro la pagina è il resto.`, R`Anche un indirizzo negativo o troppo grande è vietato. Controllalo **prima** di guardare nella tabella.`],
spiega: R`È per questo che un programma non può leggere la memoria di un altro: i suoi indirizzi non ci arrivano. Due programmi possono usare lo stesso numero 600 e trovarci cose diverse.` },

{ tipo: 'enigma', titolo: 'Righe o colonne',
teoria: R`Nell'Arenaria hai letto della **cache**, la memoria piccola e veloce vicino al processore. Quando chiedi una casella, arriva tutto il **blocco** in cui si trova. Se la prossima casella è nello stesso blocco, non aspetti.`,
testo: R`Questo programma imita una cache che tiene un solo blocco da 8 caselle, e conta quante volte deve andare a prenderne uno nuovo. La griglia è 8 per 8, conservata riga dopo riga. Che cosa scrive?`,
codice: P`

int dentro = -1, attese = 0;

void leggi(int casella) {
    if (casella / 8 != dentro) {
        dentro = casella / 8;
        attese++;
    }
}

int main(void) {
    for (int riga = 0; riga < 8; riga++) {
        for (int colonna = 0; colonna < 8; colonna++) {
            leggi(riga * 8 + colonna);
        }
    }
    printf("%d\n", attese);
    dentro = -1;
    attese = 0;
    for (int colonna = 0; colonna < 8; colonna++) {
        for (int riga = 0; riga < 8; riga++) {
            leggi(riga * 8 + colonna);
        }
    }
    printf("%d\n", attese);
    return 0;
}`,
indizi: [R`Nel primo giro le caselle lette sono 0, 1, 2, 3... Nel secondo sono 0, 8, 16, 24...`],
spiega: R`Stesse caselle, stesso numero di letture, e otto volte più attese. Su una griglia grande, scambiare due righe di codice può rendere un programma vero molte volte più veloce.` },

{ tipo: 'ripara', titolo: 'Il magazzino storto',
teoria: R`Il modo più veloce di distribuire memoria è l'**arena**: un blocco grande e un segnaposto che avanza. Per restituire tutto si riporta il segnaposto a zero.

C'è una regola da rispettare, e l'hai incontrata con gli spazi vuoti delle struct. Ogni pezzo deve cominciare a un indirizzo multiplo di 8, così ci può stare qualunque tipo di dato.`,
testo: R`La funzione @prendi@ dice a quale posizione comincia il pezzo richiesto. Dopo una richiesta di 5 byte il pezzo successivo comincia in un punto storto. Correggila: i pezzi devono cominciare sempre a un multiplo di 8, sprecando il meno possibile. Se il pezzo non ci sta, @prendi@ restituisce @-1@ e il segnaposto non si muove.`,
...coppia(P`

int usati = 0;

int prendi(int byte) {
    int inizio = «usati¦(usati + 7) / 8 * 8»;
    if (inizio + byte > 100) {
        return -1;
    }
    usati = inizio + byte;
    return inizio;
}

int main(void) {
    int byte;
    while (scanf("%d", &byte) == 1) {
        printf("%d\n", prendi(byte));
    }
    return 0;
}`),
prove: ['5 8 1 1', '8 8 16', '1 90 4 4', '97 1', '100 1'],
indizi: [R`Serve il multiplo di 8 più piccolo che sia almeno @usati@. Con 5 è 8, con 8 è ancora 8, con 9 è 16.`, R`La divisione intera tronca. Se prima aggiungi 7, arrotonda in su.`] },

{ tipo: 'scrivi', titolo: 'Chi mandare via',
teoria: R`Quando la memoria è piena, il sistema sposta una pagina sul disco per fare posto. Quale? Se sceglie male, dovrà riprenderla subito, e il disco è migliaia di volte più lento.

Non si può conoscere il futuro, ma il passato aiuta. Si manda via quella **usata meno di recente**, perché chi è stato usato poco fa lo sarà ancora. In inglese è **LRU**, least recently used.`,
testo: R`Leggi quante pagine ci stanno in memoria (al massimo 10), poi l'elenco delle pagine richieste (numeri positivi). La memoria all'inizio è vuota. Scrivi quante volte la pagina richiesta **non** c'era.`,
...coppia(M`
int posti, pagina, ora = 0, mancate = 0;
int dentro[10] = {0}, usata[10] = {0};
scanf("%d", &posti);
while (scanf("%d", &pagina) == 1) {
    ora++;
    «¦int dove = -1, vecchia = 0;
    for (int i = 0; i < posti; i++) {
        if (dentro[i] == pagina) {
            dove = i;
        }
        if (usata[i] < usata[vecchia]) {
            vecchia = i;
        }
    }
    if (dove == -1) {
        mancate++;
        dove = vecchia;
        dentro[dove] = pagina;
    }
    usata[dove] = ora;»
}
printf("%d\n", mancate);`),
prove: ['3\n1 2 3 1 4 1 2', '1\n5 5 5 6 5', '2\n1 2 1 3 1 2', '4\n1 2 3 4 5 1 2 3 4 5', '5\n1 2 3 4 5 1 2 3 4 5'],
indizi: [R`Per ogni posto ricorda quale pagina contiene e l'ultimo istante in cui è servita. I posti vuoti hanno istante 0, quindi vengono scelti per primi.`, R`L'istante va aggiornato **anche** quando la pagina c'era già.`],
spiega: R`Guarda le ultime due prove. Le pagine sono cinque e girano in tondo. Con quattro posti la pagina che serve è sempre quella appena mandata via. Con un posto in più, dal secondo giro non manca più niente.` },

{ tipo: 'enigma', titolo: 'Tanto spazio, nessun posto',
teoria: R`Prendendo e restituendo pezzi di misure diverse, la memoria libera si riduce a ritagli. È la **frammentazione**: in totale ce n'è abbastanza, ma nessun pezzo è grande quanto serve.

Per scegliere il ritaglio ci sono due idee. Il **primo** che basta, oppure il **più piccolo** che basta.`,
testo: R`I ritagli liberi sono di 30, 10 e 25. Arrivano tre richieste: 10, 20, 30. Il programma prova i due metodi e scrive che cosa resta di ogni ritaglio. Che cosa scrive?`,
codice: P`

int main(void) {
    int chiesti[3] = {10, 20, 30};
    for (int metodo = 1; metodo <= 2; metodo++) {
        int liberi[3] = {30, 10, 25};
        for (int r = 0; r < 3; r++) {
            int scelto = -1;
            for (int i = 0; i < 3; i++) {
                if (liberi[i] < chiesti[r]) {
                    continue;
                }
                if (scelto == -1 || (metodo == 2 && liberi[i] < liberi[scelto])) {
                    scelto = i;
                }
            }
            if (scelto == -1) {
                printf("niente per %d\n", chiesti[r]);
            } else {
                liberi[scelto] -= chiesti[r];
            }
        }
        printf("%d %d %d\n", liberi[0], liberi[1], liberi[2]);
    }
    return 0;
}`,
indizi: [R`Con il primo metodo la richiesta da 10 rovina il ritaglio da 30. Poi quella da 20 usa quello che ne resta.`],
spiega: R`Non vince sempre il secondo metodo. Cercare il più piccolo costa tempo e lascia tanti ritagli minuscoli. I @malloc@ veri mescolano varie idee.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il tuo malloc',
teoria: R`Come fa @free@ a sapere quanto è grande il pezzo, se gli dai solo l'indirizzo? La misura sta scritta **subito prima** del pezzo, in una casella che @malloc@ ha tenuto per sé. Sommando la misura si arriva alla casella del pezzo dopo, e così si attraversa tutta la memoria.`,
testo: R`La memoria è un array di 100 @int@. Ogni pezzo comincia con una casella di intestazione che contiene la sua misura, intestazione esclusa: **positiva** se è libero, **negativa** se è occupato. All'inizio c'è un solo pezzo libero da 99.

- @prendi@ cerca il **primo** pezzo libero abbastanza grande. Se avanza spazio lo divide in due: la prima parte è occupata, il resto diventa un nuovo pezzo libero con la sua intestazione. Il resto può anche misurare 0. Restituisce la posizione della prima casella utile, oppure @-1@
- @rendi@ libera il pezzo che comincia in quella posizione, e poi **fonde** tutti i pezzi liberi vicini

Alla fine il programma scrive la misura del pezzo libero più grande.`,
...coppia(P`
#include <stdlib.h>
#include <string.h>

int m[100] = {99};

int prendi(int n) {
    «¦for (int p = 0; p < 100; p += abs(m[p]) + 1) {
        if (m[p] >= n) {
            if (m[p] > n) {
                m[p + n + 1] = m[p] - n - 1;
            }
            m[p] = -n;
            return p + 1;
        }
    }
    return -1;»
}

void rendi(int posizione) {
    «¦m[posizione - 1] = -m[posizione - 1];
    int p = 0;
    while (p < 100) {
        int dopo = p + abs(m[p]) + 1;
        if (dopo < 100 && m[p] >= 0 && m[dopo] >= 0) {
            m[p] += m[dopo] + 1;
        } else {
            p = dopo;
        }
    }»
}

int main(void) {
    char ordine[10];
    int x, massimo = 0;
    while (scanf("%9s %d", ordine, &x) == 2) {
        if (strcmp(ordine, "prendi") == 0) {
            printf("%d\n", prendi(x));
        } else {
            rendi(x);
        }
    }
    for (int p = 0; p < 100; p += abs(m[p]) + 1) {
        if (m[p] > massimo) {
            massimo = m[p];
        }
    }
    printf("libero %d\n", massimo);
    return 0;
}`),
prove: ['prendi 10 prendi 20 rendi 1 prendi 5', 'prendi 99 prendi 1 rendi 1', 'prendi 10 prendi 10 prendi 10 rendi 1 rendi 23 rendi 12', 'prendi 30 prendi 30 prendi 30 prendi 30 rendi 32 prendi 29 prendi 1 rendi 1 prendi 31', 'prendi 49 prendi 49 rendi 1 rendi 51 prendi 98'],
indizi: [R`Per passare da un pezzo al successivo: @p += abs(m[p]) + 1@. Parti da 0 e fermati a 100.`, R`Quando dividi un pezzo da @m[p]@ per darne @n@, il nuovo pezzo comincia in @p + n + 1@ e misura @m[p] - n - 1@, perché una casella serve all'intestazione.`, R`Per fondere, scorri la memoria dall'inizio. Se questo pezzo e quello dopo sono liberi uniscili, e **resta fermo**: forse anche il prossimo è libero.`],
spiega: R`È il cuore dei @malloc@ veri. Adesso sai che cosa succede quando scrivi oltre la fine di un pezzo: cancelli l'intestazione di quello dopo, e il guasto esplode molto più tardi, dentro una @free@ innocente.` },
]});
