# L'Alfabeto Italiano — Istruzioni

## Cosa c'è nel progetto

| File | A cosa serve |
|---|---|
| `index.html` | L'app del ragazzo: solo le schede, niente pannelli di modifica |
| `gioco.html` | Il gioco "Unisci la parola alla figura" (si apre dal pulsante 🎯 nell'app) |
| `educatore.html` | La tua pagina: aggiungi, nascondi, riordini ed elimini parole e foto |
| `impostazioni.json` | Si crea da solo quando cambi un'impostazione nella pagina educatore |
| `parole.csv` | L'elenco delle parole (lo modifica la pagina educatore, non serve toccarlo) |
| `img/` | La cartella delle foto |
| `config.js`, `comune.js`, `stile.css`, `manifest.webmanifest`, `icone/` | Parti tecniche |

---

## Preparazione (una volta sola)

### 1. Metti il progetto su GitHub
1. Su github.com crea un nuovo repository con **New repository**:
   - nome, ad esempio, `alfabeto-italiano`;
   - visibilità **Public**.
2. Clicca **uploading an existing file**, trascina **tutti i file e le cartelle** di questo progetto e premi **Commit changes**.
3. Vai in **Settings → Pages**. In *Branch* scegli `main` e `/ (root)`, poi premi **Save**.
4. Dopo 1–2 minuti l'app è online:
   - app del ragazzo: `https://TUO-UTENTE.github.io/alfabeto-italiano/`
   - tua pagina: `https://TUO-UTENTE.github.io/alfabeto-italiano/educatore.html`

### 2. Crea il codice di accesso (token)
1. Su GitHub vai nel menu della foto profilo e segui il percorso **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Compila così:
   - Nome: `alfabeto`
   - Scadenza: 1 anno (alla scadenza ne crei uno nuovo)
   - **Repository access → Only select repositories**: scegli solo `alfabeto-italiano`
   - **Permissions → Contents: Read and write**
3. Premi **Generate token** e copia il codice, che inizia con `github_pat_`.
4. Apri `educatore.html` e incolla il codice nella sezione 1. Utente e nome del progetto si compilano da soli, poi premi **Salva e collega**.

> Il codice resta salvato solo nel browser dove lo inserisci. **Non inserirlo sul PC del ragazzo.** Se lo fai per sbaglio, premi "Dimentica il codice".

### 3. Sul PC del ragazzo
1. Apri l'indirizzo dell'app con **Chrome** o **Edge**.
2. Installala come app dal menu del browser:
   - Chrome: menu ⋮ → *Trasmetti, salva e condividi → Installa pagina come app*
   - Edge: menu … → *App → Installa questo sito come app*
3. Sul desktop compare un'icona che apre l'app in una finestra pulita.

---

## Uso quotidiano (tutto da `educatore.html`)

La pagina mostra le sezioni e le schede come le vede il ragazzo.

- **+ Aggiungi parola**: è l'ultimo riquadro di ogni sezione e la sillaba è già compilata.
  1. Scrivi la parola.
  2. Trascina la foto.
  3. Premi **Aggiungi parola**.

  Con **🔊 Ascolta la pronuncia** senti la voce prima di salvare.
- **Clic su una scheda**: puoi modificare la scritta, la parola o la foto, spostare la parola in un'altra sezione, nasconderla o eliminarla (con doppio clic di conferma).
- **← →** sotto le schede: cambiano l'ordine delle parole.
- **+ Nuova sezione**: scrivi il nome e aggiungi subito la prima parola. La sezione viene salvata insieme alla prima parola.
- **Pulsanti di ogni sezione**:
  - **Rinomina**
  - **↑ ↓** per l'ordine delle sezioni
  - **Nascondi sezione**, comoda per introdurre una sillaba alla volta
  - **Elimina sezione**, con doppio clic di conferma
- **Foto nel progetto** (in fondo): elenca le foto rimaste inutilizzate, che puoi eliminare.

Ogni modifica arriva al ragazzo **entro 1–2 minuti**. Ogni operazione resta nello storico di GitHub (scheda *Commits*), quindi un errore si può sempre recuperare.

## Il gioco "Unisci la parola alla figura"

Dall'app, il pulsante **🎯 Gioca** apre il gioco.

1. Il ragazzo sceglie una sezione, oppure **TUTTE LE PAROLE** per il ripasso.
2. Trascina ogni parola sulla sua figura con il mouse o con il dito. In alternativa può toccare la parola e poi la figura.
3. Se la risposta è giusta, la voce pronuncia la parola. Se è sbagliata, la parola torna al suo posto.

- **Quante figure (3–6)**: per iniziare meglio 3.
- **Aiuto voce**: se è attivo, la voce legge la parola quando il ragazzo la tocca.
- **Mostrare o nascondere il gioco**: nella pagina educatore, riquadro **Impostazioni dell'app del ragazzo**, il pulsante 🎯 Gioca si mette su *Visibile* o *Nascosto*. Il cambiamento arriva entro 1–2 minuti.
- **Parole escluse**: nel gioco compaiono solo le parole visibili **con foto**. Le sezioni con meno di 2 parole con foto non compaiono.

## Se qualcosa non va
- **La voce ha un accento straniero**: sul PC manca una voce italiana. Usa Chrome o Edge con internet attivo.
- **Il ragazzo non ha internet**: l'app mostra l'ultimo elenco di parole scaricato.
- **"Codice di accesso non valido o scaduto"**: crea un nuovo token (punto 2).
- **"L'elenco era stato modificato altrove"**: hai fatto modifiche da due finestre insieme. La pagina ha già ricaricato l'elenco, quindi ripeti l'ultima operazione.
