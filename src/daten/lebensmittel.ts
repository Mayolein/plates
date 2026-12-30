/**
 * Feste Nährwerte je 100 g, zubereitet und gerundet. Richtwerte nach üblichen Nährwerttabellen,
 * abgeglichen mit "Nährwert-ABC" (Krankenkassen, 2023) und der Eiweißtabelle der Verbraucherzentrale Baden-Württemberg (2023).
 * g = normale Portion in Gramm. auch = andere Wörter, unter denen die Erkennung dasselbe meint.
 */
export interface Lebensmittel { name: string; kcal: number; ew: number; g: number; auch: string[]; /** nur bei Getränken: übliche Größen in ml, dann ist g die normale Menge in ml */ ml?: number[] }
const T = `
Reis|130|2.6|180|Basmatireis,Jasminreis,weißer Reis,Gemüsereis
Vollkornreis|125|2.8|180|Naturreis,brauner Reis
Nudeln|150|5.2|220|Pasta,Spaghetti,Penne,Tagliatelle,Fusilli,Makkaroni,Bandnudeln
Vollkornnudeln|140|5.5|220|Vollkornpasta
Asiatische Nudeln|140|4.5|250|Ramen-Nudeln,Udon,Glasnudeln,Reisnudeln,Mie-Nudeln
Kartoffeln|75|2|200|Salzkartoffeln,Pellkartoffeln,Ofenkartoffeln
Süßkartoffeln|90|1.6|180|Süßkartoffel
Pommes frites|290|3.5|150|Pommes,Fritten
Bratkartoffeln|150|2.3|200|Röstkartoffeln,Wedges,Kartoffelecken,Rösti
Kartoffelpüree|90|2|200|Kartoffelbrei,Stampfkartoffeln
Kartoffelsalat|130|2|200|
Kartoffelpuffer|215|3.5|150|Reibekuchen
Couscous|115|4|180|Bulgur
Quinoa|120|4.4|180|Hirse
Knödel|140|4|180|Klöße,Semmelknödel,Kartoffelknödel
Spätzle|155|5.5|220|
Brot|240|8|50|Brotscheibe,Weißbrot,Mischbrot,Graubrot,Baguette,Ciabatta
Vollkornbrot|205|7|50|Schwarzbrot,Roggenbrot,Körnerbrot
Brötchen|270|9|60|Semmel,Schrippe,Weizenbrötchen
Toast|260|8|30|Toastbrot
Fladenbrot|260|8.5|90|Naan,Pita
Wrap|300|8|65|Tortilla,Weizentortilla
Brezel|280|9|80|Laugenbrezel,Laugengebäck,Laugenstange
Hähnchenbrust|150|28|150|Hähnchen,Hühnchen,Huhn,Hähnchenfilet,Hühnerbrust,Chicken,Geflügel
Hähnchenschenkel|215|25|160|Hähnchenkeule,Chicken Wings,Hähnchenflügel
Pute|140|28|150|Putenbrust,Putenschnitzel,Truthahn
Steak|190|28|200|Rindersteak,Rumpsteak,Rinderfilet,Rindfleisch,Roastbeef
Hackfleisch|225|24|125|Rinderhack,Hack
Frikadelle|240|15|100|Bulette,Hackbällchen,Fleischbällchen,Köttbullar,Patty
Schnitzel|230|18|170|Wiener Schnitzel,paniertes Schnitzel
Schweinefleisch|190|27|150|Schweinefilet,Schweinekotelett,Schweinebraten,Braten
Gulasch|120|12|250|Rindergulasch,Ragout
Geschnetzeltes|150|13|250|
Pulled Pork|210|22|120|
Bratwurst|300|13|110|Wurst,Grillwurst,Currywurst
Wiener Würstchen|290|13|100|Würstchen,Bockwurst,Frankfurter
Bacon|450|28|25|Speck,Frühstücksspeck
Schinken|120|20|30|Kochschinken,Aufschnitt
Salami|360|21|25|Sucuk,Chorizo
Lachs|205|21|150|Lachsfilet,Räucherlachs
Thunfisch|120|26|100|Tunfisch
Weißfisch|95|20|150|Fisch,Kabeljau,Seelachs,Zander,Dorade,Forelle
Fischstäbchen|215|13|150|Backfisch
Garnelen|95|20|120|Shrimps,Scampi,Krabben
Ei|150|12.5|60|Spiegelei,gekochtes Ei,Eier,pochiertes Ei
Rührei|165|11|150|Omelett
Tofu|130|14|125|Räuchertofu
Falafel|280|9|120|
Veganes Schnitzel|210|14|120|Sojaschnitzel,Bratling,Gemüsebratling
Linsen|115|9|180|Linsengericht,Linsencurry
Kichererbsen|130|8|150|
Bohnen|105|7|150|Kidneybohnen,weiße Bohnen,schwarze Bohnen,Baked Beans
Hummus|250|7.5|50|Humus
Brokkoli|30|2.8|150|Broccoli
Gemüse|45|2|150|Mischgemüse,Grillgemüse,Ofengemüse,Pfannengemüse,Wokgemüse
Karotten|35|0.8|120|Möhren
Blumenkohl|25|2|150|
Spinat|25|3|150|Blattspinat
Grüne Bohnen|35|2.2|150|
Erbsen|80|5.8|120|
Mais|90|3.2|100|Maiskolben
Paprika|30|1|100|
Tomaten|20|1|100|Tomate,Kirschtomaten
Gurke|13|0.6|100|Salatgurke
Zucchini|20|1.6|120|
Aubergine|30|1.2|120|
Champignons|25|2.8|100|Pilze
Zwiebeln|40|1.2|40|Zwiebel
Kohl|30|1.6|150|Sauerkraut,Rotkohl,Rosenkohl,Weißkohl
Spargel|20|2|200|
Avocado|170|1.9|80|Guacamole
Salat|20|1.2|80|Blattsalat,grüner Salat,Feldsalat,Rucola,Eisbergsalat
Salat mit Dressing|80|1.5|150|Beilagensalat,gemischter Salat
Caesar Salad|165|10|300|Salat mit Hähnchen
Nudelsalat|190|5|200|
Tomatensoße|50|1.4|120|Tomatensauce,Sugo
Helle Soße|130|2|80|Rahmsoße,Sahnesoße,Käsesoße,Sauce Hollandaise
Bratensoße|50|1.5|80|Soße,Sauce,braune Soße
Pesto|450|5|30|
Ketchup|105|1.2|25|
Mayonnaise|680|1|20|Mayo,Aioli,Remoulade
Öl|880|0|10|Olivenöl
Butter|740|0.7|10|Margarine
Käse|350|25|30|Gouda,Emmentaler,Schnittkäse,Käsescheibe,Reibekäse
Mozzarella|255|18|60|Burrata
Feta|270|15|50|Schafskäse,Hirtenkäse
Parmesan|400|33|15|
Frischkäse|250|7|30|
Hüttenkäse|100|12|150|Körniger Frischkäse
Quark|70|12|200|Magerquark
Skyr|65|11|200|
Joghurt|65|3.5|150|Naturjoghurt
Griechischer Joghurt|115|6|150|
Spaghetti Bolognese|135|6.5|400|Nudeln mit Hackfleischsoße
Spaghetti Carbonara|190|7.5|350|Nudeln mit Sahnesoße
Lasagne|145|8|350|Nudelauflauf,Moussaka
Mac and Cheese|180|7.5|300|Käsespätzle,Käsenudeln
Ravioli|170|7|250|Tortellini,Maultaschen,Gnocchi
Pizza|250|10.5|350|Pizza Margherita,Pizza Salami,Flammkuchen
Burger|245|13|220|Hamburger,Cheeseburger
Döner|215|12|350|Döner Kebab,Kebab,Dürüm,Gyros
Burrito|180|8.5|350|Tacos,Taco,Enchilada,Quesadilla
Sandwich|240|11|180|belegtes Brot,belegtes Brötchen,Club Sandwich
Sushi|145|5.5|250|Maki,Nigiri
Curry|120|8|350|Hähnchencurry,Thai Curry,Tikka Masala
Gebratene Nudeln|160|6|350|Pad Thai,Chow Mein
Gebratener Reis|165|5|300|Risotto,Paella
Ramen|85|5|550|Nudelsuppe,Pho
Chili con Carne|110|8|350|Chili
Eintopf|75|4.5|400|Linseneintopf,Erbseneintopf
Suppe|45|2|350|Gemüsesuppe,Tomatensuppe,Kürbissuppe,Brühe
Auflauf|140|6|350|Kartoffelauflauf,Gratin
Bowl|140|7|400|Poke Bowl,Buddha Bowl
Pfannkuchen|210|6.5|150|Pancakes,Crêpe,Eierkuchen
Haferflocken|370|13|60|Müsli,Granola
Porridge|90|3.5|300|Haferbrei,Overnight Oats
Cornflakes|375|7|40|Cerealien
Apfel|54|0.3|150|
Banane|93|1.1|120|
Beeren|45|1|125|Erdbeeren,Himbeeren,Blaubeeren,Heidelbeeren
Weintrauben|70|0.7|125|Trauben
Orange|47|1|150|Mandarine,Clementine
Obst|55|0.6|150|Obstsalat,Birne,Kiwi,Mango,Ananas,Melone,Pfirsich
Nüsse|620|20|30|Mandeln,Walnüsse,Cashews,Erdnüsse,Studentenfutter
Erdnussbutter|610|25|20|Erdnussmus,Nussmus
Marmelade|260|0.4|20|Konfitüre,Honig
Nuss-Nougat-Creme|540|6|20|Nutella
Schokolade|540|7|25|Schokoriegel,Pralinen
Kuchen|340|5|110|Torte,Muffin,Brownie,Marmorkuchen,Käsekuchen
Croissant|410|7.5|60|Schokocroissant,Franzbrötchen
Kekse|480|6.5|40|Keks,Cookies,Cookie
Donut|420|6|60|Berliner,Krapfen
Eis|200|3.5|100|Eiscreme,Speiseeis
Pudding|110|3|150|Milchreis,Mousse
Chips|535|6|50|Kartoffelchips,Nachos,Tortillachips
Popcorn|400|10|30|
Proteinriegel|360|33|55|Eiweißriegel
Proteinshake|65|9|300|Eiweißshake,Shake|200,300,400,500
Milch|65|3.4|250|Kakao|100,200,250,500
Kaffee mit Milch|35|1.9|250|Cappuccino,Latte Macchiato,Milchkaffee,Latte|150,250,350,450
Saft|45|0.5|200|Orangensaft,Apfelsaft,Smoothie|200,300,500,1000
Saftschorle|24|0.2|500|Apfelschorle,Schorle|200,330,500,1000
Limonade|42|0|330|Cola,Limo,Softdrink,Spezi,Fanta,Sprite,Eistee,Energydrink|200,330,500,1000
Limonade ohne Zucker|1|0|330|Cola Zero,Cola light,Zero Cola,Energydrink ohne Zucker|200,330,500,1000
Bier|43|0.5|500|Pils,Pilsner,Helles,Weizenbier,Weißbier,Bierflasche,Lager|200,330,500,1000
Alkoholfreies Bier|25|0.4|500|Bier alkoholfrei|200,330,500,1000
Radler|38|0.3|500|Alster,Biermischgetränk|200,330,500,1000
Wein|80|0.1|200|Rotwein,Weißwein,Roséwein,Sekt,Prosecco|100,150,200,250
Schnaps|230|0|20|Wodka,Whisky,Gin,Rum,Likör|20,40,60,80
Cocktail|110|0.2|300|Longdrink,Aperol Spritz,Gin Tonic|200,300,400,500
Kaffee oder Tee|2|0.2|250|Kaffee,Tee,Espresso,Americano,schwarzer Kaffee|50,150,250,400
Wasser|0|0|500|Mineralwasser,Sprudel|200,330,500,1000
`;
export const LEBENSMITTEL: Lebensmittel[] = T.trim().split('\n').map((z) => { const [name, kcal, ew, g, auch, ml] = z.split('|'); return { name, kcal: Number(kcal), ew: Number(ew), g: Number(g), auch: auch ? auch.split(',') : [], ...(ml ? { ml: ml.split(',').map(Number) } : {}) }; });
