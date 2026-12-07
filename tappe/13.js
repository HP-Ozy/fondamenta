// Nei circuiti non si somma con + e -: si costruisce la somma. I contatori ++ e -- dei cicli restano ammessi.
const SENZA_CONTI = /(^|[^+])\+([^+]|$)|(^|[^-])-([^-]|$)/;

TAPPE.push({
nome: 'Ringwoodite', tema: 'Circuiti che contano e ricordano', colore: '#8DB1E8', trama: 'ringwoodite',
intro: R`La ringwoodite è un minerale blu che si forma a più di 500 chilometri di profondità. Ha una dote rara: trattiene acqua dentro i suoi cristalli. Anche i circuiti di questo strato trattengono qualcosa, un **bit**.

Nello strato sopra la macchina sapeva già fare SOMMA e METTI, come per magia. Qui apri il coperchio e costruisci i pezzi che lo fanno.`,
zona: 4, comandi: R`i circuiti che calcolano e quelli che ricordano`,
macchina: R`Dentro un processore ci sono due famiglie di pezzi. Alcuni calcolano: il risultato dipende solo da quello che entra in quel momento. Altri ricordano: sono i **registri**. Qui li simuli in C, un bit alla volta, ma i collegamenti sono quelli di un circuito vero.`,
usa: {
  Gabbro: R`questi circuiti si scrivono con @&@, @|@ e @^@`,
  Peridotite: R`SOMMA, TOGLI, METTI e SEZERO hanno bisogno di circuiti che li eseguano`,
},
reperto: { titolo: 'Due valvole incrociate', testo: R`Nel 1918 due inglesi, William Eccles e Frank Jordan, chiesero il brevetto per un circuito con due valvole, collegate in modo che ognuna comandasse l'altra. Il circuito restava in uno di due stati finché un impulso non lo spostava nell'altro. Nessuno pensava ai computer, che non esistevano ancora. Circa venticinque anni dopo, file di circuiti come quello contavano dentro le prime macchine elettroniche. I loro discendenti si chiamano flip-flop, e ce ne sono in ogni processore.` },
es: [
{ tipo: 'scrivi', titolo: 'Sommare senza sommare',
teoria: R`Dentro il processore non esiste il «più». Esistono circuiti che sanno fare @&@, @|@, @^@, e da quelli si costruisce la somma. Pensa alla somma in colonna con due bit:

- 0 + 1 fa 1: è quello che calcola @^@
- 1 + 1 fa 0 **con riporto** di 1: il riporto lo calcola @&@, e va nella colonna a sinistra, cioè @<< 1@

Quindi @a ^ b@ è la somma senza riporti, e @(a & b) << 1@ sono i riporti. Vanno sommati tra loro... con lo stesso metodo, finché i riporti finiscono.`,
testo: R`Scrivi @somma@ usando solo operazioni sui bit. In tutto il programma non può comparire il segno @+@.`,
codice: P`

unsigned int somma(unsigned int a, unsigned int b) {

}

int main(void) {
    unsigned int a, b;
    scanf("%u %u", &a, &b);
    printf("%u\n", somma(a, b));
    return 0;
}`,
prove: ['3 5', '0 0', '255 1', '123456 654321', '2147483648 5'],
vieta: [/[+-]/, 'Niente + e niente -: solo &, ^, | e gli scorrimenti.'],
sol: P`

unsigned int somma(unsigned int a, unsigned int b) {
    while (b != 0) {
        unsigned int riporto = (a & b) << 1;
        a = a ^ b;
        b = riporto;
    }
    return a;
}

int main(void) {
    unsigned int a, b;
    scanf("%u %u", &a, &b);
    printf("%u\n", somma(a, b));
    return 0;
}`,
indizi: [R`Ripeti finché @b@ non è zero: calcola i riporti, metti in @a@ la somma senza riporti, metti in @b@ i riporti.`, R`Salva i riporti in una variabile **prima** di modificare @a@, altrimenti li calcoli con il valore già cambiato.`],
spiega: R`L'idea è quella dei circuiti veri, ma un circuito non ha cicli @while@. Come fa? Lo scopri nella prossima prova.` },

{ tipo: 'scrivi', titolo: 'Una colonna sola',
teoria: R`Un circuito non ripete: ha **una colonna per ogni bit**, costruite una accanto all'altra. Se capisci una colonna, le hai capite tutte.

In ogni colonna entrano tre bit: @a@, @b@ e il riporto @r@ che arriva dalla colonna a destra. Ne escono due: il bit della somma e il riporto per la colonna a sinistra. Conta solo quanti dei tre sono accesi:

@@@
accesi    somma    riporto
  0         0         0
  1         1         0
  2         0         1
  3         1         1
@@@`,
testo: R`Scrivi @bitSomma@ e @bitRiporto@ usando solo @&@, @|@ e @^@. Il programma prova tutte le otto combinazioni.`,
codice: P`

int bitSomma(int a, int b, int r) {

}

int bitRiporto(int a, int b, int r) {

}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            for (int r = 0; r <= 1; r++) {
                printf("%d %d %d: somma %d riporto %d\n", a, b, r, bitSomma(a, b, r), bitRiporto(a, b, r));
            }
        }
    }
    return 0;
}`,
vieta: [/(^|[^+])\+([^+]|$)|\bif\b|\?|==|&&|\|\|/, 'Un circuito non conta e non decide: usa solo &, | e ^.'],
sol: P`

int bitSomma(int a, int b, int r) {
    return a ^ b ^ r;
}

int bitRiporto(int a, int b, int r) {
    return (a & b) | (r & (a ^ b));
}

int main(void) {
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            for (int r = 0; r <= 1; r++) {
                printf("%d %d %d: somma %d riporto %d\n", a, b, r, bitSomma(a, b, r), bitRiporto(a, b, r));
            }
        }
    }
    return 0;
}`,
indizi: [R`Il bit della somma è acceso quando gli accesi sono 1 o 3, cioè dispari. Quale operatore si comporta così?`, R`C'è riporto se @a@ e @b@ sono accesi tutti e due, **oppure** se ne è acceso uno solo e arriva anche @r@.`],
spiega: R`Questo pezzo si chiama **sommatore completo**. Otto in fila sommano due byte, sessantaquattro sommano i numeri di un computer moderno.` },

{ tipo: 'ripara', titolo: 'Il riporto perduto',
teoria: R`Ecco le colonne in fila. Il ciclo serve solo a noi, per non scriverla otto volte: il riporto che esce da una colonna entra nella seguente.

Quello che esce dall'**ottava** non ha più dove andare. È il giro del contachilometri che hai visto nel Gabbro, e il processore lo conserva in una spia.`,
testo: R`Questo circuito somma due numeri da 0 a 255. Con 1 + 1 funziona, con 3 + 1 no. Trova il filo che manca.`,
codice: M`
int a, b, s = 0, r = 0;
scanf("%d %d", &a, &b);
for (int k = 0; k < 8; k++) {
    int x = (a >> k) & 1;
    int y = (b >> k) & 1;
    s |= (x ^ y ^ r) << k;
    r = x & y;
}
printf("%d, riporto %d\n", s, r);`,
prove: ['1 1', '3 1', '255 1', '100 100', '200 100', '0 0'],
vieta: [/(^|[^+])\+([^+]|$)/, 'Niente +: ripara il circuito.'],
sol: M`
int a, b, s = 0, r = 0;
scanf("%d %d", &a, &b);
for (int k = 0; k < 8; k++) {
    int x = (a >> k) & 1;
    int y = (b >> k) & 1;
    s |= (x ^ y ^ r) << k;
    r = (x & y) | (r & (x ^ y));
}
printf("%d, riporto %d\n", s, r);`,
indizi: [R`Fai 3 + 1 su carta, in base due: 11 + 01. Nella seconda colonna i bit accesi sono @x@ e il riporto in arrivo.`, R`Il nuovo riporto guarda solo @x@ e @y@. Nella prova precedente guardava anche @r@.`] },

{ tipo: 'enigma', titolo: 'Togliere sommando',
teoria: R`Per la sottrazione non serve un altro circuito. Se ribalti tutti i bit di un numero e poi aggiungi 1, ottieni il suo **opposto**. Sommare l'opposto è come togliere.

Funziona grazie al contachilometri: con otto bit, 250 e -6 sono la stessa posizione delle rotelle.`,
testo: R`Tutte le variabili hanno otto bit, quindi dopo 255 si torna a 0. Che cosa scrive?`,
codice: M`
unsigned char a = 20, b = 6;
unsigned char opposto = ~b + 1;
printf("%d\n", opposto);
unsigned char c = a + opposto;
printf("%d\n", c);
unsigned char d = ~a;
printf("%d\n", d);
d = d + a;
printf("%d\n", d);`,
indizi: [R`Ribaltare gli otto bit di un numero @n@ dà sempre @255 - n@.`, R`@a + opposto@ farebbe 270, ma in otto bit non ci sta: togli 256.`],
spiega: R`20 - 6 = 14, senza aver mai sottratto. Un numero più il suo ribaltato dà sempre tutti i bit accesi: aggiungi 1 e le rotelle tornano a zero.` },

{ tipo: 'scrivi', titolo: 'Il selettore',
teoria: R`Un circuito non può saltare un pezzo come fa un @if@: la corrente arriva dappertutto. Perciò calcola **tutte** le risposte e poi ne lascia passare una sola. Il pezzo che sceglie si chiama **selettore**.

Ha un filo di comando @s@. Se @s@ è 0 passa @a@, se è 1 passa @b@. Il trucco è usare @&@ come un cancello:

- @x & 1@ lascia passare @x@
- @x & 0@ lo blocca, ed esce 0`,
testo: R`Scrivi @scegli@ con le sole operazioni sui bit. In ingresso arrivano @s@, @a@ e @b@, che valgono 0 o 1.`,
codice: P`

int scegli(int s, int a, int b) {

}

int main(void) {
    int s, a, b;
    scanf("%d %d %d", &s, &a, &b);
    printf("%d\n", scegli(s, a, b));
    return 0;
}`,
prove: ['0 1 0', '1 1 0', '0 0 1', '1 0 1', '1 1 1', '0 0 0'],
vieta: [/\bif\b|\?|==|\[|\*|&&|\|\||(^|[^+])\+([^+]|$)/, 'Niente if e niente conti: solo cancelli fatti con &, | e ^.'],
sol: P`

int scegli(int s, int a, int b) {
    return (a & (s ^ 1)) | (b & s);
}

int main(void) {
    int s, a, b;
    scanf("%d %d %d", &s, &a, &b);
    printf("%d\n", scegli(s, a, b));
    return 0;
}`,
indizi: [R`Servono due cancelli: uno per @a@ e uno per @b@. Quando uno è aperto l'altro deve essere chiuso.`, R`Il cancello di @b@ è @b & s@. Quello di @a@ ha bisogno del contrario di @s@, cioè @s ^ 1@.`, R`Uno dei due cancelli dà sempre 0, quindi puoi unirli con @|@.`],
spiega: R`È un @if@ fatto di fili. La strada che nella Sabbia sceglievi tu con una parola, qui la sceglie un bit.` },

{ tipo: 'enigma', titolo: 'Due porte che si tengono',
teoria: R`Finora l'uscita dipendeva solo da quello che entra **adesso**. Per ricordare serve un'idea nuova: riportare l'uscita all'ingresso.

Prendi due porte @nor@ (danno 1 solo se i due ingressi sono entrambi 0) e incrociale: l'uscita di ognuna entra nell'altra. Poi aggiungi due comandi, uno per accendere e uno per spegnere. Quando i comandi sono entrambi a 0, le due porte si tengono ferme a vicenda.

Nel programma, @q@ e @p@ sono le due uscite. Il ciclo serve a dare al segnale il tempo di fare il giro.`,
testo: R`Che cosa scrive? Segna su carta @q@ e @p@ dopo ogni comando.`,
codice: P`

int q = 0, p = 1;

int nor(int a, int b) {
    return (a | b) ^ 1;
}

void comanda(int accendi, int spegni) {
    for (int giro = 0; giro < 3; giro++) {
        q = nor(spegni, p);
        p = nor(accendi, q);
    }
    printf("%d\n", q);
}

int main(void) {
    comanda(1, 0);
    comanda(0, 0);
    comanda(0, 1);
    comanda(0, 0);
    comanda(1, 0);
    return 0;
}`,
indizi: [R`Con @comanda(1, 0)@ la porta di @p@ riceve un 1, quindi @p@ diventa 0. Allora a @q@ arrivano due zeri.`, R`Con @comanda(0, 0)@ rifai i conti partendo dai valori che c'erano: cambia qualcosa?`],
spiega: R`Le due chiamate @comanda(0, 0)@ sono identiche, eppure una scrive 1 e l'altra 0. Il circuito **ricorda** l'ultimo comando. Questo è un bit di memoria, e senza corrente si perde: è il motivo per cui un computer spento dimentica quello che stava facendo.` },

{ tipo: 'scrivi', titolo: 'Il registro',
teoria: R`Un registro deve cambiare solo al momento giusto. Il segnale che dice «adesso» arriva dall'**orologio**, un filo che passa da 0 a 1 e torna a 0 miliardi di volte al secondo.

Ti basta il selettore. Con l'orologio a 1 entra il dato nuovo. Con l'orologio a 0 rientra il valore vecchio, e quindi non cambia niente.`,
testo: R`Il registro @q@ parte da 0. Arrivano coppie @orologio dato@: dopo ognuna scrivi che cosa contiene il registro. Aggiungi la riga che manca, senza @if@.`,
codice: M`
int q = 0, orologio, dato;
while (scanf("%d %d", &orologio, &dato) == 2) {

    printf("%d\n", q);
}`,
prove: ['1 1\n0 0\n0 1\n1 0\n0 1', '0 1\n0 1\n1 1\n0 0', '1 0\n1 1\n1 0'],
vieta: [/\bif\b|\?|&&|\|\||\*/, 'Niente if: usa il selettore fatto di cancelli.'],
sol: M`
int q = 0, orologio, dato;
while (scanf("%d %d", &orologio, &dato) == 2) {
    q = (q & (orologio ^ 1)) | (dato & orologio);
    printf("%d\n", q);
}`,
indizi: [R`È la prova del selettore, con altri nomi: il comando è @orologio@, e le due cose tra cui scegliere sono il vecchio @q@ e @dato@.`],
spiega: R`Mettine 64 uno accanto all'altro, tutti con lo stesso orologio, e hai un registro di un processore moderno. Le caselle @acc@ e @pc@ dello strato sopra erano questo.` },

{ tipo: 'ordina', titolo: 'Il passo avanti',
testo: R`Il contatore @pc@ deve avanzare da solo. Questo circuito di quattro bit aumenta di 1 a ogni colpo di orologio: fa entrare un riporto nella prima colonna e lo lascia correre. Dopo dieci colpi scrive i bit, che devono formare il numero dieci.

Rimetti in ordine le righe. Una non serve.`,
sol: M`
int bit[4] = {0, 0, 0, 0};
for (int colpo = 0; colpo < 10; colpo++) {
    int riporto = 1;
    for (int k = 0; k < 4; k++) {
        int vecchio = bit[k];
        bit[k] = vecchio ^ riporto;
        riporto = vecchio & riporto;
    }
}
printf("%d%d%d%d\n", bit[3], bit[2], bit[1], bit[0]);`,
intrusi: ['riporto = vecchio | riporto;'],
indizi: [R`Il ciclo esterno conta i colpi, quello interno passa le quattro colonne. Il riporto riparte da 1 a ogni colpo.`, R`Il valore vecchio del bit va messo da parte **prima** di cambiarlo, perché serve anche per il riporto.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'L’unità di calcolo',
teoria: R`Nel cuore di un processore c'è l'**unità aritmetico-logica**. Riceve due numeri e un codice che dice che cosa farne. Accanto al risultato accende una spia, **zero**, quando il risultato è 0: è la spia che guarda SEZERO.

@@@
codice 0    a & b
codice 1    a | b
codice 2    a ^ b
codice 3    a più b
codice 4    a meno b
@@@`,
testo: R`Costruiscila. Arrivano righe con @codice a b@, e i numeri vanno da 0 a 255. Per ognuna scrivi il risultato e la spia. Anche il risultato ha otto bit, quindi va da 0 a 255 e gira come un contachilometri.

Somma e sottrazione devono passare dalle tue colonne: nel programma non possono comparire @+@ e @-@, tranne @++@ e @--@ nei cicli.`,
codice: P`

int main(void) {
    int codice, a, b;
    while (scanf("%d %d %d", &codice, &a, &b) == 3) {
        int esito = 0;

        printf("%d %d\n", esito, esito == 0);
    }
    return 0;
}`,
prove: ['0 12 10\n1 12 10\n2 12 10', '3 200 100\n3 5 7', '4 20 6\n4 5 5\n4 0 1', '2 77 77\n3 255 1\n1 0 0'],
vieta: [SENZA_CONTI, 'Niente + e niente -: la somma la fanno le colonne.'],
sol: P`

// otto colonne in fila; r è il riporto che entra nella prima
int somma(int a, int b, int r) {
    int s = 0;
    for (int k = 0; k < 8; k++) {
        int x = (a >> k) & 1;
        int y = (b >> k) & 1;
        s |= (x ^ y ^ r) << k;
        r = (x & y) | (r & (x ^ y));
    }
    return s;
}

int main(void) {
    int codice, a, b;
    while (scanf("%d %d %d", &codice, &a, &b) == 3) {
        int esito = 0;
        switch (codice) {
            case 0: esito = a & b; break;
            case 1: esito = a | b; break;
            case 2: esito = a ^ b; break;
            case 3: esito = somma(a, b, 0); break;
            case 4: esito = somma(a, ~b, 1); break;
        }
        printf("%d %d\n", esito, esito == 0);
    }
    return 0;
}`,
indizi: [R`Parti dalle tre operazioni facili, con uno @switch@. Poi trasforma in una funzione @somma@ il circuito che hai riparato prima.`, R`Per togliere @b@ devi sommare il suo opposto: tutti i bit ribaltati, più 1.`, R`Il «più 1» è gratis: fallo entrare come riporto nella **prima** colonna, che nella somma normale riceve 0.`],
spiega: R`Unità di calcolo, registri, selettore, contatore: hai tutti i pezzi della macchina dello strato sopra. Ma sono fatti di @&@, @|@ e @^@, tre porte diverse. Sotto scopri che ne basta una.` },
]});
