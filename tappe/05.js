TAPPE.push({
nome: 'Arenaria', tema: 'Array: file di caselle', colore: '#F2BC57', trama: 'arenaria',
intro: R`L'arenaria è fatta di granelli tutti uguali, stretti uno accanto all'altro. Un **array** è la stessa cosa: tante variabili dello stesso tipo, in fila nella memoria, con un nome solo e un numero per distinguerle.

Da qui in poi i tuoi programmi potranno trattare cento dati con la stessa fatica di tre.`,
zona: 1, comandi: R`come i valori stanno in fila nella memoria`,
macchina: R`Le caselle di un array sono una accanto all'altra, e per il processore è un vantaggio enorme. Quando ne legge una, si porta vicino anche quelle accanto, in una memoria piccola e velocissima chiamata **cache**. Percorrere un array in ordine è molto più rapido che saltare qua e là.`,
usa: {
  Humus: R`un array è una fila di variabili`,
  Ghiaia: R`un array si percorre con un ciclo`,
  Argilla: R`le operazioni sugli array diventano funzioni da riusare`,
},
reperto: { titolo: 'Il verme', testo: R`Il 2 novembre 1988 un programma scritto da uno studente, Robert Morris, si diffuse da solo nella giovane Internet e rallentò migliaia di computer. Una delle porte da cui entrava era un servizio scritto in C che copiava in un array di 512 caselle un testo senza controllarne la lunghezza. Il testo in eccesso finiva nella memoria accanto, e la macchina lo eseguiva. Il C non controlla i confini degli array: è compito tuo.` },
es: [
{ tipo: 'scrivi', titolo: 'Al contrario',
teoria: R`@int v[5];@ crea cinque caselle intere. Si usano con il numero tra parentesi quadre, l'**indice**, e si comincia a contare **da zero**: @v[0]@, @v[1]@, @v[2]@, @v[3]@, @v[4]@. La casella @v[5]@ non esiste!

L'indice può essere una variabile, e qui sta il bello: un ciclo può visitare tutte le caselle.

Si possono dare subito i valori: @int v[3] = {10, 20, 30};@`,
esempio: M`
int v[3] = {10, 20, 30};
v[1] = 99;
for (int i = 0; i < 3; i++) {
    printf("casella %d: %d\n", i, v[i]);
}`,
testo: R`Leggi cinque numeri e riscrivili al contrario, separati da uno spazio.`,
codice: M`
int v[5];
for (int i = 0; i < 5; i++) {
    scanf("%d", &v[i]);
}
`,
prove: ['1 2 3 4 5', '10 0 -10 7 7'],
sol: M`
int v[5];
for (int i = 0; i < 5; i++) {
    scanf("%d", &v[i]);
}
for (int i = 4; i >= 0; i--) {
    printf("%d ", v[i]);
}
printf("\n");`,
indizi: [R`Serve un secondo ciclo che parta dall'ultima casella e torni indietro. Qual è l'indice dell'ultima?`, R`@for (int i = 4; i >= 0; i--)@`] },

{ tipo: 'enigma', titolo: 'Caccia al tesoro',
testo: R`L'indice può venire da un'altra casella dello stesso array. Segui le frecce: che cosa scrive?`,
codice: M`
int v[6] = {3, 5, 0, 4, 1, 2};
int dove = 0;
for (int i = 0; i < 4; i++) {
    dove = v[dove];
    printf("%d ", dove);
}
printf("\n%d\n", v[v[v[1]]]);`,
indizi: [R`Scrivi gli indici 0 1 2 3 4 5 sopra ai valori 3 5 0 4 1 2. Parti dalla casella 0: dice 3, quindi vai alla casella 3.`, R`Nell'ultima riga comincia dall'interno: @v[1]@, poi quello che trovi, e così via.`],
spiega: R`Usare un valore come indirizzo di un altro è l'idea che sta sotto ai puntatori e alle liste. La ritroverai.` },

{ tipo: 'scrivi', titolo: 'La vetta',
teoria: R`@#define N 100@ dà un nome a un numero fisso: prima di compilare, ogni @N@ viene sostituita con 100. Si usa per le dimensioni degli array, così se cambia si corregge in un posto solo.

Se non sai quanti dati arriveranno, crei un array abbastanza grande e usi solo la prima parte.`,
testo: R`Leggi @n@ (al massimo 100), poi @n@ altezze. Scrivi la più alta e la sua posizione, contando da zero. Se c'è un pari merito vince la prima. Per @4@ e poi @7 12 9 12@ scrivi @12 in posizione 1@.`,
codice: P`
#define N 100

int main(void) {
    int n, v[N];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }

    return 0;
}`,
prove: ['4\n7 12 9 12', '1\n5', '3\n-9 -2 -4', '5\n9 8 7 6 5'],
sol: P`
#define N 100

int main(void) {
    int n, v[N];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    int p = 0;
    for (int i = 1; i < n; i++) {
        if (v[i] > v[p]) {
            p = i;
        }
    }
    printf("%d in posizione %d\n", v[p], p);
    return 0;
}`,
indizi: [R`Ti basta ricordare la **posizione** della migliore trovata finora: il valore lo rileggi dall'array.`, R`Parti con @int p = 0;@ e confronta @v[i]@ con @v[p]@. Quando la nuova è strettamente maggiore, aggiorna @p@.`] },

{ tipo: 'ripara', titolo: 'Uno di troppo',
testo: R`Questo programma somma cinque valori, ma si ferma con un errore. Leggi il messaggio, trova il confine superato e correggi.`,
codice: M`
int peso[5] = {12, 7, 30, 4, 9};
int somma = 0;
for (int i = 1; i <= 5; i++) {
    somma += peso[i];
}
printf("%d\n", somma);`,
sol: M`
int peso[5] = {12, 7, 30, 4, 9};
int somma = 0;
for (int i = 0; i < 5; i++) {
    somma += peso[i];
}
printf("%d\n", somma);`,
indizi: [R`Le caselle vanno da 0 a 4. Quali indici visita questo ciclo?`, R`Non basta togliere l'uguale: così dimentichi la prima casella.`],
spiega: R`Lo schema sicuro è sempre lo stesso: @for (int i = 0; i < n; i++)@. Qui la macchina ti ha avvisato. Un programma C compilato davvero avrebbe letto in silenzio la memoria accanto, sommando un numero qualunque. Sono gli errori più insidiosi, perché a volte il risultato sembra giusto.` },

{ tipo: 'scrivi', titolo: 'Il dado truccato',
teoria: R`Un array può fare da **tabella di contatori**: la casella @k@ conta quante volte è uscito il valore @k@. Invece di una fila di @if@ scrivi una riga sola: @conta[k]++;@

Con @int conta[7] = {0};@ tutte le caselle partono da zero.`,
testo: R`Leggi lanci di dado (numeri da 1 a 6) finché arriva uno 0. Poi scrivi quante volte è uscita ogni faccia:

@@@
1: 2
2: 0
3: 1
4: 0
5: 0
6: 3
@@@`,
prove: ['6 1 6 3 1 6 0', '0', '1 2 3 4 5 6 6 5 4 3 2 1 0'],
sol: M`
int conta[7] = {0};
int x;
scanf("%d", &x);
while (x != 0) {
    conta[x]++;
    scanf("%d", &x);
}
for (int i = 1; i <= 6; i++) {
    printf("%d: %d\n", i, conta[i]);
}`,
indizi: [R`Usa un array di 7 caselle e ignora la numero 0: così la faccia 6 sta nella casella 6.`, R`Dentro il ciclo di lettura basta @conta[x]++;@`] },

{ tipo: 'scrivi', titolo: 'Prestare un array',
teoria: R`Una funzione può ricevere un array: @int somma(int v[], int n)@. La lunghezza va passata a parte, perché la funzione non può scoprirla da sola.

C'è una differenza importante rispetto ai numeri: l'array **non viene copiato**. Se la funzione modifica una casella, modifica l'originale. Il perché lo vedrai con i puntatori.`,
esempio: P`

void azzera(int v[], int n) {
    for (int i = 0; i < n; i++) {
        v[i] = 0;
    }
}

int main(void) {
    int dati[3] = {4, 5, 6};
    azzera(dati, 3);
    printf("%d %d %d\n", dati[0], dati[1], dati[2]);
    return 0;
}`,
testo: R`Scrivi la funzione @sopra_media@: riceve un array e la sua lunghezza, e restituisce quanti elementi sono **maggiori** della media. Fai attenzione ai decimali.`,
codice: P`

int sopra_media(int v[], int n) {

}

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    printf("%d\n", sopra_media(v, n));
    return 0;
}`,
prove: ['4\n1 2 3 10', '3\n5 5 5', '2\n1 2', '5\n-1 -2 -3 -4 -100'],
sol: P`

int sopra_media(int v[], int n) {
    int somma = 0, quanti = 0;
    for (int i = 0; i < n; i++) {
        somma += v[i];
    }
    double media = (double)somma / n;
    for (int i = 0; i < n; i++) {
        if (v[i] > media) {
            quanti++;
        }
    }
    return quanti;
}

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    printf("%d\n", sopra_media(v, n));
    return 0;
}`,
indizi: [R`Servono due cicli, uno dopo l'altro: prima di confrontare con la media devi averla calcolata su tutti.`, R`@double media = (double)somma / n;@`] },

{ tipo: 'ordina', titolo: 'Cercare',
teoria: R`Una convenzione molto usata: una funzione di ricerca restituisce la **posizione** trovata, oppure @-1@ se non c'è, perché -1 non può essere un indice valido.`,
testo: R`Ricostruisci la funzione che cerca @x@ dentro l'array @v@. C'è **un intruso**.`,
sol: P`
int cerca(int v[], int n, int x) {
    for (int i = 0; i < n; i++) {
        if (v[i] == x) {
            return i;
        }
    }
    return -1;
}
int main(void) {
    int v[6] = {4, 8, 15, 16, 23, 42}, x;
    scanf("%d", &x);
    printf("%d\n", cerca(v, 6, x));
    return 0;
}`,
intrusi: ['else { return -1; }'],
prove: ['15', '4', '42', '7'],
indizi: [R`Quando puoi dire con certezza che il numero non c'è? Solo dopo aver guardato tutte le caselle.`] },

{ tipo: 'scrivi', titolo: 'La ruota',
testo: R`Leggi @n@ e poi @n@ numeri. Sposta tutti di un posto verso destra: l'ultimo torna all'inizio. Modifica l'array, poi scrivilo. Per @1 2 3 4@ il risultato è @4 1 2 3@.`,
codice: M`
int n, v[100];
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}

// sposta qui

for (int i = 0; i < n; i++) {
    printf("%d ", v[i]);
}
printf("\n");`,
prove: ['4\n1 2 3 4', '1\n9', '2\n5 6', '6\n0 0 1 0 0 2'],
sol: M`
int n, v[100];
scanf("%d", &n);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}
int ultimo = v[n - 1];
for (int i = n - 1; i > 0; i--) {
    v[i] = v[i - 1];
}
v[0] = ultimo;
for (int i = 0; i < n; i++) {
    printf("%d ", v[i]);
}
printf("\n");`,
indizi: [R`Se escono tutti numeri uguali, stai sovrascrivendo un valore prima di averlo copiato. È lo stesso problema dello scambio.`, R`Metti in salvo l'ultimo. Poi sposta partendo dal **fondo**: @v[i] = v[i - 1]@ con @i@ che diminuisce.`] },

{ tipo: 'scrivi', titolo: 'La griglia',
teoria: R`Un array può avere due dimensioni: @int m[3][4]@ è una tabella di 3 righe e 4 colonne. @m[r][c]@ è la casella alla riga @r@ e colonna @c@.

In memoria non esiste nessuna tabella: le righe stanno una in fila all'altra. La seconda dimensione serve al compilatore per sapere ogni quanto andare a capo.`,
esempio: M`
int m[2][3] = {
    {1, 2, 3},
    {4, 5, 6}
};
printf("%d\n", m[1][2]);`,
testo: R`Leggi una griglia di 3 righe e 3 colonne. Scrivi la somma di ogni riga (tre numeri separati da spazi), poi a capo la somma di ogni colonna.`,
codice: M`
int m[3][3];
for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
        scanf("%d", &m[r][c]);
    }
}
`,
prove: ['1 2 3\n4 5 6\n7 8 9', '2 7 6\n9 5 1\n4 3 8', '0 0 1\n0 0 0\n5 0 0'],
sol: M`
int m[3][3];
for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
        scanf("%d", &m[r][c]);
    }
}
for (int r = 0; r < 3; r++) {
    int s = 0;
    for (int c = 0; c < 3; c++) {
        s += m[r][c];
    }
    printf("%d ", s);
}
printf("\n");
for (int c = 0; c < 3; c++) {
    int s = 0;
    for (int r = 0; r < 3; r++) {
        s += m[r][c];
    }
    printf("%d ", s);
}
printf("\n");`,
indizi: [R`Per le colonne scambia i due cicli: fuori quello di @c@, dentro quello di @r@.`, R`La somma va riportata a zero all'inizio di ogni riga, quindi creala dentro il ciclo esterno.`],
spiega: R`Il secondo ingresso di prova è un quadrato magico: righe e colonne danno tutte 15.` },

{ tipo: 'enigma', titolo: 'La diagonale nascosta',
testo: R`Che cosa scrive?`,
codice: M`
int m[3][3] = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};
int a = 0, b = 1;
for (int i = 0; i < 3; i++) {
    a += m[i][i];
    b *= m[i][2 - i];
}
printf("%d %d\n", a, b);`,
indizi: [R`@m[i][i]@ scende in diagonale da sinistra. @m[i][2 - i]@ scende dall'altra parte.`] },

{ tipo: 'scrivi', titolo: 'Il setaccio di Eratostene',
teoria: R`Eratostene, oltre duemila anni fa, trovò un modo veloce per elencare i numeri primi. Scrivi tutti i numeri. Prendi il 2 e cancella i suoi multipli. Prendi il prossimo non cancellato, il 3, e cancella i suoi multipli. Continua: quelli che restano sono primi.

Un array di 0 e 1 fa da foglio: @via[k]@ vale 1 se il numero @k@ è stato cancellato.`,
testo: R`Leggi @n@ (al massimo 10000) e scrivi **quanti** numeri primi ci sono da 2 a @n@, usando il setaccio.`,
codice: P`
#define MAX 10001

int main(void) {
    int n;
    int via[MAX] = {0};
    scanf("%d", &n);

    return 0;
}`,
prove: ['10', '2', '100', '10000'],
vieta: [/[^%"]%[^ds%"=]|%\s*=/, 'Il setaccio non ha bisogno di divisioni né di resti: cancella i multipli sommando.'],
sol: P`
#define MAX 10001

int main(void) {
    int n;
    int via[MAX] = {0};
    scanf("%d", &n);
    int quanti = 0;
    for (int i = 2; i <= n; i++) {
        if (via[i]) {
            continue;
        }
        quanti++;
        for (int k = i + i; k <= n; k += i) {
            via[k] = 1;
        }
    }
    printf("%d\n", quanti);
    return 0;
}`,
indizi: [R`Ciclo esterno su @i@ da 2 a @n@. Se @via[i]@ vale 0, @i@ è primo: contalo e cancella i suoi multipli.`, R`Per cancellare i multipli il contatore non sale di uno ma di @i@: @for (int k = i + i; k <= n; k += i)@`],
spiega: R`Hai scambiato memoria con tempo: un array grande ti ha risparmiato quasi tutti i conti. È uno degli scambi più comuni nella programmazione.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Rimettere in ordine',
teoria: R`Ordinare è uno dei problemi più studiati dell'informatica. Ci sono decine di metodi. Uno dei più semplici si chiama «per selezione»: cerca il più piccolo e mettilo al primo posto, poi cerca il più piccolo tra i rimasti e mettilo al secondo, e così via.`,
testo: R`I frammenti sono arrivati mescolati. Leggi @n@ (al massimo 100), poi @n@ numeri, e scrivili dal più piccolo al più grande, separati da spazi.

Scegli tu il metodo, ma scrivilo tu: niente @qsort@.`,
prove: ['5\n4 1 5 2 3', '1\n7', '6\n3 3 1 1 2 2', '8\n-5 100 0 42 -5 7 99 1', '4\n4 3 2 1'],
vieta: [/qsort/, 'Niente qsort: questa volta l’ordinamento lo costruisci tu.'],
sol: P`

void ordina(int v[], int n) {
    for (int i = 0; i < n; i++) {
        int min = i;
        for (int j = i + 1; j < n; j++) {
            if (v[j] < v[min]) {
                min = j;
            }
        }
        int t = v[i];
        v[i] = v[min];
        v[min] = t;
    }
}

int main(void) {
    int n, v[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &v[i]);
    }
    ordina(v, n);
    for (int i = 0; i < n; i++) {
        printf("%d ", v[i]);
    }
    printf("\n");
    return 0;
}`,
indizi: [R`Hai già tutti i pezzi: trovare la posizione del minimo e scambiare due caselle con una terza variabile.`, R`Ciclo esterno: @i@ è il posto da riempire. Ciclo interno: cerca il minimo da @i@ in poi. Poi scambia @v[i]@ con il minimo.`, R`Nel ciclo interno ricorda la posizione, non il valore: @int min = i;@ e @if (v[j] < v[min]) min = j;@`],
spiega: R`Per 100 numeri questo metodo fa circa 5000 confronti; per un milione ne farebbe 500 miliardi. Esistono metodi che ne fanno circa 20 milioni. Scegliere l'algoritmo giusto conta più della velocità della macchina.` },
]});
