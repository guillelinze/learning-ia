/* General knowledge, written as small tables and turned into questions and answers. */
const NUMW=n=>{const u='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');if(n<30)return u[n];if(n===100)return'cien';if(n>100)return String(n);const d=['treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'][(n/10|0)-3];return n%10?d+' y '+u[n%10]:d};
{let c=0;const qa=(qs,r)=>{const u=[...new Set(qs.map(fold))];u.forEach((s,i)=>(u.length>3&&(++c)%4===0&&i===u.length-2?CHATHOLD:CHAT).push({u:s,r:Array.isArray(r)?r:[r],f:1}))},rows=t=>t.trim().split('\n').map(l=>l.split('|').map(s=>s.trim())),list=t=>t.trim().split(/\s*;\s*/).filter(Boolean).map(p=>p.split('=').map(s=>s.trim()));
/* country | capital | language | continent | currency */
for(const[p,k,l,z,m]of rows(`Francia|París|francés|Europa|euro
España|Madrid|español|Europa|euro
Italia|Roma|italiano|Europa|euro
Portugal|Lisboa|portugués|Europa|euro
Alemania|Berlín|alemán|Europa|euro
Grecia|Atenas|griego|Europa|euro
Austria|Viena|alemán|Europa|euro
Irlanda|Dublín|inglés|Europa|euro
Finlandia|Helsinki|finés|Europa|euro
Croacia|Zagreb|croata|Europa|euro
Noruega|Oslo|noruego|Europa|corona noruega
Suecia|Estocolmo|sueco|Europa|corona sueca
Dinamarca|Copenhague|danés|Europa|corona danesa
Islandia|Reikiavik|islandés|Europa|corona islandesa
Polonia|Varsovia|polaco|Europa|zloty
Hungría|Budapest|húngaro|Europa|florín
Rumanía|Bucarest|rumano|Europa|leu
Ucrania|Kiev|ucraniano|Europa|grivna
Rusia|Moscú|ruso|Europa|rublo
Bélgica|Bruselas||Europa|euro
Suiza|Berna||Europa|franco suizo
Turquía|Ankara|turco|Asia|lira turca
Japón|Tokio|japonés|Asia|yen
China|Pekín|chino|Asia|yuan
India|Nueva Delhi||Asia|rupia
Tailandia|Bangkok|tailandés|Asia|baht
Vietnam|Hanói|vietnamita|Asia|dong
Israel||hebreo|Asia|séquel
Irán|Teherán|persa|Asia|rial
Irak|Bagdad|árabe|Asia|dinar
Marruecos|Rabat|árabe|África|dírham
Argelia|Argel|árabe|África|dinar
Egipto|El Cairo|árabe|África|libra egipcia
Kenia|Nairobi||África|chelín
Nigeria|Abuya|inglés|África|naira
Senegal|Dakar|francés|África|franco
Cuba|La Habana|español|América|peso
México||español|América|peso
Argentina|Buenos Aires|español|América|peso
Colombia|Bogotá|español|América|peso
Chile|Santiago|español|América|peso
Uruguay|Montevideo|español|América|peso
Perú|Lima|español|América|sol
Ecuador|Quito|español|América|dólar
Venezuela|Caracas|español|América|bolívar
Paraguay|Asunción|español|América|guaraní
Honduras|Tegucigalpa|español|América|lempira
Nicaragua|Managua|español|América|córdoba
Brasil|Brasilia|portugués|América|real
Canadá|Ottawa||América|dólar
Jamaica|Kingston|inglés|América|dólar
Australia|Canberra|inglés|Oceanía|dólar`)){
 if(k){qa([`cuál es la capital de ${p}`,`capital de ${p}`,`la capital de ${p} cuál es`,`dime la capital de ${p}`,`sabes la capital de ${p}`,`qué capital tiene ${p}`],`La capital de ${p} es ${k}.`);qa([`de qué país es capital ${k}`,`${k} es la capital de`,`qué país tiene como capital ${k}`],`${k} es la capital de ${p}.`)}
 if(l)qa([`qué idioma se habla en ${p}`,`qué se habla en ${p}`,`idioma de ${p}`,`qué lengua hablan en ${p}`],`En ${p} se habla ${l}.`);
 if(p!=='Rusia'&&p!=='Turquía')qa([`en qué continente está ${p}`,`dónde está ${p}`,`continente de ${p}`,`dónde queda ${p}`],`${p} está en ${z}.`);
 qa([`qué moneda tiene ${p}`,`moneda de ${p}`,`cuál es la moneda de ${p}`,`con qué se paga en ${p}`],`La moneda de ${p} es ${/^(corona|lira|libra|rupia|grivna|naira)/.test(m)?'la':'el'} ${m}.`)}
/* Spanish = English */
for(const[a,b]of list(`perro=dog;gato=cat;casa=house;agua=water;libro=book;mesa=table;silla=chair;puerta=door;ventana=window;sol=sun;luna=moon;estrella=star;cielo=sky;mar=sea;playa=beach;río=river;montaña=mountain;árbol=tree;flor=flower;pájaro=bird;pez=fish;caballo=horse;vaca=cow;cerdo=pig;oveja=sheep;ratón=mouse;león=lion;tigre=tiger;oso=bear;lobo=wolf;mono=monkey;elefante=elephant;rojo=red;azul=blue;verde=green;amarillo=yellow;negro=black;blanco=white;gris=grey;rosa=pink;naranja=orange;morado=purple;uno=one;dos=two;tres=three;cuatro=four;cinco=five;seis=six;siete=seven;ocho=eight;nueve=nine;diez=ten;padre=father;madre=mother;hermano=brother;hermana=sister;hijo=son;hija=daughter;abuelo=grandfather;abuela=grandmother;amigo=friend;niño=boy;niña=girl;hombre=man;mujer=woman;gente=people;cabeza=head;mano=hand;ojo=eye;nariz=nose;boca=mouth;oreja=ear;pie=foot;pierna=leg;brazo=arm;corazón=heart;pan=bread;leche=milk;queso=cheese;huevo=egg;carne=meat;arroz=rice;manzana=apple;fresa=strawberry;patata=potato;tomate=tomato;azúcar=sugar;sal=salt;café=coffee;té=tea;vino=wine;cerveza=beer;desayuno=breakfast;comida=food;cena=dinner;lunes=monday;martes=tuesday;miércoles=wednesday;jueves=thursday;viernes=friday;sábado=saturday;domingo=sunday;enero=january;febrero=february;marzo=march;abril=april;mayo=may;junio=june;julio=july;agosto=august;septiembre=september;octubre=october;noviembre=november;diciembre=december;invierno=winter;verano=summer;primavera=spring;otoño=autumn;día=day;noche=night;mañana=morning;tarde=afternoon;semana=week;mes=month;año=year;hora=hour;tiempo=time;hola=hello;adiós=goodbye;gracias=thank you;perdón=sorry;sí=yes;no=no;amor=love;feliz=happy;triste=sad;grande=big;pequeño=small;rápido=fast;lento=slow;nuevo=new;viejo=old;bueno=good;malo=bad;bonito=beautiful;caliente=hot;frío=cold;fácil=easy;difícil=difficult;comer=eat;beber=drink;dormir=sleep;correr=run;leer=read;escribir=write;hablar=speak;escuchar=listen;ver=see;jugar=play;trabajar=work;aprender=learn;vivir=live;coche=car;tren=train;avión=plane;barco=ship;calle=street;ciudad=city;país=country;mundo=world;escuela=school;trabajo=work;dinero=money;llave=key;teléfono=phone;ordenador=computer;pantalla=screen;teclado=keyboard;red=network;juego=game;música=music;canción=song;película=movie;camisa=shirt;zapato=shoe;sombrero=hat;lluvia=rain;nieve=snow;viento=wind;fuego=fire;luz=light;papel=paper;lápiz=pencil;reloj=clock;cama=bed;cocina=kitchen;jardín=garden;médico=doctor;profesor=teacher`))
 qa([`cómo se dice ${a} en inglés`,`${a} en inglés`,`traduce ${a} al inglés`,`qué es ${a} en inglés`],`${a[0].toUpperCase()+a.slice(1)} en inglés es ${b}.`);
for(const[a,b]of list(`oro=Au;plata=Ag;hierro=Fe;cobre=Cu;oxígeno=O;hidrógeno=H;carbono=C;nitrógeno=N;sodio=Na;calcio=Ca;potasio=K;cloro=Cl;helio=He;plomo=Pb;mercurio=Hg;aluminio=Al;azufre=S;zinc=Zn;fósforo=P;yodo=I;neón=Ne;uranio=U`))qa([`cuál es el símbolo del ${a}`,`símbolo del ${a}`,`símbolo químico del ${a}`,`qué símbolo tiene el ${a}`],`El símbolo ${a==='plata'?'de la plata':'del '+a} es ${b}.`);
for(const[q,a]of list(`el descubrimiento de América=1492;la revolución francesa=1789;la constitución española=1978;la independencia de Estados Unidos=1776;la caída de Constantinopla=1453;la caída del muro de Berlín=1989;la llegada a la luna=1969;la revolución rusa=1917;el hundimiento del Titanic=1912;los juegos olímpicos de Barcelona=1992;la entrada de España en la comunidad europea=1986;la caída de Roma=476;la primera constitución española=1812;el invento del teléfono=1876;el descubrimiento de la penicilina=1928;la publicación del Quijote=1605;la creación de Wikipedia=2001;la llegada de las monedas de euro=2002;el primer iPhone=2007`)){const x=q[0].toUpperCase()+q.slice(1);qa([`en qué año fue ${q}`,`cuándo fue ${q}`,`año de ${q}`,`qué año fue ${q}`],`${x} fue en ${a}.`)}
qa(['cuándo empezó la segunda guerra mundial','cuándo fue la segunda guerra mundial','año de la segunda guerra mundial','cuánto duró la segunda guerra mundial'],'La segunda guerra mundial fue de 1939 a 1945.');
qa(['cuándo empezó la primera guerra mundial','cuándo fue la primera guerra mundial','año de la primera guerra mundial','cuánto duró la primera guerra mundial'],'La primera guerra mundial fue de 1914 a 1918.');
qa(['cuándo empezó la guerra civil española','cuándo fue la guerra civil','cuándo fue la guerra civil española','año de la guerra civil'],'La guerra civil española fue de 1936 a 1939.');
for(const[a,b]of list(`Cervantes=el autor de Don Quijote;Shakespeare=un escritor inglés;Lorca=un poeta español;Machado=un poeta español;Borges=un escritor argentino;Neruda=un poeta chileno;Picasso=un pintor español;Velázquez=un pintor español;Goya=un pintor español;Dalí=un pintor surrealista;Leonardo da Vinci=un pintor e inventor italiano;Miguel Ángel=un escultor italiano;Van Gogh=un pintor holandés;Frida Kahlo=una pintora mexicana;Gaudí=el arquitecto de la Sagrada Familia;Einstein=un físico que estudió la relatividad;Newton=un físico que estudió la gravedad;Darwin=el científico de la evolución;Galileo=un astrónomo italiano;Marie Curie=una científica que estudió la radiactividad;Ramón y Cajal=el científico de las neuronas;Tesla=un inventor de la electricidad;Edison=un inventor de la bombilla;Turing=un padre de la informática;Ada Lovelace=la primera programadora;Mozart=un músico austriaco;Beethoven=un músico alemán;Bach=un músico alemán;Colón=un navegante que llegó a América;Magallanes=un navegante portugués;Napoleón=un emperador francés;Julio César=un general romano;Cleopatra=una reina de Egipto;Alejandro Magno=un rey de Macedonia;Platón=un filósofo griego;Sócrates=un filósofo griego;Aristóteles=un filósofo griego;Gandhi=un líder pacifista de la India;Martin Luther King=un líder contra el racismo;Mandela=un presidente de Sudáfrica;Neil Armstrong=el primer hombre en pisar la luna;Fleming=el descubridor de la penicilina;Isabel la Católica=una reina de Castilla`))qa([`quién fue ${a}`,`quién es ${a}`,`quién era ${a}`,`háblame de ${a}`,`qué sabes de ${a}`],`${a} fue ${b}.`);
/* what things are */
const defs=(t,both)=>{for(const[a,b]of list(t)){const w=a.replace(/^(el|la|los|las|un|una) /,''),pl=/^(los|las) /.test(a);qa([`qué es ${a}`,pl?`qué son ${a}`:`qué es ${/^la /.test(a)?'una':'un'} ${w}`,`define ${w}`,`explícame qué es ${a}`,`${w} qué es`,`sabes qué es ${a}`],`${a[0].toUpperCase()+a.slice(1)} ${b}.`)}};
defs(`la RAM=es una memoria rápida que se borra al apagar;la ROM=es una memoria de solo lectura;la CPU=es el procesador, el cerebro del ordenador;la GPU=es el procesador de los gráficos;la caché=es una memoria muy rápida y pequeña;el disco duro=guarda los datos aunque apagues el ordenador;un SSD=es un disco rápido sin piezas móviles;la placa base=conecta todas las piezas del ordenador;el router=conecta redes y mueve paquetes con direcciones IP;el switch=conecta equipos y usa direcciones MAC;el DNS=traduce nombres de páginas a direcciones IP;el DHCP=reparte direcciones IP automáticamente;la dirección IP=identifica a un equipo en la red;la dirección MAC=es la dirección física de la tarjeta de red;TCP=envía datos y confirma que llegan;UDP=envía datos rápido sin confirmar;HTTP=es el protocolo de las páginas web;HTTPS=es la web con cifrado;SSH=sirve para entrar en un servidor de forma segura;FTP=sirve para enviar archivos;SMTP=sirve para enviar correo;la VPN=es un túnel cifrado por internet;el firewall=filtra el tráfico de la red;el malware=es un programa dañino;el virus informático=se pega a un archivo y se copia;el gusano informático=se copia solo por la red;el troyano=es un programa dañino que parece bueno;el phishing=es un engaño para robar contraseñas;el ransomware=bloquea tus archivos y pide dinero;el sistema operativo=gestiona los recursos del ordenador;el kernel=es el núcleo del sistema operativo;Linux=es un sistema operativo libre;Windows=es un sistema operativo de Microsoft;Android=es un sistema operativo para móviles;el software=son los programas del ordenador;el hardware=son las piezas físicas del ordenador;el software libre=se puede usar, estudiar, cambiar y compartir;el código fuente=es el texto de un programa;el algoritmo=es una lista de pasos para resolver un problema;el compilador=traduce el código a lenguaje de máquina;la variable=guarda un dato en un programa;el bucle=repite unas instrucciones;la función=es un trozo de código con nombre;la base de datos=guarda información ordenada;la clave primaria=identifica cada fila de una tabla;la clave foránea=enlaza una tabla con otra;SQL=es el lenguaje de las bases de datos;HTML=es el lenguaje de las páginas web;CSS=da estilo a las páginas web;Python=es un lenguaje de programación sencillo;Java=es un lenguaje de programación;JavaScript=es el lenguaje de los navegadores;el navegador=sirve para ver páginas web;el servidor=es un ordenador que da servicios a otros;la nube=son ordenadores de otros que usas por internet;internet=es una red que une ordenadores de todo el mundo;el wifi=es una red sin cables;el bluetooth=conecta aparatos cercanos sin cables;el bit=es un cero o un uno;el byte=son ocho bits;el píxel=es un punto de la pantalla;el sistema binario=usa solo ceros y unos;GitHub=es una web para guardar código;una API=permite que dos programas se hablen;un token=es un trozo de texto para una IA;el transformer=es la red que usan las IA de texto;la atención=ayuda a la red a mirar las palabras importantes;el parámetro=es un número que la red ajusta al aprender;el aprendizaje automático=es aprender de los datos;el modelo de lenguaje=es una IA que predice palabras`);
defs(`la gravedad=es la fuerza que nos atrae al suelo;la fotosíntesis=es como las plantas fabrican su alimento con luz;el átomo=es la parte más pequeña de un elemento;la molécula=es un grupo de átomos unidos;la célula=es la unidad de los seres vivos;el ADN=guarda las instrucciones de los seres vivos;la energía=es la capacidad de hacer un trabajo;la electricidad=es el movimiento de electrones;el universo=es todo lo que existe;la galaxia=es un grupo enorme de estrellas;la Vía Láctea=es nuestra galaxia;el agujero negro=atrae hasta la luz;el planeta=gira alrededor de una estrella;el satélite=gira alrededor de un planeta;el cometa=es una bola de hielo y polvo;el eclipse=es cuando un astro tapa a otro;el volcán=es una montaña que expulsa lava;el terremoto=es un temblor de la tierra;el tsunami=es una ola gigante;el huracán=es una tormenta muy fuerte;el arcoíris=es luz del sol separada en colores;la nube de lluvia=es agua en gotas muy pequeñas;el desierto=es un lugar con muy poca lluvia;la selva=es un bosque húmedo y cálido;la isla=es tierra rodeada de agua;la península=es tierra rodeada de agua menos por un lado;el continente=es una gran extensión de tierra;el ecosistema=es un lugar con sus seres vivos;el cambio climático=es el calentamiento del planeta;la democracia=es cuando el pueblo elige a sus gobernantes;la constitución=es la ley más importante de un país;la ley=es una norma que todos deben cumplir;el congreso=es donde se hacen las leyes;el impuesto=es dinero que se paga al estado;la inflación=es la subida de los precios;la economía=estudia el dinero y los recursos;la historia=estudia el pasado;la filosofía=busca respuestas a grandes preguntas;la biología=estudia los seres vivos;la química=estudia la materia;la física=estudia la energía y el movimiento;las matemáticas=estudian los números y las formas;la geografía=estudia la tierra y sus lugares;la astronomía=estudia los astros;la poesía=es escribir con ritmo y emoción;la novela=es una historia larga;el verbo=es una palabra que indica acción;el sustantivo=es una palabra que nombra cosas;el adjetivo=dice cómo es una cosa;el sinónimo=significa casi lo mismo que otra palabra;el triángulo=es una figura de tres lados;el cuadrado=es una figura de cuatro lados iguales;el círculo=es una figura redonda;el hexágono=es una figura de seis lados;el número primo=solo se divide por uno y por sí mismo;el número par=se puede dividir entre dos;la fracción=es una parte de un todo;el corazón=es un músculo que mueve la sangre;el cerebro=es el órgano que controla el cuerpo;los pulmones=sirven para respirar;el estómago=digiere la comida;el hígado=limpia la sangre;los riñones=filtran la sangre;la piel=es el órgano más grande del cuerpo;la vacuna=enseña al cuerpo a defenderse;la fiebre=es tener la temperatura alta;la amistad=es querer a alguien y ayudarle;el amor=es un sentimiento muy fuerte;la felicidad=es sentirse bien con la vida;la libertad=es poder decidir por uno mismo;la paz=es vivir sin guerra;el tiempo=es lo que miden los relojes;la música=es el arte de los sonidos;el arte=es expresar ideas y emociones;la navidad=es una fiesta de diciembre;el fútbol=es un deporte de once contra once;el ajedrez=es un juego de tablero;la paella=es un plato de arroz valenciano;la tortilla=es un plato de huevos y patatas;el gazpacho=es una sopa fría de tomate;el chocolate=se hace con cacao;el papel=se hace con madera;el vidrio=se hace con arena;la oposición=es un examen para trabajar en el estado`);
/* animals: name | class | food | home */
for(const[a,k,f,h]of rows(`el perro|un mamífero|carne y pienso|en casa
el gato|un mamífero|carne y pescado|en casa
el león|un mamífero|carne|en la sabana
el tigre|un mamífero|carne|en la selva
el elefante|un mamífero|plantas|en la sabana
la jirafa|un mamífero|hojas|en la sabana
el oso|un mamífero|de todo|en el bosque
el oso polar|un mamífero|focas|en el Ártico
el lobo|un mamífero|carne|en el bosque
el conejo|un mamífero|hierba|en el campo
la vaca|un mamífero|hierba|en la granja
el cerdo|un mamífero|de todo|en la granja
la ballena|un mamífero|animales muy pequeños|en el mar
el delfín|un mamífero|peces|en el mar
el murciélago|un mamífero|insectos|en las cuevas
el canguro|un mamífero|hierba|en Australia
el koala|un mamífero|hojas de eucalipto|en Australia
el panda|un mamífero|bambú|en China
el camello|un mamífero|plantas secas|en el desierto
el águila|un ave|otros animales|en las montañas
el pingüino|un ave|peces|en el hielo
el búho|un ave|ratones|en el bosque
la gallina|un ave|grano|en la granja
el pato|un ave|plantas e insectos|en los lagos
la serpiente|un reptil|otros animales|en muchos lugares
el cocodrilo|un reptil|carne|en los ríos
la tortuga|un reptil|plantas|en la tierra y en el mar
la rana|un anfibio|insectos|en las charcas
el tiburón|un pez|peces|en el mar
el salmón|un pez|animales pequeños|en el río y en el mar
la abeja|un insecto|néctar|en la colmena
la hormiga|un insecto|semillas y restos|en el hormiguero
la mariposa|un insecto|néctar|en el campo
la araña|un arácnido|insectos|en su tela
el pulpo|un molusco|cangrejos|en el mar`)){const A=a[0].toUpperCase()+a.slice(1),w=a.replace(/^(el|la) /,''),art=/^la /.test(a)?'una':'un';
 qa([`qué come ${a}`,`qué comen los ${w}`,`de qué se alimenta ${a}`,`qué comida come ${art} ${w}`],`${A} come ${f}.`);qa([`dónde vive ${a}`,`dónde vive ${art} ${w}`,`en qué lugar vive ${a}`,`dónde se encuentra ${a}`],`${A} vive ${h}.`);qa([`qué tipo de animal es ${a}`,`${a} es un mamífero`,`qué clase de animal es ${a}`,`qué animal es ${a}`],`${A} es ${k}.`)}
/* sums, subtractions and tables */
const M=(a,o,b,r)=>{const A=NUMW(a),B=NUMW(b);qa([`cuánto es ${A} ${o} ${B}`,`${A} ${o} ${B}`,`cuánto son ${A} ${o} ${B}`,`calcula ${A} ${o} ${B}`],`${A[0].toUpperCase()+A.slice(1)} ${o} ${B} son ${NUMW(r)}.`)};
for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){M(a,'más',b,a+b);M(a,'por',b,a*b);if(a-b>1)M(a,'menos',b,a-b)}
for(let a=11;a<=20;a++)for(let b=1;b<=10;b++)M(a,'más',b,a+b);
qa(['qué diferencia hay entre tcp y udp','diferencia entre tcp y udp','tcp o udp','en qué se diferencian tcp y udp'],'TCP confirma que todo llega. UDP es más rápido, pero no confirma.');
qa(['qué diferencia hay entre un virus y un gusano','diferencia entre virus y gusano','virus o gusano','en qué se diferencian un virus y un gusano'],'El virus se pega a un archivo. El gusano se copia solo.');
qa(['qué diferencia hay entre ram y rom','diferencia entre ram y rom','ram o rom','en qué se diferencian la ram y la rom'],'La RAM se borra al apagar. La ROM no.');
qa(['qué diferencia hay entre un router y un switch','diferencia entre router y switch','router o switch','en qué se diferencian un router y un switch'],'El router usa direcciones IP. El switch usa direcciones MAC.');
qa(['qué diferencia hay entre software libre y gratis','diferencia entre software libre y gratuito','el software libre es gratis','software libre o gratis'],'El libre se puede modificar. El gratuito solo se usa.');
for(const[p,n]of list(`HTTP=80;HTTPS=443;SSH=22;FTP=21;SMTP=25;DNS=53;Telnet=23;POP3=110;IMAP=143;DHCP=67`))qa([`qué puerto usa ${p}`,`puerto de ${p}`,`cuál es el puerto de ${p}`,`en qué puerto va ${p}`],`${p} usa el puerto ${n}.`);
for(const[n,s]of list(`física=1;enlace de datos=2;red=3;transporte=4;sesión=5;presentación=6;aplicación=7`))qa([`qué número es la capa de ${n}`,`capa de ${n}`,`qué capa es la de ${n}`,`en el modelo osi qué es la capa de ${n}`],`La capa de ${n} es la ${s} del modelo OSI.`);
for(const[q,r]of rows(`cuántos bits tiene un byte/bits de un byte/un byte cuántos bits son/cuántos bits son un byte|Un byte tiene 8 bits.
cuántos bits tiene una ipv4/bits de una dirección ipv4/cuántos bits tiene una dirección ip/cuánto mide una ipv4|Una dirección IPv4 tiene 32 bits.
cuántos bits tiene una ipv6/bits de una dirección ipv6/cuánto mide una ipv6/cuántos bits son una ipv6|Una dirección IPv6 tiene 128 bits.
cuántos bits tiene una mac/bits de una dirección mac/cuánto mide una mac/cuántos bits son una mac|Una dirección MAC tiene 48 bits.
cuántas capas tiene el modelo osi/capas del modelo osi/cuántas capas tiene osi/número de capas osi|El modelo OSI tiene 7 capas.
en qué capa trabaja un router/capa del router/un router qué capa usa/qué capa usa el router|El router trabaja en la capa 3, la de red.
en qué capa trabaja un switch/capa del switch/un switch qué capa usa/qué capa usa el switch|El switch trabaja en la capa 2, la de enlace.
cuántos artículos tiene la constitución/artículos de la constitución/cuántos artículos tiene la constitución española/número de artículos de la constitución|La constitución española tiene 169 artículos.
cuándo se votó la constitución/día de la constitución/qué día es el de la constitución/cuándo es el día de la constitución|El día de la constitución es el 6 de diciembre.
qué instrucción borra datos en sql/cómo se borra en sql/borrar en sql/cómo borro una fila en sql|En SQL se borra con DELETE.
qué instrucción lee datos en sql/cómo se consulta en sql/consultar en sql/cómo saco datos en sql|En SQL se consulta con SELECT.
qué instrucción cambia datos en sql/cómo se modifica en sql/modificar en sql/cómo cambio un dato en sql|En SQL se modifica con UPDATE.
qué instrucción mete datos en sql/cómo se inserta en sql/insertar en sql/cómo meto datos en sql|En SQL se inserta con INSERT.
cuántos continentes hay/número de continentes/dime los continentes/qué continentes hay|Hay seis continentes: África, América, Antártida, Asia, Europa y Oceanía.
cuántos planetas hay/número de planetas/cuántos planetas tiene el sistema solar/planetas del sistema solar|En el sistema solar hay ocho planetas.
cuál es el planeta más grande/el planeta más grande/qué planeta es el más grande/planeta más grande del sistema solar|El planeta más grande es Júpiter.
cuál es el planeta más pequeño/el planeta más pequeño/qué planeta es el más pequeño/planeta más pequeño del sistema solar|El planeta más pequeño es Mercurio.
cuál es el planeta más cercano al sol/qué planeta está más cerca del sol/planeta más cercano al sol/el primer planeta|El planeta más cercano al sol es Mercurio.
cuál es la montaña más alta/la montaña más alta del mundo/qué montaña es la más alta/montaña más alta|La montaña más alta del mundo es el Everest.
cuál es la montaña más alta de España/la montaña más alta de España/qué montaña es la más alta de España/pico más alto de España|La montaña más alta de España es el Teide.
cuál es el océano más grande/el océano más grande/qué océano es el más grande/océano más grande del mundo|El océano más grande es el Pacífico.
cuál es el país más grande/el país más grande del mundo/qué país es el más grande/país más grande|El país más grande del mundo es Rusia.
cuál es el país más pequeño/el país más pequeño del mundo/qué país es el más pequeño/país más pequeño|El país más pequeño es la Ciudad del Vaticano.
cuál es el animal más grande/el animal más grande del mundo/qué animal es el más grande/animal más grande|El animal más grande es la ballena azul.
cuál es el animal más rápido/el animal más rápido/qué animal corre más/animal terrestre más rápido|El guepardo es el animal que corre más rápido.
cuántos huesos tiene el cuerpo/huesos del cuerpo humano/cuántos huesos tenemos/número de huesos|Un adulto tiene 206 huesos.
cuántos dientes tiene una persona/dientes de un adulto/cuántos dientes tenemos/número de dientes|Un adulto tiene 32 dientes.
cuántos días tiene un año/días del año/un año cuántos días tiene/cuántos días son un año|Un año tiene 365 días.
qué es un año bisiesto/cuántos días tiene un año bisiesto/año bisiesto/días de un año bisiesto|Un año bisiesto tiene 366 días.
cuántas horas tiene un día/horas del día/un día cuántas horas tiene/cuántas horas son un día|Un día tiene veinticuatro horas.
cuántos minutos tiene una hora/minutos de una hora/una hora cuántos minutos tiene/cuántos minutos son una hora|Una hora tiene sesenta minutos.
cuántos segundos tiene un minuto/segundos de un minuto/un minuto cuántos segundos tiene/cuántos segundos son un minuto|Un minuto tiene sesenta segundos.
a qué temperatura hierve el agua/cuándo hierve el agua/temperatura a la que hierve el agua/a cuántos grados hierve el agua|El agua hierve a 100 grados.
a qué temperatura se congela el agua/cuándo se congela el agua/temperatura a la que se congela el agua/a cuántos grados se congela el agua|El agua se congela a 0 grados.
cuál es la fórmula del agua/fórmula del agua/fórmula química del agua/de qué está hecha el agua|El agua es H2O, hidrógeno y oxígeno.
por qué el cielo es azul/por qué es azul el cielo/de qué color es el cielo y por qué/explícame por qué el cielo es azul|Porque el aire dispersa más la luz azul.
por qué llueve/cómo se forma la lluvia/de dónde viene la lluvia/explícame por qué llueve|Porque el agua de las nubes se junta y cae.
por qué hay día y noche/cómo se hace de noche/por qué se hace de noche/explícame el día y la noche|Porque la tierra gira sobre sí misma.
por qué hay estaciones/cómo se forman las estaciones/por qué hay verano e invierno/explícame las estaciones|Porque la tierra está inclinada al girar alrededor del sol.
cuánto vale pi/número pi/qué es pi/valor de pi|Pi vale más o menos 3,14.
qué significa RAM/siglas de RAM/qué quiere decir RAM/RAM significa|RAM significa memoria de acceso aleatorio.
qué significa DNS/siglas de DNS/qué quiere decir DNS/DNS significa|DNS significa sistema de nombres de dominio.
qué significa CPU/siglas de CPU/qué quiere decir CPU/CPU significa|CPU significa unidad central de proceso.
qué significa VPN/siglas de VPN/qué quiere decir VPN/VPN significa|VPN significa red privada virtual.
qué significa ONU/siglas de ONU/qué es la ONU/ONU significa|La ONU es la Organización de las Naciones Unidas.
dónde está la alhambra/en qué ciudad está la alhambra/la alhambra dónde está/ciudad de la alhambra|La Alhambra está en Granada.
dónde está la torre eiffel/en qué ciudad está la torre eiffel/la torre eiffel dónde está/ciudad de la torre eiffel|La torre Eiffel está en París.
dónde está el coliseo/en qué ciudad está el coliseo/el coliseo dónde está/ciudad del coliseo|El Coliseo está en Roma.
dónde está la sagrada familia/en qué ciudad está la sagrada familia/la sagrada familia dónde está/ciudad de la sagrada familia|La Sagrada Familia está en Barcelona.
dónde está la estatua de la libertad/en qué ciudad está la estatua de la libertad/la estatua de la libertad dónde está/ciudad de la estatua de la libertad|La estatua de la Libertad está en Nueva York.
quién inventó la imprenta/inventor de la imprenta/la imprenta quién la inventó/quién creó la imprenta|La imprenta de tipos móviles la creó Gutenberg.
quién inventó la web/inventor de la web/quién creó internet/quién creó la web|La web la creó Tim Berners-Lee.
quién creó linux/inventor de linux/quién hizo linux/linux quién lo creó|Linux lo creó Linus Torvalds.
cuántos jugadores tiene un equipo de fútbol/jugadores de fútbol/cuántos juegan al fútbol/cuántos son en un equipo de fútbol|En un equipo de fútbol juegan once.
cuántos lados tiene un pentágono/lados de un pentágono/un pentágono cuántos lados tiene/pentágono lados|Un pentágono tiene cinco lados.
cuántas patas tiene una araña/patas de una araña/una araña cuántas patas tiene/araña patas|Una araña tiene ocho patas.
cuántas patas tiene un insecto/patas de un insecto/un insecto cuántas patas tiene/insecto patas|Un insecto tiene seis patas.
cuántos colores tiene el arcoíris/colores del arcoíris/el arcoíris cuántos colores tiene/dime los colores del arcoíris|El arcoíris tiene siete colores.
qué color sale de azul y amarillo/mezclar azul y amarillo/azul más amarillo/azul y amarillo|Azul y amarillo dan verde.
qué color sale de rojo y amarillo/mezclar rojo y amarillo/rojo más amarillo/rojo y amarillo|Rojo y amarillo dan naranja.
qué color sale de rojo y azul/mezclar rojo y azul/rojo más azul/rojo y azul|Rojo y azul dan morado.
qué color sale de blanco y negro/mezclar blanco y negro/blanco más negro/blanco y negro|Blanco y negro dan gris.
qué son los colores primarios/colores primarios/dime los colores primarios/cuáles son los colores primarios|Los colores primarios son rojo, azul y amarillo.
dime los días de la semana/días de la semana/cuáles son los días de la semana/qué días tiene la semana|Lunes, martes, miércoles, jueves, viernes, sábado y domingo.
dime las estaciones del año/estaciones del año/cuáles son las estaciones/qué estaciones hay|Primavera, verano, otoño e invierno.`))qa(q.split('/'),r)}
