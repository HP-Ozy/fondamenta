TAPPE.push({
nome: 'Arcipelago', tema: 'Molte macchine, un servizio solo', colore: '#86B6E8', trama: 'arcipelago',
intro: R`Dall'isola se ne vedono altre. Una sola sarebbe fragile: basta una tempesta. Insieme, scambiandosi barche, resistono a tutto.

Quando una macchina non basta, se ne usano molte. I messaggi però arrivano in ritardo, due volte, fuori ordine, o mai. E se una macchina non risponde, non puoi sapere se è morta o solo lenta. Progettare **sistemi distribuiti** vuol dire dare per scontato che qualcosa sia rotto, sempre.`,
zona: 7, comandi: R`tante macchine che non si fidano del filo che le collega`,
macchina: R`Un segnale in una fibra ottica fa circa 200 chilometri in un millesimo di secondo. Andata e ritorno tra Roma e New York richiedono circa 70 millesimi, e nessun programmatore può farci niente. In quel tempo un processore esegue centinaia di milioni di istruzioni. Qui il limite è la fisica, come nel nucleo.`,
usa: {
  Basalto: R`la cache usa una lista con le frecce nei due versi`,
  Gabbro: R`il sigillo di un messaggio si calcola con i bit`,
  Granato: R`un'impronta decide su quale macchina va ogni dato`,
  Isola: R`la regola «via chi non si usa da più tempo» diventa velocissima`,
  Laguna: R`una copia sola dei dati non basta`,
},
reperto: { titolo: 'LO', testo: R`Il 29 ottobre 1969, a Los Angeles, uno studente provò a collegarsi a un computer a più di 500 chilometri di distanza. Doveva scrivere LOGIN. Arrivarono la L e la O, poi il computer dall'altra parte si bloccò. Il primo messaggio della rete da cui nacque Internet fu «LO». Circa un'ora dopo il collegamento riuscì.` },
es: [
{ tipo: 'enigma', titolo: 'Sul retro della busta',
teoria: R`Prima di progettare si fa un conto approssimato. Non serve la precisione, serve l'**ordine di grandezza**: capire se basta una macchina o ne servono mille.

Alcuni numeri utili. Un giorno ha circa centomila secondi (86 400). Un milione di cose da mille byte fa un miliardo di byte, cioè un **gigabyte**.`,
testo: R`Un servizio riceve 50 milioni di messaggi al giorno, da 200 byte ciascuno. Ogni messaggio si conserva in 3 copie. I dischi, in tutto, hanno 1000 gigabyte.

Dopo quanti giorni **interi** non ci sarà posto per un altro giorno di messaggi?`,
risposta: '33',
indizi: [R`50 milioni per 200 byte sono 10 miliardi di byte, cioè 10 gigabyte.`, R`Con 3 copie sono 30 gigabyte al giorno. Quante volte ci sta il 30 nel 1000?`],
spiega: R`Con lo stesso conto: 50 milioni in centomila secondi fanno 500 messaggi al secondo. Una macchina sola può reggerli. I dischi invece vanno comprati ogni mese.` },

{ tipo: 'scrivi', titolo: 'Il sigillo',
teoria: R`Un messaggio può rovinarsi per strada. Chi spedisce aggiunge un piccolo numero calcolato sul contenuto, e chi riceve rifà il conto. Se non torna, chiede di rimandarlo.

La somma dei caratteri non basta: scambiando due lettere resta uguale. Il **CRC** mescola i bit in modo che conti anche la posizione. Si parte da 0. Per ogni carattere si fa lo @^@ con il carattere, poi per 8 volte:

- se il bit più alto (@0x80@) è acceso, si sposta tutto a sinistra di uno e si fa lo @^@ con 7
- altrimenti si sposta soltanto

tenendo sempre gli ultimi 8 bit.`,
testo: R`Leggi parole fino alla fine e per ognuna scrivi il sigillo con @%02X@, che mostra sempre due cifre esadecimali.`,
...coppia(P`

unsigned int sigillo(const char *s) {
    unsigned int r = 0;
    «¦for (int i = 0; s[i] != '\0'; i++) {
        r ^= (unsigned char)s[i];
        for (int b = 0; b < 8; b++) {
            if (r & 0x80) {
                r = (r << 1) ^ 7;
            } else {
                r = r << 1;
            }
            r &= 0xFF;
        }
    }»
    return r;
}

int main(void) {
    char s[100];
    while (scanf("%99s", s) == 1) {
        printf("%02X\n", sigillo(s));
    }
    return 0;
}`),
prove: ['123456789', 'roma amor ramo mora', 'a b ab ba', 'Arcipelago'],
indizi: [R`Due cicli: fuori i caratteri, dentro gli 8 bit.`, R`Guarda il bit più alto **prima** di spostare. Dopo lo spostamento tieni gli ultimi 8 bit con @r & 0xFF@.`],
spiega: R`Roma, amor, ramo e mora hanno le stesse lettere e sigilli diversi. I CRC più lunghi proteggono i cavi di rete, i file compressi e i dischi. Difendono dagli incidenti, però, non da chi imbroglia apposta: per quello servono impronte molto più robuste.` },

{ tipo: 'scrivi', titolo: 'Rimettere in fila',
teoria: R`I messaggi viaggiano divisi in **pacchetti** numerati, e ogni pacchetto può fare una strada diversa. Chi riceve li rimette in ordine, butta i doppioni, e dopo ogni arrivo risponde con il numero del **prossimo che gli manca**. Così chi spedisce sa che cosa rimandare. Su questo schema, che si chiama **TCP**, si regge quasi tutta Internet.`,
testo: R`Arrivano pacchetti @numero parola@, con i numeri da 1 a 100, in disordine e a volte ripetuti. Dopo ogni arrivo consegna, una per riga, tutte le parole che ora si possono leggere in ordine. Poi scrivi @aspetto k@, dove @k@ è il prossimo numero che manca.`,
...coppia(P`
#include <string.h>

int main(void) {
    char arrivata[102][20] = {{0}}, parola[20];
    int numero, atteso = 1;
    while (scanf("%d %19s", &numero, parola) == 2) {
        «¦strcpy(arrivata[numero], parola);
        while (arrivata[atteso][0] != '\0') {
            printf("%s\n", arrivata[atteso]);
            atteso++;
        }»
        printf("aspetto %d\n", atteso);
    }
    return 0;
}`),
prove: ['1 ciao 3 belle 2 isole', '2 b 2 b 1 a 1 a 3 c', '4 d 3 c 2 b 1 a', '1 solo'],
indizi: [R`Ogni parola ha già il suo posto: la casella con il suo numero. Le caselle ancora vuote cominciano con lo zero finale.`, R`Un solo pacchetto può sbloccarne tanti. Serve un @while@, non un @if@.`] },

{ tipo: 'scrivi', titolo: 'L’anello',
teoria: R`I dati sono troppi per una macchina, e vanno divisi. L'idea ovvia è quella delle tabelle hash: impronta, poi resto della divisione per il numero di macchine. Ma se da 4 macchine passi a 5, quattro dati su cinque cambiano posto, e la rete si intasa.

Allora si mette tutto su un **anello** numerato da 0 a 999, macchine e dati. Ogni dato va alla prima macchina che incontra girando in avanti. Se aggiungi una macchina, si spostano solo i dati del suo tratto.`,
testo: R`Leggi quante macchine ci sono (al massimo 50) e la loro posizione sull'anello, in disordine. Poi leggi le impronte dei dati fino alla fine. Per ognuna scrivi la posizione della macchina che lo conserva: la prima con posizione **uguale o maggiore**. Dopo la più alta si ricomincia dalla più bassa.`,
...coppia(M`
int n, macchina[50], dato;
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &macchina[i]);
}
while (scanf("%d", &dato) == 1) {
    «¦int scelta = -1, bassa = macchina[0];
    for (int i = 0; i < n; i++) {
        if (macchina[i] >= dato && (scelta == -1 || macchina[i] < scelta)) {
            scelta = macchina[i];
        }
        if (macchina[i] < bassa) {
            bassa = macchina[i];
        }
    }
    printf("%d\n", scelta == -1 ? bassa : scelta);»
}`),
prove: ['3\n700 100 400\n50 100 101 650 800', '1\n500\n0 500 999', '4\n700 100 400 550\n50 100 101 450 650 800', '2\n999 0\n0 1 999'],
indizi: [R`Ti servono due cose: la più piccola tra le macchine **da lì in avanti**, e la più piccola in assoluto.`, R`Se davanti non c'è nessuna macchina, hai fatto il giro: tocca alla più bassa.`],
spiega: R`Confronta la prima e la terza prova. È arrivata la macchina 550, e ha preso in carico solo i dati tra 401 e 550. Tutti gli altri sono rimasti fermi.` },

{ tipo: 'scrivi', titolo: 'Il secchio dei gettoni',
teoria: R`Se un cliente manda mille richieste al secondo, gli altri restano a secco. Serve un limite che permetta qualche raffica ma non l'abuso.

Ogni cliente ha un secchio. Nel secchio cadono gettoni a ritmo costante, e quando è pieno quelli in più si perdono. Ogni richiesta ne consuma uno. Se il secchio è vuoto, la richiesta viene respinta.

Qui secondi per gettoni può superare un @int@, che si ferma a circa due miliardi. Serve un @long long@, un intero da 64 bit, che si mostra con @%lld@.`,
testo: R`Leggi quanti gettoni contiene il secchio e quanti ne cadono al secondo. Il secchio parte pieno. Poi leggi gli istanti delle richieste, in secondi e mai decrescenti. Per ognuna scrivi @passa@ o @respinta@.

Non simulare ogni secondo: tra due richieste possono passare anni.`,
...coppia(M`
int capienza, ritmo, adesso, prima = 0;
scanf("%d %d", &capienza, &ritmo);
long long gettoni = capienza;
while (scanf("%d", &adesso) == 1) {
    «¦gettoni += (long long)(adesso - prima) * ritmo;
    if (gettoni > capienza) {
        gettoni = capienza;
    }
    prima = adesso;
    if (gettoni > 0) {
        gettoni--;
        printf("passa\n");
    } else {
        printf("respinta\n");
    }»
}`),
prove: ['3 1\n0 0 0 0 1 1', '2 1\n10 10 10 11 12 20 20 20', '1 5\n0 0 1 1 2', '5 1000\n0 2000000000 2000000000'],
passi: 1000,
indizi: [R`Quando arriva una richiesta, calcola in un colpo solo quanti gettoni sono caduti dall'ultima volta: secondi passati per ritmo.`, R`Prima aggiungi, poi taglia alla capienza, poi decidi. E ricordati l'istante **anche** se respingi.`, R`Secondi per ritmo può superare un @int@: moltiplica con @long long@.`] },

{ tipo: 'enigma', titolo: 'La maggioranza',
teoria: R`I dati stanno in più copie, e alcune macchine possono essere spente. Come si fa a leggere sempre l'ultimo valore, senza aspettare che rispondano tutte?

Si scrive su un certo numero di copie e si legge da un certo numero di copie, scelti in modo che i due gruppi abbiano **per forza** almeno una macchina in comune. Quella conosce l'ultimo valore. Ogni valore porta con sé un numero di versione, e tra le risposte si tiene la più recente.`,
testo: R`Le copie sono 7. Una scrittura vale quando l'hanno confermata 5 copie.

Quante copie bisogna leggere, **come minimo**, per essere sicuri di trovare l'ultimo valore?`,
risposta: '3',
indizi: [R`Nel caso peggiore, quante copie sono rimaste indietro?`, R`Se ne leggi solo 2, potrebbero essere proprio le 2 non aggiornate.`],
spiega: R`La regola è: copie scritte + copie lette > copie totali. Quando la rete si divide in due, però, chi resta in minoranza deve scegliere: smettere di rispondere, oppure rischiare di dire cose vecchie. Non esiste una terza possibilità, ed è dimostrato.` },

{ tipo: 'ripara', titolo: 'Pagare due volte',
teoria: R`Mandi un pagamento e la risposta non arriva. È andato perso il pagamento, o la risposta? Non puoi saperlo, quindi riprovi. E rischi di pagare due volte.

La cura è un numero unico per ogni richiesta, scelto da chi la manda. Se arriva una richiesta con un numero già visto, il servitore **non la esegue**, e ripete la risposta che aveva dato la prima volta. Una richiesta che si può ripetere senza danni si chiama **idempotente**.`,
testo: R`Arrivano richieste @numero importo@, con i numeri da 1 a 999. Il servitore aggiunge l'importo al saldo e risponde con il saldo dopo l'operazione, che non è mai zero. Con le richieste ripetute sbaglia. Correggilo.`,
...coppia(M`
int numero, importo, saldo = 0;
int risposta[1000] = {0};
while (scanf("%d %d", &numero, &importo) == 2) {
    «saldo += importo;
    risposta[numero] = saldo;¦if (risposta[numero] == 0) {
        saldo += importo;
        risposta[numero] = saldo;
    }»
    printf("%d\n", risposta[numero]);
}
printf("saldo %d\n", saldo);`),
prove: ['1 50 2 30 1 50', '7 10 7 10 7 10', '1 5 2 5 3 5', '1 100 2 -40 2 -40 3 10 1 100'],
indizi: [R`L'array @risposta@ sa già se un numero è stato visto: vale 0 finché non c'è una risposta.`, R`Al doppione va ripetuta la risposta di **allora**, non il saldo di adesso.`] },

{ tipo: 'scrivi', titolo: 'L’ordine senza orologi',
teoria: R`Gli orologi di due macchine non segnano mai esattamente la stessa ora. Come si stabilisce allora che cosa è successo prima?

Nel 1978 Leslie Lamport propose di non usare il tempo, ma un contatore. Ogni macchina ha il suo, e lo aumenta di 1 a ogni evento. Quando manda un messaggio ci scrive sopra il contatore. Chi lo riceve porta il proprio al **più grande** tra i due, e poi aggiunge 1. Così chi riceve viene sempre dopo chi ha spedito.`,
testo: R`Ci sono macchine numerate da 1 a 9, con i contatori a 0. Arrivano righe:

- @fa m@: sulla macchina @m@ succede qualcosa
- @manda a b@: la macchina @a@ spedisce un messaggio (è un evento), e la macchina @b@ lo riceve

Dopo ogni riga scrivi il contatore dell'ultima macchina coinvolta, cioè @m@ oppure @b@.`,
...coppia(P`
#include <string.h>

int main(void) {
    int t[10] = {0}, a, b;
    char ordine[10];
    while (scanf("%9s %d", ordine, &a) == 2) {
        «¦t[a]++;
        if (strcmp(ordine, "manda") == 0) {
            scanf("%d", &b);
            if (t[a] > t[b]) {
                t[b] = t[a];
            }
            t[b]++;
            a = b;
        }
        printf("%d\n", t[a]);»
    }
    return 0;
}`),
prove: ['fa 1 fa 1 manda 1 2 fa 2 fa 3', 'manda 1 2 manda 2 3 manda 3 1', 'fa 2 fa 2 fa 2 fa 2 fa 2 manda 1 2 manda 2 1', 'fa 9'],
indizi: [R`Spedire è un evento: prima aumenta il contatore di @a@, poi quel valore parte con il messaggio.`, R`Chi riceve prende il massimo tra il suo e quello arrivato, **poi** aggiunge 1.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'La memoria veloce',
teoria: R`Davanti a quasi ogni servizio c'è una **cache**: le risposte chieste di recente, tenute in memoria. Quando è piena esce quella usata da più tempo, come nell'Isola. Là però cercavi il più vecchio guardandoli tutti. Con un milione di voci non si può.

Serve che trovare, spostare e togliere costino **sempre uguale**, quante che siano le voci. Nessuna struttura che conosci ci riesce da sola. Due insieme sì.`,
testo: R`Leggi quante voci contiene la cache (da 1 a 500), poi gli ordini fino alla fine. Le chiavi vanno da 0 a 9999.

- @metti chiave valore@: aggiunge la voce, o cambia il valore se c'è già. Se non c'è posto, prima esce quella usata da più tempo
- @leggi chiave@: scrive il valore, oppure @-1@

Sia @metti@ sia @leggi@ contano come uso, quando la voce c'è. L'ultima prova ha molte voci: scorrerle tutte a ogni ordine costa troppi passi.`,
...coppia(P`
#include <string.h>

«¦// Le voci formano un cerchio, dalla più recente alla più vecchia.
// La voce 0 non contiene dati: segna dove il cerchio comincia e finisce.
int chiave[501], valore[501], dopo[501], prima[501];
int dove[10000];        // in quale voce sta ogni chiave, 0 se non c'è
int usate = 0;

void stacca(int i) {
    dopo[prima[i]] = dopo[i];
    prima[dopo[i]] = prima[i];
}

void in_testa(int i) {
    dopo[i] = dopo[0];
    prima[i] = 0;
    prima[dopo[0]] = i;
    dopo[0] = i;
}

»int main(void) {
    int posti, k, v;
    char ordine[10];
    scanf("%d", &posti);
    while (scanf("%9s %d", ordine, &k) == 2) {
        «¦int i = dove[k];
        if (strcmp(ordine, "leggi") == 0) {
            printf("%d\n", i == 0 ? -1 : valore[i]);
            if (i == 0) {
                continue;
            }
            stacca(i);
        } else {
            scanf("%d", &v);
            if (i != 0) {
                stacca(i);
            } else if (usate < posti) {
                i = ++usate;
            } else {
                i = prima[0];
                stacca(i);
                dove[chiave[i]] = 0;
            }
            chiave[i] = k;
            valore[i] = v;
            dove[k] = i;
        }
        in_testa(i);»
    }
    return 0;
}`),
prove: ['2\nmetti 1 10 metti 2 20 leggi 1 metti 3 30 leggi 2 leggi 1 leggi 3', '1\nmetti 5 1 metti 5 2 leggi 5 metti 6 3 leggi 5 leggi 6', '3\nleggi 0 metti 0 7 metti 1 8 metti 2 9 metti 0 70 metti 3 5 leggi 1 leggi 0 leggi 2 leggi 3', `300\n${serie(300, i => `metti ${i} ${i * 2}`)} ${serie(300, i => `leggi ${i * 7 % 600}`)} ${serie(300, i => `metti ${i + 1000} 1`)} ${serie(20, i => `leggi ${i * 7}`)}`],
passi: 60000,
indizi: [R`Un array indicizzato dalla chiave dice subito **dove** sta la voce. Una lista ordinata per uso dice subito **chi** è la più vecchia.`, R`Per togliere una voce dal mezzo di una lista senza percorrerla, ogni voce deve conoscere sia quella dopo sia quella prima: è una **lista doppia**.`, R`I casi speciali (lista vuota, primo, ultimo) spariscono se chiudi la lista in un cerchio che passa da una voce finta, la numero 0.`, R`Scrivi due funzioni, una che stacca una voce e una che la mette in testa. Ogni ordine è una combinazione di quelle due.`],
spiega: R`È una delle domande più famose dei colloqui di lavoro per programmatori, e non per caso. Non chiede di ricordare una struttura: chiede di **comporne** due.` },
]});
