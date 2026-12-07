// L'unico mattone di questo strato. È una tabella, così nel programma non c'è nessun altro operatore.
const NAND = R`

int tavola[2][2] = {{1, 1}, {1, 0}};

int nand(int a, int b) {
    return tavola[a][b];
}
`;
const SOLO_NAND = [/[~^|?*]|!(?!=)|&&|==|\w\s*&\s*\w|(^|[^+])\+([^+]|$)|(^|[^-])-([^-]|$)|\bif\b|tavola[\s\S]*tavola[\s\S]*tavola/, 'Qui esiste solo nand: niente altri operatori, niente if e niente altre tabelle.'];

TAPPE.push({
nome: 'Bridgmanite', tema: 'Porte logiche: un mattone per tutto', colore: '#DDB98C', trama: 'bridgmanite',
intro: R`La bridgmanite è il minerale più abbondante della Terra: riempie gran parte del mantello profondo, sempre con lo stesso disegno di atomi. Quasi nessuno l'ha mai vista, eppure regge quasi tutto.

Anche i circuiti si possono costruire così, con un solo mattone ripetuto. Si chiama **NAND**.`,
zona: 4, comandi: R`le porte logiche, una per una`,
macchina: R`Una fabbrica di chip non stampa un @+@ o un @if@. Stampa piccoli gruppi di transistor, le **porte logiche**, e le ripete miliardi di volte. La NAND è speciale perché basta da sola: da lei si ottengono tutte le altre. I chip veri ne usano di vari tipi, per risparmiare spazio e tempo.`,
usa: {
  Argilla: R`ogni porta è una funzione, e le funzioni si costruiscono una sull'altra`,
  Gabbro: R`@&@, @|@ e @^@ sono le porte che qui ricostruisci`,
  Ringwoodite: R`rifai la colonna, il selettore e il registro usando un mattone solo`,
},
reperto: { titolo: 'Sulla Luna con una porta sola', testo: R`Il computer che nel 1969 guidò l'Apollo 11 fino alla Luna era costruito quasi tutto con un solo tipo di circuito logico: una porta NOR a tre ingressi, sorella della NAND. Ce n'erano circa 5600. Gli ingegneri del MIT scelsero un pezzo unico apposta, per poterlo comprare in grandi quantità e metterlo alla prova finché non se ne fidarono.` },
es: [
{ tipo: 'enigma', titolo: 'Quasi sempre sì',
teoria: R`NAND vuol dire «non e»: è la porta @&@ con la risposta ribaltata. L'uscita è 0 **solo** quando i due ingressi sono tutti e due 1. Altrimenti è 1.

Nel programma è una tabella con quattro risposte già scritte. Da qui in poi è l'unico mattone che hai.`,
testo: R`Che cosa scrive? Quando una chiamata sta dentro l'altra, parti da quella più interna.`,
codice: P`${NAND}
int main(void) {
    printf("%d\n", nand(0, 0));
    printf("%d\n", nand(1, 0));
    printf("%d\n", nand(1, 1));
    printf("%d\n", nand(1, nand(1, 1)));
    printf("%d\n", nand(nand(0, 1), nand(1, 0)));
    return 0;
}`,
indizi: [R`Cerca i casi in cui entrano due 1: solo lì esce 0.`, R`Nell'ultima riga le due chiamate interne danno 1 e 1.`] },

{ tipo: 'scrivi', titolo: 'Il contrario con un mattone',
testo: R`Scrivi @non@, che ribalta un bit: da 0 a 1 e da 1 a 0. Puoi usare **solo** chiamate a @nand@.`,
codice: P`${NAND}
int non(int a) {

}

int main(void) {
    int a;
    scanf("%d", &a);
    printf("%d\n", non(a));
    return 0;
}`,
prove: ['0', '1'],
vieta: SOLO_NAND,
sol: P`${NAND}
int non(int a) {
    return nand(a, a);
}

int main(void) {
    int a;
    scanf("%d", &a);
    printf("%d\n", non(a));
    return 0;
}`,
indizi: [R`Hai un solo bit, ma la porta ha due ingressi. Che cosa puoi attaccare al secondo?`, R`Prova con lo stesso filo su tutti e due gli ingressi.`] },

{ tipo: 'scrivi', titolo: 'Tutti e due, almeno uno',
teoria: R`Ogni porta che costruisci diventa un mattone nuovo. Adesso hai @nand@ e @non@, e puoi usarle tutte e due.

Per la seconda porta di questa prova ti aiuta un ragionamento: «almeno uno è acceso» è come dire «non è vero che sono tutti e due spenti».`,
testo: R`Scrivi @porta_e@, che dà 1 se sono accesi tutti e due, e @porta_o@, che dà 1 se è acceso almeno uno.`,
codice: P`${NAND}
int non(int a) {
    return nand(a, a);
}

int porta_e(int a, int b) {

}

int porta_o(int a, int b) {

}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            printf("%d %d: e %d, o %d\n", a, b, porta_e(a, b), porta_o(a, b));
        }
    }
    return 0;
}`,
vieta: SOLO_NAND,
sol: P`${NAND}
int non(int a) {
    return nand(a, a);
}

int porta_e(int a, int b) {
    return non(nand(a, b));
}

int porta_o(int a, int b) {
    return nand(non(a), non(b));
}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            printf("%d %d: e %d, o %d\n", a, b, porta_e(a, b), porta_o(a, b));
        }
    }
    return 0;
}`,
indizi: [R`NAND è «e» ribaltata. Che cosa succede se la ribalti un'altra volta?`, R`Per @porta_o@ ribalta prima i due ingressi, poi passali a @nand@.`],
spiega: R`Il ragionamento di @porta_o@ si chiama **legge di De Morgan**, e funziona anche con gli @if@: @!(a && b)@ è uguale a @!a || !b@.` },

{ tipo: 'enigma', titolo: 'Quattro mattoni misteriosi',
testo: R`Questa funzione usa la porta @nand@ quattro volte. Che cosa scrive il programma? E quale operatore hai ritrovato?`,
codice: P`${NAND}
int mistero(int a, int b) {
    int c = nand(a, b);
    return nand(nand(a, c), nand(b, c));
}

int main(void) {
    printf("%d\n", mistero(0, 0));
    printf("%d\n", mistero(0, 1));
    printf("%d\n", mistero(1, 0));
    printf("%d\n", mistero(1, 1));
    return 0;
}`,
indizi: [R`Per ogni caso calcola prima @c@, poi le due porte in mezzo, poi l'ultima.`, R`Con 0 e 1: @c@ vale 1, poi @nand(0, 1)@ fa 1 e @nand(1, 1)@ fa 0. Manca l'ultima porta.`],
spiega: R`1 quando i due bit sono **diversi**: è @^@, l'operatore del solitario e della somma.` },

{ tipo: 'scrivi', titolo: 'Una colonna di mattoni',
teoria: R`Nella Ringwoodite la colonna della somma era fatta così:

@@@
somma    =  a ^ b ^ r
riporto  =  (a & b) | (r & (a ^ b))
@@@

Adesso sai costruire ogni pezzo con i mattoni.`,
testo: R`Riscrivi @bitSomma@ e @bitRiporto@ usando solo @nand@ e le funzioni che costruisci con lei. @diversi@ è il mistero di prima, con il suo vero nome.`,
codice: P`${NAND}
int diversi(int a, int b) {
    int c = nand(a, b);
    return nand(nand(a, c), nand(b, c));
}

int bitSomma(int a, int b, int r) {

}

int bitRiporto(int a, int b, int r) {

}

int main(void) {
    int a, b, r;
    scanf("%d %d %d", &a, &b, &r);
    printf("somma %d riporto %d\n", bitSomma(a, b, r), bitRiporto(a, b, r));
    return 0;
}`,
prove: ['1 1 0', '0 0 0', '1 0 0', '0 1 1', '1 0 1', '1 1 1', '0 0 1'],
vieta: SOLO_NAND,
sol: P`${NAND}
int diversi(int a, int b) {
    int c = nand(a, b);
    return nand(nand(a, c), nand(b, c));
}

int bitSomma(int a, int b, int r) {
    return diversi(diversi(a, b), r);
}

int bitRiporto(int a, int b, int r) {
    return nand(nand(a, b), nand(r, diversi(a, b)));
}

int main(void) {
    int a, b, r;
    scanf("%d %d %d", &a, &b, &r);
    printf("somma %d riporto %d\n", bitSomma(a, b, r), bitRiporto(a, b, r));
    return 0;
}`,
indizi: [R`Per la somma usa @diversi@ due volte: prima su @a@ e @b@, poi sul risultato e @r@.`, R`Per il riporto puoi scrivere le funzioni @porta_e@ e @porta_o@ e copiare la formula. Oppure cerca la scorciatoia.`, R`La scorciatoia: «questo e questo, oppure quello e quell'altro» sono esattamente tre @nand@, due dentro una.`] },

{ tipo: 'ripara', titolo: 'Il filo sbagliato',
testo: R`Questo è il selettore, fatto di mattoni: se @s@ è 0 deve passare @a@, se @s@ è 1 deve passare @b@. Chi l'ha montato ha attaccato un filo nel posto sbagliato.`,
codice: P`${NAND}
int scegli(int s, int a, int b) {
    int contrario = nand(s, s);
    int ramo_a = nand(a, contrario);
    int ramo_b = nand(b, contrario);
    return nand(ramo_a, ramo_b);
}

int main(void) {
    int s, a, b;
    scanf("%d %d %d", &s, &a, &b);
    printf("%d\n", scegli(s, a, b));
    return 0;
}`,
prove: ['0 1 0', '0 0 1', '1 0 1', '1 1 0', '1 1 1', '0 0 0'],
vieta: SOLO_NAND,
sol: P`${NAND}
int scegli(int s, int a, int b) {
    int contrario = nand(s, s);
    int ramo_a = nand(a, contrario);
    int ramo_b = nand(b, s);
    return nand(ramo_a, ramo_b);
}

int main(void) {
    int s, a, b;
    scanf("%d %d %d", &s, &a, &b);
    printf("%d\n", scegli(s, a, b));
    return 0;
}`,
indizi: [R`I due rami sono due cancelli. Uno deve aprirsi con @s@ a 0, l'altro con @s@ a 1. Qui con che cosa si aprono?`] },

{ tipo: 'enigma', titolo: 'Il conto dei transistor',
teoria: R`Una porta NAND è fatta di **quattro transistor**. Il programma ha un contatore dentro @nand@, così sai quante ne servono per un lavoro.

In un chip quel numero conta: ogni porta occupa spazio, consuma corrente e aggiunge un piccolo ritardo.`,
testo: R`Il programma somma due numeri di otto bit. Non serve seguire i valori: conta quante volte viene chiamata @nand@ in una colonna. Che cosa scrive?`,
codice: P`

int tavola[2][2] = {{1, 1}, {1, 0}};
int porte = 0;

int nand(int a, int b) {
    porte++;
    return tavola[a][b];
}

int main(void) {
    int a[8] = {1, 0, 1, 1, 0, 0, 1, 0};
    int b[8] = {1, 1, 0, 1, 0, 1, 0, 0};
    int somma[8], r = 0;
    for (int k = 0; k < 8; k++) {
        int c1 = nand(a[k], b[k]);
        int x = nand(nand(a[k], c1), nand(b[k], c1));
        int c2 = nand(x, r);
        somma[k] = nand(nand(x, c2), nand(r, c2));
        r = nand(c1, c2);
    }
    printf("%d porte\n", porte);
    printf("%d transistor\n", porte * 4);
    return 0;
}`,
indizi: [R`Conta le parole @nand@ dentro il ciclo, una riga alla volta: 1, 3, 1, 3, 1.`, R`Le colonne sono otto, e ogni porta ha quattro transistor.`],
spiega: R`Nove porte per colonna, 72 in tutto, 288 transistor per sommare due byte. I processori degli anni Venti del Duemila ne avevano decine di miliardi.` },

{ tipo: 'scrivi', titolo: 'Ricordare con i mattoni',
teoria: R`Anche la memoria si fa con le NAND. Due porte incrociate si tengono a vicenda, come nella Ringwoodite, ma qui i comandi funzionano **al contrario**: a riposo valgono 1, e agisce quello che va a 0.

Altre due porte preparano i comandi:

- @accendi@ va a 0 quando l'orologio è 1 e il dato è 1
- @spegni@ va a 0 quando l'orologio è 1 e il dato è 0`,
testo: R`Le due porte incrociate ci sono già. Calcola @accendi@ e @spegni@ con @nand@. Poi arrivano coppie @orologio dato@, e il programma scrive che cosa contiene il registro.`,
codice: P`${NAND}
int q = 0, p = 1;

void registro(int orologio, int dato) {
    int accendi = 1;
    int spegni = 1;
    for (int giro = 0; giro < 3; giro++) {
        q = nand(accendi, p);
        p = nand(spegni, q);
    }
}

int main(void) {
    int orologio, dato;
    while (scanf("%d %d", &orologio, &dato) > 1) {
        registro(orologio, dato);
        printf("%d\n", q);
    }
    return 0;
}`,
prove: ['1 1\n0 0\n0 1\n1 0\n0 1', '0 1\n0 1\n1 1\n0 0', '1 0\n1 1\n1 0'],
vieta: SOLO_NAND,
sol: P`${NAND}
int q = 0, p = 1;

void registro(int orologio, int dato) {
    int accendi = nand(dato, orologio);
    int spegni = nand(nand(dato, dato), orologio);
    for (int giro = 0; giro < 3; giro++) {
        q = nand(accendi, p);
        p = nand(spegni, q);
    }
}

int main(void) {
    int orologio, dato;
    while (scanf("%d %d", &orologio, &dato) > 1) {
        registro(orologio, dato);
        printf("%d\n", q);
    }
    return 0;
}`,
indizi: [R`«Va a 0 solo quando sono tutti e due 1» è proprio la definizione di NAND.`, R`Per @spegni@ serve il contrario di @dato@. Sai già farlo con un mattone.`],
spiega: R`Lo stesso mattone calcola e ricorda. La differenza sta solo in come colleghi i fili: in avanti, oppure in cerchio.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Otto fili',
teoria: R`In un circuito un numero non arriva scritto in cifre: arriva su tanti fili, uno per bit. Per leggere **una cifra alla volta**, anche se sono attaccate, si usa @%1d@:

@@@
scanf("%1d", &a[k]);
@@@

La prima cifra a sinistra è il bit 7, quello che vale 128. Per questo il ciclo va all'indietro.`,
testo: R`Leggi due numeri di otto bit scritti in base due e scrivi la loro somma, sempre in base due, con **nove** cifre: prima l'ultimo riporto, poi gli otto bit.

Vale la regola dello strato: per calcolare esiste solo @nand@. I cicli li puoi usare.`,
codice: P`${NAND}
int main(void) {
    int a[8], b[8], somma[8];
    for (int k = 7; k >= 0; k--) {
        scanf("%1d", &a[k]);
    }
    for (int k = 7; k >= 0; k--) {
        scanf("%1d", &b[k]);
    }

    return 0;
}`,
prove: ['00000011\n00000001', '11111111\n00000001', '00000000\n00000000', '10110010\n01101101', '11111111\n11111111'],
vieta: SOLO_NAND,
sol: P`${NAND}
int diversi(int a, int b) {
    int c = nand(a, b);
    return nand(nand(a, c), nand(b, c));
}

int main(void) {
    int a[8], b[8], somma[8];
    for (int k = 7; k >= 0; k--) {
        scanf("%1d", &a[k]);
    }
    for (int k = 7; k >= 0; k--) {
        scanf("%1d", &b[k]);
    }
    int r = 0;
    for (int k = 0; k < 8; k++) {
        int x = diversi(a[k], b[k]);
        somma[k] = diversi(x, r);
        r = nand(nand(a[k], b[k]), nand(x, r));
    }
    printf("%d", r);
    for (int k = 7; k >= 0; k--) {
        printf("%d", somma[k]);
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Si legge e si scrive dal bit 7 al bit 0, ma si **somma** dal bit 0 al bit 7, perché il riporto va verso sinistra.`, R`Dentro il ciclo riusa la colonna che hai già costruito. Il riporto @r@ parte da 0 e passa da un giro all'altro.`, R`Calcola il bit della somma **prima** di aggiornare @r@, oppure usa il vecchio @r@ in tutti e due i conti.`],
spiega: R`Hai sommato due numeri senza un solo calcolo: una tabella con quattro risposte, consultata una colonna dopo l'altra. Resta l'ultimo coperchio da aprire: che cosa c'è **dentro** la porta?` },
]});
