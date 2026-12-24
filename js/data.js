/* Говори́ — course content */
const LETTERS = [
["А","а","а","a",'Like "a" in "father" — French "a" in "patte".',"ма́ма","MA-ma","mom",1],
["Б","б","бэ","b",'Like "b" in "bed".',"брат","brat","brother",3],
["В","в","вэ","v",'Looks like B, but sounds like "v" in "vase".',"вода́","va-DA","water",2],
["Г","г","гэ","g",'Always a hard "g" as in "go" — never the soft French "g" of "gel".',"го́род","GO-rat","city",3],
["Д","д","дэ","d",'A "d" with the tongue touching the teeth, as in French.',"дом","dom","house",3],
["Е","е","е","ye",'Looks like E, but sounds "ye" as in "yes". After a consonant it softens it: нет = "nyet".',"нет","nyet","no",2],
["Ё","ё","ё","yo",'"yo" as in "yogurt". Always stressed. Often printed without its dots (as Е).',"ёж","yosh","hedgehog",4],
["Ж","ж","жэ","zh",'Like French "j" in "jour", but harder, tongue pulled back. Always hard.',"жена́","zhy-NA","wife",4],
["З","з","зэ","z",'Like "z" in "zoo".',"зима́","zi-MA","winter",3],
["И","и","и","ee",'"ee" as in "see" — French "i".',"и́мя","EE-mya","first name",3],
["Й","й","и кра́ткое","y (short)",'A short "y" as in "boy". Almost always after a vowel.',"чай","chai","tea",3],
["К","к","ка","k",'Like "k", without a puff of air (as in French).',"кот","kot","cat",1],
["Л","л","эль","l",'A "dark" l: tongue tip on the teeth, back of the tongue raised — like "l" in "full".',"луна́","loo-NA","moon",3],
["М","м","эм","m",'Like "m".',"мир","meer","world / peace",1],
["Н","н","эн","n",'Looks like H, but sounds "n".',"нос","nos","nose",2],
["О","о","о","o",'Stressed: "o" as in "more". Unstressed it sounds like "a"! молоко́ = "ma-la-KO".',"молоко́","ma-la-KO","milk",1],
["П","п","пэ","p",'A "p" without a puff of air, as in French.',"па́па","PA-pa","dad",3],
["Р","р","эр","r (rolled)",'Looks like P, but is a rolled or tapped "r" made with the tongue tip (like Spanish/Italian) — not the French throat "r".',"ры́ба","RY-ba","fish",2],
["С","с","эс","s",'Looks like C, but is always "s" as in "sun".',"сок","sok","juice",2],
["Т","т","тэ","t",'A "t" with the tongue on the teeth, as in French.',"тут","toot","here",1],
["У","у","у","oo",'Looks like y, but sounds "oo" — French "ou".',"у́тро","OO-tra","morning",2],
["Ф","ф","эф","f",'Like "f".',"фо́то","FO-ta","photo",3],
["Х","х","ха","kh",'Looks like X, but is a throaty "kh" — like German "Bach" or Spanish "jota".',"хлеб","khlyep","bread",2],
["Ц","ц","цэ","ts",'"ts" as in "cats". Always hard.',"цвет","tsvyet","colour",4],
["Ч","ч","че","ch",'"ch" as in "cheese". Always soft.',"час","chas","hour",4],
["Ш","ш","ша","sh",'A hard "sh", tongue pulled back — French "ch" in "chat".',"шко́ла","SHKO-la","school",4],
["Щ","щ","ща","shch",'A long, soft "sh-sh" — like "fresh sheep" said quickly.',"щи","shchee","cabbage soup",4],
["Ъ","ъ","твёрдый знак","hard sign",'Hard sign — no sound. It separates a consonant from a following е/ё/ю/я, which keep their "y".',"подъе́зд","pad-YEST","building entrance",5],
["Ы","ы","ы","y (ы)",'No English or French equivalent. Say "i" with your tongue pulled back, as if starting "oo" but with spread lips.',"сыр","syr","cheese",4],
["Ь","ь","мя́гкий знак","soft sign",'Soft sign — no sound of its own. It softens the consonant before it (a light "y" quality).',"соль","sol'","salt",5],
["Э","э","э","e",'"e" as in "bet" — French "è".',"э́то","E-ta","this / it is",3],
["Ю","ю","ю","yu",'"yu" as in "you".',"юг","yook","south",4],
["Я","я","я","ya",'"ya" as in "yard". On its own, я means "I".',"я́блоко","YA-bla-ka","apple",4],
];
const GROUPS = {
 1:["Easy friends","Look and sound like Latin letters."],
 2:["False friends","Look Latin, but sound different. The classic trap."],
 3:["New shapes, familiar sounds","Unfamiliar shapes for sounds you already make."],
 4:["New sounds","The sounds that need real practice."],
 5:["Signs","Silent letters that change how others sound."]
};
// [russian with stress, phonetic (CAPS = stressed), meaning]
const WORDS = [
["ма́ма","MA-ma","mom"],["па́па","PA-pa","dad"],["кот","kot","cat"],["там","tam","there"],["тут","toot","here"],
["кто","kto","who"],["как","kak","how"],["так","tak","so / like this"],["да","da","yes"],["нет","nyet","no"],
["вот","vot","here is"],["дом","dom","house"],["сок","sok","juice"],["суп","soop","soup"],["торт","tort","cake"],
["ко́фе","KO-fye","coffee"],["чай","chai","tea"],["вода́","va-DA","water"],["молоко́","ma-la-KO","milk"],["хлеб","khlyep","bread"],
["сыр","syr","cheese"],["мя́со","MYA-sa","meat"],["ры́ба","RY-ba","fish"],["я́блоко","YA-bla-ka","apple"],["рис","rees","rice"],
["сала́т","sa-LAT","salad"],["пи́во","PEE-va","beer"],["вино́","vi-NO","wine"],["вку́сно","FKOOS-na","tasty"],["банк","bank","bank"],
["такси́","tak-SEE","taxi"],["метро́","mi-TRO","metro"],["авто́бус","af-TO-boos","bus"],["ка́рта","KAR-ta","map / card"],["ко́мната","KOM-na-ta","room"],
["окно́","ak-NO","window"],["стол","stol","table"],["стул","stool","chair"],["кни́га","KNEE-ga","book"],["ру́чка","ROOCH-ka","pen"],
["брат","brat","brother"],["сестра́","si-STRA","sister"],["друг","drook","friend"],["жена́","zhy-NA","wife"],["муж","moosh","husband"],
["сын","syn","son"],["дочь","doch'","daughter"],["семья́","sim'-YA","family"],["рука́","roo-KA","hand / arm"],["нос","nos","nose"],
["глаз","glas","eye"],["го́род","GO-rat","city"],["у́лица","OO-li-tsa","street"],["шко́ла","SHKO-la","school"],["рабо́та","ra-BO-ta","work"],
["мир","meer","world / peace"],["день","dyen'","day"],["ночь","noch'","night"],["у́тро","OO-tra","morning"],["ве́чер","VYE-chir","evening"],
["зима́","zi-MA","winter"],["ле́то","LYE-ta","summer"],["снег","snyek","snow"],["со́лнце","SON-tse","sun"],["врач","vrach","doctor"],
["щи","shchee","cabbage soup"],["борщ","borshch","borscht"],["ёж","yosh","hedgehog"],["ёлка","YOL-ka","fir tree"],["юг","yook","south"],
["язы́к","yi-ZYK","language / tongue"],["слова́рь","sla-VAR'","dictionary"],["хорошо́","kha-ra-SHO","good / well"],["пло́хо","PLO-kha","bad / badly"],["спаси́бо","spa-SEE-ba","thank you"],
["пожа́луйста","pa-ZHA-loos-ta","please"],["ла́дно","LAD-na","OK, fine"],["э́то","E-ta","this / it is"],["что","shto","what"],["где","gdye","where"],
["почему́","pa-chi-MOO","why"],["сего́дня","si-VOD-nya","today"],["за́втра","ZAF-tra","tomorrow"],["вчера́","fchi-RA","yesterday"],["сейча́с","si-CHAS","now"],
["ча́сто","CHAS-ta","often"],["фо́то","FO-ta","photo"],["телефо́н","ti-li-FON","phone"],["компью́тер","kam-PYOO-tir","computer"],["цвет","tsvyet","colour"],
["центр","tsentr","centre"],["подъе́зд","pad-YEST","building entrance"],["Росси́я","ra-SEE-ya","Russia"],["Москва́","mask-VA","Moscow"],["Жене́ва","zhy-NYE-va","Geneva"],
["Фра́нция","FRAN-tsy-ya","France"]
];
// phrase: [ru, phonetic, meaning, note?]
const PHRASES = {
 "Greetings":[
  ["Приве́т!","pri-VYET","Hi! (informal)"],
  ["Здра́вствуйте!","ZDRAST-vooy-tye","Hello (formal, or to several people)","The first в is silent: say ZDRAST-vooy-tye, not “zdrav-stvooy-tye”."],
  ["До́брое у́тро!","DOB-ra-ye OO-tra","Good morning"],
  ["До́брый день!","DOB-ry dyen'","Good afternoon / Good day"],
  ["До́брый ве́чер!","DOB-ry VYE-chir","Good evening"],
  ["Как дела́?","kak di-LA","How are you? (informal)"],
  ["Как у вас дела́?","kak oo vas di-LA","How are you? (formal)"],
  ["Хорошо́, спаси́бо. А у вас?","kha-ra-SHO, spa-SEE-ba. a oo VAS","Fine, thanks. And you?"],
  ["Норма́льно.","nar-MAL'-na","Not bad / OK"],
  ["Пока́!","pa-KA","Bye! (informal)"],
  ["До свида́ния!","da svi-DA-ni-ya","Goodbye (formal)","до and the noun are said as one word: “dasviDAniya”."]
 ],
 "Politeness":[
  ["Спаси́бо!","spa-SEE-ba","Thank you!"],
  ["Большо́е спаси́бо!","bal'-SHO-ye spa-SEE-ba","Thank you very much!"],
  ["Пожа́луйста.","pa-ZHA-loos-ta","Please / You're welcome","In normal speech the й disappears: “pa-ZHA-loos-ta”."],
  ["Извини́те.","iz-vi-NEE-tye","Excuse me / Sorry (formal)"],
  ["Я не понима́ю.","ya ni pa-ni-MA-yu","I don't understand."],
  ["Повтори́те, пожа́луйста.","paf-ta-REE-tye, pa-ZHA-loos-ta","Please repeat."],
  ["Говори́те ме́дленнее, пожа́луйста.","ga-va-REE-tye MYED-li-ni-ye, pa-ZHA-loos-ta","Please speak more slowly."],
  ["Вы говори́те по-англи́йски?","vy ga-va-REE-tye pa-an-GLEEY-ski","Do you speak English?"],
  ["Вы говори́те по-францу́зски?","vy ga-va-REE-tye pa-fran-TSOOS-ki","Do you speak French?"],
  ["Как сказа́ть по-ру́сски…?","kak ska-ZAT' pa-ROOS-ki","How do you say … in Russian?"]
 ],
 "About you":[
  ["Как вас зову́т?","kak vas za-VOOT","What's your name? (formal)"],
  ["Как тебя́ зову́т?","kak ti-BYA za-VOOT","What's your name? (informal)"],
  ["Меня́ зову́т Лора́н.","mi-NYA za-VOOT la-RAN","My name is Laurent."],
  ["О́чень прия́тно.","O-chin' pri-YAT-na","Nice to meet you."],
  ["Отку́да вы?","at-KOO-da vy","Where are you from?"],
  ["Я из Фра́нции.","ya iz FRAN-tsy-i","I'm from France."],
  ["Я живу́ в Жене́ве.","ya zhy-VOO vzhy-NYE-vye","I live in Geneva.","в is glued to the next word: “vzhyNYEvye”."],
  ["Я учу́ ру́сский язы́к.","ya oo-CHOO ROOS-kiy yi-ZYK","I'm learning Russian."],
  ["Я немно́го говорю́ по-ру́сски.","ya nim-NO-ga ga-va-RYU pa-ROOS-ki","I speak a little Russian."]
 ],
 "Out & about":[
  ["Ско́лько э́то сто́ит?","SKOL'-ka E-ta STO-it","How much does this cost?"],
  ["Где туале́т?","gdye too-a-LYET","Where is the toilet?"],
  ["Где метро́?","gdye mi-TRO","Where is the metro?"],
  ["Мо́жно?","MOZH-na","May I? / Is it OK?"],
  ["Я хочу́ ко́фе.","ya kha-CHOO KO-fye","I'd like a coffee."],
  ["Чай с молоко́м, пожа́луйста.","chai s ma-la-KOM, pa-ZHA-loos-ta","Tea with milk, please."],
  ["Счёт, пожа́луйста.","shchot, pa-ZHA-loos-ta","The bill, please.","сч is pronounced like щ — a long, soft “shch”."],
  ["Кото́рый час?","ka-TO-ry chas","What time is it?"],
  ["Всё хорошо́.","fsyo kha-ra-SHO","Everything's fine."],
  ["Помоги́те!","pa-ma-GEE-tye","Help!"]
 ],
 "Numbers":[
  ["оди́н","a-DEEN","1"],["два","dva","2"],["три","tree","3"],["четы́ре","chi-TY-rye","4"],["пять","pyat'","5"],
  ["шесть","shest'","6"],["семь","syem'","7"],["во́семь","VO-sim'","8"],["де́вять","DYE-vit'","9"],["де́сять","DYE-sit'","10"],
  ["два́дцать","DVA-tsat'","20"],["сто","sto","100"],["ты́сяча","TY-si-cha","1000"]
 ],
 "Time":[
  ["сейча́с","si-CHAS","now"],["сего́дня","si-VOD-nya","today","г is read “v” here."],["за́втра","ZAF-tra","tomorrow"],["вчера́","fchi-RA","yesterday"],
  ["у́тром","OO-tram","in the morning"],["днём","dnyom","in the afternoon"],["ве́чером","VYE-chi-ram","in the evening"],["но́чью","NOCH-yu","at night"],
  ["ско́ро","SKO-ra","soon"],["пото́м","pa-TOM","then / later"],["уже́","oo-ZHE","already"],["ещё","yi-SHCHO","still / more / yet"],
  ["всегда́","fsig-DA","always"],["никогда́","ni-kag-DA","never"],["иногда́","i-nag-DA","sometimes"],["ча́сто","CHAS-ta","often"],
  ["ра́но","RA-na","early"],["по́здно","POZ-na","late","The д is silent: “POZ-na”."]
 ],
 "Places":[
  ["здесь","zdyes'","here"],["тут","toot","here (more casual)"],["там","tam","there"],["где","gdye","where (location)"],
  ["куда́","koo-DA","where to","Russian distinguishes где (where?) from куда́ (where to?)."],["отку́да","at-KOO-da","where from"],
  ["сле́ва","SLYE-va","on the left"],["спра́ва","SPRA-va","on the right"],["нале́во","na-LYE-va","to the left"],["напра́во","na-PRA-va","to the right"],
  ["пря́мо","PRYA-ma","straight ahead"],["бли́зко","BLEES-ka","near"],["далеко́","da-li-KO","far"],
  ["до́ма","DO-ma","at home"],["домо́й","da-MOY","(going) home"],["наверху́","na-vir-KHOO","upstairs / above"],["внизу́","vni-ZOO","downstairs / below"]
 ],
 "Questions":[
  ["кто","kto","who"],["что","shto","what","Written что, said “shto”."],["где","gdye","where"],["когда́","kag-DA","when"],
  ["почему́","pa-chi-MOO","why"],["заче́м","za-CHEM","what for"],["как","kak","how"],["ско́лько","SKOL'-ka","how much / how many"],
  ["како́й","ka-KOY","which / what kind of"],["чей","chey","whose"]
 ],
 "Pronouns":[
  ["я","ya","I"],["ты","ty","you (informal)"],["он","on","he"],["она́","a-NA","she"],["оно́","a-NO","it"],
  ["мы","my","we"],["вы","vy","you (formal or plural)"],["они́","a-NEE","they"],
  ["мой / моя́","moy / ma-YA","my (masc. / fem.)"],["ваш / ва́ша","vash / VA-sha","your (formal, masc. / fem.)"]
 ],
 "Little words":[
  ["и","i","and"],["а","a","and / whereas (contrast)"],["но","no","but"],["и́ли","EE-li","or"],
  ["потому́ что","pa-ta-MOO shta","because"],["е́сли","YES-li","if"],["о́чень","O-chin'","very"],["то́же","TO-zhe","also / too"],
  ["то́лько","TOL'-ka","only"],["мно́го","MNO-ga","a lot / many"],["ма́ло","MA-la","little / few"],["всё","fsyo","everything / all"],
  ["ничего́","ni-chi-VO","nothing / it's OK","г is read “v” here."],["коне́чно","ka-NYESH-na","of course","ч is read “sh” here."],["наве́рное","na-VYER-na-ye","probably"]
 ],
 "Verbs":[
  ["Я хочу́…","ya kha-CHOO","I want…"],["Я могу́…","ya ma-GOO","I can…"],["Я зна́ю.","ya ZNA-yu","I know."],["Я не зна́ю.","ya ni ZNA-yu","I don't know."],
  ["Я понима́ю.","ya pa-ni-MA-yu","I understand."],["Я люблю́…","ya lyu-BLYU","I love / like…"],["Я говорю́…","ya ga-va-RYU","I speak…"],
  ["Я иду́…","ya i-DOO","I'm going… (on foot)","иду́ = on foot, е́ду = by car, train, bus."],["Я е́ду…","ya YE-doo","I'm going… (by transport)"],
  ["У меня́ есть…","oo mi-NYA yest'","I have…"],["Мне ну́жно…","mnye NOOZH-na","I need…"],["Мне нра́вится…","mnye NRA-vit-sa","I like…"]
 ],
 "Days":[
  ["понеде́льник","pa-ni-DYEL'-nik","Monday"],["вто́рник","FTOR-nik","Tuesday"],["среда́","sri-DA","Wednesday"],["четве́рг","chit-VYERK","Thursday"],
  ["пя́тница","PYAT-ni-tsa","Friday"],["суббо́та","soo-BO-ta","Saturday"],["воскресе́нье","vas-kri-SYEN'-ye","Sunday"]
 ]
};
const PHRASE_GROUPS = {"Conversation":["Greetings","Politeness","About you","Out & about","Numbers"], "Key words":["Time","Places","Questions","Pronouns","Little words","Verbs","Days"]};
// dialogues: lines [speaker A|B, ru, phonetic, meaning]; you play B
const DIALOGUES = [
 {title:"Знако́мство",en:"Meeting Inessa",who:"И",lines:[
  ["A","Здра́вствуйте! Меня́ зову́т Ине́сса.","ZDRAST-vooy-tye! mi-NYA za-VOOT i-NYE-sa","Hello! My name is Inessa."],
  ["B","Здра́вствуйте! Меня́ зову́т Лора́н. О́чень прия́тно.","ZDRAST-vooy-tye! mi-NYA za-VOOT la-RAN. O-chin' pri-YAT-na","Hello! My name is Laurent. Nice to meet you."],
  ["A","Мне то́же. Отку́да вы?","mnye TO-zhe. at-KOO-da vy","Likewise. Where are you from?"],
  ["B","Я из Фра́нции, но живу́ в Жене́ве.","ya iz FRAN-tsy-i, no zhy-VOO vzhy-NYE-vye","I'm from France, but I live in Geneva."],
  ["A","Вы хорошо́ говори́те по-ру́сски!","vy kha-ra-SHO ga-va-REE-tye pa-ROOS-ki","You speak Russian well!"],
  ["B","Спаси́бо, я ещё учу́сь.","spa-SEE-ba, ya yi-SHCHO oo-CHOOS'","Thanks, I'm still learning."]
 ]},
 {title:"В кафе́",en:"At the café",lines:[
  ["A","До́брый день! Что вы хоти́те?","DOB-ry dyen'! shto vy kha-TEE-tye","Good afternoon! What would you like?"],
  ["B","Ко́фе и кусо́к то́рта, пожа́луйста.","KO-fye i koo-SOK TOR-ta, pa-ZHA-loos-ta","A coffee and a slice of cake, please."],
  ["A","Ко́фе с молоко́м?","KO-fye s ma-la-KOM","Coffee with milk?"],
  ["B","Нет, без молока́. Спаси́бо.","nyet, byez ma-la-KA. spa-SEE-ba","No, without milk. Thanks."],
  ["A","Что́-нибудь ещё?","SHTO-ni-boot' yi-SHCHO","Anything else?"],
  ["B","Нет, всё. Счёт, пожа́луйста.","nyet, fsyo. shchot, pa-ZHA-loos-ta","No, that's all. The bill, please."]
 ]},
 {title:"На у́лице",en:"Asking the way",lines:[
  ["B","Извини́те, где метро́?","iz-vi-NEE-tye, gdye mi-TRO","Excuse me, where's the metro?"],
  ["A","Иди́те пря́мо, пото́м напра́во.","i-DEE-tye PRYA-ma, pa-TOM na-PRA-va","Go straight on, then right."],
  ["B","Э́то далеко́?","E-ta da-li-KO","Is it far?"],
  ["A","Нет, пять мину́т пешко́м.","nyet, pyat' mi-NOOT pish-KOM","No, five minutes on foot."],
  ["B","Большо́е спаси́бо!","bal'-SHO-ye spa-SEE-ba","Thank you very much!"],
  ["A","Пожа́луйста!","pa-ZHA-loos-ta","You're welcome!"]
 ]},
 {title:"В рестора́не",en:"At the restaurant",lines:[
  ["A","До́брый ве́чер! Сто́лик на двои́х?","DOB-ry VYE-chir! STO-lik na dva-EEKH","Good evening! A table for two?"],
  ["B","Да, пожа́луйста. Мо́жно меню́?","da, pa-ZHA-loos-ta. MOZH-na mi-NYU","Yes, please. May I have the menu?"],
  ["A","Вот, пожа́луйста. Что бу́дете пить?","vot, pa-ZHA-loos-ta. shto BOO-di-tye peet'","Here you are. What would you like to drink?"],
  ["B","Бока́л кра́сного вина́ и во́ду без га́за.","ba-KAL KRAS-na-va vi-NA i VO-doo byez GA-za","A glass of red wine and still water."],
  ["A","Хорошо́. А что бу́дете есть?","kha-ra-SHO. a shto BOO-di-tye yest'","Fine. And what will you eat?"],
  ["B","Борщ и бефстро́ганов, пожа́луйста.","borshch i bif-STRO-ga-naf, pa-ZHA-loos-ta","Borscht and beef stroganoff, please."],
  ["A","Отли́чный вы́бор!","at-LEECH-ny VY-bar","Excellent choice!"]
 ]},
 {title:"На ры́нке",en:"At the market",lines:[
  ["B","Здра́вствуйте! Ско́лько сто́ят я́блоки?","ZDRAST-vooy-tye! SKOL'-ka STO-yat YA-bla-ki","Hello! How much are the apples?"],
  ["A","Сто рубле́й за килогра́мм.","sto roo-BLYEY za ki-la-GRAM","A hundred roubles a kilo."],
  ["B","Да́йте, пожа́луйста, два килогра́мма.","DAI-tye, pa-ZHA-loos-ta, dva ki-la-GRA-ma","Two kilos, please."],
  ["A","Что́-нибудь ещё?","SHTO-ni-boot' yi-SHCHO","Anything else?"],
  ["B","Нет, спаси́бо. Мо́жно карто́й?","nyet, spa-SEE-ba. MOZH-na kar-TOY","No, thanks. Can I pay by card?"],
  ["A","Коне́чно. Две́сти рубле́й.","ka-NYESH-na. DVYE-sti roo-BLYEY","Of course. Two hundred roubles."],
  ["B","Спаси́бо, всего́ до́брого!","spa-SEE-ba, fsi-VO DOB-ra-va","Thank you, all the best!"]
 ]},
 {title:"В такси́",en:"In a taxi",lines:[
  ["A","До́брый день! Куда́ е́дем?","DOB-ry dyen'! koo-DA YE-dim","Good afternoon! Where are we going?"],
  ["B","В аэропо́рт, пожа́луйста.","v a-e-ra-PORT, pa-ZHA-loos-ta","To the airport, please."],
  ["A","Хорошо́. Вы спеши́те?","kha-ra-SHO. vy spi-SHY-tye","OK. Are you in a hurry?"],
  ["B","Да, мой самолёт в шесть часо́в.","da, moy sa-ma-LYOT f shest' chi-SOF","Yes, my plane is at six o'clock."],
  ["A","Не волну́йтесь, успе́ем. … Вот мы и прие́хали.","ni val-NOOY-tis', oo-SPYE-im. … vot my i pri-YE-kha-li","Don't worry, we'll make it. … Here we are."],
  ["B","Спаси́бо! Ско́лько с меня́?","spa-SEE-ba! SKOL'-ka s mi-NYA","Thanks! How much do I owe you?"],
  ["A","Ты́сяча рубле́й.","TY-si-cha roo-BLYEY","A thousand roubles."]
 ]},
 {title:"В гости́нице",en:"Hotel check-in",lines:[
  ["B","Здра́вствуйте! У меня́ брони́рование на и́мя Лора́н.","ZDRAST-vooy-tye! oo mi-NYA bra-NEE-ra-va-ni-ye na EE-mya la-RAN","Hello! I have a reservation in the name of Laurent."],
  ["A","Секу́ндочку… Да, вот. Ваш па́спорт, пожа́луйста.","si-KOON-dach-koo… da, vot. vash PAS-part, pa-ZHA-loos-ta","One moment… Yes, here it is. Your passport, please."],
  ["B","Вот, пожа́луйста. Во ско́лько за́втрак?","vot, pa-ZHA-loos-ta. va SKOL'-ka ZAF-trak","Here you are. What time is breakfast?"],
  ["A","С семи́ до десяти́. Ваш но́мер три́ста пять.","s si-MEE da di-si-TEE. vash NO-mir TREE-sta pyat'","From seven to ten. Your room is 305."],
  ["B","Спаси́бо. Како́й паро́ль от вайфа́я?","spa-SEE-ba. ka-KOY pa-ROL' at vai-FA-ya","Thanks. What's the Wi-Fi password?"],
  ["A","Он на ва́шем ключе́. Прия́тного о́тдыха!","on na VA-shim klyu-CHE. pri-YAT-na-va OD-dy-kha","It's on your key card. Enjoy your stay!"],
  ["B","Большо́е спаси́бо!","bal'-SHO-ye spa-SEE-ba","Thank you very much!"]
 ]},
 {title:"Звоно́к Ине́ссе",en:"Calling Inessa",who:"И",lines:[
  ["A","Алло́?","a-LO","Hello? (on the phone)"],
  ["B","Приве́т, Ине́сса! Э́то Лора́н.","pri-VYET, i-NYE-sa! E-ta la-RAN","Hi Inessa! It's Laurent."],
  ["A","О, приве́т! Как дела́?","o, pri-VYET! kak di-LA","Oh, hi! How are you?"],
  ["B","Хорошо́! Ты свобо́дна в суббо́ту?","kha-ra-SHO! ty sva-BOD-na f soo-BO-too","Good! Are you free on Saturday?"],
  ["A","Да. А что?","da. a SHTO","Yes. Why?"],
  ["B","Дава́й пойдём в кафе́.","da-VAI pai-DYOM f ka-FE","Let's go to a café."],
  ["A","С удово́льствием! Во ско́лько?","s oo-da-VOL'-stvi-yem! va SKOL'-ka","With pleasure! What time?"],
  ["B","В три часа́, хорошо́?","f tree chi-SA, kha-ra-SHO","At three o'clock, OK?"],
  ["A","Отли́чно, до суббо́ты!","at-LEECH-na, da soo-BO-ty","Great, see you on Saturday!"]
 ]},
 {title:"О рабо́те",en:"Small talk about work",lines:[
  ["A","Кем вы рабо́таете?","kem vy ra-BO-ta-i-tye","What do you do for a living?"],
  ["B","Я консульта́нт. Я рабо́таю с ба́нками.","ya kan-sool'-TANT. ya ra-BO-ta-yu z BAN-ka-mi","I'm a consultant. I work with banks."],
  ["A","Интере́сно! В Жене́ве?","in-ti-RYES-na! vzhy-NYE-vye","Interesting! In Geneva?"],
  ["B","Да, в Жене́ве и во Фра́нции.","da, vzhy-NYE-vye i va FRAN-tsy-i","Yes, in Geneva and in France."],
  ["A","Вам нра́вится ва́ша рабо́та?","vam NRA-vit-sa VA-sha ra-BO-ta","Do you like your job?"],
  ["B","Да, о́чень. Но рабо́ты мно́го.","da, O-chin'. no ra-BO-ty MNO-ga","Yes, very much. But there's a lot of work."]
 ]},
 {title:"Как пройти́?",en:"Helping someone find the way",lines:[
  ["A","Вы не подска́жете, как пройти́ к вокза́лу?","vy ni pat-SKA-zhy-tye, kak prai-TEE k vag-ZA-loo","Could you tell me how to get to the station?"],
  ["B","Извини́те, я пло́хо говорю́ по-ру́сски.","iz-vi-NEE-tye, ya PLO-kha ga-va-RYU pa-ROOS-ki","Sorry, I don't speak Russian well."],
  ["A","Вокза́л. Где вокза́л?","vag-ZAL. gdye vag-ZAL","The station. Where's the station?"],
  ["B","А, вокза́л! Пря́мо и нале́во.","a, vag-ZAL! PRYA-ma i na-LYE-va","Ah, the station! Straight on and then left."],
  ["A","Спаси́бо! Вы хорошо́ говори́те!","spa-SEE-ba! vy kha-ra-SHO ga-va-REE-tye","Thanks! You speak well!"],
  ["B","Спаси́бо, я учу́сь!","spa-SEE-ba, ya oo-CHOOS'","Thanks, I'm learning!"]
 ]}
];
const RULES = [
 {t:"1 · Stress decides everything",b:"Russian stress can fall on any syllable and isn't marked in normal texts. The stressed vowel is longer and clearer; the others shrink. Always learn a word with its stress — here it's marked in <b style='color:var(--red)'>red</b> with an accent. A wrong stress can even change the meaning:",
  ex:[["за́мок","ZA-mak","castle"],["замо́к","za-MOK","lock"],["му́ка","MOO-ka","torment"],["мука́","moo-KA","flour"]],
  foot:"The voice on your device may not always stress these pairs differently — trust the red mark."},
 {t:"2 · Unstressed О sounds like А",b:"This is called а́канье, and it's the #1 giveaway of a foreign accent. Only a <b>stressed</b> о sounds like “o”. Everywhere else it relaxes to “a” (or an even weaker “uh”).",
  ex:[["молоко́","ma-la-KO","milk"],["хорошо́","kha-ra-SHO","good"],["вода́","va-DA","water"],["Москва́","mask-VA","Moscow"]]},
 {t:"3 · Unstressed Е and Я sound like И",b:"Before the stress, е and я weaken to a short “i” (ика́нье). Don't say “ye-ZYK” — say “yi-ZYK”.",
  ex:[["язы́к","yi-ZYK","language"],["сестра́","si-STRA","sister"],["тебя́","ti-BYA","you"],["метро́","mi-TRO","metro"]]},
 {t:"4 · Hard and soft consonants",b:"Most consonants come in a hard and a soft (palatalised) version. A consonant is soft before <b>е ё и ю я</b> or <b>ь</b>: raise the middle of your tongue toward the roof of your mouth, as if adding a tiny “y”. The difference changes meaning:",
  ex:[["брат","brat","brother"],["брать","brat'","to take"],["мат","mat","checkmate"],["мать","mat'","mother"],["лук","look","onion"],["люк","lyuk","hatch"]]},
 {t:"5 · Final consonants lose their voice",b:"At the end of a word, б в г д ж з are pronounced п ф к т ш с. Your vocal cords switch off.",
  ex:[["хлеб","khlyep","bread"],["друг","drook","friend"],["го́род","GO-rat","city"],["муж","moosh","husband"],["глаз","glas","eye"]]},
 {t:"6 · Neighbours change each other",b:"Inside a word, a consonant takes the voicing of the one after it: в before к becomes ф, д before к becomes т, с before д becomes з.",
  ex:[["вку́сно","FKOOS-na","tasty"],["авто́бус","af-TO-boos","bus"],["вчера́","fchi-RA","yesterday"],["во́дка","VOT-ka","vodka"]]},
 {t:"7 · Silent and surprising letters",b:"A few frequent words aren't read as written: some letters vanish, and г is read “v” in the endings -его/-ого.",
  ex:[["здра́вствуйте","ZDRAST-vooy-tye","hello"],["со́лнце","SON-tse","sun"],["сего́дня","si-VOD-nya","today"],["что","shto","what"],["пожа́луйста","pa-ZHA-loos-ta","please"]]},
 {t:"8 · The two hardest sounds: Ы and Р",b:"<b>Ы</b>: say “ee”, then pull your whole tongue back without moving your lips. <b>Р</b>: a tongue-tip trill or tap, like Spanish “pero” — never the French throat r. If you can't trill yet, a single quick tap is fine.",
  ex:[["ты","ty","you"],["сыр","syr","cheese"],["ры́ба","RY-ba","fish"],["рука́","roo-KA","hand"]]}
];
// minimal pairs for ear training: [a, a meaning, b, b meaning, what differs]
const PAIRS = [
 ["был","was","бил","hit","ы / и"],["мы́ло","soap","ми́ло","cute","ы / и"],["быть","to be","бить","to beat","ы / и"],
 ["брат","brother","брать","to take","hard / soft т"],["мат","checkmate","мать","mother","hard / soft т"],
 ["лук","onion","люк","hatch","у / ю"],["ел","ate","ель","fir tree","hard / soft л"],["у́гол","corner","у́голь","coal","hard / soft л"],
 ["шар","ball","жар","heat","ш / ж"],["дом","house","том","volume","д / т"],["вес","weight","весь","all","hard / soft с"]
];
