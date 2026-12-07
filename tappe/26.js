TAPPE.push({
nome: 'Faro', tema: 'Costruire un linguaggio', colore: '#FFE08A', trama: 'faro',
intro: R`Sei fuori, dall'altra parte del mondo. Sulla punta dell'isola c'è un faro: qualcuno l'ha costruito perché **altri** trovassero la strada.

Nel primo strato davi ordini in una lingua fatta da altri. Adesso sai come la macchina li esegue, fino alla corrente. Ti manca l'ultimo passo: inventare tu la lingua. È il lavoro in cui serve tutto quello che hai imparato.`,
zona: 7, comandi: R`come altre persone parleranno alla macchina`,
macchina: R`Un linguaggio è un programma che legge testo e lo trasforma in azioni. Può eseguirle subito, e allora è un **interprete**, come quello dentro questa pagina. Oppure può tradurle in numeri per il processore, e allora è un **compilatore**. Sotto, la macchina resta quella che hai smontato.`,
usa: {
  Calcare: R`un programma, prima di tutto, è un testo`,
  Argilla: R`una formula dentro una formula si legge con una funzione dentro una funzione`,
  Peridotite: R`le istruzioni generate girano sulle macchine che hai costruito laggiù`,
  Camino: R`per liberare la memoria si segue un grafo`,
  Arcipelago: R`anche i messaggi tra macchine sono piccole lingue da leggere con cura`,
},
reperto: { titolo: 'Non ci credeva nessuno', testo: R`All'inizio degli anni Cinquanta Grace Hopper fece scrivere a un computer i programmi per il computer stesso: si indicavano i pezzi e la macchina li metteva insieme. Raccontò che aveva un compilatore funzionante e nessuno voleva toccarlo, perché tutti sapevano che i computer facevano solo aritmetica. Pochi anni dopo lavorò a una lingua fatta di parole inglesi, da cui nacque il COBOL. Decenni più tardi faceva ancora funzionare una gran parte delle banche del mondo.` },
es: [
{ tipo: 'scrivi', titolo: 'Spezzare in parole',
teoria: R`Il primo lavoro di ogni linguaggio è spezzare il testo in pezzi con un senso: numeri, nomi, segni. In inglese si chiamano **token**. Gli spazi servono a separare, poi si buttano.

C'è una regola che li governa: si prende sempre il pezzo **più lungo possibile**. Per questo @==@ è un segno solo e non due.`,
testo: R`Leggi una riga (al massimo 199 caratteri) e scrivi un pezzo per riga:

- @numero 12@ per una fila di cifre
- @nome conto@ per una fila di lettere minuscole
- @segno +@ per ogni altro carattere che non sia uno spazio. Due @=@ attaccati formano un segno solo

I pezzi possono essere attaccati: @x=12+y@ ne contiene cinque.`,
...coppia(P`

int cifra(char c) { return c >= '0' && c <= '9'; }
int lettera(char c) { return c >= 'a' && c <= 'z'; }

int main(void) {
    char s[200];
    fgets(s, 200, stdin);
    int i = 0;
    while (s[i] != '\0' && s[i] != '\n') {
        «i++;¦if (s[i] == ' ') {
            i++;
            continue;
        }
        printf(cifra(s[i]) ? "numero " : lettera(s[i]) ? "nome " : "segno ");
        int (*gruppo)(char) = cifra(s[i]) ? cifra : lettera;
        if (gruppo(s[i])) {
            while (gruppo(s[i])) {
                putchar(s[i++]);
            }
        } else {
            if (s[i] == '=' && s[i + 1] == '=') {
                putchar(s[i++]);
            }
            putchar(s[i++]);
        }
        printf("\n");»
    }
    return 0;
}`),
prove: ['x=12+y', 'se conto == 100 stampa conto', '((7))', 'a = = b === 3', '  12ab  ', '9'],
indizi: [R`A ogni giro guarda il primo carattere: decide che tipo di pezzo comincia lì.`, R`Per un numero scrivi @numero@, poi continua a scrivere e avanzare **finché** trovi cifre. Per un nome fai lo stesso con le lettere.`, R`Con @=@ guarda anche il carattere dopo. Puoi farlo senza paura: in fondo alla stringa c'è lo zero.`] },

{ tipo: 'enigma', titolo: 'Chi stringe di più',
teoria: R`In @2+3*4@ il per va fatto prima. Come lo si spiega a un programma? Con **due funzioni**. Una somma è una fila di prodotti separati da @+@. Un prodotto è una fila di numeri separati da @*@. La somma chiede ai prodotti, e i prodotti chiedono ai numeri: chi sta più in fondo viene calcolato prima.`,
testo: R`Lo stesso testo viene calcolato in due modi. Che cosa scrive?`,
codice: P`

const char *s;

int numero(void) {
    return *s++ - '0';
}

int prodotto(void) {
    int r = numero();
    while (*s == '*') {
        s++;
        r *= numero();
    }
    return r;
}

int somma(void) {
    int r = prodotto();
    while (*s == '+') {
        s++;
        r += prodotto();
    }
    return r;
}

int in_fila(void) {
    int r = numero();
    while (*s != '\0') {
        char segno = *s++;
        r = segno == '+' ? r + numero() : r * numero();
    }
    return r;
}

int main(void) {
    s = "2+3*4+1";
    printf("%d\n", in_fila());
    s = "2+3*4+1";
    printf("%d\n", somma());
    return 0;
}`,
indizi: [R`@in_fila@ non conosce precedenze: 2 + 3, poi per 4, poi più 1.`, R`@somma@ chiede tre prodotti: 2, poi 3*4, poi 1.`],
spiega: R`La precedenza non è scritta da nessuna parte. È nella **forma** delle funzioni: chi chiama chi.` },

{ tipo: 'scrivi', titolo: 'La calcolatrice vera',
teoria: R`Mancano le parentesi. Dentro una parentesi c'è di nuovo una somma intera, quindi la funzione più in fondo richiama quella più in alto. Il cerchio si chiude, e con tre funzioni leggi formule di qualunque profondità. Si chiama **discesa ricorsiva**.

Una funzione può chiamarne un'altra scritta più sotto, se prima l'hai annunciata con la sua prima riga e un punto e virgola.`,
testo: R`Leggi una formula su una riga (al massimo 199 caratteri), con numeri interi di più cifre, @+ - * /@, parentesi e spazi. Scrivi il risultato. La divisione è quella tra interi. Se da qualche parte si divide per zero scrivi solo @errore@. Le formule sono scritte correttamente.`,
...coppia(P`

char s[200];
int i = 0, errore = 0;

int somma(void);

// salta gli spazi e dice qual è il prossimo carattere
char prossimo(void) {
    while (s[i] == ' ') {
        i++;
    }
    return s[i];
}

// un numero, oppure una somma tra parentesi
int valore(void) {
    «return 0;¦if (prossimo() == '(') {
        i++;
        int r = somma();
        prossimo();
        i++;
        return r;
    }
    int r = 0;
    while (s[i] >= '0' && s[i] <= '9') {
        r = r * 10 + (s[i++] - '0');
    }
    return r;»
}

int prodotto(void) {
    int r = valore();
    «¦while (prossimo() == '*' || prossimo() == '/') {
        char segno = s[i++];
        int b = valore();
        if (segno == '*') {
            r *= b;
        } else if (b == 0) {
            errore = 1;
        } else {
            r /= b;
        }
    }»
    return r;
}

int somma(void) {
    int r = prodotto();
    «¦while (prossimo() == '+' || prossimo() == '-') {
        char segno = s[i++];
        int b = prodotto();
        r = segno == '+' ? r + b : r - b;
    }»
    return r;
}

int main(void) {
    fgets(s, 200, stdin);
    int r = somma();
    if (errore) {
        printf("errore\n");
    } else {
        printf("%d\n", r);
    }
    return 0;
}`),
prove: ['2 + 3 * 4', '(2+3)*4', '100 - 10 - 1', '((12)) / (7 - 2) * 10', '5 / (3 - 3) + 1', '1 + (2 * (3 + (4 * (5 + 6))))', '64 / 4 / 4'],
indizi: [R`In @valore@, se trovi una parentesi aperta saltala, chiama @somma@, salta quella chiusa.`, R`Nelle altre due funzioni serve un ciclo che continua finché il prossimo segno è uno dei suoi. Con @100 - 10 - 1@ si capisce perché un ciclo e non una ricorsione: deve fare 89.`, R`Chiama sempre @prossimo()@ prima di guardare @s[i]@, così gli spazi spariscono.`] },

{ tipo: 'scrivi', titolo: 'Tradurre invece di calcolare',
teoria: R`Un compilatore legge la formula nello stesso identico modo, ma al posto di fare il conto **scrive l'istruzione** che lo farà.

La regola è semplice. Un valore scrive sé stesso. Un'operazione fa scrivere la parte sinistra, poi la destra, poi scrive il proprio segno. Esce la notazione polacca inversa, quella che la tua calcolatrice a pila della Peridotite sa eseguire.`,
testo: R`Leggi una formula come prima, questa volta con numeri e nomi di **una lettera sola**, e senza spazi. Scrivi la traduzione, con i pezzi separati da uno spazio. @(a+3)*b@ diventa @a 3 + b *@. I numeri possono avere più cifre.`,
...coppia(P`

char s[200];
int i = 0;

void somma(void);

void valore(void) {
    «¦if (s[i] == '(') {
        i++;
        somma();
        i++;
    } else if (s[i] >= 'a' && s[i] <= 'z') {
        printf("%c ", s[i++]);
    } else {
        while (s[i] >= '0' && s[i] <= '9') {
            putchar(s[i++]);
        }
        putchar(' ');
    }»
}

void prodotto(void) {
    «¦valore();
    while (s[i] == '*' || s[i] == '/') {
        char segno = s[i++];
        valore();
        printf("%c ", segno);
    }»
}

void somma(void) {
    «¦prodotto();
    while (s[i] == '+' || s[i] == '-') {
        char segno = s[i++];
        prodotto();
        printf("%c ", segno);
    }»
}

int main(void) {
    scanf("%199s", s);
    somma();
    printf("\n");
    return 0;
}`),
prove: ['(a+3)*b', '1+2*3', 'a-b-c', '100', '(1+2)*(3-x)/y', '((z))'],
indizi: [R`La struttura è quella della calcolatrice. Dove prima facevi @r + b@, adesso scrivi il segno.`, R`Il segno va ricordato e scritto **dopo** aver tradotto la parte destra.`],
spiega: R`Le parentesi sono sparite: servivano a chi scrive, non alla macchina. Prova a dare una traduzione senza lettere alla calcolatrice che hai costruito nella Peridotite.` },

{ tipo: 'ripara', titolo: 'Il salto nel buio',
teoria: R`Nelle istruzioni della macchina non esistono le graffe. Un @if@ diventa un salto: «se la condizione è zero, vai **dopo** il blocco». Ma mentre scrivi quel salto, il blocco non l'hai ancora tradotto, e non sai quanto è lungo.

La soluzione dei compilatori è lasciare un **buco**, ricordarsi dov'è, e tornare a riempirlo quando si conosce l'indirizzo.`,
testo: R`Questo programma traduce «se la casella 40 non è zero, scrivi le caselle 41, 42... Poi, in ogni caso, scrivi la casella 60» per la macchina della Peridotite, e lo esegue. Il codice 8 è SEZERO: salta al suo dato se l'accumulatore vale zero. Quando la condizione è zero salta nel posto sbagliato. Correggi @traduci@.`,
...coppia(CPU + R`
int n = 0;

void aggiungi(int mem[], int codice, int dato) {
    mem[n++] = codice;
    mem[n++] = dato;
}

void traduci(int mem[], int quante) {
    aggiungi(mem, 2, 40);
    aggiungi(mem, 8, 0);
    int buco = n - 1;
    «mem[buco] = n;
    ¦»for (int i = 0; i < quante; i++) {
        aggiungi(mem, 2, 41 + i);
        aggiungi(mem, 6, 0);
    }
    «¦mem[buco] = n;
    »aggiungi(mem, 2, 60);
    aggiungi(mem, 6, 0);
    aggiungi(mem, 0, 0);
}

int main(void) {
    int mem[100] = {0}, quante;
    scanf("%d %d", &mem[40], &quante);
    for (int i = 0; i < quante; i++) {
        scanf("%d", &mem[41 + i]);
    }
    scanf("%d", &mem[60]);
    traduci(mem, quante);
    esegui(mem);
    return 0;
}
`),
prove: ['1 2 10 20 99', '0 2 10 20 99', '0 0 99', '5 3 7 8 9 1', '0 4 1 2 3 4 5'],
indizi: [R`Quando si riempie il buco, @n@ deve essere l'indirizzo della prima istruzione **dopo** il blocco. Nel codice di adesso che indirizzo è?`],
spiega: R`Un @while@ ha due salti: uno in avanti da riempire dopo, e uno all'indietro verso la condizione, il cui indirizzo è già noto. Da lì nascono tutte le forme del C.` },

{ tipo: 'enigma', titolo: 'Lo stesso nome due volte',
teoria: R`In C una variabile creata dentro un blocco nasconde quella con lo stesso nome fuori, e alla chiusura della graffa quella di fuori riappare. Dentro il compilatore basta pochissimo: un elenco di nomi in cui si cerca **partendo dal fondo**. Aprire una graffa è ricordare quanto è lungo l'elenco. Chiuderla è tornare a quella lunghezza.`,
testo: R`Che cosa scrive?`,
codice: P`

typedef struct {
    char nome;
    int valore;
} Voce;

Voce elenco[10];
int n = 0;

void crea(char nome, int valore) {
    elenco[n].nome = nome;
    elenco[n].valore = valore;
    n++;
}

int cerca(char nome) {
    for (int i = n - 1; i >= 0; i--) {
        if (elenco[i].nome == nome) {
            return elenco[i].valore;
        }
    }
    return -1;
}

int main(void) {
    crea('x', 1);
    crea('y', 2);
    int graffa = n;
    crea('x', 10);
    crea('z', 30);
    printf("%d %d %d\n", cerca('x'), cerca('y'), cerca('z'));
    n = graffa;
    printf("%d %d %d\n", cerca('x'), cerca('y'), cerca('z'));
    return 0;
}`,
indizi: [R`Dopo @n = graffa@ le ultime due voci ci sono ancora, ma nessuno le guarda più.`],
spiega: R`È una pila. È la stessa forma delle chiamate di funzione, delle transazioni annidate e delle parentesi. Quando riconosci la stessa forma in quattro posti diversi, stai pensando da esperto.` },

{ tipo: 'scrivi', titolo: 'Chi è ancora vivo',
teoria: R`Molti linguaggi nati dopo il C non hanno @free@. Ogni tanto il programma si ferma e cerca da solo la memoria che non serve più: è il **garbage collector**, lo spazzino.

Come decide? Un oggetto serve solo se lo si può **raggiungere**. Si parte dalle variabili vive, si seguono i puntatori, e si segna tutto quello che si incontra. Ciò che resta senza segno si butta.`,
testo: R`Leggi quanti oggetti ci sono (al massimo 100, numerati da 1). Per ognuno leggi i due oggetti a cui punta, con 0 per @NULL@. Poi leggi le variabili vive, fino alla fine: ognuna è il numero di un oggetto. Scrivi i numeri degli oggetti da buttare, in ordine e uno per riga, oppure @tutto serve@.`,
...coppia(P`

int punta[101][2], vivo[101] = {0};

void segna(int x) {
    «¦if (x == 0 || vivo[x]) {
        return;
    }
    vivo[x] = 1;
    segna(punta[x][0]);
    segna(punta[x][1]);»
}

int main(void) {
    int n, x, buttati = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        scanf("%d %d", &punta[i][0], &punta[i][1]);
    }
    while (scanf("%d", &x) == 1) {
        segna(x);
    }
    for (int i = 1; i <= n; i++) {
        if (!vivo[i]) {
            printf("%d\n", i);
            buttati++;
        }
    }
    if (buttati == 0) {
        printf("tutto serve\n");
    }
    return 0;
}`),
prove: ['4\n2 0 0 0 4 0 3 0\n1', '3\n2 3 1 0 0 0\n1', '3\n0 0 0 0 0 0\n2', '5\n2 2 3 0 1 0 5 1 4 0\n3', '2\n2 0 1 0'],
indizi: [R`È l'esplorazione di un grafo, come nel Camino.`, R`Due oggetti possono puntarsi a vicenda. Se uno è già segnato fermati, altrimenti giri per sempre.`],
spiega: R`Nella prima prova gli oggetti 3 e 4 si puntano a vicenda, ma nessuno arriva a loro. Chi contasse solo «quanti mi puntano» non li butterebbe mai.` },

{ tipo: 'scrivi', sfida: true, titolo: 'La tua lingua',
testo: R`Scrivi l'interprete di un linguaggio completo. Il programma arriva in ingresso, con **tutte le parole separate da spazi**, al massimo 500 parole. Le variabili sono lettere minuscole, e partono da 0. Le istruzioni sono quattro:

- @stampa E@ scrive il valore della formula @E@
- @x = E@ mette il valore nella variabile
- @se E ... fine@ esegue il blocco se @E@ non è zero
- @mentre E ... fine@ ripete il blocco finché @E@ non è zero

Le formule hanno numeri, variabili, parentesi e questi segni, dal più forte al più debole: @* / %@, poi @+ -@, poi @< ==@, che valgono 1 oppure 0. A parità di forza si va da sinistra. I blocchi possono stare uno dentro l'altro.

@@@
n = 3 mentre n stampa n n = n - 1 fine
@@@

Questo programma, scritto nella tua lingua, scrive 3, 2, 1.`,
...coppia(P`
#include <stdlib.h>
#include <string.h>

char parola[501][12];
int i = 0, var[26];

int e(const char *s) {
    return strcmp(parola[i], s) == 0;
}

«¦int formula(void);

int valore(void) {
    if (e("(")) {
        i++;
        int r = formula();
        i++;
        return r;
    }
    char c = parola[i][0];
    int r = c >= 'a' && c <= 'z' ? var[c - 'a'] : atoi(parola[i]);
    i++;
    return r;
}

int prodotto(void) {
    int r = valore();
    while (e("*") || e("/") || e("%")) {
        char segno = parola[i++][0];
        int b = valore();
        r = segno == '*' ? r * b : segno == '/' ? r / b : r % b;
    }
    return r;
}

int somma(void) {
    int r = prodotto();
    while (e("+") || e("-")) {
        char segno = parola[i++][0];
        int b = prodotto();
        r = segno == '+' ? r + b : r - b;
    }
    return r;
}

int formula(void) {
    int r = somma();
    while (e("<") || e("==")) {
        char segno = parola[i++][0];
        int b = somma();
        r = segno == '<' ? r < b : r == b;
    }
    return r;
}

// arriva subito dopo la parola fine che chiude questo blocco, senza eseguire niente
void salta(void) {
    int aperti = 1;
    while (aperti > 0) {
        if (e("se") || e("mentre")) {
            aperti++;
        } else if (e("fine")) {
            aperti--;
        }
        i++;
    }
}

»// esegue fino alla parola fine di questo blocco, o alla fine del programma
void blocco(void) {
    «¦while (parola[i][0] != '\0' && !e("fine")) {
        if (e("stampa")) {
            i++;
            printf("%d\n", formula());
        } else if (e("se")) {
            i++;
            if (formula()) {
                blocco();
            } else {
                salta();
            }
        } else if (e("mentre")) {
            int inizio = ++i;
            while (formula()) {
                blocco();
                i = inizio;
            }
            salta();
        } else {
            int x = parola[i][0] - 'a';
            i += 2;
            var[x] = formula();
        }
    }
    i++;»
}

int main(void) {
    int n = 0;
    while (n < 500 && scanf("%11s", parola[n]) == 1) {
        n++;
    }
    blocco();
    return 0;
}`),
prove: ['n = 3 mentre n stampa n n = n - 1 fine', 'stampa 2 + 3 * ( 10 - 4 ) % 4 stampa 1 + 1 == 2 stampa 5 < 3', 'f = 1 n = 10 mentre 0 < n f = f * n n = n - 1 fine stampa f',
  'x = 0 se x stampa 1 se 1 stampa 2 fine stampa 3 fine se x == 0 stampa 4 fine stampa 5',
  'n = 2 mentre n < 40 p = 1 d = 2 mentre d * d < n + 1 se n % d == 0 p = 0 fine d = d + 1 fine se p stampa n fine n = n + 1 fine',
  'n = 27 c = 0 mentre ( n == 1 ) == 0 se n % 2 n = 3 * n + 1 c = c + 1 fine se n % 2 == 0 n = n / 2 c = c + 1 fine fine stampa c'],
indizi: [R`Costruiscilo a pezzi, provandolo ogni volta. Prima @stampa@ con un numero, poi le formule, poi le variabili, poi @se@, e @mentre@ per ultimo.`, R`Le formule sono la calcolatrice di prima con un piano in più. Invece dei caratteri guardi le parole: @e("+")@ dice se la parola corrente è un più.`, R`Quando la condizione è falsa bisogna **saltare** il blocco senza eseguirlo. Conta i @se@ e i @mentre@ che incontri: ognuno ha il suo @fine@.`, R`Per @mentre@ ricorda dove comincia la condizione. Dopo aver eseguito il blocco, torna lì.`],
spiega: R`Nella quinta prova il tuo linguaggio cerca i numeri primi, nella sesta segue il volo della grandine. Sono gli esercizi della Ghiaia, scritti in una lingua che prima di oggi non esisteva.` },
],
epilogo: R`**E adesso?** Hai visto come funziona un computer fino in fondo, e come ci si costruisce sopra. Ma chi conosce ogni attrezzo non è ancora un artigiano. L'esperienza si fa con programmi veri, grandi, che qualcuno usa e che si rompono. Questi esercizi non possono dartela.

Il C che hai imparato funziona anche fuori da qui, su qualunque macchina abbia un compilatore. I più diffusi si chiamavano @gcc@ e @clang@; ce n'è uno minuscolo che si chiama @tcc@. Salva un programma in un file di testo, per esempio @scavo.c@. Poi, da un terminale:

@@@
gcc -Wall -g -fsanitize=address scavo.c -o scavo
./scavo
@@@

Qui la macchina ti avvisa quando leggi fuori da un array o usi memoria già restituita. Fuori di qui no. @-Wall@ e @-fsanitize=address@ ti ridanno parte di quella protezione, dove il compilatore li ha.

**Sei cantieri, dal più piccolo al più grande.** Ognuno insegna qualcosa che in questa pagina non c'è.

- Una copia del programma che conta righe e parole di un file. Impari @fopen@, @fgets@ e @fclose@, i file veri
- La tabella hash del Granato divisa in più file @.c@ e @.h@, con un programma di collaudo a parte. Impari a organizzare un progetto, e a conservarne la storia con @git@
- Un programma tuo che non funziona, fermato riga per riga con un **debugger** come @gdb@. Impari a guardare invece di indovinare
- Il database della Laguna con il diario su disco. Stacca la spina a metà, e verifica che non perda niente
- Una somma enorme divisa tra più fili con @pthread_create@. Misura quanto va più veloce, poi togli la chiave e guarda che cosa succede
- La tua lingua con le funzioni e le stringhe, usata da un'altra persona. Sarà lei a trovare tutti i casi a cui non avevi pensato

Poi leggi codice scritto da altri, e fai leggere il tuo. È la parte che richiede più anni, e quella che insegna di più.

E se conosci qualcuno che non ha mai programmato, copiagli questa cartella. Il faro serve a questo.`,
});
