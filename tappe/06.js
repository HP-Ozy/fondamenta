TAPPE.push({
nome: 'Calcare', tema: 'Testo: le lettere sono numeri', colore: '#8CC7DB', trama: 'calcare',
intro: R`Nel calcare restano impressi i fossili. Nella memoria restano impresse le parole, ma sotto forma di numeri: la macchina non conosce le lettere.

In questo strato scopri come si scrive, si legge e si nasconde un messaggio.`,
zona: 1, comandi: R`i byte, uno per ogni lettera`,
macchina: R`Tastiere, schermi, dischi e reti non si scambiano lettere: si scambiano **byte**. Quando tocchi un @char@ tocchi la casella più piccola che abbia un indirizzo nella memoria.`,
usa: {
  Ghiaia: R`il testo si legge una lettera alla volta, con un ciclo`,
  Argilla: R`gli attrezzi per il testo sono funzioni`,
  Arenaria: R`una stringa è un array di caratteri`,
},
reperto: { titolo: 'Sulla tovaglietta', testo: R`La tabella ASCII del 1963 dava un numero a 128 segni, abbastanza per l'inglese e poco altro. Una sera di settembre del 1992 Ken Thompson, lo stesso che aveva creato Unix, disegnò con Rob Pike su una tovaglietta di carta, in un ristorante del New Jersey, un modo per rappresentare tutte le scritture del mondo restando compatibile con l'ASCII. Si chiama UTF-8. È il motivo per cui una «è» occupa due byte: lo vedrai contando le lettere.` },
es: [
{ tipo: 'scrivi', titolo: 'Il numero di una lettera',
teoria: R`Il tipo @char@ contiene un carattere. Si scrive tra **apici singoli**: @'A'@. In realtà è un piccolo numero intero: una tabella, l'ASCII, assegna a ogni segno un codice. 'A' è 65, 'B' è 66, 'a' è 97, lo spazio è 32, la cifra '0' è 48.

Con @%c@ la @printf@ mostra il segno, con @%d@ mostra il numero. La variabile è la stessa.

Per leggere un carattere si usa @scanf(" %c", &c)@. Lo spazio prima di @%c@ serve a saltare spazi e a capo.`,
esempio: M`
char c = 'A';
printf("%c %d\n", c, c);
c = c + 1;
printf("%c %d\n", c, c);`,
testo: R`Leggi un carattere e scrivi il suo codice e il carattere che viene subito dopo. Per @A@: @65 B@`,
codice: M`
char c;
scanf(" %c", &c);
`,
prove: ['A', 'm', '7', '!'],
sol: M`
char c;
scanf(" %c", &c);
printf("%d %c\n", c, c + 1);`,
indizi: [R`Il carattere dopo è semplicemente @c + 1@, mostrato con @%c@.`] },

{ tipo: 'enigma', titolo: 'Aritmetica delle lettere',
testo: R`Se le lettere sono numeri, ci si possono fare i conti. Ti serve sapere che 'a' è 97, 'A' è 65, '0' è 48. Che cosa scrive?`,
codice: M`
char c = 'f';
printf("%d\n", c - 'a');
printf("%c\n", c - 'a' + 'A');
printf("%d\n", '7' - '0');
printf("%d\n", '7' + 0);`,
indizi: [R`@c - 'a'@ è la distanza della lettera dall'inizio dell'alfabeto. 'a' dista 0, 'b' dista 1...`, R`Il carattere @'7'@ non è il numero 7: il suo codice è 48 + 7.`],
spiega: R`Due trucchi da ricordare: @c - '0'@ trasforma una cifra scritta nel suo valore, e @c - 'a' + 'A'@ trasforma una minuscola in maiuscola.` },

{ tipo: 'scrivi', titolo: 'Dove finisce una parola',
teoria: R`Un testo in C si chiama **stringa**, ed è un array di @char@. Ma quanto è lunga? Il C ha una convenzione: dopo l'ultima lettera c'è un carattere speciale che vale zero, scritto @'\0'@. È il segnale di fine.

@char s[10] = "ciao";@ riempie cinque caselle: @c@, @i@, @a@, @o@ e @\0@. Per questo serve sempre **una casella in più** delle lettere.

Per scrivere una stringa si usa @%s@. Anche per leggerla, ma senza @&@ davanti al nome: un array è già un indirizzo. @scanf("%s", s)@ legge una parola sola e si ferma allo spazio. Scrivi sempre anche quante lettere possono entrare, una in meno delle caselle: con @char s[50]@ si usa @scanf("%49s", s)@.`,
esempio: M`
char s[10] = "ciao";
printf("%s\n", s);
for (int i = 0; i < 5; i++) {
    printf("%d ", s[i]);
}
printf("\n");`,
testo: R`Scrivi la funzione @lunga@, che conta le lettere di una stringa fermandosi allo zero finale. Niente funzioni già pronte.`,
codice: P`

int lunga(char s[]) {

}

int main(void) {
    char parola[50];
    scanf("%49s", parola);
    printf("%d\n", lunga(parola));
    return 0;
}`,
prove: ['roccia', 'a', 'stratigrafia'],
vieta: [/strlen/, 'strlen fa proprio questo, ma qui vogliamo capire come.'],
sol: P`

int lunga(char s[]) {
    int n = 0;
    while (s[n] != '\0') {
        n++;
    }
    return n;
}

int main(void) {
    char parola[50];
    scanf("%49s", parola);
    printf("%d\n", lunga(parola));
    return 0;
}`,
indizi: [R`Avanza finché @s[n]@ è diverso da @'\0'@. Quando ti fermi, @n@ è già la risposta.`],
spiega: R`La funzione già pronta si chiama @strlen@, sta in @string.h@ e lavora allo stesso modo. Il 49 in @"%49s"@ impedisce di leggere più lettere di quante ne entrino nell'array: è la lezione del verme del 1988.` },

{ tipo: 'scrivi', titolo: 'Il contatore di vocali',
teoria: R`@getchar()@ legge **un** carattere alla volta, spazi compresi. Quando il testo è finito restituisce un valore speciale, @EOF@, che non è un carattere: per questo il risultato va messo in un @int@ e non in un @char@. Il suo contrario è @putchar(c)@, che scrive un carattere solo.

Questa riga è un classico del C. Fa tre cose: legge, salva, confronta.

@@@
while ((c = getchar()) != EOF)
@@@`,
esempio: M`
int c, spazi = 0;
while ((c = getchar()) != EOF) {
    if (c == ' ') {
        spazi++;
    }
}
printf("%d spazi\n", spazi);`, esempioIn: 'uno due tre',
testo: R`Leggi tutto il testo in ingresso e scrivi quante vocali minuscole contiene (a, e, i, o, u).`,
prove: ['la pietra parla piano', 'xyz', 'aeiou AEIOU', 'prima riga\nseconda riga'],
sol: M`
int c, vocali = 0;
while ((c = getchar()) != EOF) {
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
        vocali++;
    }
}
printf("%d\n", vocali);`,
indizi: [R`Parti dall'esempio e cambia la condizione dell'@if@.`, R`Ogni confronto va scritto per intero: @c == 'a' || c == 'e'@ e così via. @c == 'a' || 'e'@ sarebbe sempre vero.`] },

{ tipo: 'ripara', titolo: 'La parola senza fine',
testo: R`Questa funzione copia solo le prime @n@ lettere di una parola. Le lettere sono giuste, ma la stringa che costruisce non ha una fine. Aggiungi la riga mancante.`,
codice: P`

void inizio(char da[], char a[], int n) {
    for (int i = 0; i < n; i++) {
        a[i] = da[i];
    }
}

int main(void) {
    char parola[50], pezzo[50];
    int n;
    scanf("%49s %d", parola, &n);
    inizio(parola, pezzo, n);
    printf("%s\n", pezzo);
    return 0;
}`,
prove: ['fondamenta 5', 'memoria 1', 'sasso 5'],
sol: P`

void inizio(char da[], char a[], int n) {
    for (int i = 0; i < n; i++) {
        a[i] = da[i];
    }
    a[n] = '\0';
}

int main(void) {
    char parola[50], pezzo[50];
    int n;
    scanf("%49s %d", parola, &n);
    inizio(parola, pezzo, n);
    printf("%s\n", pezzo);
    return 0;
}`,
indizi: [R`@printf@ con @%s@ si ferma solo quando trova uno zero. Chi glielo mette?`, R`Dopo il ciclo, la prima casella libera è @a[n]@.`] },

{ tipo: 'scrivi', titolo: 'La parola d’ordine',
teoria: R`Due stringhe **non** si confrontano con @==@: così chiederesti se sono nello stesso posto in memoria, non se hanno le stesse lettere. Non si copiano nemmeno con @=@.

Con @#include <string.h>@ hai gli attrezzi adatti:

- @strcmp(a, b)@ vale **0 se sono uguali**. Se non è zero, il segno dice quale viene prima in ordine di codice
- @strcpy(a, b)@ copia @b@ dentro @a@
- @strcat(a, b)@ attacca @b@ in fondo ad @a@
- @strlen(a)@ dà la lunghezza`,
esempio: P`
#include <string.h>

int main(void) {
    char a[20] = "pietra";
    if (strcmp(a, "pietra") == 0) {
        printf("uguali\n");
    }
    strcat(a, " dura");
    printf("%s, %d lettere\n", a, (int)strlen(a));
    return 0;
}`,
testo: R`La parola d'ordine è @ossidiana@. Leggi parole finché arriva quella giusta, poi scrivi @aperto dopo N tentativi@, contando anche quello riuscito.`,
codice: P`
#include <string.h>

int main(void) {
    char s[50];

    return 0;
}`,
prove: ['granito basalto ossidiana', 'ossidiana', 'Ossidiana ossidian ossidianaa ossidiana'],
sol: P`
#include <string.h>

int main(void) {
    char s[50];
    int n = 0;
    do {
        scanf("%49s", s);
        n++;
    } while (strcmp(s, "ossidiana") != 0);
    printf("aperto dopo %d tentativi\n", n);
    return 0;
}`,
indizi: [R`Continua a leggere finché @strcmp(s, "ossidiana")@ è diverso da 0.`, R`Va bene un @while (1)@ con @break@. Oppure @do { ... } while (condizione);@, che controlla in fondo e quindi fa almeno un giro.`] },

{ tipo: 'scrivi', titolo: 'Avanti e indietro',
testo: R`Una parola è **palindroma** se si legge uguale nei due versi, come «ossesso» o «anilina». Leggi una parola e scrivi @palindroma@ oppure @no@.`,
prove: ['ossesso', 'roccia', 'anna', 'a', 'ab'],
codice: P`
#include <string.h>

int main(void) {
    char s[50];
    scanf("%49s", s);

    return 0;
}`,
sol: P`
#include <string.h>

int main(void) {
    char s[50];
    scanf("%49s", s);
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j && s[i] == s[j]) {
        i++;
        j--;
    }
    if (i >= j) {
        printf("palindroma\n");
    } else {
        printf("no\n");
    }
    return 0;
}`,
indizi: [R`Metti un dito sulla prima lettera e uno sull'ultima. Se sono uguali, avvicina le dita e ripeti.`, R`L'ultima lettera sta in posizione @strlen(s) - 1@, perché si conta da zero.`, R`Se le dita si incontrano senza aver trovato differenze, è palindroma.`] },

{ tipo: 'scrivi', titolo: 'Dalle cifre al numero',
teoria: R`Quando scrivi 472 nell'ingresso, al programma arrivano tre caratteri: '4', '7', '2'. Trasformarli nel numero 472 è un lavoro vero. Lo fa @scanf@ con @%d@, e per una stringa che hai già letto lo fa @atoi(s)@, che sta in @stdlib.h@. Qui lo costruisci tu.

Il metodo: parti da 0. Per ogni cifra, **moltiplica per 10** quello che hai e aggiungi la cifra. Così 4 diventa 47 e poi 472.`,
testo: R`Scrivi la funzione @numero@, che trasforma una stringa di cifre nel numero corrispondente. Il programma scrive il doppio di quel numero.`,
codice: P`

int numero(char s[]) {

}

int main(void) {
    char s[20];
    scanf("%19s", s);
    printf("%d\n", numero(s) * 2);
    return 0;
}`,
prove: ['472', '0', '1000000', '007'],
vieta: [/atoi|sscanf|strtol/, 'Costruisci il numero tu, una cifra alla volta.'],
sol: P`

int numero(char s[]) {
    int n = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        n = n * 10 + (s[i] - '0');
    }
    return n;
}

int main(void) {
    char s[20];
    scanf("%19s", s);
    printf("%d\n", numero(s) * 2);
    return 0;
}`,
indizi: [R`Ricorda che @s[i]@ è un codice: il valore della cifra è @s[i] - '0'@.`, R`A ogni giro: @n = n * 10 + (s[i] - '0');@`] },

{ tipo: 'enigma', titolo: 'Due modi di misurare',
teoria: R`@sizeof@ dice quanti **byte** di memoria occupa una cosa. Un byte è la casella più piccola della memoria, e un @char@ occupa esattamente un byte. @strlen@ invece conta le lettere fino allo zero.`,
testo: R`Che cosa scrive? Attenzione alla stringa @b@: ha uno zero nel mezzo.`,
codice: P`
#include <string.h>

int main(void) {
    char a[] = "pozzo";
    char b[] = "uno\0due";
    char c[20] = "no";
    printf("%d %d\n", (int)strlen(a), (int)sizeof(a));
    printf("%d %s\n", (int)strlen(b), b);
    printf("%d %d\n", (int)strlen(c), (int)sizeof(c));
    return 0;
}`,
indizi: [R`Con le quadre vuote, l'array è grande quanto serve: le lettere più lo zero finale.`, R`Per @strlen@ e @printf@ la stringa @b@ finisce al primo zero che incontrano.`] },

{ tipo: 'ordina', titolo: 'Ribaltare sul posto',
testo: R`Ricostruisci il programma che legge una parola e la scrive al contrario, ribaltandola **dentro lo stesso array**. C'è **un intruso**.`,
sol: P`
#include <string.h>
int main(void) {
    char s[50];
    scanf("%49s", s);
    int n = (int)strlen(s);
    for (int i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
    printf("%s\n", s);
    return 0;
}`,
intrusi: ['for (int i = 0; i < n; i++) {'],
prove: ['scavo', 'ab', 'strato'],
indizi: [R`Se scambi la prima con l'ultima, la seconda con la penultima... e continui oltre la metà, che cosa succede?`],
spiega: R`Con @i < n@ ogni coppia verrebbe scambiata due volte, e la parola tornerebbe com'era. È un programma che lavora tantissimo per non fare niente.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Il cifrario di Cesare',
teoria: R`Giulio Cesare proteggeva i suoi messaggi spostando ogni lettera di tre posti nell'alfabeto. Per decifrare si torna indietro. Quando si supera il bordo si ricomincia dall'altra parte: prima di 'a' viene 'z'.`,
testo: R`È arrivato un messaggio cifrato. La prima riga è la chiave, cioè di quanti posti era stata spostata ogni lettera (da 0 a 25). Poi c'è il testo, anche su più righe.

Decifralo: **torna indietro** di altrettanti posti. Sposta solo le lettere minuscole e maiuscole, ciascuna nel suo alfabeto di 26 lettere. Tutto il resto, spazi e punti compresi, va copiato com'è.

Leggi bene che cosa dice, una volta risolto.`,
codice: M`
int k, c;
scanf("%d", &k);
getchar(); // salta l'a capo dopo la chiave
`,
prove: ['3\nFkl ohjjh txhvwr phvvdjjlr vd jld surjudppduh.', '1\nBcd, zab!', '0\nCiao', '25\nzabc\nYXW'],
sol: M`
int k, c;
scanf("%d", &k);
getchar(); // salta l'a capo dopo la chiave
while ((c = getchar()) != EOF) {
    if (c >= 'a' && c <= 'z') {
        c = (c - 'a' - k + 26) % 26 + 'a';
    } else if (c >= 'A' && c <= 'Z') {
        c = (c - 'A' - k + 26) % 26 + 'A';
    }
    putchar(c);
}`,
indizi: [R`Leggi un carattere alla volta con @getchar@ e scrivilo con @printf("%c", c)@, oppure con @putchar(c)@.`, R`Trasforma la lettera in un numero da 0 a 25 con @c - 'a'@, fai lo spostamento, poi torna a lettera aggiungendo @'a'@.`, R`Sottraendo puoi finire sotto zero. Aggiungi 26 prima di prendere il resto: @(c - 'a' - k + 26) % 26@`],
spiega: R`Il resto della divisione trasforma una fila in un cerchio: dopo l'ultimo posto si torna al primo. Lo userai di nuovo. Quanto al cifrario, con sole 25 chiavi possibili un programma le prova tutte in un istante.` },
]});
