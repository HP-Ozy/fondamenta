// I due tipi di transistor, visti come interruttori: 1 se lasciano passare la corrente.
const INTERRUTTORI = R`

int tipoN(int comando) {
    return comando == 1;
}

int tipoP(int comando) {
    return comando == 0;
}
`;

TAPPE.push({
nome: 'Nucleo', tema: 'Elettricità: l’interruttore e la corrente', colore: '#F79A5B', trama: 'nucleo',
intro: R`Il nucleo della Terra è fatto soprattutto di ferro. La parte esterna è liquida, e muovendosi genera correnti elettriche enormi: sono loro a creare il campo magnetico del pianeta. Anche in fondo a un computer c'è la corrente.

Qui gli 0 e gli 1 non esistono ancora. Esistono tensioni, e sei tu a decidere che cosa vogliono dire.`,
zona: 4, comandi: R`la corrente, un interruttore alla volta`,
macchina: R`Più giù di così nessun programma arriva: resta la fisica. Una tensione alta vale 1, una bassa vale 0, e un **transistor** è un interruttore comandato da un'altra tensione. In C puoi solo simularlo, ma tutto quello che hai scritto finora, per funzionare, finisce qui.`,
usa: {
  Sabbia: R`leggere una tensione vuol dire confrontarla con due soglie`,
  Peridotite: R`nell'ultima sfida riaccendi la macchina e le fai eseguire un programma`,
  Ringwoodite: R`la somma passa dalle otto colonne`,
  Bridgmanite: R`la porta NAND è fatta di quattro interruttori`,
},
reperto: { titolo: 'La falena nel relè', testo: R`Il 9 settembre 1947, all'università di Harvard, gli operatori del calcolatore Mark II cercavano la causa di un guasto. Dentro un relè, un interruttore mosso da un elettromagnete, trovarono una falena. La attaccarono con il nastro adesivo sul registro e accanto scrissero, in inglese: «primo caso reale di insetto trovato». La battuta funzionava perché gli ingegneri chiamavano già «bug», insetto, i difetti delle macchine. Il registro, con la falena, è finito in un museo.` },
es: [
{ tipo: 'enigma', titolo: 'Due tensioni',
teoria: R`In un filo non ci sono numeri. C'è una **tensione**, che può avere qualunque valore. Per farne un bit ci si mette d'accordo. Con un'alimentazione di 1000 millivolt, cioè un volt, possiamo dire:

- da 700 in su vale 1
- da 300 in giù vale 0
- in mezzo non vale niente: è una **terra di nessuno**

Sembra uno spreco, ed è invece il segreto del digitale. Un disturbo può spostare la tensione di 200 millivolt senza cambiare il bit.`,
testo: R`Nel programma -1 vuol dire «non si capisce». Che cosa scrive?`,
codice: P`

int leggi(int millivolt) {
    if (millivolt >= 700) {
        return 1;
    }
    if (millivolt <= 300) {
        return 0;
    }
    return -1;
}

int main(void) {
    int disturbo = 250;
    printf("%d\n", leggi(1000));
    printf("%d\n", leggi(1000 - disturbo));
    printf("%d\n", leggi(0 + disturbo));
    printf("%d\n", leggi(1000 - 2 * disturbo));
    return 0;
}`,
indizi: [R`Calcola prima la tensione che arriva, poi guarda in quale delle tre zone cade.`] },

{ tipo: 'scrivi', titolo: 'Ripulire il segnale',
teoria: R`Un filo lungo indebolisce e sporca il segnale. Ma una porta logica non copia la tensione che riceve: **la rigenera**. Decide se è 0 o 1, e manda fuori una tensione nuova e pulita.

Per questo la copia di una copia di una copia di un file è identica all'originale, mentre la fotocopia di una fotocopia peggiora sempre.`,
testo: R`Leggi @n@ e poi @n@ tensioni in millivolt. Per ognuna scrivi quella rigenerata, su una riga sola e separate da spazi: @1000@ se vale 1, @0@ se vale 0, @?@ se cade nella terra di nessuno. Le soglie sono 700 e 300, comprese.`,
codice: M`
int n, v;
scanf("%d", &n);
`,
prove: ['5\n980 40 710 300 500', '3\n0 1000 699', '4\n700 301 299 850'],
sol: M`
int n, v;
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &v);
    if (v >= 700) {
        printf("1000 ");
    } else if (v <= 300) {
        printf("0 ");
    } else {
        printf("? ");
    }
}
printf("\n");`,
indizi: [R`Non serve un array: leggi una tensione, decidi, scrivi, e passa alla prossima.`, R`Tre strade: @if@, @else if@, @else@. Uno spazio in fondo alla riga non è un errore.`] },

{ tipo: 'enigma', titolo: 'L’interruttore senza dita',
teoria: R`Un **transistor** è un interruttore che si comanda con una tensione invece che con un dito. Nei chip ce ne sono due tipi, uno il contrario dell'altro:

- il tipo **N** lascia passare la corrente quando il comando è 1
- il tipo **P** la lascia passare quando il comando è 0

Lavorano in squadra. I P collegano l'uscita **in su**, all'alimentazione, che vale 1. Gli N la collegano **in giù**, alla massa, che vale 0.

La porta più semplice ne ha due, comandati dallo stesso filo.`,
testo: R`Che cosa scrive? Attento alla seconda chiamata: ogni volta che una porta lavora, scrive anche i suoi collegamenti.`,
codice: P`${INTERRUTTORI}
int porta(int a) {
    int su = tipoP(a);
    int giu = tipoN(a);
    printf("su %d, giu %d\n", su, giu);
    return su;
}

int main(void) {
    int x = porta(0);
    printf("%d\n", x);
    x = porta(x);
    printf("%d\n", x);
    return 0;
}`,
indizi: [R`Con il comando a 0 conduce il tipo P, quindi l'uscita è collegata in su.`, R`La seconda volta nella porta entra quello che era uscito dalla prima.`],
spiega: R`È la porta NON, fatta di due interruttori: l'uscita è sempre il contrario dell'ingresso. I transistor si fanno con il silicio, e il silicio si ricava dalla sabbia di quarzo. È la stessa materia dello strato 2, quello delle decisioni.` },

{ tipo: 'scrivi', titolo: 'Quattro interruttori',
teoria: R`Due interruttori si possono collegare in due modi:

- **in fila**: la corrente passa solo se sono chiusi tutti e due
- **affiancati**: basta che ne sia chiuso uno

La porta NAND usa tutti e due i modi:

@@@
   alimentazione (1)
      |       |
     P a     P b       affiancati
      |       |
      +---+---+------ uscita
          |
         N a
          |            in fila
         N b
          |
       massa (0)
@@@`,
testo: R`Scrivi @su@ e @giu@: dicono se l'uscita è collegata all'alimentazione e se è collegata alla massa. Usa @tipoP@ e @tipoN@ seguendo il disegno. Il programma prova i quattro casi.`,
codice: P`${INTERRUTTORI}
int su(int a, int b) {

}

int giu(int a, int b) {

}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            printf("%d %d: su %d, giu %d\n", a, b, su(a, b), giu(a, b));
        }
    }
    return 0;
}`,
regola: [/tipoP\s*\(\s*[ab]\s*\)[\s\S]*tipoN\s*\(\s*[ab]\s*\)/, 'Segui il disegno: su usa i due transistor P, giu i due N.'],
sol: P`${INTERRUTTORI}
int su(int a, int b) {
    return tipoP(a) || tipoP(b);
}

int giu(int a, int b) {
    return tipoN(a) && tipoN(b);
}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            printf("%d %d: su %d, giu %d\n", a, b, su(a, b), giu(a, b));
        }
    }
    return 0;
}`,
indizi: [R`«Basta che ne sia chiuso uno» e «tutti e due»: in C si dicono @||@ e @&&@.`],
spiega: R`Guarda la colonna «su»: 1, 1, 1, 0. È la tabella della NAND. E in ogni riga uno solo dei due collegamenti è chiuso: non è un caso, come vedi nella prossima prova.` },

{ tipo: 'ripara', titolo: 'Il corto circuito',
teoria: R`Se l'uscita è collegata **insieme** all'alimentazione e alla massa, la corrente corre dritta dall'una all'altra senza fare niente di utile: è un **corto circuito**. Il chip scalda, e può bruciarsi. Se non è collegata a nessuna delle due, invece, il suo valore è incerto.

Una porta fatta bene ha sempre uno e un solo collegamento chiuso.`,
testo: R`Questa dovrebbe essere una porta NOR: 1 solo quando i due ingressi sono entrambi 0. La parte in basso è giusta. In quella in alto i transistor sono collegati nel modo sbagliato, e in due casi su quattro va in corto. Correggila.`,
codice: P`${INTERRUTTORI}
int su(int a, int b) {
    return tipoP(a) || tipoP(b);
}

int giu(int a, int b) {
    return tipoN(a) || tipoN(b);
}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            if (su(a, b) && giu(a, b)) {
                printf("%d %d: corto circuito!\n", a, b);
            } else if (!su(a, b) && !giu(a, b)) {
                printf("%d %d: uscita staccata\n", a, b);
            } else {
                printf("%d %d: %d\n", a, b, su(a, b));
            }
        }
    }
    return 0;
}`,
sol: P`${INTERRUTTORI}
int su(int a, int b) {
    return tipoP(a) && tipoP(b);
}

int giu(int a, int b) {
    return tipoN(a) || tipoN(b);
}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            if (su(a, b) && giu(a, b)) {
                printf("%d %d: corto circuito!\n", a, b);
            } else if (!su(a, b) && !giu(a, b)) {
                printf("%d %d: uscita staccata\n", a, b);
            } else {
                printf("%d %d: %d\n", a, b, su(a, b));
            }
        }
    }
    return 0;
}`,
indizi: [R`In basso basta un transistor per arrivare alla massa. Quando succede, in alto deve essere tutto aperto.`, R`Nella NAND erano affiancati in alto e in fila in basso. Qui è il contrario.`],
spiega: R`Affiancati da una parte, in fila dall'altra: è la legge di De Morgan della Bridgmanite, scritta con i fili.` },

{ tipo: 'enigma', titolo: 'Metà tensione',
teoria: R`Ogni volta che un filo passa da 0 a 1 va riempito di carica, e quando torna a 0 quella carica si butta via. Gran parte del calore di un chip viene da lì.

Il consumo cresce con la **frequenza**, cioè con i colpi di orologio al secondo. E cresce con il **quadrato** della tensione:

@@@
consumo = tensione * tensione * frequenza
@@@

Manca un numero fisso, che dipende dal chip: per fare confronti non serve.`,
testo: R`La tensione è in decimi di volt, la frequenza in gigahertz. Che cosa scrive?`,
codice: P`

int consumo(int tensione, int frequenza) {
    return tensione * tensione * frequenza;
}

int main(void) {
    printf("%d\n", consumo(10, 2));
    printf("%d\n", consumo(10, 4));
    printf("%d\n", consumo(5, 2));
    printf("%d\n", consumo(5, 4));
    return 0;
}`,
indizi: [R`Il primo è 10 × 10 × 2.`],
spiega: R`Il doppio della velocità costa il doppio, ma con metà tensione si spende un quarto. Nell'ultima riga la macchina va due volte più veloce della prima e consuma la metà. Per decenni i chip sono migliorati così, finché la tensione non si è più potuta abbassare: sotto un certo punto i transistor non si spengono bene.` },

{ tipo: 'scrivi', titolo: 'Il secchio bucato',
teoria: R`Un registro fatto di porte incrociate costa parecchi transistor per ogni bit. Per miliardi di bit è troppo. La memoria principale, la **RAM**, ne usa uno solo, più un minuscolo serbatoio di carica: pieno vale 1, vuoto vale 0.

Il serbatoio però perde, come un secchio bucato. Perciò la memoria viene riletta e riscritta da capo ogni poche decine di millisecondi, per sempre, anche quando non stai facendo niente. Si chiama **rinfresco**.`,
testo: R`Leggi la carica iniziale e quanti centesimi ne perde ogni millisecondo. A ogni millisecondo la carica diventa @carica * (100 - perdita) / 100@, con numeri interi. Il bit si legge finché la carica è almeno 500. Scrivi dopo quanti millisecondi non si legge più.`,
codice: M`
int carica, perdita;
scanf("%d %d", &carica, &perdita);
`,
prove: ['1000 10', '1000 1', '600 50', '400 5'],
sol: M`
int carica, perdita, tempo = 0;
scanf("%d %d", &carica, &perdita);
while (carica >= 500) {
    carica = carica * (100 - perdita) / 100;
    tempo++;
}
printf("%d\n", tempo);`,
indizi: [R`Non sai quanti giri serviranno: è un lavoro per @while@, con un contatore.`, R`Prima moltiplica e poi dividi. Al contrario, la divisione intera darebbe subito 0.`],
spiega: R`Le variabili dell'Humus stavano in secchi come questi. Il valore che mettevi in una casella restava lì solo perché qualcuno, molte volte al secondo, tornava a riempirla.` },

{ tipo: 'enigma', titolo: 'Quanto corre un segnale',
teoria: R`Niente va più veloce della luce: in un miliardesimo di secondo, un **nanosecondo**, fa 300 millimetri. I segnali dentro un computer vanno più piano.

Un processore a 3 gigahertz batte tre colpi in un nanosecondo. E una lettura dalla memoria principale, con tutti i passaggi, richiede all'incirca 80 nanosecondi.`,
testo: R`Che cosa scrive?`,
codice: M`
int luce = 300;
int gigahertz = 3;
int perColpo = luce / gigahertz;
printf("%d millimetri\n", perColpo);

int distanza = 150;
printf("%d colpi\n", 2 * distanza / perColpo);

int lettura = 80;
printf("%d colpi\n", lettura * gigahertz);`,
indizi: [R`In un nanosecondo ci sono tre colpi, quindi in un colpo la luce fa un terzo della strada.`, R`Il segnale deve andare e tornare: la distanza conta due volte.`],
spiega: R`In un colpo di orologio nemmeno la luce attraversa questa pagina. Un processore che aspetta la memoria perde centinaia di colpi, e per questo tiene vicino a sé una **cache** con le caselle appena lette e quelle accanto. Ecco perché un array percorso in ordine batte una lista sparsa: la ragione sta quaggiù, ma si sente fino in superficie.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Dal fondo alla superficie',
teoria: R`Hai toccato il fondo. Adesso rimetti insieme i pezzi, costruendo ogni piano sopra quello precedente:

- con gli **interruttori** fai la porta NAND
- con la NAND fai la **colonna**, e con otto colonne la **somma**
- con la somma fai lavorare il **processore**
- e sul processore gira un **programma**

Le istruzioni sono quelle che conosci.` + ISTRUZIONI,
testo: R`Completa i quattro piani, dal basso: @nand@, @diversi@, @somma@, e poi SOMMA e TOGLI dentro @esegui@. I numeri vanno da 0 a 255.

SOMMA e TOGLI devono passare da @somma@, e nel programma non può comparire @^@. In ingresso arrivano la lunghezza del programma, i suoi numeri e poi i dati.`,
codice: P`${INTERRUTTORI}
// 1. la porta, fatta di interruttori
int nand(int a, int b) {

}

// 2. uno se i due bit sono diversi, fatta di porte
int diversi(int a, int b) {

}

// 3. otto colonne; r è il riporto che entra nella prima
int somma(int a, int b, int r) {

}

// 4. il processore
void esegui(int mem[]) {
    int pc = 0, acc = 0;
    while (1) {
        int codice = mem[pc], dato = mem[pc + 1];
        pc += 2;
        switch (codice) {
            case 0: return;
            case 1: acc = dato; break;
            case 2: acc = mem[dato]; break;
            case 3: mem[dato] = acc; break;

            case 6: printf("%d\n", acc); break;
            case 7: pc = dato; break;
            case 8: if (acc == 0) { pc = dato; } break;
            case 9: scanf("%d", &acc); break;
        }
    }
}

int main(void) {
    int mem[256] = {0}, n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &mem[i]);
    }
    esegui(mem);
    return 0;
}`,
prove: ['12\n9 0 3 50 9 0 4 50 6 0 0 0\n20 22', '12\n9 0 3 50 9 0 5 50 6 0 0 0\n10 25', '16\n1 1 3 40 9 0 8 14 6 0 5 40 7 6 0 0\n3', '34\n9 0 3 60 9 0 3 61 1 1 3 62 2 61 8 28 5 62 3 61 2 63 4 60 3 63 7 12 2 63 6 0 0 0\n6 7'],
vieta: [/\^|\bacc\s*[-+]|=\s*mem\s*\[\s*dato\s*\]\s*[-+]|\b(a|x)\s*[-+]\s*(b|y)\b/, 'SOMMA e TOGLI devono passare dalla tua somma, e la tua somma dalle porte: niente ^, niente + e - tra i numeri da sommare.'],
sol: P`${INTERRUTTORI}
// 1. la porta, fatta di interruttori
int nand(int a, int b) {
    return tipoP(a) || tipoP(b);
}

// 2. uno se i due bit sono diversi, fatta di porte
int diversi(int a, int b) {
    int c = nand(a, b);
    return nand(nand(a, c), nand(b, c));
}

// 3. otto colonne; r è il riporto che entra nella prima
int somma(int a, int b, int r) {
    int s = 0;
    for (int k = 0; k < 8; k++) {
        int x = (a >> k) & 1;
        int y = (b >> k) & 1;
        int d = diversi(x, y);
        s |= diversi(d, r) << k;
        r = nand(nand(x, y), nand(d, r));
    }
    return s;
}

// 4. il processore
void esegui(int mem[]) {
    int pc = 0, acc = 0;
    while (1) {
        int codice = mem[pc], dato = mem[pc + 1];
        pc += 2;
        switch (codice) {
            case 0: return;
            case 1: acc = dato; break;
            case 2: acc = mem[dato]; break;
            case 3: mem[dato] = acc; break;
            case 4: acc = somma(acc, mem[dato], 0); break;
            case 5: acc = somma(acc, ~mem[dato], 1); break;
            case 6: printf("%d\n", acc); break;
            case 7: pc = dato; break;
            case 8: if (acc == 0) { pc = dato; } break;
            case 9: scanf("%d", &acc); break;
        }
    }
}

int main(void) {
    int mem[256] = {0}, n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &mem[i]);
    }
    esegui(mem);
    return 0;
}`,
indizi: [R`Un piano alla volta. Per la porta guarda il disegno dei quattro interruttori: l'uscita vale 1 quando è collegata in su.`, R`@diversi@ è il «mistero» della Bridgmanite, e la colonna è la stessa di «Otto fili». Cambia solo che i bit li prendi con @(a >> k) & 1@ e li rimetti insieme con @s |= ... << k@.`, R`TOGLI è la sottrazione dell'unità di calcolo: il secondo numero ribaltato, e un 1 che entra nella prima colonna.`],
spiega: R`L'ultimo programma legge 6 e 7 e scrive 42. Per farlo ha sommato 6 sette volte, con otto colonne per ogni somma, una decina di porte per ogni colonna, quattro interruttori per ogni porta.

Sopra questo ci sono i bit, la memoria, gli array, le funzioni, i cicli. E in cima, sullo schermo, due parole: «Mi senti?». Adesso sai tutto quello che succede in mezzo. **La catena non è spezzata.**

Sei al centro della Terra, e a metà del viaggio. Se continui a scavare dritto, da qui in poi **risali** dall'altra parte.` },
]});
