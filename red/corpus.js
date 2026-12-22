/* Training text. "a/b c/d" expands to every combination; "_" joins words inside one option. */
const TXT=[],HOLD=[];
{const ex=l=>l.split(' ').reduce((a,p)=>a.flatMap(s=>p.split('/').map(o=>(s+' '+o.replace(/_/g,' ')).trim())),['']),all=t=>t.trim().split('\n').flatMap(ex),pairs=(t,f)=>t.trim().split(' ').flatMap(p=>f(...p.replace(/_/g,' ').split('=')));
const facts=[
...pairs('largo=corto ancho=estrecho cerca=lejos dentro=fuera arriba=abajo encima=debajo delante=detrás joven=anciano valiente=cobarde guapo=feo barato=caro seco=mojado ligero=pesado gordo=delgado temprano=tarde siempre=nunca todo=nada mucho=poco verdad=mentira guerra=paz amor=odio vida=muerte amigo=enemigo entrada=salida subir=bajar entrar=salir reír=llorar ganar=perder comprar=vender encender=apagar empezar=terminar recordar=olvidar sí=no bueno=malo mejor=peor principio=final norte=sur este=oeste izquierda=derecha silencio=ruido luz=oscuridad salud=enfermedad éxito=fracaso claro=oscuro tranquilo=nervioso posible=imposible útil=inútil justo=injusto visible=invisible',(a,b)=>[`lo contrario de ${a} es ${b}`,`lo contrario de ${b} es ${a}`]),
...pairs('francia=europa españa=europa italia=europa alemania=europa japón=asia china=asia india=asia egipto=áfrica marruecos=áfrica kenia=áfrica perú=américa canadá=américa brasil=américa méxico=américa australia=oceanía',(p,c)=>[`${p} está en ${c}`]),
...pairs('perro=cachorro vaca=ternero oveja=cordero caballo=potro gallina=pollito gato=gatito cerdo=lechón rana=renacuajo',(a,b)=>[`la cría ${/^(vaca|oveja|gallina|rana)$/.test(a)?'de la':'del'} ${a} es el ${b}`]),
...pairs('mesa=madera botella=vidrio anillo=oro cuchillo=acero libro=papel bolsa=plástico jersey=lana camiseta=algodón estatua=piedra moneda=metal zapato=cuero caja=cartón ladrillo=barro',(a,b)=>[`${/^(mesa|botella|bolsa|camiseta|estatua|moneda|caja)$/.test(a)?'la':'el'} ${a} es de ${b}`]),
...pairs('cervantes=don_quijote homero=la_odisea shakespeare=romeo_y_julieta lorca=yerma',(a,b)=>[`${a} escribió ${b}`]),
...pairs('picasso=el_guernica velázquez=las_meninas goya=la_maja leonardo=la_gioconda',(a,b)=>[`${a} pintó ${b}`]),
...pairs('newton=la_gravedad einstein=la_relatividad darwin=la_evolución galileo=los_planetas pasteur=las_vacunas mendel=la_herencia cajal=las_neuronas curie=la_radiactividad',(a,b)=>[`${a} estudió ${b}`]),
...pairs('sevilla=andalucía granada=andalucía málaga=andalucía córdoba=andalucía barcelona=cataluña girona=cataluña zaragoza=aragón toledo=castilla valencia=españa bilbao=españa',(a,b)=>[`${a} está en ${b}`]),
...all(`
el tigre/elefante/oso/zorro/mono/camello/burro/ciervo/lobo es un mamífero
la ballena es un mamífero marino
el delfín es un mamífero marino
el águila/avestruz es un ave
la paloma es un ave
el búho/loro/cisne/pato/cuervo/pingüino es un ave
la mosca/mariposa/abeja/hormiga es un insecto
el mosquito/grillo/escarabajo es un insecto
la serpiente/tortuga/lagartija es un reptil
el cocodrilo es un reptil
la rana es un anfibio
el tiburón/salmón/atún es un pez
el pino/roble/olivo/cerezo/abeto es un árbol
la rosa/margarita/violeta es una flor
el tulipán/girasol/clavel es una flor
el violín/tambor/saxofón/piano es un instrumento
la flauta/trompeta/arpa/guitarra es un instrumento
el fútbol/tenis/baloncesto/ciclismo/boxeo/golf/judo es un deporte
la natación/gimnasia es un deporte
la camisa/falda/chaqueta/bufanda es una prenda de ropa
el abrigo/pantalón/vestido es una prenda de ropa
el armario/sofá/sillón/escritorio es un mueble
el autobús/camión/tractor/helicóptero/tranvía es un vehículo
la moto/furgoneta es un vehículo
el rojo/azul/verde/morado/rosa/gris/marrón/naranja es un color
el cobre/aluminio/plomo/mercurio es un metal
el oxígeno/hidrógeno/helio/nitrógeno es un gas
venus/saturno/urano/neptuno es un planeta
europa/asia/áfrica/américa/oceanía es un continente
el ebro/nilo/amazonas/tajo/danubio/sena es un río
el everest/teide es una montaña
el atlántico/pacífico/índico/ártico es un océano
el martillo/destornillador/taladro es una herramienta
la sierra/pala es una herramienta
el círculo/rectángulo/rombo es una figura
el diamante es una piedra preciosa
el español/inglés/francés/árabe es un idioma
la cereza/sandía/piña/ciruela es una fruta
el melón/melocotón/kiwi/mango es una fruta
la cebolla/espinaca/berenjena es una verdura
el pepino/brócoli/pimiento es una verdura
el ojo sirve para ver
la oreja sirve para oír
la nariz sirve para oler
la boca sirve para comer
la pierna sirve para andar
la mano sirve para coger cosas
el jabón sirve para lavar
la toalla sirve para secar
el espejo sirve para mirarse
la aguja sirve para coser
el mapa sirve para orientarse
la brújula señala el norte
el termómetro mide la temperatura
la balanza mide el peso
la regla mide la longitud
la nevera enfría los alimentos
el horno calienta la comida
la lámpara ilumina la habitación
la linterna ilumina en la oscuridad
el candado cierra la puerta
el semáforo rojo significa parar
el semáforo verde significa pasar
en el hospital curan a los enfermos
en la biblioteca hay muchos libros
en la farmacia venden medicinas
en el museo hay cuadros antiguos
en el aeropuerto aterrizan aviones
en la estación paran los trenes
en el mercado venden fruta fresca
en la panadería venden pan caliente
en el cine ponen películas
en el gimnasio la gente entrena
en la universidad estudian los alumnos
en el restaurante sirven la comida
en el banco guardan el dinero
en el zoo hay animales salvajes
en la granja viven vacas y cerdos
en la fábrica construyen máquinas
en el laboratorio hacen experimentos
en el estadio se juegan partidos
la torre eiffel está en parís
el coliseo está en roma
la alhambra está en granada
la giralda está en sevilla
el acueducto está en segovia
la sagrada familia está en barcelona
el museo del prado está en madrid
las pirámides están en egipto
colón llegó a américa
armstrong pisó la luna
gutenberg inventó la imprenta
bell patentó el teléfono
mozart compuso muchas óperas
beethoven compuso nueve sinfonías
los romanos construyeron muchos caminos
los dinosaurios desaparecieron hace mucho tiempo
la tortilla lleva huevos y patatas
la paella lleva arroz
el gazpacho lleva tomate
la pizza lleva queso
la ensalada lleva lechuga
el chocolate/azúcar es dulce
el café es amargo
el vinagre es ácido
el agua del mar es salada
el aceite se hace con aceitunas
la mermelada se hace con fruta
el yogur se hace con leche
el juez trabaja en el tribunal
el camarero sirve las mesas
la enfermera cuida a los pacientes
el mecánico arregla los coches
el policía vigila las calles
el astronauta viaja al espacio
el arquitecto diseña edificios
el albañil levanta paredes
la abogada defiende a sus clientes
el dentista cuida los dientes
el veterinario cura a los animales
el cartero reparte las cartas
el peluquero corta el pelo
el periodista cuenta las noticias
el científico investiga la naturaleza
la bailarina baila en el escenario
el fotógrafo hace fotos
el electricista arregla los cables
el informático escribe código
el programador corrige los errores
el teclado tiene muchas letras
la pantalla muestra las imágenes
la impresora imprime documentos
la cámara graba vídeos
la batería guarda energía
el satélite gira alrededor de la tierra
el algoritmo sigue unos pasos
la contraseña protege tu cuenta
el virus daña el ordenador
la inteligencia artificial aprende con datos
una neurona recibe varias señales
un modelo grande necesita muchos ordenadores
los paneles solares producen electricidad
el molino usa la fuerza del viento
el volcán expulsa lava
el terremoto mueve el suelo
el arcoíris tiene siete colores
la niebla tapa el paisaje
el relámpago aparece antes del trueno
la nube está hecha de gotas
el desierto es seco y arenoso
la selva es húmeda y verde
las estrellas brillan con luz propia
el universo es inmenso
un átomo es muy pequeño
la gravedad atrae los objetos
la piel protege el cuerpo
el estómago digiere la comida
los músculos mueven los huesos
los dientes mastican la comida
el esqueleto tiene muchos huesos
las raíces absorben agua
las hojas fabrican oxígeno
las semillas crecen bajo tierra
la jirafa tiene el cuello largo
el elefante tiene una trompa
la cebra tiene rayas
el canguro salta muy lejos
el murciélago vuela de noche
el caracol camina muy despacio
el guepardo corre muy deprisa
el pulpo tiene ocho brazos
el erizo tiene púas
la ardilla come nueces
el oso come miel
el conejo come zanahorias
el ratón come queso
el búho caza de noche
las golondrinas viajan en primavera
hay que lavarse los dientes
hay que beber agua cada día
hay que dormir ocho horas
hay que cuidar el planeta
hay que reciclar el papel/plástico/vidrio
hay que respetar a los demás
hay que decir la verdad
hay que pedir perdón
la práctica hace al maestro
más vale tarde que nunca
quien busca encuentra
el tiempo vuela
poco a poco se llega lejos
la amistad es un tesoro
la risa contagia alegría
la música despierta emociones
un abrazo quita la tristeza
me gusta aprender cosas nuevas
me gusta escuchar música tranquila
no me gusta perder el tiempo
quiero viajar por todo el mundo
quiero aprender a hablar mejor
necesito leer más frases
hola cómo te llamas
hola en qué puedo ayudarte
adiós hasta mañana
hasta luego que tengas buen día
de nada para eso estoy
felicidades por tu cumpleaños
la navidad se celebra en diciembre
los reyes magos traen regalos
el verano empieza en junio
el invierno empieza en diciembre
las vacaciones pasan muy rápido
la carretera cruza el valle
el ascensor sube al quinto piso
el tesoro estaba dentro de una cueva
el pirata busca un cofre
el dragón protege el castillo
la princesa salva al dragón
el mago saca un conejo del sombrero
el fantasma vive en el castillo
la sirena canta bajo el agua
el equipo ganó la final
el portero paró el balón
el corredor llegó a la meta
el árbitro pita una falta
la entrenadora anima al equipo`),
...pairs('francia=parís españa=madrid italia=roma portugal=lisboa alemania=berlín grecia=atenas japón=tokio perú=lima cuba=la_habana rusia=moscú china=pekín egipto=el_cairo argentina=buenos_aires colombia=bogotá noruega=oslo suecia=estocolmo austria=viena polonia=varsovia irlanda=dublín chile=santiago',(p,c)=>[`la capital de ${p} es ${c}`,`${c} está en ${p}`]),
...pairs('francia=francés españa=español italia=italiano portugal=portugués alemania=alemán grecia=griego japón=japonés china=chino rusia=ruso cuba=español argentina=español colombia=español perú=español chile=español',(p,l)=>[`en ${p} se habla ${l}`]),
...pairs('frío=calor grande=pequeño alto=bajo día=noche blanco=negro rápido=lento fácil=difícil dulce=amargo lleno=vacío nuevo=viejo abierto=cerrado duro=blando limpio=sucio rico=pobre feliz=triste fuerte=débil',(a,b)=>[`lo contrario de ${a} es ${b}`,`lo contrario de ${b} es ${a}`]),
...pairs('lunes=martes martes=miércoles miércoles=jueves jueves=viernes viernes=sábado sábado=domingo domingo=lunes',(a,b)=>[`después del ${a} viene el ${b}`,`antes del ${b} viene el ${a}`]),
...pairs('enero=febrero febrero=marzo marzo=abril abril=mayo mayo=junio junio=julio julio=agosto agosto=septiembre septiembre=octubre octubre=noviembre noviembre=diciembre diciembre=enero',(a,b)=>[`después de ${a} viene ${b}`]),
...pairs('perro=ladra gato=maúlla león=ruge pájaro=canta lobo=aúlla caballo=relincha',(a,b)=>[`el ${a} ${b}`]),
...all(`
el cielo/mar es azul
el tomate es rojo
el limón es amarillo
el carbón es negro
la nieve/leche es blanca
la hierba es verde
la sangre es roja
la noche es oscura
el perro/gato/caballo/león/lobo/conejo es un animal
el pez vive en el agua
el león vive en la sabana
el mono vive en la selva
el camello vive en el desierto
el pingüino vive en el hielo
el lobo vive en el bosque
la vaca da leche
la vaca come hierba
la oveja da lana
la gallina pone huevos
la abeja hace miel
la araña teje su tela
la hormiga trabaja todo el día
en verano hace calor
en invierno hace frío
en otoño caen las hojas
en primavera salen las flores
un día tiene veinticuatro horas
una hora tiene sesenta minutos
un minuto tiene sesenta segundos
una semana tiene siete días
un año tiene doce meses
un siglo tiene cien años
el año tiene cuatro estaciones
el agua hierve a cien grados
el hielo es agua congelada
la lluvia es agua que cae
la tierra gira alrededor del sol
la luna gira alrededor de la tierra
el sol es una estrella
la tierra es un planeta
marte es un planeta rojo
júpiter es el planeta más grande
las plantas necesitan agua y luz
los peces respiran bajo el agua
el corazón mueve la sangre
los pulmones respiran aire
el cerebro controla el cuerpo
los huesos sostienen el cuerpo
la luz viaja muy rápido
el sonido viaja por el aire
el oro/hierro es un metal
la plata es un metal
los imanes atraen el hierro
el médico cura a los enfermos
el panadero hace pan
el profesor enseña en la escuela
el bombero apaga el fuego
el cocinero trabaja en la cocina
el piloto vuela en avión
el jardinero cuida las plantas
el pintor pinta cuadros
la escritora escribe libros
la cantante canta canciones
el carpintero trabaja con madera
el pescador pesca en el mar
el granjero cuida los animales
el actor trabaja en el teatro
el cuchillo sirve para cortar
el lápiz sirve para escribir
la llave sirve para abrir puertas
el teléfono sirve para hablar
la escoba sirve para barrer
la cama sirve para dormir
la silla sirve para sentarse
el reloj marca la hora
el paraguas protege de la lluvia
el coche tiene cuatro ruedas
la bicicleta tiene dos ruedas
el triángulo tiene tres lados
el cuadrado tiene cuatro lados
la mano tiene cinco dedos
la araña tiene ocho patas
el perro tiene cuatro patas
el pájaro tiene dos alas
la manzana/pera/naranja/fresa/uva es una fruta
el plátano es una fruta
la zanahoria/lechuga es una verdura
el pan se hace con harina
el queso se hace con leche
el vino se hace con uva
el helado está frío
la sopa está caliente
el ordenador ejecuta programas
la memoria guarda los datos
internet conecta a las personas
una ia aprende de los datos
una ia pequeña comete muchos errores
la red aprende con ejemplos
la red busca la siguiente palabra
cada neurona hace una suma sencilla
me llamo learning ia
yo soy una red muy pequeña
yo aprendo palabras poco a poco
hola me alegra verte
hola qué tal estás
buenos días qué tal estás
buenas noches que descanses
muchas gracias por tu ayuda
perdona no te entiendo
no sé la respuesta
el fútbol se juega con los pies
el tenis se juega con raqueta
la guitarra tiene seis cuerdas
el piano tiene muchas teclas
el tren llega a la ciudad
el tren cruza el puente
el barco cruza el mar
el barco llega al puerto
el avión vuela sobre las nubes
la luna brilla en la noche
la luna mueve las mareas
el sol sale por la mañana
el sol calienta la tierra
la lluvia moja la calle
la lluvia cae sobre el mar
el mar guarda muchos secretos
la ciudad duerme en la noche
la ciudad despierta con el sol
el viento mueve las hojas
el río baja de la montaña
una estrella brilla en el cielo
una flor crece en el jardín
un robot sueña con la luna
un robot aprende a cantar
hoy hace sol en la playa
hoy llueve en la ciudad
ayer nevó en la montaña
mañana hará frío en la montaña`)];
const n='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '),mix=[...all(`
mi_madre/mi_padre/mi_hermana/mi_hermano/la_niña/el_niño/la_abuela/el_abuelo/la_vecina/el_vecino cocina_una_sopa/lee_un_libro/bebe_un_café/come_una_manzana/compra_pan_en_la_tienda/escucha_música_en_casa/camina_por_el_parque/trabaja_en_la_ciudad/juega_con_el_perro/duerme_en_la_cama/escribe_una_carta/mira_la_televisión/prepara_la_cena/riega_las_plantas/abre_la_ventana/toca_la_guitarra/barre_el_suelo/lava_los_platos/pinta_un_dibujo/estudia_para_el_examen/arregla_la_bicicleta/espera_el_autobús/saluda_a_los_vecinos/visita_el_museo/cuenta_un_chiste/nada_en_la_piscina
el gato/perro/caballo/conejo/ratón/zorro/lobo/burro/oso corre_por_el_campo/duerme_en_la_casa/busca_comida/bebe_agua_del_río/salta_sobre_la_piedra/se_esconde_en_el_bosque/juega_con_la_pelota/mira_la_luna/persigue_una_mariposa/descansa_bajo_un_árbol`)];
for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)facts.push(`${n[a]} más ${n[b]} son ${n[a+b]}`);
for(let a=1;a<20;a++)facts.push(`después del ${n[a]} viene el ${n[a+1]}`);for(let a=2;a<=4;a++)for(let b=2;b<=5;b++)facts.push(`${n[a]} por ${n[b]} son ${n[a*b]}`);
/* one in seven of the combined sentences is never shown in training: it measures what the network works out by itself */
TXT.push(...new Set(facts));mix.forEach((s,i)=>((i*37)%7===i%5?HOLD:TXT).push(s))}
