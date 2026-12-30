'use strict';
/* Dirección del proyecto de Supabase: https://xxxxxxxx.supabase.co
   Mientras esté vacía, la página funciona en modo de prueba y no cuenta votos. */
const SUPABASE_URL = 'https://pczabojdtnzhbcbnxmsz.supabase.co';
/* Clave pública (publishable). Nunca pongas aquí la clave "secret". */
const SUPABASE_CLAVE = 'sb_publishable_i9nmAtyaU8Et1JSiWtHkwQ_S7YwsDoK';

const PERSONAS_PRUEBA = ['Persona 1', 'Persona 2', 'Persona 3', 'Persona 4', 'Persona 5', 'Persona 6', 'Persona 7', 'Persona 8'];

/* id: no lo cambies cuando ya haya votos. Debe estar también en supabase/crear.sql */
const NOMINACIONES = [
  { id: 'bano', premio: 'Trono de Oro', titulo: 'Quien más <em>va al baño</em>', frase: 'Su segundo escritorio tiene lavabo.' },
  { id: 'madrugador', premio: 'Gallo de Oro', titulo: 'Quien más <em>madruga</em>', frase: 'Llega cuando el guardia todavía bosteza.' },
  { id: 'tarde', premio: 'Reloj sin Pilas', titulo: 'Quien más dice <em>«ya estoy llegando»</em>', frase: 'Traducción: recién sale de la ducha.' },
  { id: 'cafe', premio: 'Cafetera de Honor', titulo: 'Quien más <em>café toma</em>', frase: 'Antes de la tercera taza, mejor no le hables.' },
  { id: 'almuerzo', premio: 'Cuchara de Plata', titulo: 'Quien primero pregunta <em>«¿qué almorzamos?»</em>', frase: 'Son las 9:15 de la mañana.' },
  { id: 'chiste', premio: 'Carcajada de Oro', titulo: 'Quien se ríe <em>de sus propios chistes</em>', frase: 'Y eso es justo lo que nos da risa.' },
  { id: 'chisme', premio: 'Radio Pasillo', titulo: 'Quien se entera <em>de todo primero</em>', frase: '«Yo no te he dicho nada, pero…»' },
  { id: 'lupa', premio: 'Lupa de Diamante', titulo: 'Quien audita <em>hasta la cuenta del almuerzo</em>', frase: 'Falta un sustento por $0,35.' },
  { id: 'excel', premio: 'Celda Dorada', titulo: 'Quien tiene <em>un Excel para todo</em>', frase: 'Hasta para decidir qué Excel abrir.' },
  { id: 'fiesta', premio: 'Bola de Espejos', titulo: 'Quien es <em>el alma de la fiesta</em>', frase: 'El lunes pide que borren los videos.' },
  { id: 'mute', premio: 'Micrófono Apagado', titulo: 'Quien siempre habla <em>en silencio</em>', frase: '«¿Me escuchan? ¿Ahora sí?»' },
  { id: 'frio', premio: 'Bufanda de Oro', titulo: 'Quien vive en guerra <em>con el aire acondicionado</em>', frase: 'Trae cobija a la oficina. En serio.' }
];
