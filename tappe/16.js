TAPPE.push({
nome: 'Diamante', tema: 'Misurare: quanto costa un’idea', colore: '#CDE4EC', trama: 'diamante',
intro: R`Sei al centro della Terra. Continuando a scavare dritto cominci a **risalire dall'altra parte**. Finora hai smontato la macchina, pezzo per pezzo. Da qui in poi la usi per costruire, e ogni strato ti riporta più vicino alla luce.

Alcuni diamanti nascono a centinaia di chilometri di profondità, e sono le eruzioni a portarli su. Chi li taglia misura a lungo e colpisce una volta sola. Con i programmi è lo stesso: prima di scrivere, si misura **quanto costa** un'idea.`,
zona: 5, comandi: R`quanti passi servono per lo stesso risultato`,
macchina: R`Un processore fa qualche miliardo di passi al secondo. Con un milione di dati, un'idea da mille miliardi di passi lo occupa per minuti interi. Una da venti milioni finisce in un centesimo di secondo. Nessun chip nuovo ti regala una differenza così: la fa chi scrive il programma.`,
usa: {
  Ghiaia: R`il costo di un programma sta quasi tutto nei suoi cicli`,
  Arenaria: R`i dati da percorrere sono array`,
  Gneiss: R`un array che cresce ha un costo nascosto, e qui lo calcoli`,
  Basalto: R`hai già visto che dimezzare batte scorrere`,
},
reperto: { titolo: 'La lettera O', testo: R`Nel 1894 il matematico Paul Bachmann usò la lettera O per dire «dell'ordine di». Negli anni Settanta del Novecento Donald Knuth la rese lo strumento comune di chi studia i programmi. È un modo per confrontare due idee senza accendere nessun computer, e vale per macchine che non esistono ancora. Anche per la tua.` },
es: [
{ tipo: 'enigma', titolo: 'Contare i passi',
teoria: R`Non si misura un'idea in secondi, perché i secondi cambiano con il computer. Si conta **come crescono i passi quando crescono i dati**. Con @n@ dati:

- **O(1)**: i passi non dipendono da @n@
- **O(log n)**: a ogni passo i dati si dimezzano
- **O(n)**: si guarda ogni dato una volta
- **O(n²)**: si guarda ogni coppia di dati

Con un milione di dati fanno, all'incirca, 1 passo, 20 passi, un milione, mille miliardi.`,
testo: R`Tre modi di consumare passi, con lo stesso @n@. Che cosa scrive?`,
codice: M`
int n = 16, passi = 0;
for (int i = 0; i < n; i++) {
    passi++;
}
printf("%d\n", passi);

passi = 0;
for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
        passi++;
    }
}
printf("%d\n", passi);

passi = 0;
for (int k = n; k > 1; k = k / 2) {
    passi++;
}
printf("%d\n", passi);`,
indizi: [R`Nell'ultimo ciclo @k@ vale 16, 8, 4, 2. Quando arriva a 1 si esce.`],
spiega: R`Con 32 dati i tre numeri diventerebbero 32, 1024 e 5. Il primo raddoppia, il secondo quadruplica, il terzo aumenta di uno.` },

{ tipo: 'enigma', titolo: 'In fila o annidati',
teoria: R`Due regole bastano quasi sempre:

- cicli **uno dopo l'altro**: i costi si **sommano**
- cicli **uno dentro l'altro**: i costi si **moltiplicano**

Poi si tiene solo la parte che cresce di più e si buttano i numeri fissi. @3n + 5@ si dice O(n), e @n² + 100n@ si dice O(n²): quando @n@ è grande il resto non conta.`,
testo: R`Che cosa scrive?`,
codice: M`
int a = 10, b = 20, passi = 0;
for (int i = 0; i < a; i++) { passi++; }
for (int j = 0; j < b; j++) { passi++; }
printf("%d\n", passi);

passi = 0;
for (int i = 0; i < a; i++) {
    for (int j = 0; j < b; j++) { passi++; }
}
printf("%d\n", passi);

passi = 0;
for (int i = 0; i < a; i++) {
    for (int j = i + 1; j < a; j++) { passi++; }
}
printf("%d\n", passi);`,
indizi: [R`Nell'ultimo pezzo il ciclo interno fa 9 giri, poi 8, poi 7... fino a 0.`],
spiega: R`45 è quasi la metà di 100. Ma «metà di n²» cresce comunque come n²: con il doppio dei dati i passi diventano circa il quadruplo.` },

{ tipo: 'scrivi', titolo: 'Somme in un lampo',
teoria: R`Davanti a un problema nuovo, questo metodo funziona quasi sempre:

- fai **un esempio piccolo** a mano, e guarda come ragioni
- scrivi l'idea più **stupida** che sia giusta
- cerca il **lavoro ripetuto**: che cosa calcoli più di una volta?
- trova un modo per **ricordarlo** invece di rifarlo
- prova i **casi strani**: zero dati, uno solo, tutti uguali

Da questo strato alcune prove hanno un **limite di passi**: un programma giusto ma lento non basta.

Qui il lavoro ripetuto sono le somme. Prepara una volta sola un array in cui @somme[i]@ è la somma dei primi @i@ numeri. Poi ogni domanda costa una sottrazione.`,
testo: R`Leggi @n@ (fino a 1000) e @n@ numeri. Poi leggi @q@ e @q@ domande, ognuna con due posizioni @da@ e @a@, contate da zero. Per ognuna scrivi la somma dei numeri da @da@ ad @a@, compresi.`,
...coppia(M`
int n, q, somme[1001];
scanf("%d", &n);
«¦somme[0] = 0;
for (int i = 0; i < n; i++) {
    int x;
    scanf("%d", &x);
    somme[i + 1] = somme[i] + x;
}
scanf("%d", &q);
for (int i = 0; i < q; i++) {
    int da, a;
    scanf("%d %d", &da, &a);
    printf("%d\n", somme[a + 1] - somme[da]);
}»`),
prove: ['5\n3 1 4 1 5\n3\n0 4\n1 2\n3 3', '1\n-7\n1\n0 0', `500\n${serie(500, i => i % 9 - 3)}\n500\n${serie(500, i => `${i % 7} ${499 - i % 5}`)}`],
passi: 15000,
indizi: [R`@somme[0]@ vale 0, e @somme[i + 1]@ è @somme[i]@ più il numero @i@.`, R`La somma da @da@ ad @a@ è: tutti quelli fino ad @a@, meno tutti quelli prima di @da@.`],
spiega: R`L'idea stupida ripercorreva l'array a ogni domanda: O(n × q). Questa lo percorre una volta: O(n + q). Da moltiplicare a sommare.` },

{ tipo: 'scrivi', titolo: 'Due dita',
teoria: R`Se i dati sono **ordinati**, quasi sempre c'è un'idea migliore che provare tutte le coppie.

Metti un dito sul primo numero e uno sull'ultimo, e guarda la somma. Se è troppo piccola, l'unico modo di farla crescere è spostare avanti il dito di sinistra. Se è troppo grande, sposta indietro quello di destra. Ogni mossa scarta un numero per sempre.`,
testo: R`Leggi @n@ (fino a 1000), un totale e poi @n@ numeri in ordine crescente. Trova due numeri in posizioni diverse che sommati danno il totale e scrivili, prima il più piccolo. Se le coppie sono più di una, scegli quella con il primo numero più piccolo. Se non ce ne sono, scrivi @nessuna@.`,
...coppia(M`
int n, totale, v[1000];
scanf("%d %d", &n, &totale);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}
«¦int i = 0, j = n - 1;
while (i < j && v[i] + v[j] != totale) {
    if (v[i] + v[j] < totale) {
        i++;
    } else {
        j--;
    }
}
if (i < j) {
    printf("%d %d\n", v[i], v[j]);
} else {
    printf("nessuna\n");
}»`),
prove: ['6 10\n1 3 4 6 8 9', '3 100\n1 2 3', '2 5\n2 3', '1 4\n2', '4 0\n-5 -1 1 7', `800 1599\n${serie(800, i => i * 2)}`],
passi: 15000,
indizi: [R`Usa @i@ dall'inizio e @j@ dalla fine, finché @i < j@.`, R`Esci dal ciclo quando trovi il totale o quando le dita si incontrano. Dopo, guarda quale delle due cose è successa.`] },

{ tipo: 'ripara', titolo: 'La misura rifatta',
teoria: R`Un costo può nascondersi dentro una chiamata che sembra innocua. Una funzione che scorre tutto il testo, chiamata a ogni giro di un ciclo, trasforma O(n) in O(n²).`,
testo: R`Questo programma conta le «a» di una parola. Il risultato è giusto, ma su una parola lunga fa decine di migliaia di passi. Trova che cosa viene rifatto a ogni giro e fallo una volta sola.`,
...coppia(P`

int lunga(const char *s) {
    int n = 0;
    while (s[n] != '\0') {
        n++;
    }
    return n;
}

int main(void) {
    char s[500];
    int quante = 0;
    scanf("%499s", s);
    «¦int n = lunga(s);
    »for (int i = 0; i < «lunga(s)¦n»; i++) {
        if (s[i] == 'a') {
            quante++;
        }
    }
    printf("%d\n", quante);
    return 0;
}`),
prove: ['arenaria', 'x', 'abcda'.repeat(60)],
passi: 4000,
indizi: [R`La condizione di un @for@ viene ricalcolata a **ogni** giro.`, R`Misura la parola prima del ciclo e conserva la misura in una variabile.`],
spiega: R`Con @strlen@ succede la stessa cosa. È uno degli sprechi più comuni nei programmi C veri.` },

{ tipo: 'enigma', titolo: 'L’array che raddoppia',
teoria: R`Nel Gneiss hai costruito un vettore che cresce. Quando è pieno bisogna copiare tutto in uno più grande: un'operazione cara. Di quanto conviene ingrandirlo?

Se lo **raddoppi**, le copie care diventano sempre più rare. Il costo, diviso tra tutti gli inserimenti, resta costante. Si chiama costo **ammortizzato**.`,
testo: R`Il programma aggiunge 16 elementi e conta quante celle vengono copiate. Prima raddoppiando lo spazio, poi aggiungendo un posto alla volta. Che cosa scrive?`,
codice: M`
int posti = 1, copie = 0;
for (int n = 0; n < 16; n++) {
    if (n == posti) {
        copie += n;
        posti = posti * 2;
    }
}
printf("%d\n", copie);

posti = 1;
copie = 0;
for (int n = 0; n < 16; n++) {
    if (n == posti) {
        copie += n;
        posti = posti + 1;
    }
}
printf("%d\n", copie);`,
indizi: [R`Nel primo caso si copia quando @n@ vale 1, 2, 4, 8.`, R`Nel secondo si copia a ogni giro, tranne il primo: 1 + 2 + 3 + ... + 15.`],
spiega: R`15 copie contro 120. Con un milione di elementi sarebbero circa un milione contro cinquecento miliardi.` },

{ tipo: 'scrivi', titolo: 'La finestra',
teoria: R`Una **finestra** è un tratto di lunghezza fissa che scorre sui dati. Quando si sposta di un posto quasi tutto resta uguale: entra un numero e ne esce un altro. Non serve risommare il resto.`,
testo: R`Leggi @n@ (fino a 1000), @k@ e poi @n@ numeri. Scrivi la somma più grande che si ottiene con @k@ numeri vicini.`,
...coppia(M`
int n, k, v[1000];
scanf("%d %d", &n, &k);
for (int i = 0; i < n; i++) {
    scanf("%d", &v[i]);
}
«¦int somma = 0;
for (int i = 0; i < k; i++) {
    somma += v[i];
}
int massima = somma;
for (int i = k; i < n; i++) {
    somma += v[i] - v[i - k];
    if (somma > massima) {
        massima = somma;
    }
}
printf("%d\n", massima);»`),
prove: ['6 3\n2 1 5 1 3 2', '3 3\n-1 -2 -3', '4 1\n4 9 2 7', `800 400\n${serie(800, i => i * 37 % 101 - 40)}`],
passi: 12000,
indizi: [R`Somma i primi @k@ numeri con un ciclo. Poi fai scorrere: entra @v[i]@, esce @v[i - k]@.`, R`Il massimo parte dalla prima finestra, non da zero: i numeri possono essere tutti negativi.`] },

{ tipo: 'scrivi', sfida: true, titolo: 'Il tratto d’oro',
testo: R`Una sonda ha misurato quanto rende ogni metro di scavo. Certi metri rendono, altri costano, e sono negativi. Devi scegliere un tratto continuo, di almeno un metro, con il guadagno più alto.

Leggi @n@ (da 1 a 1000) e poi @n@ numeri. Scrivi il guadagno del tratto migliore, la posizione dove comincia e quella dove finisce, contate da zero. A parità di guadagno scegli il tratto che comincia prima, e tra quelli il più corto.

Provare tutti i tratti è giusto, ma supera il limite di passi. Basta **una sola passata**.`,
...coppia(M`
int n, x;
scanf("%d", &n);
«¦int meglio = 0, da = 0, a = -1;
int somma = 0, inizio = 0;
for (int i = 0; i < n; i++) {
    scanf("%d", &x);
    somma += x;
    if (a == -1 || somma > meglio) {
        meglio = somma;
        da = inizio;
        a = i;
    }
    if (somma < 0) {
        somma = 0;
        inizio = i + 1;
    }
}
printf("%d %d %d\n", meglio, da, a);»`),
prove: ['8\n-2 1 -3 4 -1 2 1 -5', '1\n-4', '3\n-8 -3 -9', '4\n1 2 3 4', '5\n5 -9 6 -1 2', `900\n${serie(900, i => i * 53 % 97 - 49)}`],
passi: 15000,
indizi: [R`Cammina da sinistra sommando. Che cosa vuol dire se, a un certo punto, la somma fatta fin qui è **negativa**?`, R`Un inizio che vale meno di zero può solo peggiorare quello che viene dopo: buttalo via e ricomincia dal metro seguente.`, R`Controlla se la somma è un record **prima** di buttarla, altrimenti sbagli quando i numeri sono tutti negativi.`],
spiega: R`Da O(n²) a O(n) con un'osservazione di una riga. Questo metodo porta il nome di Jay Kadane, che lo trovò nel giro di un minuto mentre ascoltava un collega descrivere il problema. Così almeno racconta Jon Bentley, che ne scrisse.` },
]});
