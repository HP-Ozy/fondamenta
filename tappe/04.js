TAPPE.push({
nome: 'Argilla', tema: 'Funzioni: costruire i propri attrezzi', colore: '#DDA07A', trama: 'argilla',
intro: R`Con l'argilla si fanno i mattoni. In C i mattoni sono le **funzioni**: pezzi di programma con un nome, che puoi usare quante volte vuoi senza riscriverli.

@printf@ e @scanf@ sono funzioni scritte da altri. Adesso scrivi le tue.`,
zona: 0, comandi: R`la pila, dove la macchina segna il punto a cui tornare`,
macchina: R`A ogni chiamata la macchina annota il punto a cui tornare e riserva un posto alle variabili della funzione. Questa zona di memoria si chiama **pila**: cresce quando chiami e cala quando ritorni. Se le chiamate aperte sono troppe la pila finisce, e il programma si ferma.`,
usa: {
  Humus: R`i parametri di una funzione sono variabili`,
  Sabbia: R`una funzione che richiama se stessa ha bisogno di un @if@ per fermarsi`,
  Ghiaia: R`molti attrezzi sono un ciclo a cui hai dato un nome`,
},
reperto: { titolo: 'Il sistema riscritto', testo: R`Nel 1973 il gruppo di Ken Thompson e Dennis Ritchie riscrisse quasi tutto il sistema operativo Unix in C. A quel tempo i sistemi operativi si scrivevano quasi sempre nella lingua di una sola macchina, e morivano con lei. Un sistema fatto di funzioni C, invece, poteva traslocare: bastava portare il compilatore sulla macchina nuova. Da quel trasloco discendono, in un modo o nell'altro, gran parte dei sistemi venuti dopo.` },
es: [
{ tipo: 'scrivi', titolo: 'Il primo mattone',
teoria: R`Una funzione si scrive **fuori** da @main@, di solito prima. Ha un nome, delle parentesi tonde e un corpo tra graffe. @void@ davanti al nome vuol dire «non restituisce nessun valore».

Scriverla non la esegue. Parte solo quando qualcuno la **chiama**, scrivendo il nome seguito da @()@. Finito il corpo, il programma riprende da dove era rimasto.`,
esempio: P`

void saluta(void) {
    printf("Salve!\n");
}

int main(void) {
    saluta();
    saluta();
    return 0;
}`,
testo: R`Scrivi una funzione @linea@ che disegna una riga di dieci trattini, @----------@. Poi usala in @main@ per ottenere:

@@@
----------
REGISTRO
----------
@@@`,
codice: P`

// scrivi qui la funzione linea

int main(void) {
    linea();
    printf("REGISTRO\n");
    linea();
    return 0;
}`,
sol: P`

void linea(void) {
    printf("----------\n");
}

int main(void) {
    linea();
    printf("REGISTRO\n");
    linea();
    return 0;
}`,
regola: [/void\s+linea\s*\(/, 'Serve una funzione void linea(void), scritta prima di main.'],
indizi: [R`La forma è @void linea(void) { ... }@. Dentro basta una @printf@.`] },

{ tipo: 'scrivi', titolo: 'Dare e ricevere',
teoria: R`Una funzione può ricevere valori, i **parametri**, e restituirne uno con @return@. Davanti al nome si scrive il tipo di quello che restituisce.

@@@
int  doppio ( int x )  { return x * 2; }
che           che
restituisce   riceve
@@@

Chiamarla è come scrivere il suo risultato: @doppio(5) + 1@ vale 11. @return@ fa anche uscire subito dalla funzione.`,
esempio: P`

int doppio(int x) {
    return x * 2;
}

int main(void) {
    int a = doppio(5);
    printf("%d %d\n", a, doppio(a) + 1);
    return 0;
}`,
testo: R`Scrivi la funzione @cubo@, che riceve un intero e ne restituisce il cubo (x × x × x). La funzione deve **restituire** il valore, non scriverlo.`,
codice: P`

// scrivi qui la funzione cubo

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\n", cubo(n) + cubo(1));
    return 0;
}`,
prove: ['2', '-3', '10', '0'],
sol: P`

int cubo(int x) {
    return x * x * x;
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\n", cubo(n) + cubo(1));
    return 0;
}`,
indizi: [R`Copia la forma di @doppio@ e cambia il nome e il calcolo.`] },

{ tipo: 'enigma', titolo: 'La copia',
teoria: R`Quando chiami una funzione, i valori che le passi vengono **copiati** nei suoi parametri. La funzione lavora sulla sua copia, e l'originale non lo vede nemmeno.

Anche le variabili create dentro una funzione sono solo sue: nascono quando viene chiamata e spariscono quando finisce. Due funzioni possono avere ciascuna la propria @x@ senza disturbarsi.`,
testo: R`Che cosa scrive? Se hai dubbi, dopo aver risposto guardalo in **Passo passo**.`,
codice: P`

int aumenta(int x) {
    x = x + 10;
    return x;
}

int main(void) {
    int x = 5;
    aumenta(x);
    printf("%d\n", x);
    int y = aumenta(x);
    printf("%d %d\n", x, y);
    return 0;
}`,
indizi: [R`La prima chiamata calcola 15... e poi dove finisce quel valore?`],
spiega: R`Il primo @aumenta(x);@ restituisce 15, ma nessuno lo raccoglie e va perso. La @x@ di @main@ resta 5 fino alla fine.` },

{ tipo: 'scrivi', titolo: 'Attrezzi che usano attrezzi',
testo: R`Scrivi la funzione @massimo@, che riceve due interi e restituisce il più grande. Poi completa @main@ per scrivere il più grande di **quattro** numeri, usando solo la tua funzione e nessun altro @if@.`,
codice: P`

int massimo(int a, int b) {

}

int main(void) {
    int a, b, c, d;
    scanf("%d %d %d %d", &a, &b, &c, &d);

    return 0;
}`,
prove: ['3 9 2 7', '1 2 3 4', '4 3 2 1', '-5 -9 -1 -3'],
sol: P`

int massimo(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}

int main(void) {
    int a, b, c, d;
    scanf("%d %d %d %d", &a, &b, &c, &d);
    printf("%d\n", massimo(massimo(a, b), massimo(c, d)));
    return 0;
}`,
indizi: [R`Il risultato di una chiamata può diventare il valore passato a un'altra chiamata.`, R`@massimo(massimo(a, b), c)@ è il più grande di tre.`],
spiega: R`Nota che in @massimo@ non serve @else@: se @a > b@ è vera, @return@ esce subito e la riga dopo non viene mai raggiunta.` },

{ tipo: 'ripara', titolo: 'Parlare di chi non c’è ancora',
teoria: R`Il compilatore legge il file dall'alto in basso, una volta sola. Se in @main@ chiami una funzione scritta più sotto, non sa ancora che esiste.

Si può spostare la funzione sopra, oppure **annunciarla** con una riga detta prototipo: la sua intestazione seguita da un punto e virgola. È una promessa: «questa funzione esiste, la troverai più avanti».

I file come @stdio.h@ contengono soprattutto questo: elenchi di prototipi.`,
testo: R`Fai funzionare il programma **senza spostare** le due funzioni: aggiungi un prototipo in cima.`,
codice: P`

int main(void) {
    int lato;
    scanf("%d", &lato);
    printf("%d\n", superficie(lato));
    return 0;
}

int superficie(int lato) {
    return 6 * lato * lato;
}`,
prove: ['2', '5'],
regola: [/int\s+superficie\s*\(\s*int(\s+\w+)?\s*\)\s*;/, 'Manca il prototipo: l’intestazione della funzione seguita da un punto e virgola.'],
sol: P`

int superficie(int lato);

int main(void) {
    int lato;
    scanf("%d", &lato);
    printf("%d\n", superficie(lato));
    return 0;
}

int superficie(int lato) {
    return 6 * lato * lato;
}`,
indizi: [R`Copia la prima riga della funzione, mettila sopra @main@ e sostituisci la graffa con un @;@`] },

{ tipo: 'enigma', titolo: 'Chi ricorda e chi dimentica',
teoria: R`Una variabile creata **fuori** da tutte le funzioni si chiama globale: vive per tutta la durata del programma e tutti possono toccarla. È comoda e pericolosa, perché diventa difficile capire chi l'ha cambiata.

Con @static@ davanti, una variabile dentro una funzione **non sparisce** tra una chiamata e l'altra: tiene il suo valore, ma resta privata di quella funzione.`,
testo: R`Che cosa scrive?`,
codice: P`

int totale = 100;

void batti(void) {
    int normale = 0;
    static int fissa = 0;
    normale++;
    fissa++;
    totale += fissa;
    printf("%d %d\n", normale, fissa);
}

int main(void) {
    batti();
    batti();
    batti();
    printf("%d\n", totale);
    return 0;
}`,
indizi: [R`@normale@ rinasce da zero a ogni chiamata. @fissa@ parte da zero solo la prima volta.`, R`A @totale@ si aggiungono 1, poi 2, poi 3.`] },

{ tipo: 'scrivi', titolo: 'Domande sì o no',
teoria: R`Una funzione che restituisce 1 o 0 è una domanda con risposta sì o no, e si può mettere direttamente dentro un @if@. Scegli un nome che si legga bene: @if (primo(n))@ si legge «se n è primo».

C'è anche una scorciatoia per scegliere tra due valori: @condizione ? a : b@ vale @a@ se la condizione è vera e @b@ se è falsa. È un @if@ che dà un valore.`,
testo: R`Scrivi la funzione @primo@, che restituisce 1 se il numero è primo e 0 se non lo è. Il programma la usa per elencare i primi fino a @n@.`,
codice: P`

int primo(int n) {

}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i <= n; i++) {
        if (primo(i)) {
            printf("%d ", i);
        }
    }
    printf("\n");
    return 0;
}`,
prove: ['20', '2', '100', '1'],
sol: P`

int primo(int n) {
    if (n < 2) {
        return 0;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i <= n; i++) {
        if (primo(i)) {
            printf("%d ", i);
        }
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Appena trovi un divisore puoi rispondere: @return 0;@. Non servono bandierine.`, R`Il @return 1;@ va messo **dopo** il ciclo. Se lo metti dentro, rispondi dopo aver provato un solo divisore.`, R`Ricordati di 0 e 1, che non sono primi.`] },

{ tipo: 'scrivi', titolo: 'Lo specchio',
teoria: R`Una funzione può chiamare **se stessa**. Si dice **ricorsione**, e serve quando un problema contiene una versione più piccola di sé.

Il fattoriale di 5 è 5 × il fattoriale di 4. Che è 4 × il fattoriale di 3. E così via fino a 1, dove la risposta si sa già.

Servono sempre due cose:

- un **caso base**, in cui si risponde senza richiamarsi
- un passo che si **avvicina** al caso base

Se manca la prima, la funzione si richiama all'infinito finché la memoria finisce.`,
esempio: P`

int fattoriale(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * fattoriale(n - 1);
}

int main(void) {
    printf("%d\n", fattoriale(5));
    return 0;
}`,
testo: R`Scrivi la funzione ricorsiva @potenza(b, e)@, che calcola @b@ elevato a @e@. L'idea: @b@ alla 5 è @b@ per @b@ alla 4, e @b@ alla 0 fa 1. Non usare cicli.`,
codice: P`

int potenza(int b, int e) {

}

int main(void) {
    int b, e;
    scanf("%d %d", &b, &e);
    printf("%d\n", potenza(b, e));
    return 0;
}`,
prove: ['2 10', '5 3', '7 0', '-3 3'],
vieta: [/\b(for|while)\b/, 'Niente cicli: qui la funzione deve richiamare se stessa.'],
sol: P`

int potenza(int b, int e) {
    if (e == 0) {
        return 1;
    }
    return b * potenza(b, e - 1);
}

int main(void) {
    int b, e;
    scanf("%d %d", &b, &e);
    printf("%d\n", potenza(b, e));
    return 0;
}`,
indizi: [R`Caso base: se @e@ è 0 restituisci 1.`, R`Altrimenti restituisci @b@ per la potenza con esponente più piccolo di uno.`] },

{ tipo: 'enigma', titolo: 'Andata e ritorno',
testo: R`Attenzione a quali righe vengono eseguite **prima** della chiamata e quali **dopo**. Che cosa scrive?`,
codice: P`

void scendi(int n) {
    if (n == 0) {
        printf("fondo\n");
        return;
    }
    printf("giu %d\n", n);
    scendi(n - 1);
    printf("su %d\n", n);
}

int main(void) {
    scendi(2);
    return 0;
}`,
indizi: [R`Quando @scendi(1)@ finisce, @scendi(2)@ riprende dalla riga che aveva lasciato in sospeso.`],
spiega: R`Ogni chiamata resta in attesa che finisca quella che ha aperto. Le chiamate in attesa si accumulano una sull'altra in una zona di memoria che si chiama **pila**: l'ultima arrivata è la prima ad andarsene. Guardala crescere in **Passo passo**.` },

{ tipo: 'ordina', titolo: 'L’algoritmo di Euclide',
teoria: R`Questo algoritmo ha più di duemila anni: è negli «Elementi» di Euclide. Trova il massimo comun divisore di due numeri, cioè il più grande che li divide entrambi. La regola è questa: il divisore comune di @a@ e @b@ è lo stesso di @b@ e del resto di @a / b@. Quando il resto arriva a zero, hai finito.`,
testo: R`Ricostruisci il programma. C'è **un intruso**.`,
sol: P`
int mcd(int a, int b) {
    if (b == 0) {
        return a;
    }
    return mcd(b, a % b);
}
int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\n", mcd(a, b));
    return 0;
}`,
intrusi: ['return mcd(a % b, b);'],
prove: ['48 18', '17 5', '100 100', '12 60'],
indizi: [R`Prima il caso base: quando @b@ è zero la risposta è @a@.`, R`Nell'intruso @b@ non cambia mai, e se non diventa zero non ci si ferma.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Le torri di Hanoi',
testo: R`Tre pali: 1, 2 e 3. Sul palo 1 ci sono @n@ dischi, il più grande sotto. Vanno portati tutti sul palo 3, spostando **un disco alla volta** e mai un disco grande sopra uno piccolo.

Leggi @n@ e scrivi le mosse, una per riga, come @1 -> 3@. Le mosse devono essere il minor numero possibile.

Sembra un compito enorme. Con la ricorsione sono pochissime righe.`,
codice: P`

// sposta n dischi dal palo "da" al palo "a", usando "via" come appoggio
void sposta(int n, int da, int a, int via) {

}

int main(void) {
    int n;
    scanf("%d", &n);
    sposta(n, 1, 3, 2);
    return 0;
}`,
prove: ['2', '1', '3', '5'],
sol: P`

// sposta n dischi dal palo "da" al palo "a", usando "via" come appoggio
void sposta(int n, int da, int a, int via) {
    if (n == 0) {
        return;
    }
    sposta(n - 1, da, via, a);
    printf("%d -> %d\n", da, a);
    sposta(n - 1, via, a, da);
}

int main(void) {
    int n;
    scanf("%d", &n);
    sposta(n, 1, 3, 2);
    return 0;
}`,
indizi: [R`Immagina di saper già spostare una torre alta @n - 1@. Come useresti questo potere per spostare il disco più grande?`, R`Tre passi: sposta gli @n - 1@ dischi di sopra sul palo di appoggio; muovi il disco grande; riporta gli @n - 1@ dischi sopra di lui.`, R`Il primo passo è @sposta(n - 1, da, via, a);@. Nel terzo i ruoli dei pali cambiano ancora.`],
spiega: R`Non hai dovuto immaginare tutte le mosse, solo fidarti della funzione per il caso più piccolo. È questo il modo di pensare ricorsivo. Le mosse sono sempre 2ⁿ - 1: con 64 dischi, a una mossa al secondo, ci vorrebbero circa 585 miliardi di anni.` },
]});
