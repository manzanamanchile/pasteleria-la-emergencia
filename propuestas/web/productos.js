// CATÁLOGO DE PASTELERÍA LA EMERGENCIA
// Para cambiar precios, fotos o productos se edita solo este archivo.
// Cada producto: id, cat (categoría), nombre, desc, foto ("" = sin foto aún), destacado (sale en el inicio),
// tamanos: [nombre del tamaño, precio, mínimo opcional], nota opcional.
window.CATEGORIAS = ["Tortas", "Tortas heladas", "Kuchen, tartaletas y pies", "Surtido de pastelitos", "Pasteles XL y otros"];
window.PRODUCTOS = [
 {id:"tres-leches",cat:"Tortas",nombre:"Torta Tres Leches",desc:"Bizcocho de vainilla con crema tres leches y manjar, con remojo de tres leches.",foto:"",destacado:true,tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]]},
 {id:"holandesa",cat:"Tortas",nombre:"Torta Holandesa",desc:"Hojarasca con crema tres leches, mermelada de frambuesa y manjar.",foto:"",tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]]},
 {id:"holandesa-sabor",cat:"Tortas",nombre:"Torta Holandesa de sabor",desc:"Hojarasca con mermelada, manjar y crema a elección: maracuyá, lúcuma, frambuesa, naranja o chocolate.",foto:"",tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]],nota:"Indica el sabor de la crema en el comentario del pedido."},
 {id:"amor",cat:"Tortas",nombre:"Torta Amor",desc:"Hojarasca con crema pastelera, mermelada de frambuesa, manjar, chantilly y frambuesas.",foto:"",destacado:true,tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]]},
 {id:"panqueque-naranja",cat:"Tortas",nombre:"Torta Panqueque Naranja",desc:"Capas de panqueque con crema de naranja.",foto:"",tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]]},
 {id:"sacher",cat:"Tortas",nombre:"Torta Sacher",desc:"Bizcocho de chocolate con ganache, mermelada de frambuesa y manjar.",foto:"fotos/sacher.jpg",destacado:true,tamanos:[["6 a 8 porciones",17000],["15 porciones",27000],["20 porciones",37000]]},
 {id:"seis-sabores",cat:"Tortas",nombre:"Torta Seis Sabores",desc:"Bizcocho de vainilla y chocolate con chantilly, frambuesa, crema pastelera y manjar.",foto:"",tamanos:[["20 porciones",37000]]},
 {id:"chocolate-chantilly",cat:"Tortas",nombre:"Torta Chocolate Chantilly",desc:"Bizcocho de chocolate con chantilly de chocolate.",foto:"",tamanos:[["15 porciones",27000],["20 porciones",37000]]},
 {id:"matilda",cat:"Tortas",nombre:"Torta Matilda",desc:"Bizcocho extra húmedo de cacao con ganache de chocolate.",foto:"",tamanos:[["15 porciones",27000]]},
 {id:"platano-nuez",cat:"Tortas",nombre:"Torta Plátano Nuez",desc:"Hojarasca con crema de plátano, crema de manjar y nuez.",foto:"",tamanos:[["15 porciones",27000]]},
 {id:"red-velvet",cat:"Tortas",nombre:"Torta Red Velvet",desc:"Bizcocho rojo de cacao con crema de queso.",foto:"",destacado:true,tamanos:[["15 porciones",30000],["20 porciones",40000]]},
 {id:"tiramisu",cat:"Tortas",nombre:"Torta Tiramisú",desc:"Bizcocho con café y crema de queso.",foto:"",tamanos:[["15 porciones",30000]]},
 {id:"helada-lucuma",cat:"Tortas heladas",nombre:"Torta helada merengue lúcuma",desc:"Capas de merengue con crema de lúcuma, con o sin manjar.",foto:"",tamanos:[["6 a 8 porciones",17000]],nota:"Indica si la quieres con o sin manjar en el comentario."},
 {id:"helada-frambuesa",cat:"Tortas heladas",nombre:"Torta helada merengue frambuesa",desc:"Capas de merengue con crema de frambuesa.",foto:"fotos/frambuesa.jpg",destacado:true,tamanos:[["6 a 8 porciones",17000]]},
 {id:"helada-maracuya",cat:"Tortas heladas",nombre:"Torta helada merengue maracuyá",desc:"Capas de merengue con crema de maracuyá.",foto:"",tamanos:[["6 a 8 porciones",17000]]},
 {id:"kuchen-nuez",cat:"Kuchen, tartaletas y pies",nombre:"Kuchen de nuez",desc:"Masa crujiente con nuez y leche condensada.",foto:"",tamanos:[["Grande",15000]]},
 {id:"kuchen-frutas",cat:"Kuchen, tartaletas y pies",nombre:"Kuchen de frutas",desc:"Masa crujiente con crema pastelera y manzana canela, durazno o frutos rojos, horneado.",foto:"",tamanos:[["Grande",15000]],nota:"Indica la fruta en el comentario."},
 {id:"tartaleta-frutas",cat:"Kuchen, tartaletas y pies",nombre:"Tartaleta de frutas",desc:"Masa crujiente, crema pastelera y mix de frutas.",foto:"",tamanos:[["Grande",15000]]},
 {id:"pie-limon",cat:"Kuchen, tartaletas y pies",nombre:"Pie de limón",desc:"Masa crujiente, curd de limón y merengue suizo.",foto:"",destacado:true,tamanos:[["Grande",15000]]},
 {id:"pie-maracuya",cat:"Kuchen, tartaletas y pies",nombre:"Pie de maracuyá",desc:"Masa crujiente, curd de maracuyá y merengue suizo.",foto:"",tamanos:[["Grande",15000]]},
 {id:"surtido-100",cat:"Surtido de pastelitos",nombre:"Surtido de pastelitos, ciento",desc:"100 unidades surtidas. Puedes escoger hasta 5 variedades: maicenas, maicenas de chocolate, alfajores, brownies, cachitos, delicias, empolvados, palmeras, tacitas, mini pie de limón, mini pie de maracuyá y mini kuchen de nuez.",foto:"",tamanos:[["100 unidades",35000]],nota:"Escribe tus 5 variedades en el comentario."},
 {id:"surtido-50",cat:"Surtido de pastelitos",nombre:"Surtido de pastelitos, 50 unidades",desc:"50 unidades surtidas. Puedes escoger hasta 3 variedades de las mismas del ciento.",foto:"",tamanos:[["50 unidades",18000]],nota:"Escribe tus 3 variedades en el comentario."},
 {id:"chilenito-xl",cat:"Pasteles XL y otros",nombre:"Chilenito XL",desc:"Hojarascas con manjar y merengue.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"cachito-xl",cat:"Pasteles XL y otros",nombre:"Cachito XL",desc:"Relleno de manjar.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"palmera-xl",cat:"Pasteles XL y otros",nombre:"Palmera XL",desc:"Hojaldre crujiente y caramelizado.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"maicena-xl",cat:"Pasteles XL y otros",nombre:"Maicena XL",desc:"Blanca o de chocolate, con manjar.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"merengue-xl",cat:"Pasteles XL y otros",nombre:"Merengue XL",desc:"Merengue grande y crujiente.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"empolvado-xl",cat:"Pasteles XL y otros",nombre:"Empolvado XL",desc:"Relleno de manjar.",foto:"",tamanos:[["Unidad",1500,10]]},
 {id:"rollo-canela",cat:"Pasteles XL y otros",nombre:"Rollo de canela",desc:"Masa dulce con canela, azúcar y mantequilla, con frosting de queso crema.",foto:"",tamanos:[["Unidad",1500,15]]},
 {id:"queque-vainilla",cat:"Pasteles XL y otros",nombre:"Queque de vainilla",desc:"Queque entero.",foto:"",tamanos:[["Entero",8000]]}
];
