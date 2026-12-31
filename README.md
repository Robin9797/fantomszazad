# Fantomszázad

![Fantomszázad](kepek/thumb.jpg)

Rajzfilmes katonai toronyvédő játék böngészőben, elsősorban telefonra. Magyar nyelvű, ingyenes, telepíteni sem kell.

## ▶ [Játék indítása](https://robin9797.github.io/fantomszazad/)

## Képek

| | |
|---|---|
| ![Hadjárat](docs/kepek/hadjarat.jpg) | ![Zöld völgy](docs/kepek/zold-volgy.jpg) |
| ![Hóvihar Buldó erődjénél](docs/kepek/hovihar.jpg) | ![Tornyok](docs/kepek/tornyok.jpg) |

## Mi van benne

- **5 pálya:** Zöld völgy, Olajmező, Romváros, Reptér és Buldó erődje, három nehézségi fokozattal és végtelen móddal
- **Kiképzés:** gyakorlópálya, amely lépésről lépésre megtanítja az alapokat
- **12 torony**, mindegyik négy szinttel: laktanya, gépágyú, rakétavető, radarállomás, dróndokk, lángszóró, fagyágyú, aknarakó, tank, Tesla-torony, sínágyú, műholdlézer
- **3 hős:** Sólyom százados, Bika őrmester és Szikra hadnagy, saját képességgel és cserélhető felszereléssel
- **28 ellenség**, köztük repülők, járművek és főellenségek
- **6 időjárás**, mindegyik mást segít és mást nehezít
- **Bázis** hat épülettel, **Csillagút** 45 csillaggal, kártyák, erősítések és párbajok

## Hogyan kell játszani

1. Nyisd meg a játékot telefonon vagy számítógépen. A telefont érdemes elfordítani.
2. Először a **Kiképzést** indítsd el, néhány perc az egész.
3. Koppints egy építőhelyre, és válassz tornyot. A koponyás jellel indul a hullám.
4. A hőst az arcképére, majd az útra koppintva küldheted máshová.

**iPhone-on teljes képernyőn:** Safariban nyomd meg a Megosztás gombot, és válaszd a *Főképernyőhöz adás* lehetőséget. Ezt érdemes az elején megtenni, mert a főképernyőről indított játék külön mentést kap.

## Mentés

A haladás a böngészőben, a saját készülékeden marad. Másik készülékre így viheted át: **Beállítások → Mentés és visszaállítás → Mentés kódjának másolása**, a másik készüléken pedig ugyanott **Kód betöltése**.

Ha csata közben újratöltődik az oldal, a játék ott folytatja, ahol abbamaradt.

## Mappák

```
index.html        a játék oldala, itt van a fájlok betöltési sorrendje
js/
  jatek/          szabályok, számok és szövegek, kezelőfelület, mentés, hang
  figurak/        katonák, ellenségek, tornyok és járművek rajza
  tajak/          pályák, talaj, fák, házak
  latvany/        címképernyő, hadjárattérkép, bázis, fények
css/              a felület kinézete
kepek/            ikon, borítókép, képlap
docs/kepek/       képernyőképek ehhez a leíráshoz
```

A játék tiszta JavaScript és canvas, keretrendszer és építőlépés nélkül. Minden szám és szöveg a [js/jatek/data.js](js/jatek/data.js) fájlban van.

## Futtatás saját gépen

Töltsd le a tárolót, és a mappájában indíts egy helyi szervert, például Pythonnal:

```
python -m http.server 8000
```

Ezután nyisd meg a <http://localhost:8000> címet. Az `index.html`-re duplán kattintva nem jelenik meg minden helyesen, mert a böngésző úgy korlátozza a képek olvasását.

## Változások

A változatok listája: [VALTOZASOK.md](VALTOZASOK.md)
