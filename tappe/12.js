// La piccola macchina usata in più esercizi: ogni istruzione occupa due caselle, codice e dato.
const ISTRUZIONI = R`
@@@
0 FERMA         finisce
1 CARICA n      acc = n
2 PRENDI a      acc = mem[a]
3 METTI  a      mem[a] = acc
4 SOMMA  a      acc = acc + mem[a]
5 TOGLI  a      acc = acc - mem[a]
6 SCRIVI 0      scrive acc e va a capo
7 SALTA  a      continua dall'indirizzo a
8 SEZERO a      se acc vale 0 continua da a
9 LEGGI  0      legge un numero in acc
@@@`;

const CPU = P`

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
            case 4: acc += mem[dato]; break;
            case 5: acc -= mem[dato]; break;
            case 6: printf("%d\n", acc); break;
            case 7: pc = dato; break;
            case 8: if (acc == 0) { pc = dato; } break;
            case 9: scanf("%d", &acc); break;
        }
    }
}
`;

TAPPE.push({
nome: 'Peridotite', tema: 'Il processore: ordini fatti di numeri', colore: '#A9C06C', trama: 'peridotite',
intro: R`Hai attraversato la crosta: questo è il mantello. È roccia, eppure scorre lentissima, e muove i continenti che ha sopra. È il motore della Terra, e in questo strato c'è il motore del computer: il **processore**.

Qui non ci sono più parole, solo numeri. Con il C ricostruisci una macchina capace di eseguirli, poi le insegni una lingua nuova.`,
zona: 3, comandi: R`le istruzioni del processore`,
macchina: R`Qui tra te e il processore non c'è più nessuno. Ogni istruzione è un numero, e il processore la esegue così com'è. I tuoi @if@, i tuoi cicli e le tue funzioni diventano tutti una lunga fila di numeri.`,
usa: {
  Sabbia: R`per riconoscere un’istruzione serve uno @switch@`,
  Arenaria: R`la memoria della macchina è un array`,
  Calcare: R`per tradurre i nomi in numeri si confrontano stringhe`,
  Basalto: R`la calcolatrice lavora con una pila`,
  Gabbro: R`i byte della lingua nuova girano come un contachilometri`,
},
reperto: { titolo: 'Il compilatore che compila se stesso', testo: R`Il compilatore C è scritto in C. Com'è possibile? La prima versione, piccola, fu scritta con la lingua che c'era prima. Con quella si compilò una versione un po' più ricca, e con questa la successiva, finché il compilatore fu in grado di tradurre se stesso. Quasi tutto quello che gira sui computer discende da quella catena, anello dopo anello. Se un giorno si spezzasse, per ripartire servirebbe qualcuno capace di scrivere il primo anello. Da oggi sai come si comincia.` },
es: [
{ tipo: 'scrivi', titolo: 'La calcolatrice a pila',
teoria: R`Un processore esegue un ordine alla volta, e non conosce le parentesi. Per calcolare @(3 + 4) * 2@ bisogna prima rimettere i pezzi in fila. C'è una scrittura già in fila, che non ha mai bisogno di parentesi, la **notazione polacca inversa**: l'operatore va dopo i suoi due numeri. Diventa @3 4 + 2 *@.

Si calcola con una pila: un numero va sulla pila; un operatore toglie due numeri, fa il conto e rimette il risultato. Molti compilatori e molte macchine virtuali lavorano così.`,
testo: R`Leggi un'espressione in notazione polacca inversa, con i pezzi separati da spazi, e scrivi il risultato. Gli operatori sono @+@ @-@ @*@ @/@ e i numeri sono interi positivi. Attenzione all'ordine: @8 2 -@ fa 6.`,
codice: P`
#include <stdlib.h>

int main(void) {
    int pila[100], n = 0;
    char s[20];
    while (scanf("%19s", s) == 1) {

    }
    printf("%d\n", pila[0]);
    return 0;
}`,
prove: ['3 4 + 2 *', '8 2 -', '42', '100 5 2 * /', '1 2 3 4 5 + + + +', '2 3 * 4 5 * -'],
sol: P`
#include <stdlib.h>

int main(void) {
    int pila[100], n = 0;
    char s[20];
    while (scanf("%19s", s) == 1) {
        if (s[0] >= '0' && s[0] <= '9') {
            pila[n++] = atoi(s);
            continue;
        }
        int b = pila[--n];
        int a = pila[--n];
        switch (s[0]) {
            case '+': pila[n++] = a + b; break;
            case '-': pila[n++] = a - b; break;
            case '*': pila[n++] = a * b; break;
            case '/': pila[n++] = a / b; break;
        }
    }
    printf("%d\n", pila[0]);
    return 0;
}`,
indizi: [R`Se il primo carattere del pezzo è una cifra, è un numero: @atoi(s)@ lo converte.`, R`Il primo che togli dalla pila è il **secondo** operando, perché era stato messo per ultimo.`] },

{ tipo: 'enigma', titolo: 'Il battito',
teoria: R`Un processore fa sempre la stessa cosa, miliardi di volte al secondo:

- **preleva** dalla memoria l'istruzione indicata da un contatore, il «program counter»
- la **decodifica**: ogni istruzione è un numero
- la **esegue**, e passa alla successiva

Istruzioni e dati stanno nella stessa memoria e sono tutti numeri. È l'idea più importante di tutta l'informatica: un programma è un dato.

Qui la nostra macchina ha una memoria di interi, un contatore @pc@ e una sola casella per i conti, l'**accumulatore** @acc@. Ogni istruzione occupa due caselle: il codice e un dato.` + ISTRUZIONI,
testo: R`Leggi i numeri nell'array @mem@ come farebbe la macchina, due alla volta. Che cosa scrive?`,
codice: CPU + R`
int main(void) {
    int mem[64] = {1, 5,  3, 20,  1, 7,  4, 20,  6, 0,  4, 20,  6, 0,  0, 0};
    esegui(mem);
    return 0;
}
`,
indizi: [R`Traduci: @1, 5@ è CARICA 5. @3, 20@ è METTI 20. Continua così.`, R`Dopo le prime due istruzioni la casella 20 contiene 5. Poi l'accumulatore diventa 7, e gli si somma quella casella.`],
spiega: R`Hai appena letto **linguaggio macchina**. Un processore vero ha più istruzioni e più caselle per i conti, ma il battito è questo.` },

{ tipo: 'scrivi', titolo: 'Accendere la macchina',
teoria: R`Ora tocca a te costruire il processore. Ecco di nuovo le istruzioni:` + ISTRUZIONI,
testo: R`La macchina è costruita a metà: mancano @TOGLI@, @SALTA@, @SEZERO@ e @LEGGI@. Completa lo @switch@.

In ingresso arriva prima la lunghezza del programma, poi i suoi numeri, poi i dati che il programma leggerà. Il primo programma di prova conta alla rovescia: senza i salti non potrebbe.`,
codice: P`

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
            case 4: acc += mem[dato]; break;

            case 6: printf("%d\n", acc); break;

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
prove: ['16\n1 1 3 40 9 0 8 14 6 0 5 40 7 6 0 0\n3', '12\n9 0 3 50 9 0 5 50 6 0 0 0\n10 25', '10\n1 0 8 6 6 0 6 0 0 0', '34\n9 0 3 60 9 0 3 61 1 1 3 62 2 61 8 28 5 62 3 61 2 63 4 60 3 63 7 12 2 63 6 0 0 0\n6 7'],
sol: CPU + R`
int main(void) {
    int mem[256] = {0}, n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &mem[i]);
    }
    esegui(mem);
    return 0;
}
`,
indizi: [R`Saltare vuol dire solo cambiare @pc@: @pc = dato;@`, R`@SEZERO@ salta soltanto quando l'accumulatore vale 0. Altrimenti non fa niente, e @pc@ è già pronto sull'istruzione dopo.`, R`Ogni @case@ vuole il suo @break@.`],
spiega: R`Con dieci istruzioni hai un computer completo. Tutti gli @if@ e i cicli che hai scritto finora, sotto, diventano @SALTA@ e @SEZERO@.` },

{ tipo: 'enigma', titolo: 'Archeologia binaria',
teoria: R`Hai trovato un vecchio programma, e il sorgente è andato perso. Restano i numeri. È una situazione reale, e il mestiere di ricostruire che cosa fa si chiama **ingegneria inversa**.` + ISTRUZIONI,
testo: R`Che cosa scrive? Traduci un'istruzione per volta, segnando a lato l'indirizzo di ognuna (0, 2, 4...). Poi cerca il ciclo.`,
codice: CPU + R`
int main(void) {
    int mem[64] = {
        2, 41,   // 0
        8, 18,   // 2
        5, 42,   // 4
        3, 41,   // 6
        2, 43,   // 8
        4, 40,   // 10
        3, 43,   // 12
        7, 0,    // 14
        0, 0,    // 16
        2, 43,   // 18
        6, 0,    // 20
        0, 0     // 22
    };
    mem[40] = 6;
    mem[41] = 7;
    mem[42] = 1;
    mem[43] = 0;
    esegui(mem);
    return 0;
}
`,
indizi: [R`Le caselle 40-43 sono variabili. Chiamale a = 6, b = 7, uno = 1, r = 0.`, R`Il ciclo, in parole: se b è zero esci; togli uno da b; aggiungi a ad r; ricomincia.`],
spiega: R`Somma 6 per 7 volte: è una moltiplicazione, fatta da una macchina che non sa moltiplicare.` },

{ tipo: 'scrivi', titolo: 'Parlare in numeri',
teoria: R`I primi programmatori non avevano altro: scrivevano direttamente i numeri, a volte con degli interruttori. Fallo anche tu, almeno una volta.

Consiglio: scrivi prima il programma a parole, numerando gli indirizzi di due in due. Poi traduci.` + ISTRUZIONI,
testo: R`Riempi @mem@ con un programma in linguaggio macchina che legge un numero @n@ (almeno 1) e scrive il suo **doppio**, poi il **triplo**.

Non toccare il C: cambia solo i numeri tra le graffe.`,
codice: CPU + R`
int main(void) {
    int mem[64] = {
        0, 0
    };
    esegui(mem);
    return 0;
}
`,
prove: ['5', '1', '21'],
vieta: [/acc \* |int main[\s\S]*(printf|scanf)/, 'Il C deve restare com’era: il lavoro lo devono fare i numeri dentro mem.'],
sol: CPU + R`
int main(void) {
    int mem[64] = {
        9, 0,
        3, 40,
        4, 40,
        6, 0,
        4, 40,
        6, 0,
        0, 0
    };
    esegui(mem);
    return 0;
}
`,
indizi: [R`Serve una casella libera dove conservare @n@, per esempio la 40. Quali istruzioni leggono un numero e lo mettono lì?`, R`A parole: LEGGI, METTI 40, SOMMA 40, SCRIVI, SOMMA 40, SCRIVI, FERMA.`] },

{ tipo: 'scrivi', titolo: 'L’assemblatore',
teoria: R`Scrivere numeri è faticoso, e ci si sbaglia. Già alla fine degli anni Quaranta qualcuno pensò di far tradurre i nomi in numeri alla macchina stessa. Nacque l'**assembly**, il primo gradino della scala che porta ai linguaggi di oggi.`,
testo: R`Scrivi il traduttore. In ingresso arrivano coppie @NOME dato@, una per riga. Per ognuna scrivi il codice e il dato. I nomi, nell'ordine dei codici da 0 a 9, sono già nell'array. Se un nome non esiste, scrivi @errore: NOME@ e passa alla riga dopo.`,
codice: P`
#include <string.h>

const char *nomi[10] = {
    "FERMA", "CARICA", "PRENDI", "METTI", "SOMMA",
    "TOGLI", "SCRIVI", "SALTA", "SEZERO", "LEGGI"
};

int main(void) {
    char nome[20];
    int dato;
    while (scanf("%19s %d", nome, &dato) == 2) {

    }
    return 0;
}`,
prove: ['LEGGI 0\nMETTI 40\nSOMMA 40\nSCRIVI 0\nFERMA 0', 'SALTA 12\nVOLA 3\nSEZERO 4', 'ferma 0'],
sol: P`
#include <string.h>

const char *nomi[10] = {
    "FERMA", "CARICA", "PRENDI", "METTI", "SOMMA",
    "TOGLI", "SCRIVI", "SALTA", "SEZERO", "LEGGI"
};

int main(void) {
    char nome[20];
    int dato;
    while (scanf("%19s %d", nome, &dato) == 2) {
        int codice = -1;
        for (int i = 0; i < 10; i++) {
            if (strcmp(nome, nomi[i]) == 0) {
                codice = i;
            }
        }
        if (codice == -1) {
            printf("errore: %s\n", nome);
        } else {
            printf("%d %d\n", codice, dato);
        }
    }
    return 0;
}`,
indizi: [R`Il codice di un'istruzione è la posizione del suo nome nell'array. È una ricerca, come quella dell'Arenaria, ma con @strcmp@.`],
spiega: R`Dai l'uscita di questo programma alla tua macchina e funzionerà. Parole → numeri → esecuzione: hai costruito tutta la catena.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Creare una lingua',
teoria: R`Nel 1993 uno studente svizzero, Urban Müller, inventò uno dei linguaggi più piccoli possibili: otto comandi, di un carattere ciascuno. Sembra uno scherzo, eppure (con memoria sufficiente) può calcolare **tutto** quello che può calcolare qualunque altro linguaggio. Lo chiamò Brainfuck.

La macchina ha una lunga fila di byte, tutti a zero, e un puntatore che parte dal primo.

- @>@ e @<@ spostano il puntatore a destra e a sinistra
- @+@ e @-@ aumentano e diminuiscono di 1 il byte puntato (dopo 255 si torna a 0)
- @.@ scrive il byte puntato come carattere
- @,@ legge un carattere e lo mette nel byte puntato
- @[@ se il byte puntato è **zero**, salta alla @]@ corrispondente
- @]@ se il byte puntato **non** è zero, torna alla @[@ corrispondente

Ogni altro carattere si ignora.`,
testo: R`La prima riga dell'ingresso è un programma scritto in quella lingua, il resto è il suo ingresso. Scrivi in C l'**interprete** che lo esegue.

Una delle prove contiene un messaggio che conosci già.`,
codice: P`

int main(void) {
    char prog[2000];
    unsigned char nastro[3000] = {0};
    int p = 0;                      // posizione sul nastro
    fgets(prog, 2000, stdin);
    for (int i = 0; prog[i] != '\0'; i++) {
        switch (prog[i]) {

        }
    }
    return 0;
}`,
prove: ['++++++[>++++++++<-]>.+.+.',
  '++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.',
  ',+.,+.,+.\nHAL',
  '+[[-]>]<+++++[>+++++++++++++<-]>.',
  '-[>+<-----]>---.'],
sol: P`

int main(void) {
    char prog[2000];
    unsigned char nastro[3000] = {0};
    int p = 0;                      // posizione sul nastro
    fgets(prog, 2000, stdin);
    for (int i = 0; prog[i] != '\0'; i++) {
        switch (prog[i]) {
            case '>': p++; break;
            case '<': p--; break;
            case '+': nastro[p]++; break;
            case '-': nastro[p]--; break;
            case '.': putchar(nastro[p]); break;
            case ',': nastro[p] = getchar(); break;
            case '[':
                if (nastro[p] == 0) {
                    int aperte = 1;
                    while (aperte > 0) {
                        i++;
                        if (prog[i] == '[') { aperte++; }
                        if (prog[i] == ']') { aperte--; }
                    }
                }
                break;
            case ']':
                if (nastro[p] != 0) {
                    int chiuse = 1;
                    while (chiuse > 0) {
                        i--;
                        if (prog[i] == ']') { chiuse++; }
                        if (prog[i] == '[') { chiuse--; }
                    }
                }
                break;
        }
    }
    return 0;
}`,
indizi: [R`Sei comandi su otto sono una riga ciascuno. Falli per primi e prova con @+++.@ o con @,.@.`, R`Per @[@ con il byte a zero devi spostare @i@ in avanti fino alla @]@ giusta. Non la prima che trovi: dentro possono essercene altre coppie.`, R`Usa un contatore di profondità: parte da 1, cresce a ogni @[@, cala a ogni @]@. Quando arriva a 0 hai trovato la compagna.`, R`@]@ fa la stessa cosa al contrario: @i@ torna indietro, e i ruoli delle parentesi si scambiano.`],
spiega: R`Hai scritto un programma che dà vita ad altri programmi. Hai cominciato ordinando a una macchina di scrivere «Mi senti?», e adesso la macchina sei tu.

Resta una domanda: chi esegue davvero SOMMA, METTI e SEZERO? Per rispondere bisogna scendere nei circuiti.

Anche l'attrezzo con cui hai fatto tutti questi esercizi è un interprete, scritto con le stesse idee. È nel file @c.js@, e adesso hai quello che serve per leggerlo.` },
]});
