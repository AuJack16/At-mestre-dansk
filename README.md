# At mestre dansk

A free app to learn Danish from A1 to C1, on a computer or a phone. No account, no server: everything runs in the browser and progress stays on the device.

- **Lektioner**: 61 lessons with words, sentences recorded by people, texts, dialogues and questions
- **Grammatik**: 64 topics with explanations, right/wrong pairs and exercises, plus 104 irregular verbs
- **Udtale**: the alphabet with a recording for every letter, and the sounds of Danish
- **Ordforråd**: themes, a dictionary of more than 22,000 words, idioms and your own list
- **Kultur**: 18 pages on Copenhagen, history, society, literature, nature and LEGO
- **Læsning**: five longer texts

## Put it online with GitHub Pages

1. Unzip the file on your computer and open the folder.
2. On GitHub create a new **public** repository, for example `at-mestre-dansk`.
3. Choose **uploading an existing file**, drag in **all the files inside the folder** (not the folder itself) and press **Commit changes**. Every file is smaller than GitHub's 25 MB limit.
4. Open **Settings → Pages**. Under *Source* choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, and press **Save**.
5. After a minute or two the app is at `https://YOUR-NAME.github.io/at-mestre-dansk/`.

On a phone, open that address and choose *Add to Home Screen*. In **Mere** you can download all the recordings and use the app without internet.

To update the app later, upload the new files over the old ones.

The app has to be opened from a web address. Double-clicking `index.html` does not work, because browsers block the recordings and the dictionary there. To try it on your computer: `python3 -m http.server` in this folder, then open `http://localhost:8000`.

## Sources and licences

- Recordings by people (green dot): [CoRal-TTS](https://huggingface.co/datasets/CoRal-project/coral-tts) and [NST Danish](https://huggingface.co/datasets/alexandrainst/nst-da), CC0
- Synthetic voice (no dot): [Røst v3](https://huggingface.co/CoRal-project/roest-v3-chatterbox-500m), each clip checked with speech recognition
- Dictionary (`dict.json`): English Wiktionary through [kaikki.org](https://kaikki.org), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Paintings and drawings: public domain or CC0, listed one by one in **Mere → Om appen**
- Fonts: EB Garamond and Nunito Sans, SIL Open Font License
