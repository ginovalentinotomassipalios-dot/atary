import React, {useEffect,useRef,useState,createContext,useContext} from 'react';
import {AccessibilityInfo, Dimensions, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image, Modal, Animated, BackHandler, Easing, Keyboard} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import * as SQLite from './ataryDatabase';
import * as Notifications from './ataryNotifications';
import * as ImagePicker from 'expo-image-picker';
import Svg, {Path} from 'react-native-svg';

Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});
const db=SQLite.openDatabaseSync('atary.db');
db.execSync(`CREATE TABLE IF NOT EXISTS meals (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, time TEXT NOT NULL, type TEXT NOT NULL, description TEXT NOT NULL, beforeEmotion TEXT, beforeHunger INTEGER, afterEmotion TEXT, afterSatiety INTEGER, createdAt TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
// Migración aditiva: conserva todos los registros existentes.
for(const column of ['notes TEXT', 'emotionTags TEXT', 'beforeNotes TEXT', 'afterNotes TEXT', 'beforeTags TEXT', 'afterTags TEXT', 'snackReasons TEXT', 'snackFlavor TEXT', 'snackContexts TEXT', 'snackContextNote TEXT']){try{db.execSync(`ALTER TABLE meals ADD COLUMN ${column}`)}catch(e){if(!String(e.message||e).toLowerCase().includes('duplicate column'))throw e}}
db.execSync(`CREATE TABLE IF NOT EXISTS water_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, amount INTEGER NOT NULL, createdAt TEXT NOT NULL); CREATE INDEX IF NOT EXISTS idx_water_date ON water_logs(date);`);
const settingRead=(key,fallback='')=>{try{return db.getFirstSync('SELECT value FROM settings WHERE key=?',key)?.value??fallback}catch{return fallback}};
const settingWrite=(key,value)=>db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)',key,String(value));

const NAGA_ART_THEMES={
 lavanda:{feliz:require('./assets/naga/lavanda/feliz.png'),curiosa:require('./assets/naga/lavanda/curiosa.png'),tranquila:require('./assets/naga/lavanda/tranquila.png'),sorprendida:require('./assets/naga/lavanda/sorprendida.png'),guinando:require('./assets/naga/lavanda/guinando.png'),durmiendo:require('./assets/naga/lavanda/durmiendo.png')},
 medianoche:{feliz:require('./assets/naga/medianoche/feliz.png'),curiosa:require('./assets/naga/medianoche/curiosa.png'),tranquila:require('./assets/naga/medianoche/tranquila.png'),sorprendida:require('./assets/naga/medianoche/sorprendida.png'),guinando:require('./assets/naga/medianoche/guinando.png'),durmiendo:require('./assets/naga/medianoche/durmiendo.png')},
 rosa:{feliz:require('./assets/naga/rosa/feliz.png'),curiosa:require('./assets/naga/rosa/curiosa.png'),tranquila:require('./assets/naga/rosa/tranquila.png'),sorprendida:require('./assets/naga/rosa/sorprendida.png'),guinando:require('./assets/naga/rosa/guinando.png'),durmiendo:require('./assets/naga/rosa/durmiendo.png')},
 bosque:{feliz:require('./assets/naga/bosque/feliz.png'),curiosa:require('./assets/naga/bosque/curiosa.png'),tranquila:require('./assets/naga/bosque/tranquila.png'),sorprendida:require('./assets/naga/bosque/sorprendida.png'),guinando:require('./assets/naga/bosque/guinando.png'),durmiendo:require('./assets/naga/bosque/durmiendo.png')},
 perla:{feliz:require('./assets/naga/perla/feliz.png'),curiosa:require('./assets/naga/perla/curiosa.png'),tranquila:require('./assets/naga/perla/tranquila.png'),sorprendida:require('./assets/naga/perla/sorprendida.png'),guinando:require('./assets/naga/perla/guinando.png'),durmiendo:require('./assets/naga/perla/durmiendo.png')},
 petroleo:{feliz:require('./assets/naga/petroleo/feliz.png'),curiosa:require('./assets/naga/petroleo/curiosa.png'),tranquila:require('./assets/naga/petroleo/tranquila.png'),sorprendida:require('./assets/naga/petroleo/sorprendida.png'),guinando:require('./assets/naga/petroleo/guinando.png'),durmiendo:require('./assets/naga/petroleo/durmiendo.png')},
 sol:{feliz:require('./assets/naga/sol/feliz.png'),curiosa:require('./assets/naga/sol/curiosa.png'),tranquila:require('./assets/naga/sol/tranquila.png'),sorprendida:require('./assets/naga/sol/sorprendida.png'),guinando:require('./assets/naga/sol/guinando.png'),durmiendo:require('./assets/naga/sol/durmiendo.png')},
 pistacho:{feliz:require('./assets/naga/pistacho/feliz.png'),curiosa:require('./assets/naga/pistacho/curiosa.png'),tranquila:require('./assets/naga/pistacho/tranquila.png'),sorprendida:require('./assets/naga/pistacho/sorprendida.png'),guinando:require('./assets/naga/pistacho/guinando.png'),durmiendo:require('./assets/naga/pistacho/durmiendo.png')},
 costa:{feliz:require('./assets/naga/costa/feliz.png'),curiosa:require('./assets/naga/costa/curiosa.png'),tranquila:require('./assets/naga/costa/tranquila.png'),sorprendida:require('./assets/naga/costa/sorprendida.png'),guinando:require('./assets/naga/costa/guinando.png'),durmiendo:require('./assets/naga/costa/durmiendo.png')},
 higo:{feliz:require('./assets/naga/higo/feliz.png'),curiosa:require('./assets/naga/higo/curiosa.png'),tranquila:require('./assets/naga/higo/tranquila.png'),sorprendida:require('./assets/naga/higo/sorprendida.png'),guinando:require('./assets/naga/higo/guinando.png'),durmiendo:require('./assets/naga/higo/durmiendo.png')},
 coco:{feliz:require('./assets/naga/coco/feliz.png'),curiosa:require('./assets/naga/coco/curiosa.png'),tranquila:require('./assets/naga/coco/tranquila.png'),sorprendida:require('./assets/naga/coco/sorprendida.png'),guinando:require('./assets/naga/coco/guinando.png'),durmiendo:require('./assets/naga/coco/durmiendo.png')},
 flamenco:{feliz:require('./assets/naga/flamenco/feliz.png'),curiosa:require('./assets/naga/flamenco/curiosa.png'),tranquila:require('./assets/naga/flamenco/tranquila.png'),sorprendida:require('./assets/naga/flamenco/sorprendida.png'),guinando:require('./assets/naga/flamenco/guinando.png'),durmiendo:require('./assets/naga/flamenco/durmiendo.png')},
 cala:{feliz:require('./assets/naga/cala/feliz.png'),curiosa:require('./assets/naga/cala/curiosa.png'),tranquila:require('./assets/naga/cala/tranquila.png'),sorprendida:require('./assets/naga/cala/sorprendida.png'),guinando:require('./assets/naga/cala/guinando.png'),durmiendo:require('./assets/naga/cala/durmiendo.png')},
 laguna:{feliz:require('./assets/naga/laguna/feliz.png'),curiosa:require('./assets/naga/laguna/curiosa.png'),tranquila:require('./assets/naga/laguna/tranquila.png'),sorprendida:require('./assets/naga/laguna/sorprendida.png'),guinando:require('./assets/naga/laguna/guinando.png'),durmiendo:require('./assets/naga/laguna/durmiendo.png')},
};

// Logros de Atary: calculados de los registros existentes, sin alterar su base de datos.
const ATARY_BADGES=[
 {id:'inicio',title:'Primer paso',desc:'Registraste tu primera comida.',icon:'sparkles-outline',tone:'#D7B8EE',test:(m,w)=>m.length>=1},
 {id:'tres',title:'En registros',desc:'Registraste comidas en 3 días distintos.',icon:'book-outline',tone:'#D7B8EE',test:(m)=>new Set(m.map(x=>x.date)).size>=3},
 {id:'siete',title:'Constancia',desc:'Registraste comidas en 7 días distintos.',icon:'calendar-outline',tone:'#C8B5E9',test:(m)=>new Set(m.map(x=>x.date)).size>=7},
 {id:'catorce',title:'Persistencia',desc:'Registraste comidas en 14 días distintos.',icon:'moon-outline',tone:'#C8B5E9',test:(m)=>new Set(m.map(x=>x.date)).size>=14},
 {id:'treinta',title:'Un mes contigo',desc:'Registraste comidas en 30 días distintos.',icon:'hourglass-outline',tone:'#C8B5E9',test:(m)=>new Set(m.map(x=>x.date)).size>=30},
 {id:'regreso',title:'Siempre regresás',desc:'Volviste a registrar después de una pausa de 7 días.',icon:'cloudy-night-outline',tone:'#DABCE9',test:(m)=>{const ds=[...new Set(m.map(x=>x.date))].sort();return ds.some((d,i)=>i>0&&(new Date(d+'T12:00:00')-new Date(ds[i-1]+'T12:00:00'))/86400000>=8)}},
 {id:'escucho',title:'Me escucho',desc:'Registraste una emoción.',icon:'heart-outline',tone:'#EAB9D3',test:(m)=>m.some(x=>phaseTags(x,'before').length||phaseTags(x,'after').length||x.beforeEmotion||x.afterEmotion)},
 {id:'emociones',title:'Exploro emociones',desc:'Identificaste 5 emociones distintas.',icon:'happy-outline',tone:'#EAB9D3',test:(m)=>new Set(m.flatMap(x=>[...phaseTags(x,'before'),...phaseTags(x,'after')])).size>=5},
 {id:'agua',title:'Hidratación',desc:'Registraste agua por primera vez.',icon:'water-outline',tone:'#B6DCEB',test:(m,w)=>w.length>=1},
 {id:'crecer',title:'Crecimiento',desc:'Alcanzaste 10 comidas registradas.',icon:'leaf-outline',tone:'#BFDCC6',test:(m)=>m.length>=10},
 {id:'florecer',title:'Florecimiento',desc:'Alcanzaste 50 comidas registradas.',icon:'flower-outline',tone:'#E8C4DD',test:(m)=>m.length>=50},
 {id:'armonia',title:'Armonía',desc:'Alcanzaste 100 comidas registradas.',icon:'diamond-outline',tone:'#D1B6EF',test:(m)=>m.length>=100},
];
function AchievementMedal({badge,unlocked=true,size=70}){
 return <View style={{width:size,height:size*1.12,alignItems:'center',justifyContent:'center',opacity:unlocked?1:0.42}}>
  <View style={{width:size*.92,height:size*.97,borderRadius:size*.3,backgroundColor:unlocked?badge.tone:C.soft,borderWidth:2,borderColor:unlocked?'#8C70A8':C.border,alignItems:'center',justifyContent:'center',shadowColor:'#7B6194',shadowOpacity:unlocked?0.15:0,shadowRadius:4,elevation:unlocked?2:0}}>
   <View style={{width:size*.73,height:size*.78,borderRadius:size*.25,borderWidth:1.5,borderColor:unlocked?'#FFFFFFA8':C.border,alignItems:'center',justifyContent:'center',backgroundColor:unlocked?'#FFFFFF32':'transparent'}}>
    <Ionicons name={unlocked?badge.icon:'lock-closed-outline'} size={size*.4} color={unlocked?'#60437C':C.muted}/>
   </View>
  </View>
  <View style={{position:'absolute',bottom:0,width:size*.99,height:size*.2,borderRadius:6,backgroundColor:unlocked?'#F7EAF5':C.soft,borderWidth:1,borderColor:unlocked?'#9C80B2':C.border}}/>
 </View>
}
const profileDefaults={name:'',age:'',weight:'',height:'',conditions:'',photo:''};
function getProfile(){const p={...profileDefaults};for(const r of db.getAllSync("SELECT key,value FROM settings WHERE key LIKE 'profile_%'")){const k=r.key.slice(8);if(k in p)p[k]=r.value;}return p}
function saveProfile(p){for(const [k,v] of Object.entries(p))db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)','profile_'+k,String(v))}
const defaults={start:'09:00',end:'23:00',interval:'4',follow:'15',max:'2',enabled:'true',notificationSound:'default',notificationVibration:'true'};
const THEMES={lavanda:{name:'Lavanda',bg:'#FAF9FD',white:'#FFFFFF',ink:'#292333',muted:'#80788B',purple:'#7653A6',soft:'#F0E8FA',border:'#EBE5F1',green:'#47846A',dark:false},medianoche:{name:'Medianoche',bg:'#191622',white:'#292333',ink:'#F0E7FA',muted:'#B3A4C5',purple:'#B99AE6',soft:'#40344F',border:'#493D56',green:'#9CCBB7',dark:true},rosa:{name:'Rosa empolvado',bg:'#F8F0EE',white:'#FFFFFF',ink:'#644C54',muted:'#957B84',purple:'#B77F91',soft:'#F3E1E6',border:'#EBD7DE',green:'#6D967F',dark:false},bosque:{name:'Bosque nocturno',bg:'#161D1B',white:'#26332F',ink:'#E3F0EA',muted:'#A5BDB4',purple:'#8EB8AC',soft:'#3B5049',border:'#41574E',green:'#8EB8AC',dark:true}};
// Tres paletas adicionales elegidas para Atary.
// bg: fondo, ink: letras, purple: botones y detalles.
const EXTRA_THEMES={
 perla:{name:'Perla y tomate',bg:'#E4E6EA',white:'#F7F8FA',ink:'#2B2D33',muted:'#666A73',purple:'#F2412C',soft:'#F0DAD7',border:'#C8CBD2',green:'#287A65',dark:false,inkWash:'#D5D7DC',trio:true},
 petroleo:{name:'Petróleo y violeta',bg:'#F3E6CF',white:'#FFF9EE',ink:'#0E4A52',muted:'#53757A',purple:'#A24BFF',soft:'#E8D9C4',border:'#D8C8B2',green:'#168A78',dark:false,inkWash:'#DCE6DF',trio:true},
 sol:{name:'Sol y ciruela',bg:'#F7EFC6',white:'#FFF9E3',ink:'#4B1D45',muted:'#795D72',purple:'#12B892',soft:'#E7E9C9',border:'#DDD5AC',green:'#159778',dark:false,inkWash:'#EEE3C6',trio:true}
};
const NATURE_THEMES={
 pistacho:{name:'Pistacho',bg:'#F3EBDD',white:'#FFFFFF',ink:'#4D4936',muted:'#78715E',purple:'#78804B',soft:'#E6E5CF',border:'#D9D2B8',green:'#653C50',accent:'#653C50',accentSoft:'#F2E3E9',buttonInk:'#FFFFFF',nature:true,dark:false},
 costa:{name:'Costa rocosa',bg:'#132F40',white:'#254557',ink:'#F3EAE1',muted:'#B5C9CF',purple:'#A76C50',soft:'#294A59',border:'#416071',green:'#E9E1D7',accent:'#E9E1D7',accentSoft:'#375566',buttonInk:'#132F40',nature:true,dark:true},
 higo:{name:'Higo',bg:'#F2E7E0',white:'#FFF8F5',ink:'#542D48',muted:'#876B7C',purple:'#542D48',soft:'#EAD8DE',border:'#DBC5CD',green:'#C58D96',accent:'#C58D96',accentSoft:'#F6DFE3',buttonInk:'#FFFFFF',nature:true,dark:false},
 coco:{name:'Coco',bg:'#F5F0E8',white:'#FFFDF9',ink:'#50382F',muted:'#8B7C71',purple:'#50382F',soft:'#E9E1D7',border:'#D8CDC1',green:'#A69888',accent:'#A69888',accentSoft:'#EFE3D8',buttonInk:'#FFFFFF',nature:true,dark:false},
 flamenco:{name:'Flamenco',bg:'#304D5B',white:'#466473',ink:'#FFF0EA',muted:'#C9D6D9',purple:'#ECA6A0',soft:'#57717B',border:'#6B8590',green:'#F5D6C8',accent:'#F5D6C8',accentSoft:'#526F7B',buttonInk:'#304D5B',nature:true,dark:true},
 cala:{name:'Cala borgoña',bg:'#F5E9DD',white:'#FFF9F2',ink:'#671D32',muted:'#9A7379',purple:'#671D32',soft:'#EAD5D4',border:'#DFC4C4',green:'#B78A81',accent:'#B78A81',accentSoft:'#F1DDD6',buttonInk:'#FFFFFF',nature:true,dark:false},
 laguna:{name:'Laguna',bg:'#F5EADB',white:'#FFFAF0',ink:'#326F72',muted:'#6B8987',purple:'#76B6B2',soft:'#E4E9DF',border:'#D2DFD7',green:'#326F72',accent:'#326F72',accentSoft:'#D8EBE8',buttonInk:'#326F72',nature:true,dark:false},
};
Object.assign(THEMES,EXTRA_THEMES,NATURE_THEMES);
const ATARY_WING_OVERLAYS={
 lavanda:{left:require('./assets/atary_wing_glow_lavanda_left.png'),right:require('./assets/atary_wing_glow_lavanda_right.png')},
 medianoche:{left:require('./assets/atary_wing_glow_medianoche_left.png'),right:require('./assets/atary_wing_glow_medianoche_right.png')},
 rosa:{left:require('./assets/atary_wing_glow_rosa_left.png'),right:require('./assets/atary_wing_glow_rosa_right.png')},
 bosque:{left:require('./assets/atary_wing_glow_bosque_left.png'),right:require('./assets/atary_wing_glow_bosque_right.png')},
 perla:{left:require('./assets/atary_wing_glow_perla_left.png'),right:require('./assets/atary_wing_glow_perla_right.png')},
 petroleo:{left:require('./assets/atary_wing_glow_petroleo_left.png'),right:require('./assets/atary_wing_glow_petroleo_right.png')},
 sol:{left:require('./assets/atary_wing_glow_sol_left.png'),right:require('./assets/atary_wing_glow_sol_right.png')},
 pistacho:{left:require('./assets/atary_wing_glow_pistacho_left.png'),right:require('./assets/atary_wing_glow_pistacho_right.png')},
 costa:{left:require('./assets/atary_wing_glow_costa_left.png'),right:require('./assets/atary_wing_glow_costa_right.png')},
 higo:{left:require('./assets/atary_wing_glow_higo_left.png'),right:require('./assets/atary_wing_glow_higo_right.png')},
 coco:{left:require('./assets/atary_wing_glow_coco_left.png'),right:require('./assets/atary_wing_glow_coco_right.png')},
 flamenco:{left:require('./assets/atary_wing_glow_flamenco_left.png'),right:require('./assets/atary_wing_glow_flamenco_right.png')},
 cala:{left:require('./assets/atary_wing_glow_cala_left.png'),right:require('./assets/atary_wing_glow_cala_right.png')},
 laguna:{left:require('./assets/atary_wing_glow_laguna_left.png'),right:require('./assets/atary_wing_glow_laguna_right.png')},
};
const ATARY_LOGOS={
 lavanda:require('./assets/atary_logo_lavanda.png'),
 medianoche:require('./assets/atary_logo_medianoche.png'),
 rosa:require('./assets/atary_logo_rosa.png'),
 bosque:require('./assets/atary_logo_bosque.png'),
 perla:require('./assets/atary_logo_perla.png'),
 petroleo:require('./assets/atary_logo_petroleo.png'),
 sol:require('./assets/atary_logo_sol.png'),
 pistacho:require('./assets/atary_logo_pistacho.png'),
 costa:require('./assets/atary_logo_costa.png'),
 higo:require('./assets/atary_logo_higo.png'),
 coco:require('./assets/atary_logo_coco.png'),
 flamenco:require('./assets/atary_logo_flamenco.png'),
 cala:require('./assets/atary_logo_cala.png'),
 laguna:require('./assets/atary_logo_laguna.png'),
};

// Recompensas: solo los siete temas de naturaleza se desbloquean mediante logros.
const THEME_REWARDS={
 pistacho:{goal:3,label:'Registrá comidas en 3 días distintos',kind:'mealDays'},
 costa:{goal:7,label:'Registrá comidas en 7 días distintos',kind:'mealDays'},
 higo:{goal:10,label:'Registrá emociones en 10 comidas',kind:'emotions'},
 coco:{goal:5,label:'Escribí notas en 5 comidas',kind:'notes'},
 flamenco:{goal:7,label:'Registrá agua en 7 días distintos',kind:'waterDays'},
 cala:{goal:15,label:'Registrá comidas en 15 días distintos',kind:'mealDays'},
 laguna:{goal:30,label:'Registrá actividad en 30 días distintos',kind:'activeDays'},
};
const getRewardProgress=(id)=>{
 const reward=THEME_REWARDS[id];if(!reward)return 0;
 try{
  if(reward.kind==='mealDays')return db.getFirstSync('SELECT COUNT(DISTINCT date) AS n FROM meals')?.n||0;
  if(reward.kind==='waterDays')return db.getFirstSync('SELECT COUNT(DISTINCT date) AS n FROM water_logs')?.n||0;
  if(reward.kind==='emotions')return db.getFirstSync("SELECT COUNT(*) AS n FROM meals WHERE COALESCE(beforeEmotion,'')!='' OR COALESCE(afterEmotion,'')!='' OR COALESCE(beforeTags,'') NOT IN ('','[]') OR COALESCE(afterTags,'') NOT IN ('','[]')")?.n||0;
  if(reward.kind==='notes')return db.getFirstSync("SELECT COUNT(*) AS n FROM meals WHERE TRIM(COALESCE(notes,'')||COALESCE(beforeNotes,'')||COALESCE(afterNotes,''))!=''")?.n||0;
  if(reward.kind==='activeDays')return db.getFirstSync('SELECT COUNT(*) AS n FROM (SELECT date FROM meals UNION SELECT date FROM water_logs)')?.n||0;
 }catch(e){return 0}return 0;
};
const themeUnlocked=(id)=>{
 const reward=THEME_REWARDS[id];if(!reward)return true;
 if(settingRead('theme_unlocked_'+id)==='yes')return true;
 // Mantener accesible un tema que el usuario ya tenía seleccionado.
 if(getSavedTheme()===id){settingWrite('theme_unlocked_'+id,'yes');return true}
 if(getRewardProgress(id)>=reward.goal){settingWrite('theme_unlocked_'+id,'yes');return true}
 return false;
};

const getSavedPattern=()=>{try{const value=db.getFirstSync("SELECT value FROM settings WHERE key='appearance_pattern'")?.value;return 'ninguno'}catch{return 'ninguno'}};
const getSavedTheme=()=>{try{return db.getFirstSync("SELECT value FROM settings WHERE key='appearance_theme'")?.value||'lavanda'}catch{return 'lavanda'}};
let C={...THEMES[getSavedTheme()]||THEMES.lavanda};
// Contraste para controles secundarios: los temas tricolores usan el color de texto como superficie.
const secondaryColor=()=>C.trio?C.ink:C.purple;
const secondaryText=()=>C.trio?'#FFFFFF':(C.dark?C.bg:'#FFFFFF');
const primaryText=()=>C.buttonInk||(C.trio&&C.purple==='#12B892'?C.ink:(C.dark?C.bg:'#FFFFFF'));

// Contraste WCAG para la píldora activa de navegación en cualquier tema.
const relativeLuminance=(hex)=>{
 const h=String(hex||'#000000').replace('#','');
 if(!/^[0-9a-fA-F]{6}$/.test(h))return 0;
 const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4));
 return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
};
const navActiveInk=()=>{
 const bg=relativeLuminance(secondaryColor());
 return (1.05/(bg+0.05))>=((bg+0.05)/0.05)?'#FFFFFF':'#171322';
};

const accentColor=()=>C.nature?C.accent:C.purple;
const accentWash=()=>C.nature?C.accentSoft:(C.inkWash||C.soft);
const types=[['Desayuno','sunny-outline'],['Almuerzo','restaurant-outline'],['Merienda','cafe-outline'],['Cena','moon-outline'],['Snack','nutrition-outline'],['Otro','ellipsis-horizontal']];
const emotions=[['Alegría','happy-outline'],['Calma','leaf-outline'],['Ansiedad','pulse-outline'],['Tristeza','rainy-outline'],['Enojo','flame-outline'],['Miedo','shield-outline'],['Frustración','sad-outline'],['Culpa','heart-dislike-outline'],['Estrés','thunderstorm-outline'],['Neutral','remove-circle-outline']];
const emotionWords={Alegría:['alegria','alegre','feliz','contento','contenta','entusiasmado','entusiasmada'],Calma:['calma','tranquilo','tranquila','relajado','relajada','sereno','serena'],Ansiedad:['ansiedad','ansioso','ansiosa','nervioso','nerviosa','inquietud'],Tristeza:['triste','tristeza','angustia','angustiado','angustiada','desanimado','desanimada'],Enojo:['enojo','enojado','enojada','bronca','furioso','furiosa','irritado','irritada'],Miedo:['miedo','temor','asustado','asustada','atemorizado','atemorizada'],Frustración:['frustracion','frustrado','frustrada','impotencia','decepcionado','decepcionada'],Culpa:['culpa','culpable','remordimiento'],Estrés:['estres','estresado','estresada','tension'],Neutral:['neutral','indiferente','sin emocion','sin emociones']};
const normalizeWord=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function detectEmotions(note){const words=normalizeWord(note).match(/[a-zñ]+/g)||[];return Object.entries(emotionWords).filter(([,terms])=>terms.some(term=>words.includes(normalizeWord(term)))).map(([emotion])=>emotion)}
function readTags(m){try{const a=JSON.parse(m.emotionTags||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function phaseTags(m,phase){const key=phase==='before'?'beforeTags':'afterTags';try{const v=JSON.parse(m[key]||'[]');if(Array.isArray(v))return v}catch{}const legacy=phase==='before'?m.beforeEmotion:m.afterEmotion;return legacy?[legacy]:[]}
function phaseNotes(m,phase){return m[phase==='before'?'beforeNotes':'afterNotes']||''}
const emotionModeKey='emotion_mode';

const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const clock=()=>{const d=new Date();return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const parseTime=t=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return null;const [h,m]=t.split(':').map(Number);return h*60+m};
const dateFromParts=(date,time='12:00')=>{const [y,m,d]=date.split('-').map(Number);const [h,min]=time.split(':').map(Number);return new Date(y,m-1,d,h,min)};
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const timeKey=d=>`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const prettyDate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})};
function getSettings(){const out={...defaults};for(const r of db.getAllSync('SELECT key,value FROM settings'))out[r.key]=r.value;return out}
function saveSettings(s){for(const [k,v] of Object.entries(s))db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)',k,String(v))}
// Programación local: horizonte de 30 días; se renueva al abrir Atary.
// Android puede retrasar notificaciones por restricciones de batería o permisos.
const NOTIFICATION_CATEGORY='atary-meal-actions';
const REMINDER_DAYS=30;
async function configureNotificationActions(){
 await Notifications.setNotificationCategoryAsync(NOTIFICATION_CATEGORY,[
  {identifier:'REGISTER_MEAL',buttonTitle:'Registrar comida',options:{opensAppToForeground:true,isDestructive:false}},
  {identifier:'REMIND_LATER',buttonTitle:'Recordarme más tarde',options:{opensAppToForeground:true,isDestructive:false}}
 ]);
}
async function reminderChannel(s){
 if(Platform.OS!=='android')return undefined;
 const sound=s.notificationSound==='silent'?null:undefined; // undefined = sonido predeterminado de Android; no es un archivo personalizado
 const vibrate=s.notificationVibration!=='false';
 const id=`meals-${sound===null?'silent':'sound'}-${vibrate?'vibrate':'quiet'}`;
 await Notifications.setNotificationChannelAsync(id,{
  name:`Recordatorios Atary (${sound===null?'silencioso':'con sonido'}, ${vibrate?'vibración':'sin vibración'})`,
  importance:Notifications.AndroidImportance.DEFAULT,
  ...(sound===null?{sound:null}:{}), // Omitir 'sound' permite usar el sonido predeterminado
  enableVibrate:vibrate,
  vibrationPattern:vibrate?[0,250,180,250]:[0]
 });
 return id;
}
function reminderContent(followup=false){return {
 title:'Atary 💜',
 body:followup?'¿Querés registrar una comida? Podés hacerlo más tarde.':'¿Comiste algo desde el último registro?',
 categoryIdentifier:NOTIFICATION_CATEGORY,
 data:{ataryReminder:true,followup}
}}
async function schedule(s,{requestPermission=false,suppressCurrentCycle=false}={}){
 const permission=await Notifications.getPermissionsAsync();let status=permission.status;
 if(status!=='granted'&&requestPermission)status=(await Notifications.requestPermissionsAsync()).status;
 if(status!=='granted')return false;
 const start=parseTime(s.start),end=parseTime(s.end),interval=Number(s.interval)*60,follow=Number(s.follow),max=Number(s.max);
 if(start===null||end===null||start===end||!interval||!follow||!Number.isFinite(max))return false;
 await configureNotificationActions();
 const channelId=await reminderChannel(s);
 await Notifications.cancelAllScheduledNotificationsAsync();
 if(s.enabled!=='true')return true;
 const now=new Date(),span=(end-start+1440)%1440;
 for(let day=0;day<REMINDER_DAYS;day++){
  const base=new Date(now.getFullYear(),now.getMonth(),now.getDate()+day);
  for(let offset=0;offset<span;offset+=interval){
   for(let j=0;j<=max;j++){
    const elapsed=offset+j*follow;
    if(elapsed>=span||j*follow>=interval)continue;
    const at=new Date(base.getTime()+(start+elapsed)*60000);
    if(at<=now)continue;
    if(suppressCurrentCycle&&j>0){
     const diff=(now.getTime()-(base.getTime()+(start+offset)*60000))/60000;
     if(diff>=0&&diff<interval)continue;
    }
    await Notifications.scheduleNotificationAsync({
     content:reminderContent(j>0),
     trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:at,...(channelId?{channelId}:{})}
    });
   }
  }
 }
 return true;
}
async function snoozeReminder(){
 const s=getSettings();if(s.enabled!=='true')return;
 const channelId=await reminderChannel(s);
 const at=new Date(Date.now()+Math.max(1,Number(s.follow)||15)*60000);
 await Notifications.scheduleNotificationAsync({
  content:reminderContent(true),
  trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:at,...(channelId?{channelId}:{})}
 });
}

function Icon({name,size=21,color=C.purple}){return <Ionicons name={name} size={size} color={color}/>}
function Button({label,onPress,outline=false,icon,disabled=false}){return <Pressable disabled={disabled} onPress={onPress} style={({pressed})=>[styles.button,outline&&styles.outlineButton,disabled&&{opacity:.5},pressed&&!disabled&&{opacity:0.76}]}>{icon&&<Icon name={icon} size={19} color={outline?C.purple:primaryText()}/>}<Text style={[styles.buttonText,{color:primaryText()},outline&&{color:C.purple}]}>{label}</Text></Pressable>}
function Chip({label,active,onPress,icon}){return <Pressable onPress={onPress} style={({pressed})=>[styles.chip,active&&styles.chipActive,pressed&&{opacity:0.7}]}>{icon&&<Icon name={icon} size={16} color={active?primaryText():C.purple}/>}<Text style={[styles.chipText,active&&{color:primaryText()}]}>{label}</Text></Pressable>}
const KeyboardFocusContext=createContext(()=>{});
function SmartInput(props){const onFocusScroll=useContext(KeyboardFocusContext);return <TextInput autoCorrect={true} autoCapitalize="sentences" spellCheck={true} keyboardType="default" {...props} onFocus={e=>{props.onFocus?.(e);requestAnimationFrame(()=>requestAnimationFrame(onFocusScroll))}}/>}
function Field({label,value,onChangeText,placeholder,multiline=false}){return <View style={{marginBottom:16}}><Text style={styles.label}>{label}</Text><SmartInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.muted} multiline={multiline} style={[styles.input,multiline&&{minHeight:96,textAlignVertical:'top'}]}/></View>}
function Rating({label,value,onChange,first,last}){return <View style={{marginBottom:18}}><Text style={styles.label}>{label} <Text style={styles.optional}>· opcional</Text></Text><View style={styles.ratingRow}>{[1,2,3,4,5].map(n=><Pressable key={n} onPress={()=>onChange(value===n?null:n)} style={({pressed})=>[styles.rating,value===n&&styles.ratingActive,pressed&&{opacity:0.7}]}><Text style={{fontWeight:'700',color:value===n?primaryText():C.purple}}>{n}</Text></Pressable>)}</View><View style={styles.between}><Text style={styles.hint}>{first}</Text><Text style={styles.hint}>{last}</Text></View></View>}
function Emotion({label,value,onChange}){return <View style={{marginBottom:10}}><Text style={styles.label}>{label} <Text style={styles.optional}>· opcional</Text></Text><View style={styles.wrap}>{emotions.map(([e,icon])=><Chip key={e} label={e} icon={icon} active={value===e} onPress={()=>onChange(value===e?null:e)}/>)}</View></View>}
function EmotionTags({value,onChange}){return <View style={styles.wrap}>{emotions.map(([name,icon])=><Chip key={name} label={name} icon={icon} active={value.includes(name)} onPress={()=>onChange(value.includes(name)?value.filter(v=>v!==name):[...value,name])}/>)}</View>}
function NotesPreview({m}){return <View style={{marginTop:8}}>{['before','after'].map(phase=>{const tags=phaseTags(m,phase),note=phaseNotes(m,phase);return (note||tags.length)?<View key={phase} style={{marginBottom:6}}><Text style={styles.hint}>{phase==='before'?'Antes de comer':'Después de comer'}</Text>{!!note&&<Text style={styles.noteExcerpt} numberOfLines={3}>{note}</Text>}{!!tags.length&&<View style={styles.wrap}>{tags.map(e=><View key={e} style={styles.noteTag}><Text style={styles.noteTagText}>{e}</Text></View>)}</View>}</View>:null})}{!!m.notes&&<View><Text style={styles.hint}>Nota anterior (sin momento asignado)</Text><Text style={styles.noteExcerpt} numberOfLines={3}>{m.notes}</Text></View>}</View>}
function PhaseEmotion({title,phase,mode,tags,setTags,note,setNote,dismissed,setDismissed}){const suggestions=detectEmotions(note).filter(e=>!tags.includes(e)&&!dismissed.includes(e));return <><View style={styles.sectionHeader}><Icon name={phase==='before'?'sunny-outline':'moon-outline'}/><Text style={styles.section}>{title}</Text></View>{mode!=='notes'&&<><Text style={styles.label}>Emociones <Text style={styles.optional}>· opcional</Text></Text><EmotionTags value={tags} onChange={setTags}/></>}{mode!=='tags'&&<><Text style={[styles.label,{marginTop:14}]}>Mis notas <Text style={styles.optional}>· opcional</Text></Text><SmartInput value={note} onChangeText={v=>{setNote(v);setDismissed([])}} multiline placeholder={phase==='before'?'¿Cómo te sentías? ¿Qué pasó antes de comer?':'¿Cómo te sentiste después? ¿Cambió algo?'} placeholderTextColor={C.muted} style={[styles.input,{minHeight:110,textAlignVertical:'top',marginBottom:12}]}/>{!!suggestions.length&&<><Text style={styles.label}>Emociones encontradas · tocá para confirmar</Text><View style={styles.wrap}>{suggestions.map(e=><View key={e} style={styles.suggestion}><Pressable onPress={()=>setTags(prev=>[...prev,e])} style={{paddingVertical:8,paddingLeft:12,paddingRight:5}}><Text style={styles.suggestionText}>+ {e}</Text></Pressable><Pressable onPress={()=>setDismissed(prev=>[...prev,e])} style={{padding:8}} accessibilityLabel={'Descartar '+e}><Icon name='close' size={16}/></Pressable></View>)}</View></>}</>}</>}
function ProfileSelect({label,value,unit,onPress}){return <View style={{marginBottom:16}}><Text style={styles.label}>{label}</Text><Pressable accessibilityRole='button' accessibilityLabel={`Elegir ${label.toLowerCase()}`} onPress={onPress} style={styles.profileSelect}><Text style={[styles.pickerValue,!value&&{color:C.muted}]}>{value?`${value} ${unit}`:'Seleccionar'}</Text><Icon name='chevron-down-outline' size={18}/></Pressable></View>}
const profilePickerConfigs={age:{title:'Elegí tu edad',unit:'años',values:Array.from({length:120},(_,i)=>String(i+1))},weight:{title:'Elegí tu peso',unit:'kg',values:Array.from({length:561},(_,i)=>String(20+i*.5))},height:{title:'Elegí tu altura',unit:'cm',values:Array.from({length:171},(_,i)=>String(80+i))}};
// El fondo ocupa toda la pantalla. El contenido detiene la propagación del toque,
// de modo que tocar fuera cierra el modal, pero interactuar dentro no lo cierra.
function FloatingPickerFrame({title,help,onClose,children}){
 return <Modal visible transparent animationType='fade' onRequestClose={onClose} statusBarTranslucent>
  <Pressable style={styles.floatingOverlay} onPress={onClose} accessibilityLabel='Cerrar tocando fuera del selector'>
   <Pressable style={styles.floatingCard} onPress={event=>event.stopPropagation()}>
    <View style={styles.floatingHandle}/>
    <View style={styles.pickerTop}>
     <Text style={styles.pickerTitle}>{title}</Text>
     <Pressable onPress={onClose} style={styles.floatingClose} accessibilityRole='button' accessibilityLabel='Cerrar selector'><Icon name='close' size={21}/></Pressable>
    </View>
    <Text style={styles.pickerHelp}>{help}</Text>
    {children}
   </Pressable>
  </Pressable>
 </Modal>
}
function ProfilePickerModal({field,value,onChoose,onClose}){
 if(!field)return null;
 const cfg=profilePickerConfigs[field];
 return <FloatingPickerFrame title={cfg.title} help='Deslizá y elegí el valor que quieras guardar.' onClose={onClose}>
  <ScrollView style={styles.pickerList} contentContainerStyle={{paddingBottom:12}} nestedScrollEnabled>
   {cfg.values.map(v=><Pressable key={v} onPress={()=>onChoose(v)} style={[styles.pickerOption,value===v&&styles.pickerOptionSelected]}><Text style={[styles.pickerOptionText,value===v&&styles.pickerOptionTextSelected]}>{v} {cfg.unit}</Text>{value===v&&<Icon name='checkmark-circle' size={21} color={C.nature?primaryText():secondaryText()}/>}</Pressable>)}
  </ScrollView>
  <Pressable onPress={()=>onChoose('')} style={styles.pickerClear}><Text style={styles.pickerClearText}>Dejar sin completar</Text></Pressable>
 </FloatingPickerFrame>
}
const reminderOptions={
 interval:['2','3','4','5','6'].map(v=>({value:v,label:`Cada ${v} horas`})),
 follow:['10','15','30','60'].map(v=>({value:v,label:`Cada ${v} minutos`})),
 max:['0','1','2','3'].map(v=>({value:v,label:v==='0'?'Sin seguimientos':`${v} seguimiento${v==='1'?'':'s'}`}))
};
const reminderTitles={interval:'Frecuencia principal',follow:'Intervalo de seguimiento',max:'Máximo de seguimientos'};
function ReminderPickerModal({field,value,onChoose,onClose}){
 if(!field)return null;
 return <FloatingPickerFrame title={reminderTitles[field]} help='Elegí una opción para tus recordatorios.' onClose={onClose}>
  <ScrollView style={styles.pickerList} contentContainerStyle={{paddingBottom:8}} nestedScrollEnabled>
   {reminderOptions[field].map(option=><Pressable key={option.value} onPress={()=>onChoose(option.value)} style={[styles.pickerOption,value===option.value&&styles.pickerOptionSelected]}><Text style={[styles.pickerOptionText,value===option.value&&styles.pickerOptionTextSelected]}>{option.label}</Text>{value===option.value&&<Icon name='checkmark-circle' size={21} color={primaryText()}/>}</Pressable>)}
  </ScrollView>
 </FloatingPickerFrame>
}

// Selectores Atary: calendario y hora en formato 24 h, sin ventanas nativas de Android.
const MONTHS_ES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const WEEK_ES=['L','M','M','J','V','S','D'];
function AtaryDateModal({visible,value,onChoose,onClose}){
 const [year,month,day]=(value||today()).split('-').map(Number);
 const [shown,setShown]=useState(new Date(year,month-1,1));
 useEffect(()=>{if(visible)setShown(new Date(year,month-1,1))},[visible,value]);
 if(!visible)return null;
 const y=shown.getFullYear(),m=shown.getMonth();
 const offset=(new Date(y,m,1).getDay()+6)%7;
 const total=new Date(y,m+1,0).getDate();
 const cells=Array.from({length:Math.ceil((offset+total)/7)*7},(_,i)=>i-offset+1);
 return <FloatingPickerFrame title='Elegí una fecha' help='Seleccioná el día que quieras registrar.' onClose={onClose}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
   <Pressable onPress={()=>setShown(new Date(y,m-1,1))} style={styles.floatingClose}><Icon name='chevron-back'/></Pressable>
   <Text style={[styles.section,{textTransform:'capitalize'}]}>{MONTHS_ES[m]} {y}</Text>
   <Pressable onPress={()=>setShown(new Date(y,m+1,1))} style={styles.floatingClose}><Icon name='chevron-forward'/></Pressable>
  </View>
  <View style={{flexDirection:'row',marginBottom:6}}>{WEEK_ES.map((d,i)=><Text key={i} style={{width:'14.2857%',textAlign:'center',color:C.muted,fontSize:12,fontWeight:'700'}}>{d}</Text>)}</View>
  <View style={{flexDirection:'row',flexWrap:'wrap'}}>
   {cells.map((d,i)=>{const valid=d>=1&&d<=total;const selected=valid&&value===dateKey(new Date(y,m,d));const isToday=valid&&today()===dateKey(new Date(y,m,d));return <View key={i} style={{width:'14.2857%',padding:2}}>{valid?<Pressable accessibilityRole='button' accessibilityLabel={'Día '+d} onPress={()=>onChoose(dateKey(new Date(y,m,d)))} style={{height:39,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:selected?C.purple:isToday?C.soft:'transparent',borderWidth:isToday&&!selected?1:0,borderColor:C.purple}}><Text style={{color:selected?(C.dark?C.bg:'#FFFFFF'):C.ink,fontWeight:selected?'800':'500'}}>{d}</Text></Pressable>:<View style={{height:39}}/>}</View>})}
  </View>
  <Pressable onPress={()=>onChoose(today())} style={styles.pickerClear}><Text style={styles.pickerClearText}>Ir a hoy</Text></Pressable>
 </FloatingPickerFrame>
}
function AtaryTimeModal({visible,value,onChoose,onClose,title='Elegí una hora'}){
 const [h,setH]=useState('09'),[m,setM]=useState('00');
 useEffect(()=>{if(visible){const parts=(value||clock()).split(':');setH(parts[0]||'09');setM(parts[1]||'00')}},[visible,value]);
 if(!visible)return null;
 const hours=Array.from({length:24},(_,i)=>String(i).padStart(2,'0'));
 const minutes=Array.from({length:60},(_,i)=>String(i).padStart(2,'0'));
 const col=(values,chosen,update)=> <ScrollView style={{height:215,flex:1}} nestedScrollEnabled keyboardShouldPersistTaps='always' contentContainerStyle={{paddingVertical:4}}>{values.map(v=><Pressable key={v} onPress={()=>update(v)} style={[styles.pickerOption,{justifyContent:'center',marginHorizontal:5},chosen===v&&styles.pickerOptionSelected]}><Text style={[styles.pickerOptionText,chosen===v&&styles.pickerOptionTextSelected]}>{v}</Text></Pressable>)}</ScrollView>;
 return <FloatingPickerFrame title={title} help='Elegí la hora y los minutos (formato 24 horas).' onClose={onClose}>
  <View style={{backgroundColor:C.soft,borderRadius:19,padding:12,alignItems:'center',marginBottom:13}}><Text style={{color:C.purple,fontSize:33,fontWeight:'800'}}>{h}:{m}</Text></View>
  <View style={{flexDirection:'row',gap:8,marginBottom:10}}><Text style={[styles.label,{flex:1,textAlign:'center'}]}>Horas</Text><Text style={[styles.label,{flex:1,textAlign:'center'}]}>Minutos</Text></View>
  <View style={{flexDirection:'row'}}>{col(hours,h,setH)}{col(minutes,m,setM)}</View>
  <Button label='Confirmar hora' icon='checkmark' onPress={()=>onChoose(h+':'+m)}/>
 </FloatingPickerFrame>
}
function MealCard({m,onEdit,onRemove,todayCount}){const icon=types.find(x=>x[0]===m.type)?.[1]||'restaurant-outline';return <View style={styles.mealCard}><View style={styles.mealIcon}><Icon name={icon}/></View><View style={{flex:1}}>{todayCount!=null&&<View style={{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:7}}><Text style={[styles.hint,{fontSize:11}]}>Último registro de hoy</Text><View style={{backgroundColor:C.soft,borderColor:C.border,borderWidth:1,borderRadius:12,paddingHorizontal:9,paddingVertical:3}}><Text style={{color:C.ink,fontSize:11,fontWeight:"700"}}>{todayCount} {todayCount===1?"comida":"comidas"} hoy</Text></View></View>}<View style={styles.between}><Text style={styles.mealType}>{m.type}</Text><Text style={styles.hint}>{m.time}</Text></View><Text style={styles.mealDesc}>{m.description}</Text>{(m.beforeEmotion||m.beforeHunger)&&<Text style={styles.mealDetail}>Antes · {m.beforeEmotion||'Sin emoción'}{m.beforeHunger?' · Hambre '+m.beforeHunger+'/5':''}</Text>}{(m.afterEmotion||m.afterSatiety)&&<Text style={styles.mealDetail}>Después · {m.afterEmotion||'Sin emoción'}{m.afterSatiety?' · Saciedad '+m.afterSatiety+'/5':''}</Text>}{isSnack(m)&&!!snackMotives(m).length&&<Text style={styles.mealDetail}>Motivos · {snackMotives(m).join(', ')}</Text>}{isSnack(m)&&!!m.snackFlavor&&<Text style={styles.mealDetail}>Sabor · {m.snackFlavor}</Text>}{isSnack(m)&&(!!snackContexts(m).length||!!m.snackContextNote)&&<Text style={styles.mealDetail}>Contexto · {[...snackContexts(m),m.snackContextNote].filter(Boolean).join(' · ')}</Text>}<NotesPreview m={m}/><View style={[styles.wrap,{marginTop:10}]}><Pressable onPress={onEdit} style={styles.smallAction}><Icon name='pencil-outline' size={15}/><Text style={styles.actionText}>Editar</Text></Pressable><Pressable onPress={onRemove} style={styles.smallAction}><Icon name='trash-outline' size={15} color={C.muted}/><Text style={[styles.actionText,{color:C.muted}]}>Eliminar</Text></Pressable></View></View></View>}
// Vista resumida para Inicio: altura estable aunque haya muchos registros.
function TodayMealPreview({m,count,onEdit}){
 const icon=types.find(x=>x[0]===m.type)?.[1]||'restaurant-outline';
 return <View style={[styles.mealCard,{paddingVertical:12,paddingHorizontal:13,marginBottom:12}]}>
  <View style={[styles.mealIcon,{marginRight:10}]}><Icon name={icon}/></View>
  <View style={{flex:1,minWidth:0}}>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:4,gap:6}}>
    <Text style={[styles.mealType,{flexShrink:1}]} numberOfLines={1}>{m.type} · {m.time}</Text>
    <View style={{backgroundColor:C.soft,borderColor:C.border,borderWidth:1,borderRadius:12,paddingHorizontal:8,paddingVertical:3}}>
     <Text style={{color:C.ink,fontSize:10,fontWeight:'700'}}>{count} {count===1?'comida':'comidas'} hoy</Text>
    </View>
   </View>
   <Text style={[styles.mealDesc,{marginBottom:2}]} numberOfLines={2} ellipsizeMode='tail'>{m.description}</Text>
   <Pressable onPress={onEdit} style={{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:5,marginTop:5}}>
    <Icon name='pencil-outline' size={13} color={C.purple}/><Text style={[styles.hint,{color:C.purple,fontWeight:'700',fontSize:11}]}>Editar último registro</Text>
   </Pressable>
  </View>
 </View>
}
function SettingsBack({title,onBack}){return <Pressable onPress={onBack} style={[styles.back,{alignItems:'center',marginBottom:18}]}><Icon name='arrow-back' size={20} color={C.purple}/><Text style={[styles.title,{fontSize:21,marginLeft:7}]}>{title}</Text></Pressable>}
// Bienvenida animada: se muestra una sola vez por apertura de la aplicación.
// No modifica SQLite, navegación ni la programación de notificaciones.
function WelcomeSplash({onFinish,themeId}){
 const phrase="Tu compañera de todos los días";
 const [typedCount,setTypedCount]=useState(0);
 const reveal=useRef(new Animated.Value(0)).current;
 const floatY=useRef(new Animated.Value(0)).current;
 const name=useRef(new Animated.Value(0)).current;
 const stars=useRef(new Animated.Value(0)).current;
 const goodbye=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
  // Escribir la frase caracter por caracter después de mostrar el nombre.
  let typingInterval;
  const typingStart=setTimeout(()=>{
   typingInterval=setInterval(()=>{
    setTypedCount(count=>{
     if(count>=phrase.length){clearInterval(typingInterval);return count;}
     return count+1;
    });
   },65);
  },1600);
  // La polilla y la A flotan juntas sin escalar, recortar ni deformarse.
  const floating=Animated.loop(Animated.sequence([
   Animated.timing(floatY,{toValue:-7,duration:1500,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
   Animated.timing(floatY,{toValue:0,duration:1500,easing:Easing.inOut(Easing.sin),useNativeDriver:true})
  ]));
  floating.start();
  const animation=Animated.sequence([
   Animated.timing(reveal,{toValue:1,duration:650,easing:Easing.out(Easing.cubic),useNativeDriver:true}),
   Animated.parallel([
    Animated.timing(name,{toValue:1,duration:600,delay:120,useNativeDriver:true}),
    Animated.timing(stars,{toValue:1,duration:420,delay:400,useNativeDriver:true})
   ]),
   Animated.delay(3100),
   Animated.timing(goodbye,{toValue:0,duration:600,useNativeDriver:true})
  ]);
  animation.start(({finished})=>{if(finished)onFinish()});
  return ()=>{clearTimeout(typingStart);clearInterval(typingInterval);animation.stop();floating.stop();};
 },[]);
 const lift=reveal.interpolate({inputRange:[0,1],outputRange:[12,0]});
 return <Animated.View style={[styles.welcomeOverlay,{opacity:goodbye}]}>
  <View style={styles.welcomeCenter}>
   <Animated.View style={{opacity:reveal,transform:[{translateY:lift}],width:198,height:150}} accessibilityLabel='Logo de Atary flotando suavemente'>
    <Animated.Image source={ATARY_LOGOS[themeId]||ATARY_LOGOS.lavanda} resizeMode='contain' style={{width:198,height:150,transform:[{translateY:floatY}]}} />
   </Animated.View>
   <Animated.View style={{opacity:name,alignItems:'center',marginTop:15}}>
    <Text style={styles.welcomeBrand}>Atary</Text>
    <Text style={styles.welcomeTagline}>Tu espacio personal</Text>
    <Text style={styles.welcomePhrase}>{phrase.slice(0,typedCount)}{typedCount<phrase.length ? '▏' : ''}</Text>
   </Animated.View>
  </View>
 </Animated.View>;
}

function NagaTypingIndicator({color}){
 const motion=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  const loop=Animated.loop(Animated.timing(motion,{toValue:1,duration:1050,easing:Easing.linear,useNativeDriver:true}));
  loop.start();return()=>{loop.stop();motion.setValue(0)};
 },[motion]);
 return <View accessibilityLabel='Naga está escribiendo' style={{flexDirection:'row',alignItems:'center',gap:5,paddingVertical:5}}>
  {[0,1,2].map(i=><Animated.View key={i} style={{width:7,height:7,borderRadius:4,backgroundColor:color,opacity:motion.interpolate({inputRange:[0,i/3,(i+0.5)/3,1],outputRange:[.3,.3,1,.3],extrapolate:'clamp'}),transform:[{translateY:motion.interpolate({inputRange:[0,i/3,(i+0.5)/3,1],outputRange:[0,0,-3,0],extrapolate:'clamp'})}]}}/>)}
 </View>;
}

// El paseo mantiene su posición animada entre pasos cercanos y utiliza
// desvanecimiento cruzado cuando el destino está lejos.
function NagaTourOverlay({step,stepIndex,totalSteps,focus,themeId,C,nagaFloat,nagaArrowMotion,overlayRef,endTour,advanceTour,primaryText}){
 const screenHeight=Dimensions.get('window').height;
 const screenWidth=Dimensions.get('window').width;
 const cardHeight=190;
 const availableBottom=screenHeight-105;
 const positionFor=(target)=>{
  const f=target?.key===step.focus?target:null;
  const placeBelow=!!f&&f.y<screenHeight*.40&&f.y+f.height+cardHeight+22<availableBottom;
  return {f,placeBelow,y:f
   ?Math.max(12,Math.min(availableBottom-cardHeight,placeBelow?f.y+f.height+22:f.y-cardHeight-22))
   :Math.max(90,Math.min(screenHeight*.27,availableBottom-cardHeight))};
 };
 const position=positionFor(focus);
 const cardTop=useRef(new Animated.Value(position.y)).current;
 const arrowOpacity=useRef(new Animated.Value(0)).current;
 const [displayFocus,setDisplayFocus]=useState(position.f);
 const [displayBelow,setDisplayBelow]=useState(position.placeBelow);
 const lastStep=useRef(stepIndex);
 const settledY=useRef(position.y);
 const moveId=useRef(0);
 const movingRef=useRef(false);
 const moveRef=useRef(null);
 const arrowRef=useRef(null);
 const targetRef=useRef(position);
 targetRef.current=position;
 const [displayStep,setDisplayStep]=useState(step);
 const [displayIndex,setDisplayIndex]=useState(stepIndex);
 // Una sola transición por paso. El scroll jamás vuelve a mover la burbuja.
 useEffect(()=>{
  if(lastStep.current===stepIndex)return;
  lastStep.current=stepIndex;
  const id=++moveId.current;
  movingRef.current=true;
  moveRef.current?.stop?.();
  arrowRef.current?.stop?.();
  arrowOpacity.setValue(0);
  const destination=targetRef.current;
  setDisplayStep(step);
  setDisplayIndex(stepIndex);
  setDisplayFocus(null);
  setDisplayBelow(destination.placeBelow);
  settledY.current=destination.y;
  const movement=Animated.timing(cardTop,{
   toValue:destination.y,duration:750,easing:Easing.inOut(Easing.cubic),useNativeDriver:true
  });
  moveRef.current=movement;
  movement.start(({finished})=>{
   if(!finished||id!==moveId.current)return;
   movingRef.current=false;
   // El objetivo puede aparecer al terminar la navegación o al deslizar.
   const visible=targetRef.current.f;
   setDisplayFocus(visible);
   setDisplayBelow(destination.placeBelow);
   if(visible){
    arrowRef.current=Animated.timing(arrowOpacity,{toValue:1,duration:300,useNativeDriver:true});
    arrowRef.current.start();
   }
  });
 },[stepIndex]);
 // Solo actualiza la flecha al entrar/salir el objetivo de pantalla.
 // No toca cardTop, de modo que no hay rebotes al deslizar.
 useEffect(()=>{
  if(movingRef.current)return;
  const visible=position.f;
  setDisplayFocus(prev=>prev?.key===visible?.key&&Math.abs((prev?.y||0)-(visible?.y||0))<2?prev:visible);
  arrowRef.current?.stop?.();
  if(visible){
   arrowRef.current=Animated.timing(arrowOpacity,{toValue:1,duration:260,useNativeDriver:true});
   arrowRef.current.start();
  }else arrowOpacity.setValue(0);
 },[position.f?.key,position.f?.y]);
 useEffect(()=>()=>{moveId.current++;moveRef.current?.stop?.();arrowRef.current?.stop?.();},[]);
 const f=displayFocus?.key===displayStep.focus?displayFocus:null;
 const lookingForTarget=!!displayStep.focus&&!f;
 // Calculamos la dirección con las coordenadas REALES, no con el estado
 // "displayBelow", que puede quedar desactualizado al desplazarse.
 const bubbleTop=settledY.current;
 const bubbleBottom=bubbleTop+cardHeight;
 const targetCenterY=f?f.y+f.height/2:0;
 const pointsUp=!!f&&targetCenterY<bubbleTop+cardHeight/2;
 const targetX=f?Math.max(16,Math.min(screenWidth-16,f.x+f.width/2)):0;
 const targetY=f?(pointsUp?f.y+f.height+5:f.y-5):0;
 // La flecha nace en el borde de la burbuja, no en el borde de la pantalla.
 const bubbleLeft=12+88+7;
 const bubbleRight=screenWidth-12;
 const originX=f?Math.max(bubbleLeft+20,Math.min(bubbleRight-20,targetX)):0;
 const originY=pointsUp?bubbleTop:bubbleBottom;
 const bendX=originX+(targetX-originX)*.48;
 const bendY=originY+(targetY-originY)*.58;
 const arrowPath=`M ${originX} ${originY} Q ${bendX} ${bendY} ${targetX} ${targetY}`;
 // Punta calculada a partir de la tangente final de la curva Bézier.
 // Así apunta SIEMPRE al botón, incluso si está arriba o en diagonal.
 const dx=targetX-bendX;
 const dy=targetY-bendY;
 const len=Math.max(1,Math.hypot(dx,dy));
 const ux=dx/len,uy=dy/len;
 const wing=7,headLength=12;
 const baseX=targetX-ux*headLength,baseY=targetY-uy*headLength;
 const arrowHead=`M ${baseX-uy*wing} ${baseY+ux*wing} L ${targetX} ${targetY} L ${baseX+uy*wing} ${baseY-ux*wing}`;
 return <View ref={overlayRef} collapsable={false} pointerEvents='box-none' style={[StyleSheet.absoluteFill,{zIndex:50}]}>
  {f&&<Animated.View pointerEvents='none' style={[StyleSheet.absoluteFill,{opacity:arrowOpacity,transform:[{translateY:nagaArrowMotion.interpolate({inputRange:[0,1],outputRange:[0,pointsUp?-4:4]})}]}]}>
   <Svg width={screenWidth} height={screenHeight} style={StyleSheet.absoluteFill} pointerEvents='none'>
    <Path d={arrowPath} fill='none' stroke={C.purple} strokeWidth={2.6} strokeLinecap='round'/>
    <Path d={arrowHead} fill='none' stroke={C.purple} strokeWidth={2.6} strokeLinecap='round' strokeLinejoin='round'/>
   </Svg>
  </Animated.View>}
  <Animated.View pointerEvents='box-none' style={{position:'absolute',left:12,right:12,top:0,transform:[{translateY:cardTop}]}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
    <Animated.Image source={(NAGA_ART_THEMES[themeId]||NAGA_ART_THEMES.lavanda)[displayStep.mood||'feliz']} resizeMode='contain' style={{width:88,height:88,opacity:1,transform:[{translateY:nagaFloat}]}}/>
    <View style={{flex:1,backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:23,padding:14,elevation:7,shadowColor:C.purple,shadowOpacity:.16,shadowRadius:9}}>
     <View>
      <Text style={{color:C.purple,fontWeight:'800',fontSize:11,marginBottom:5}}>NAGA · {displayIndex+1}/{totalSteps}</Text>
      <Text style={{color:C.ink,fontSize:16,fontWeight:'800',marginBottom:6}}>{displayStep.title}</Text>
      <Text style={{color:C.ink,lineHeight:20,fontSize:13}}>{displayStep.body}</Text>
      {displayStep.focus&&<Text style={{color:C.purple,fontWeight:'700',fontSize:11,marginTop:9}}>{lookingForTarget?(displayStep.focus==='guardarPerfil'?'Deslizá hacia abajo hasta encontrar «Guardar mi perfil»':displayStep.focus==='guardarComida'?'Deslizá hasta encontrar «Guardar comida»':'Deslizá para encontrar el elemento indicado'):'Tocá el elemento que estoy señalando'}</Text>}
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:12,gap:8}}>
       <Pressable onPress={endTour} style={{padding:7}}><Text style={{color:C.muted,fontSize:12}}>Omitir</Text></Pressable>
       {(displayStep.button||displayStep.optional)&&<Pressable onPress={advanceTour} style={{backgroundColor:C.purple,borderRadius:12,paddingHorizontal:12,paddingVertical:9}}><Text style={{color:primaryText,fontWeight:'700',fontSize:12}}>{displayStep.button||'Continuar'}</Text></Pressable>}
      </View>
     </View>
    </View>
   </View>
  </Animated.View>
 </View>;
}

const SNACK_REASONS=['Hambre','Antojo','Ganas de comer','Emoción','Aburrimiento','Costumbre','Otro'];
const SNACK_FLAVORS=['Dulce','Salado','Mixto','Otro'];
const SNACK_CONTEXTS=['Estudiando','Dormí poco','Trabajando','Mirando algo','Con gente','Otro'];
const isSnack=m=>m.type==='Picoteo';
const snackContexts=m=>{try{const x=JSON.parse(m.snackContexts||'[]');return Array.isArray(x)?SNACK_CONTEXTS.filter(t=>x.includes(t)):[];}catch{return [];}};
const snackMotives=m=>{try{const v=JSON.parse(m.snackReasons||'[]');return Array.isArray(v)?SNACK_REASONS.filter(x=>v.includes(x)):[]}catch{return []}};
const daysOffset=(id,n)=>{const d=new Date(id+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const firstDay=id=>daysOffset(id,-((new Date(id+'T12:00:00').getDay()+6)%7));
const shortDate=id=>new Date(id+'T12:00:00').toLocaleDateString('es-AR',{day:'numeric',month:'short'});
const validDay=id=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(id))return false;const d=new Date(id+'T12:00:00');return !Number.isNaN(d.getTime())&&daysOffset(id,0)===id;};
function appAlert(title,message,buttons){
 if(Platform.OS!=='web'){Alert.alert(title,message,buttons);return;}
 const action=buttons?.find(x=>x.style==='destructive')||buttons?.findLast(x=>x.onPress);
 const words=[title,message].filter(Boolean).join('\n\n');
 if(action&&buttons?.length>1){if(window.confirm(words))action.onPress?.();}
 else{window.alert(words);action?.onPress?.();}
}
function AtarySnackForm({record,onClose,onSave}){
 const reduceMotion=useAtaryReduceMotion();
 const [description,setDescription]=useState(record?.description||''),[date,setDate]=useState(record?.date||today()),[time,setTime]=useState(record?.time||clock()),[reasons,setReasons]=useState(()=>snackMotives(record||{})),[note,setNote]=useState(record?.notes||''),[showDate,setShowDate]=useState(false),[showNote,setShowNote]=useState(Boolean(record?.notes)),[error,setError]=useState('');
 const [flavor,setFlavor]=useState(record?.snackFlavor||''),[contexts,setContexts]=useState(()=>snackContexts(record||{})),[contextNote,setContextNote]=useState(record?.snackContextNote||''),[showContextNote,setShowContextNote]=useState(Boolean(record?.snackContextNote));
 const toggle=reason=>setReasons(current=>current.includes(reason)?current.filter(v=>v!==reason):[...current,reason]);
 const submit=()=>{if(!description.trim())return setError('Escribí qué comiste para guardar.');if(!validDay(date)||parseTime(time)===null){setShowDate(true);return setError('Revisá la fecha (AAAA-MM-DD) y la hora (HH:MM).');}onSave({id:record?.id,date,time,description:description.trim(),reasons:SNACK_REASONS.filter(x=>reasons.includes(x)),note:note.trim(),flavor,contexts:SNACK_CONTEXTS.filter(x=>contexts.includes(x)),contextNote:contextNote.trim()});};
 return <Modal visible transparent animationType={Platform.OS==='web'||reduceMotion?'none':'slide'} onRequestClose={onClose} statusBarTranslucent>
 <View style={{flex:1,backgroundColor:'#1913268f',justifyContent:'flex-end',alignItems:'center',padding:10}}>
 <View style={{maxHeight:'92%',width:'100%',maxWidth:490,backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:26,overflow:'hidden'}}>
 <ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={{padding:22}}>
 <View style={{alignSelf:'center',marginBottom:14,width:46,height:4,borderRadius:4,backgroundColor:C.border}}/>
 <View style={styles.between}><Text style={[styles.title,{fontSize:29,flex:1}]}>{record?.id?'Editar picoteo':'Nuevo picoteo'}</Text><Pressable accessibilityRole='button' accessibilityLabel='Cerrar picoteo' onPress={onClose} style={{padding:10}}><Icon name='close-outline' size={23}/></Pressable></View>
 <View style={[styles.between,{marginBottom:16}]}><Text style={styles.hint}>{validDay(date)?shortDate(date):date} · {time}</Text><Pressable accessibilityRole='button' onPress={()=>setShowDate(x=>!x)} style={{padding:8}}><Text style={styles.actionText}>Editar fecha y hora</Text></Pressable></View>
 {showDate&&<View style={styles.twoCols}><View style={{flex:1}}><Field label='Fecha · AAAA-MM-DD' value={date} onChangeText={setDate}/></View><View style={{flex:1}}><Field label='Hora · HH:MM' value={time} onChangeText={setTime}/></View></View>}
 <Field label='¿Qué comiste?' value={description} onChangeText={v=>{setDescription(v);setError('')}} placeholder='Ej.: galletitas saladas'/>
  <View style={[styles.between,{marginBottom:6}]}><Text style={styles.label}>Sabor</Text><Text style={styles.hint}>Opcional</Text></View>
 <View style={[styles.wrap,{marginBottom:16}]}>{SNACK_FLAVORS.map(t=><AnalysisToggle key={t} text={t} label={'Sabor '+t} on={flavor===t} onPress={()=>setFlavor(v=>v===t?'':t)}/>)}</View>

 <View style={styles.between}><Text style={styles.label}>¿Qué influyó?</Text><Text style={styles.hint}>Opcional</Text></View><Text style={[styles.hint,{marginBottom:10}]}>Podés marcar más de un motivo.</Text>
 <View style={styles.wrap}>{SNACK_REASONS.map(x=><Pressable key={x} accessibilityRole='button' accessibilityLabel={x} accessibilityState={{selected:reasons.includes(x)}} onPress={()=>toggle(x)} style={{paddingVertical:10,paddingHorizontal:13,borderRadius:24,borderWidth:1,borderColor:reasons.includes(x)?C.purple:C.border,backgroundColor:reasons.includes(x)?C.soft:C.white}}><Text style={{color:reasons.includes(x)?C.purple:C.ink,fontWeight:reasons.includes(x)?'700':'500'}}>{reasons.includes(x)?'✓ ':''}{x}</Text></Pressable>)}</View>
 <View style={[styles.between,{marginTop:14,marginBottom:6}]}><Text style={styles.label}>¿En qué contexto?</Text><Text style={styles.hint}>Opcional</Text></View>
 <Text style={[styles.hint,{marginBottom:8}]}>¿Qué estaba pasando en ese momento?</Text>
 <View style={styles.wrap}>{SNACK_CONTEXTS.map(t=><AnalysisToggle key={t} text={t} label={'Contexto '+t} on={contexts.includes(t)} onPress={()=>setContexts(xs=>xs.includes(t)?xs.filter(x=>x!==t):[...xs,t])}/>)}</View>
 <Pressable accessibilityRole='button' onPress={()=>setShowContextNote(v=>!v)} style={{paddingTop:10,paddingBottom:5}}><Text style={styles.actionText}>{showContextNote?'Ocultar nota de contexto':'+ Agregar una nota de contexto'}</Text></Pressable>
 {showContextNote&&<Field label='Nota de contexto (opcional)' value={contextNote} onChangeText={setContextNote} placeholder='Ej.: estaba preparando un examen' multiline/>}

 <Pressable accessibilityRole='button' onPress={()=>setShowNote(x=>!x)} style={{paddingVertical:14}}><Text style={styles.actionText}>{showNote?'Ocultar nota':'+ Agregar una nota'}</Text></Pressable>
 {showNote&&<Field label='Nota (opcional)' value={note} onChangeText={setNote} multiline/>}
 {!!error&&<Text accessibilityRole='alert' style={[styles.body,{marginBottom:9,color:C.purple}]}>{error}</Text>}
 <Button label={record?.id?'Guardar cambios':'Guardar picoteo'} icon='checkmark-circle-outline' onPress={submit}/>
 </ScrollView></View></View></Modal>;
}
function AtaryQuickHistory({rows,week,setWeek,day,setDay,onEdit,onRemove}){
 const [expanded,setExpanded]=useState(null);
 const end=daysOffset(week,6), weekRows=rows.filter(m=>m.date>=week&&m.date<=end), dateRows=weekRows.filter(m=>!day||m.date===day);
 const days=Array.from({length:7},(_,i)=>daysOffset(week,i));
 const groups=[...new Set(dateRows.map(x=>x.date))];
 const move=n=>{setWeek(daysOffset(week,n*7));setDay('');setExpanded(null);};
 return <View>
 <View style={[styles.between,{marginBottom:8}]}><Text style={[styles.section,{flex:1}]}>{shortDate(week)} – {shortDate(end)}</Text><View style={{flexDirection:'row',gap:5}}>{[[-1,'Semana anterior','chevron-back-outline'],[1,'Semana siguiente','chevron-forward-outline']].map(([n,label,icon])=><Pressable key={n} accessibilityRole='button' accessibilityLabel={label} onPress={()=>move(n)} style={{padding:10,borderRadius:12,borderWidth:1,borderColor:C.border,backgroundColor:C.white}}><Icon name={icon} size={17}/></Pressable>)}</View></View>
 <View style={{flexDirection:'row',gap:3,marginBottom:12}}>{days.map((d,i)=>{const active=d===day,has=weekRows.some(x=>x.date===d), fg=active?(C.nature?C.buttonInk:'#FFF'):C.ink;return <Pressable key={d} accessibilityRole='button' accessibilityLabel={prettyDate(d)} accessibilityState={{selected:active}} onPress={()=>{setDay(active?'':d);setExpanded(null);}} style={{flex:1,minHeight:54,paddingVertical:5,alignItems:'center',justifyContent:'center',backgroundColor:active?C.purple:'transparent',borderRadius:13}}><Text style={{color:fg,fontSize:10,fontWeight:'700'}}>{'LMMJVSD'[i]}</Text><Text style={{color:fg,fontWeight:'800'}}>{Number(d.slice(-2))}</Text><View style={{width:4,height:4,borderRadius:3,marginTop:3,backgroundColor:has?(active?fg:C.purple):'transparent'}}/></Pressable>;})}</View>
 {!!day&&<Pressable accessibilityRole='button' onPress={()=>setDay('')} style={{paddingVertical:7}}><Text style={styles.actionText}>Ver semana completa</Text></Pressable>}
 {!groups.length&&<View style={styles.empty}><Icon name='calendar-outline' size={28}/><Text style={styles.emptyTitle}>{day?'No hay registros ese día':'No hay registros esta semana'}</Text></View>}
 {groups.map(d=>{const items=dateRows.filter(x=>x.date===d).sort((a,b)=>a.time.localeCompare(b.time));return <View key={d} style={{marginVertical:9}}>
 <View style={[styles.between,{marginBottom:8}]}><Text style={[styles.section,{flex:1}]}>{prettyDate(d)}</Text><Text style={styles.hint}>{items.length} {items.length===1?'registro':'registros'}</Text></View>
 <View style={[styles.panel,{paddingVertical:0,paddingHorizontal:12,marginBottom:0}]}>{items.map((m,i)=><View key={m.id} style={i?{borderTopWidth:1,borderTopColor:C.border}:null}>
 <Pressable accessibilityRole='button' accessibilityState={{expanded:expanded===m.id}} onPress={()=>setExpanded(v=>v===m.id?null:m.id)} style={{paddingVertical:11,flexDirection:'row',alignItems:'center',gap:10}}>
 <View style={{backgroundColor:C.soft,width:32,height:32,borderRadius:10,alignItems:'center',justifyContent:'center'}}><Icon size={17} name={isSnack(m)?'nutrition-outline':types.find(x=>x[0]===m.type)?.[1]||'restaurant-outline'}/></View><View style={{flex:1}}><Text style={{color:C.ink,fontWeight:'700'}} numberOfLines={2}>{m.description}</Text><Text style={styles.hint}>{m.type}{isSnack(m)&&snackMotives(m).length?' · '+snackMotives(m).join(', '):''}</Text></View><Text style={styles.hint}>{m.time}</Text><Icon size={15} name={expanded===m.id?'chevron-up-outline':'chevron-forward-outline'}/>
 </Pressable>{expanded===m.id&&<View style={{paddingBottom:12}}><MealCard m={m} onEdit={()=>onEdit(m)} onRemove={()=>onRemove(m)}/></View>}</View>)}</View></View>;})}
 </View>;
}
const MEAL_GRID_TYPES=['Desayuno','Almuerzo','Merienda','Cena'];
const GRID_SHORT={Desayuno:'Desayuno',Almuerzo:'Almuerzo',Merienda:'Merienda',Cena:'Cena',Picoteo:'Picoteos'};
const GRID_MENUS={
 Desayuno:['Tostadas con queso y mate','Yogur con avena y banana','Café con leche y tostadas','Huevos revueltos y pan','Avena con manzana'],
 Almuerzo:['Arroz con verduras y pollo','Tarta de zapallitos con ensalada','Fideos con salsa de tomate','Sándwich de pollo y tomate','Guiso de lentejas','Empanadas y ensalada'],
 Merienda:['Mate con tostadas','Yogur y una pera','Café con leche y galletitas','Licuado de banana','Pan con queso'],
 Cena:['Omelette y ensalada','Sopa de verduras y pan','Pizza casera','Milanesas con puré','Pescado con papas','Tortilla de papa'],
 Picoteo:['Galletitas saladas','Un puñadito de nueces','Dos cuadraditos de chocolate','Uvas','Pan con queso','Una manzana']
};
const GRID_SKIP={Desayuno:[2,8,15,20,26],Almuerzo:[7,19],Merienda:[0,2,4,6,7,9,11,12,13,15,17,19,20,22,24,26,28],Cena:[3,12,17,25],Picoteo:[1,4,5,8,9,11,14,16,18,20,22,23,24,26,28,29]};
function monthExample(dates){
 const rs=[],hours={Desayuno:8,Almuerzo:13,Merienda:17,Cena:21,Picoteo:16},mins=['05','15','20','30','40','45'];
 dates.forEach((date,jj)=>{const i=jj%30;
  [...MEAL_GRID_TYPES,'Picoteo'].forEach((type,j)=>{
   if(GRID_SKIP[type].includes(i)||i===11)return;
   const menu=GRID_MENUS[type];
   const reasons=['Antojo','Hambre','Ganas de comer','Emoción','Aburrimiento','Costumbre'];
   rs.push({id:'fixture-'+date+'-'+j,date,time:String(hours[type]).padStart(2,'0')+':'+mins[(i+2*j)%mins.length],type,description:menu[(i*7+j)%menu.length],...(type==='Picoteo'?{time:['10:15','12:20','16:45','17:05','18:30','20:20'][i%6],snackFlavor:['Salado','Dulce','Dulce','Mixto','Salado','','Dulce'][i%7],snackContexts:JSON.stringify(i%3===0?[SNACK_CONTEXTS[i%5],SNACK_CONTEXTS[(i+2)%5]]:[SNACK_CONTEXTS[i%5]])}:{}),snackReasons:JSON.stringify(type==='Picoteo'?(i%3===0?[reasons[i%6],reasons[(i+4)%6]]:[reasons[i%6]]):[])});
  });
  if([6,17,27].includes(i))rs.push({id:'fixture-extra-'+date,date,time:'19:10',type:'Picoteo',description:'Frutos secos',snackFlavor:'Salado',snackContexts:'["Estudiando"]',snackReasons:'["Hambre"]'});
 });
 return rs;
}
const ATARY_PERIODS=[['15','15 días'],['30','30 días'],['60','60 días'],['6m','6 meses'],['1a','1 año']];
const ANALYSIS_TYPES=[...MEAL_GRID_TYPES,'Picoteo'];
const TIME_BANDS=['00 a 06','06 a 12','12 a 18','18 a 00'];
const PERIOD_FORMAT=new Intl.DateTimeFormat('es-AR',{day:'numeric',month:'short',year:'numeric'});
function periodWindow(last,p){
 if(/^\d+$/.test(p))return {first:daysOffset(last,1-Number(p)),n:Number(p)};
 const final=new Date(last+'T12:00:00'), previous=new Date(final.getFullYear(),final.getMonth()-(p==='6m'?6:12),1,12);
 const max=new Date(previous.getFullYear(),previous.getMonth()+1,0,12).getDate();
 previous.setDate(Math.min(final.getDate(),max));
 const day=previous.getFullYear()+'-'+String(previous.getMonth()+1).padStart(2,'0')+'-'+String(previous.getDate()).padStart(2,'0');
 const first=daysOffset(day,1), n=Math.round((Date.parse(last+'T00:00:00Z')-Date.parse(first+'T00:00:00Z'))/86400000)+1;
 return {first,n};
}
function AnalysisToggle({text,on,onPress,compact=false,label}){
 return <Pressable accessibilityRole='button' accessibilityLabel={label||text} accessibilityState={{selected:on}} onPress={onPress} style={{minHeight:38,alignItems:'center',justifyContent:'center',borderRadius:20,paddingVertical:6,paddingHorizontal:compact?9:12,borderWidth:1,borderColor:on?C.purple:C.border,backgroundColor:on?C.soft:C.white}}><Text style={{color:on?C.purple:C.ink,fontWeight:on?'800':'500',fontSize:compact?11:12}}>{text}</Text></Pressable>;
}
const IS_ATARY_TEST_BUILD = true;
function useAtaryReduceMotion(){
 const [reduce,setReduce]=useState(true);
 useEffect(()=>{
  if(Platform.OS==='web'&&typeof window!=='undefined'&&window.matchMedia){
   const query=window.matchMedia('(prefers-reduced-motion: reduce)'), sync=()=>setReduce(query.matches);
   sync();query.addEventListener?.('change',sync);return()=>query.removeEventListener?.('change',sync);
  }
  let mounted=true;
  AccessibilityInfo.isReduceMotionEnabled?.().then(v=>{if(mounted)setReduce(v);}).catch(()=>{});
  const sub=AccessibilityInfo.addEventListener?.('reduceMotionChanged',setReduce);
  return()=>{mounted=false;sub?.remove?.();};
 },[]);
 return reduce;
}
function AtaryBarMotion({fraction,accent,dimmed,reduceMotion}){
 const progress=useRef(new Animated.Value(0)).current;
 useEffect(()=>{
  if(reduceMotion){progress.setValue(fraction);return;}
  const anim=Animated.timing(progress,{toValue:fraction,duration:320,easing:Easing.out(Easing.cubic),useNativeDriver:false,isInteraction:false});
  anim.start();return()=>anim.stop();
 },[fraction,reduceMotion,progress]);
 const width=progress.interpolate({inputRange:[0,1],outputRange:['0%','100%'],extrapolate:'clamp'});
 return <Animated.View pointerEvents='none' style={{height:12,width,borderRadius:6,backgroundColor:accent?(C.dark?'#DAA9C8':'#AD638E'):C.purple,opacity:dimmed?0.72:1}}/>;
}
function useAtaryAnalysisTransition(key){
 const reduce=useAtaryReduceMotion(), fade=useRef(new Animated.Value(1)).current;
 useEffect(()=>{
  if(reduce){fade.setValue(1);return;}
  fade.setValue(.86);
  const animation=Animated.timing(fade,{toValue:1,duration:210,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web',isInteraction:false});
  animation.start();return()=>animation.stop();
 },[fade,key,reduce]);
 return {opacity:fade,transform:[{translateY:fade.interpolate({inputRange:[.86,1],outputRange:[4,0],extrapolate:'clamp'})}]};
}

function AnalysisBars({items,max,onSelect,units='días',axis=true,selected}){
 const reduceMotion=useAtaryReduceMotion();
 const M=Math.max(1,max), ticks=Array.from({length:4},(_,i)=>Math.round(M*i/3));
 const label={width:84,paddingRight:4,color:C.ink,fontSize:12,fontWeight:'600'};
 const val={width:30,textAlign:'right',color:C.ink,fontSize:13,fontWeight:'800'};
 return <View>
 <View style={{position:'relative'}}>
 {axis&&<View pointerEvents='none' style={{position:'absolute',top:0,bottom:23,left:84,right:30,flexDirection:'row',justifyContent:'space-between'}}>{ticks.map((_,i)=><View key={i} style={{width:1,backgroundColor:C.border}}/>)}</View>}
 {items.map(({id,name,n,accent})=>{const Body=onSelect?Pressable:View;return <Body key={id} {...(onSelect?{accessibilityRole:'button',accessibilityLabel:name+': '+n+' '+units,accessibilityState:{expanded:selected===id},onPress:()=>onSelect(id)}:{})} style={{flexDirection:'row',alignItems:'center',minHeight:onSelect?42:31,marginTop:accent?3:0,borderTopWidth:accent?1:0,borderTopColor:C.border}}>
 <Text style={[label,selected===id&&{color:C.purple,fontWeight:'800'}]}>{name}</Text>
 <View style={{flex:1,minWidth:48}}><AtaryBarMotion fraction={Math.min(n,M)/M} accent={accent} dimmed={Boolean(selected&&selected!==id&&selected!=='routine')} reduceMotion={reduceMotion}/></View><Text style={val}>{n}</Text>
 </Body>;})}
 {axis&&<View style={{flexDirection:'row',height:24}}><View style={{width:84}}/><View style={{flex:1,flexDirection:'row',justifyContent:'space-between',borderTopWidth:1,borderTopColor:C.border}}>{ticks.map((n,i)=><Text key={i} style={{fontSize:10,color:C.muted,marginTop:3}}>{n}</Text>)}</View><View style={{width:30}}/></View>}
 </View></View>;
}
function AnalysisHour({rows}){
 const bins=TIME_BANDS.map((name,i)=>({id:i,name,n:0}));
 let without=0;
 rows.forEach(r=>{const t=parseTime(r.time||'');if(t===null){without++;return;}const i=Math.floor(Number(r.time.slice(0,2))/6);if(bins[i])bins[i].n++;else without++;});
 const top=Math.max(...bins.map(x=>x.n)), first=bins.filter(x=>x.n===top).map(x=>x.name);
 return <View style={{paddingTop:8}}>
 <Text style={styles.section}>¿A qué hora?</Text><Text style={[styles.hint,{marginBottom:8}]}>Cantidad de registros por franja</Text>
 <AnalysisBars items={bins} max={top} units='registros' axis={false}/>
 {top>0&&<Text style={[styles.hint,{marginTop:6}]}>Más registros: {first.join(' y ')} h.</Text>}
 {without>0&&<Text style={styles.hint}>Sin hora válida: {without}.</Text>}
 </View>;
}
function AtaryMonthlyGrid({rows}){
 const last=today(),isWeb=Platform.OS==='web',allowDemo=isWeb||IS_ATARY_TEST_BUILD;
 const [demo,setDemo]=useState(()=>allowDemo&&settingRead('preview_month_visible',isWeb?'yes':'no')==='yes');
 const [mode,setMode]=useState('meals'),[period,setPeriod]=useState('30'),[filter,setFilter]=useState('all'),[context,setContext]=useState('all');
 const analysisMotion=useAtaryAnalysisTransition(mode);
 const [config,setConfig]=useState(false),[contextBox,setContextBox]=useState(false),[hours,setHours]=useState(false),[allReasons,setAllReasons]=useState(false),[marked,setMarked]=useState('');
 const [routine,setRoutine]=useState(()=>{try{const v=JSON.parse(settingRead('chart_meal_types','null'));return Array.isArray(v)&&v.some(t=>MEAL_GRID_TYPES.includes(t))?MEAL_GRID_TYPES.filter(t=>v.includes(t)):[...MEAL_GRID_TYPES];}catch{return [...MEAL_GRID_TYPES]}});
 const {first,n}=periodWindow(last,period);
 const dates=Array.from({length:n},(_,i)=>daysOffset(first,i));
 const allDemo=React.useMemo(()=>demo?monthExample(Array.from({length:390},(_,i)=>daysOffset(last,i-389))):[],[demo,last]);
 const source=(demo?allDemo:rows).filter(x=>x.date>=first&&x.date<=last);
 const category=r=>r.type==='Snack'?'Picoteo':r.type;
 const byType=Object.fromEntries(ANALYSIS_TYPES.map(t=>[t,new Set(source.filter(r=>category(r)===t).map(r=>r.date))]));
 const complete=dates.filter(d=>routine.every(t=>byType[t].has(d))).reverse();
 const planned=routine.length*n, logged=routine.reduce((a,t)=>a+byType[t].size,0);
 const snacks=source.filter(r=>category(r)==='Picoteo'), meals=source.length-snacks.length;
 const foodNames={Desayuno:'Desayunos',Almuerzo:'Almuerzos',Merienda:'Meriendas',Cena:'Cenas'};
 const primaryTotal=filter==='all'?{value:logged+' / '+planned,title:'Comidas de tu rutina',hint:'Registradas / previstas'}:
  filter==='Picoteo'?{value:String(snacks.length),title:'Picoteos registrados',hint:byType.Picoteo.size+' días con picoteo · sin meta'}:
  {value:String(byType[filter].size)+(routine.includes(filter)?' / '+n:''),title:foodNames[filter],hint:routine.includes(filter)?'Registrados / previstos':'Días con registro · no está en tu rutina'};
 const pickedMeals=filter==='all'?source.filter(r=>category(r)!=='Picoteo'):source.filter(r=>category(r)===filter);
 const barTypes=filter==='all'?ANALYSIS_TYPES:[filter];
 const ordered=routine.map(t=>({t,n:byType[t].size})).sort((a,b)=>a.n-b.n);
 const least=source.length&&ordered[0]&&ordered[0].n<ordered[ordered.length-1].n?ordered.filter(x=>x.n===ordered[0].n):[];
 const selectedSnacks=context==='all'?snacks:snacks.filter(r=>context==='__none'?(!snackContexts(r).length&&!r.snackContextNote?.trim()):snackContexts(r).includes(context));
 const order=(a,b)=>(b.date+b.time).localeCompare(a.date+a.time);
 const motives=SNACK_REASONS.map(t=>({id:t,name:t,n:selectedSnacks.filter(r=>snackMotives(r).includes(t)).length})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
 const flavors=[...SNACK_FLAVORS,'Sin indicar'].map(t=>({id:t,n:selectedSnacks.filter(r=>(SNACK_FLAVORS.includes(r.snackFlavor)?r.snackFlavor:'Sin indicar')===t).length}));
 const noReason=selectedSnacks.filter(r=>!snackMotives(r).length).length;
 const inspected=marked&&marked!=='routine'?(mode==='meals'?source.filter(r=>category(r)===marked):selectedSnacks.filter(r=>marked==='Motivo sin indicar'?!snackMotives(r).length:snackMotives(r).includes(marked))).sort(order):[];
 const toggleRoutine=t=>{const update=routine.includes(t)?routine.filter(x=>x!==t):MEAL_GRID_TYPES.filter(x=>x===t||routine.includes(x));if(update.length){settingWrite('chart_meal_types',JSON.stringify(update));setRoutine(update);}};
 const choose=t=>setMarked(x=>x===t?'':t);
 const toggleDemo=()=>{settingWrite('preview_month_visible',demo?'no':'yes');setDemo(!demo);setMarked('');};
 const block={borderWidth:1,borderColor:C.border,borderRadius:17,padding:12,marginTop:11,backgroundColor:C.white};
 return <View style={[styles.panel,{width:'100%',maxWidth:570,alignSelf:'center',padding:13}]}>
 <View style={[styles.between,{marginBottom:5}]}><Text style={[styles.section,{fontSize:21,flex:1}]}>Tus registros de cerca</Text><Icon name='sparkles-outline' color={C.purple} size={23}/></View>
 <View style={{flexDirection:'row',gap:6,marginBottom:12,backgroundColor:C.soft,padding:4,borderRadius:22}}>{[['meals','Comidas'],['snacks','Picoteos']].map(([id,label])=><Pressable key={id} accessibilityRole='button' accessibilityState={{selected:mode===id}} onPress={()=>{setMode(id);setMarked('');}} style={{flex:1,alignItems:'center',paddingVertical:8,borderRadius:18,backgroundColor:mode===id?C.white:C.soft}}><Text style={{color:mode===id?C.purple:C.ink,fontWeight:mode===id?'800':'500'}}>{label}</Text></Pressable>)}</View>
 <Text style={[styles.label,{marginBottom:6}]}>Período</Text>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>{ATARY_PERIODS.map(([id,label])=><AnalysisToggle key={id} text={label} compact on={period===id} onPress={()=>{setPeriod(id);setMarked('');}}/>)}</View>
 <Text accessibilityLiveRegion='polite' style={[styles.hint,{marginTop:6}]}>{PERIOD_FORMAT.format(new Date(first+'T12:00:00'))} – {PERIOD_FORMAT.format(new Date(last+'T12:00:00'))}{demo?' · Datos ficticios':''}</Text>

 <Animated.View style={analysisMotion}>{mode==='meals'?<>
 <Text style={[styles.label,{marginTop:12,marginBottom:6}]}>Tipo de comida</Text>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:5}}>{[['all','Todas'],...ANALYSIS_TYPES.map(t=>[t,GRID_SHORT[t]])].map(([id,label])=><AnalysisToggle key={id} label={'Filtrar '+label} text={label} compact on={filter===id} onPress={()=>{setFilter(id);setMarked('');}}/>)}</View>
 <View style={block}><Text style={[styles.section,{marginBottom:5}]}>Días con registro</Text>
 <AnalysisBars max={n} selected={marked} onSelect={choose} items={barTypes.map(t=>({id:t,name:GRID_SHORT[t],n:byType[t].size,accent:t==='Picoteo'}))}/>
 </View>
 <View style={[block,{backgroundColor:C.soft}]}><Text style={[styles.hint,{fontWeight:'800',color:C.purple,marginBottom:8}]}>TOTALES DEL PERÍODO</Text>
 <View style={{flexDirection:'row',gap:8}}>
 <View style={{flex:1}}><Text style={{fontSize:24,fontWeight:'800',color:C.purple}}>{primaryTotal.value}</Text><Text style={[styles.body,{fontWeight:'700'}]}>{primaryTotal.title}</Text><Text style={styles.hint}>{primaryTotal.hint}</Text></View>
 <View style={{flex:1,borderLeftWidth:1,borderLeftColor:C.border,paddingLeft:8}}><Text style={{fontSize:24,fontWeight:'800',color:C.purple}}>{source.length}</Text><Text style={[styles.body,{fontWeight:'700'}]}>Registros en total</Text><Text style={styles.hint}>{meals} comidas + {snacks.length} picoteos</Text></View>
 </View></View>
 <View style={block}>
 <Pressable accessibilityRole='button' accessibilityState={{expanded:marked==='routine'}} onPress={()=>choose('routine')}><Text style={{color:C.ink,fontWeight:'800'}}>{complete.length} de {n} días con tu rutina registrada</Text></Pressable>
 {marked==='routine'&&<Text style={[styles.hint,{marginTop:5}]}>{complete.length?complete.map(shortDate).join(' · '):'Todavía no hay días con todos los tipos elegidos registrados.'}</Text>}
 {!!least.length&&<Text style={[styles.hint,{marginTop:5}]}>Menos registrada{least.length>1?'s':''}: {least.map(x=>x.t).join(', ')} ({least[0].n} días).</Text>}
 <Pressable accessibilityRole='button' onPress={()=>setConfig(v=>!v)} style={{marginTop:9,minHeight:32}}><Text style={styles.actionText}>{config?'Cerrar configuración de rutina':'Elegir qué comidas cuentan'}</Text></Pressable>
 {config&&<View style={styles.wrap}>{MEAL_GRID_TYPES.map(t=><AnalysisToggle key={t} text={t} label={'Contar '+t+' para la rutina'} on={routine.includes(t)} onPress={()=>toggleRoutine(t)}/>)}</View>}
 </View>
 <Pressable accessibilityRole='button' accessibilityState={{expanded:hours}} onPress={()=>setHours(v=>!v)} style={{paddingVertical:9}}><Text style={styles.actionText}>{hours?'Ocultar franjas horarias':'Ver franjas horarias'}</Text></Pressable>
 {hours&&<View style={block}><AnalysisHour rows={pickedMeals}/><Text style={styles.hint}>{filter==='all'?'Comidas, sin picoteos':GRID_SHORT[filter]}</Text></View>}
 </>:<>
 <View style={[styles.between,{marginTop:10,gap:5}]}><Pressable accessibilityRole='button' accessibilityState={{expanded:contextBox}} onPress={()=>setContextBox(v=>!v)} style={{padding:8,borderRadius:17,borderWidth:1,borderColor:C.border,maxWidth:'72%'}}><Text numberOfLines={1} style={styles.actionText}>Contexto: {context==='all'?'todos':context==='__none'?'sin indicar':context} {contextBox?'⌃':'⌄'}</Text></Pressable><Text style={styles.hint}>{selectedSnacks.length} {selectedSnacks.length===1?"picoteo":"picoteos"}</Text></View>
 {contextBox&&<View style={[styles.wrap,{marginTop:7}]}>{[['all','Todos'],...SNACK_CONTEXTS.map(x=>[x,x]),['__none','Sin indicar']].map(([id,v])=><AnalysisToggle key={id} label={'Contexto '+v} text={v} on={context===id} onPress={()=>{setContext(id);setMarked('');setContextBox(false);}}/>)}</View>}
 <View style={block}><View style={styles.between}><Text style={styles.section}>¿Qué influyó?</Text>{motives.length>3&&<Pressable accessibilityRole='button' onPress={()=>setAllReasons(v=>!v)}><Text style={styles.actionText}>{allReasons?'Ver menos':'Ver todos'}</Text></Pressable>}</View>
 {!!motives.length&&<AnalysisBars axis={false} max={selectedSnacks.length} items={allReasons?motives:motives.slice(0,3)} selected={marked} onSelect={choose} units='picoteos'/>}
 {!motives.length&&<Text style={styles.hint}>No hay motivos registrados para esta consulta.</Text>}
 {!!noReason&&<Pressable accessibilityRole='button' onPress={()=>choose('Motivo sin indicar')}><Text style={styles.actionText}>Sin indicar: {noReason}</Text></Pressable>}
 <Text style={[styles.hint,{marginTop:7}]}>Un picoteo puede tener más de un motivo.</Text></View>
 <View style={block}><Text style={styles.section}>Sabores</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:5,marginTop:8}}>{flavors.map(({id,n})=><View key={id} style={{backgroundColor:C.soft,borderRadius:11,minWidth:67,padding:7,alignItems:'center'}}><Text style={{fontSize:17,fontWeight:'800',color:C.purple}}>{n}</Text><Text style={styles.hint}>{id}</Text></View>)}</View></View>
 <View style={block}><AnalysisHour rows={selectedSnacks}/></View>
 </>}
 {!!marked&&marked!=='routine'&&<View style={[block,{backgroundColor:C.soft}]}><Text style={styles.section}>{GRID_SHORT[marked]||marked}</Text>
 {!inspected.length?<Text style={styles.hint}>Sin registros para esta consulta.</Text>:<ScrollView style={{maxHeight:215}} nestedScrollEnabled>{inspected.map(r=><Text key={r.id} style={[styles.body,{paddingVertical:4}]}>{shortDate(r.date)} · {r.time} · {r.description}{snackContexts(r).length?' · '+snackContexts(r).join(', '):''}</Text>)}</ScrollView>}
 <Pressable accessibilityRole='button' onPress={()=>setMarked('')} style={{paddingTop:7}}><Text style={styles.actionText}>Cerrar detalle</Text></Pressable></View>}
 <Text style={[styles.hint,{marginTop:10}]}>Sin registro no significa que no hayas comido.</Text>
 {allowDemo&&<Pressable accessibilityRole='button' onPress={toggleDemo} style={{alignSelf:'flex-start',paddingTop:8,paddingBottom:4}}><Text style={styles.actionText}>{demo?'Quitar datos ficticios':'Mostrar datos ficticios'}</Text></Pressable>}
 </Animated.View></View>;
}
function seedWebDemo(){
 if(Platform.OS!=='web'||settingRead('preview_seed_v1'))return;
 const d=today();
 for(const [date,time,type,description,notes,motives] of [[d,'08:45','Desayuno','Tostadas con queso','','[]'],[d,'13:15','Almuerzo','Arroz con verduras','Nota de ejemplo.','[]'],[d,'17:20','Picoteo','Galletitas saladas','','["Antojo","Aburrimiento"]'],[daysOffset(d,-1),'20:30','Cena','Tarta de zapallitos','','[]'],[daysOffset(d,-7),'12:50','Almuerzo','Ensalada con arroz','','[]']]){
 db.runSync('INSERT INTO meals(date,time,type,description,notes,snackReasons,createdAt) VALUES (?,?,?,?,?,?,?)',date,time,type,description,notes,motives,new Date().toISOString());}
 settingWrite('preview_seed_v1','yes');
}
seedWebDemo();

export default function App(){
 const [lockedThemeInfo,setLockedThemeInfo]=useState(null);
 const [nagaTour,setNagaTour]=useState(false);
 const [nagaFocus,setNagaFocus]=useState(null);
 const nagaArrowMotion=useRef(new Animated.Value(0)).current;
 useEffect(()=>{const loop=Animated.loop(Animated.sequence([Animated.timing(nagaArrowMotion,{toValue:1,duration:900,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),Animated.timing(nagaArrowMotion,{toValue:0,duration:900,easing:Easing.inOut(Easing.sin),useNativeDriver:true})]));loop.start();return()=>loop.stop()},[nagaArrowMotion]);
 const nagaTargets=useRef({});
 const nagaOverlayRef=useRef(null);
 const nagaFloat=useRef(new Animated.Value(0)).current;
 const nagaScrollViewportHeight=useRef(0);
 const nagaChatTimers=useRef([]);
 const [nagaTypingCount,setNagaTypingCount]=useState(0);
 useEffect(()=>()=>{nagaChatTimers.current.forEach(clearTimeout);nagaChatTimers.current=[];},[]);
 useEffect(()=>{const loop=Animated.loop(Animated.sequence([Animated.timing(nagaFloat,{toValue:-7,duration:1350,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),Animated.timing(nagaFloat,{toValue:0,duration:1350,easing:Easing.inOut(Easing.sin),useNativeDriver:true})]));loop.start();return()=>loop.stop()},[]);
 const registerNagaTarget=(key,ref)=>{if(ref)nagaTargets.current[key]=ref;else delete nagaTargets.current[key];};
 const measureNagaTarget=(key)=>{
  const node=nagaTargets.current[key],overlay=nagaOverlayRef.current;
  if(!node||!overlay)return;
  overlay.measureInWindow?.((ox,oy,ow,oh)=>node.measureInWindow?.((x,y,width,height)=>{
   if(!(width>0&&height>0&&ow>0&&oh>0))return;
   const next={x:x-ox,y:y-oy,width,height,key,radius:key==='avatar'?width/2:key.startsWith('nav')?16:key==='agua150'||key==='registrar'||key==='guardarPerfil'||key==='guardarComida'?height/2:14};
   // El usuario desplaza manualmente. Solo mostramos el foco cuando el control
   // está completamente visible dentro de la zona desplazable.
   const isScrollable=key!=='avatar'&&!key.startsWith('nav');
   const viewportTop=78;
   const viewportBottom=Math.min(oh-82,viewportTop+nagaScrollViewportHeight.current);
   const visible=isScrollable
    ? next.y>=viewportTop+3 && next.y+height<=viewportBottom-3
    : next.y>=0 && next.y+height<=oh;
   if(!visible){setNagaFocus(prev=>prev?.key===key?null:prev);return;}
   setNagaFocus(prev=>prev&&prev.key===key&&Math.abs(prev.x-next.x)<1&&Math.abs(prev.y-next.y)<1&&Math.abs(prev.width-width)<1&&Math.abs(prev.height-height)<1?prev:next);
  }));
 };

 const [nagaStep,setNagaStep]=useState(0);
 const [nagaQuestion,setNagaQuestion]=useState('');
 const [nagaChat,setNagaChat]=useState([]);
 const [nagaSeen,setNagaSeen]=useState(()=>settingRead('naga_tour_seen_v2','')==='yes');
 const [patternId,setPatternId]=useState('ninguno');
  const [themeId,setThemeId]=useState(getSavedTheme),[settingsPage,setSettingsPage]=useState('menu'),[toast,setToast]=useState('');
 const settingsPageRef=useRef('menu');
  const [showWelcome,setShowWelcome]=useState(true);

 const [tab,setTab]=useState('Inicio'),[meals,setMeals]=useState([]),[settings,setSettings]=useState(getSettings()),[profile,setProfile]=useState(getProfile()),[editing,setEditing]=useState(null),[permission,setPermission]=useState('unknown');
 const [waterLogs,setWaterLogs]=useState(()=>db.getAllSync('SELECT * FROM water_logs ORDER BY id DESC')),[waterGoal,setWaterGoal]=useState(()=>Number(settingRead('water_goal','2000'))||2000),[waterCustom,setWaterCustom]=useState('250'),[draftAvailable,setDraftAvailable]=useState(()=>!!settingRead('meal_draft')),[draftLoaded,setDraftLoaded]=useState(false);
 const [date,setDate]=useState(today()),[time,setTime]=useState(clock()),[type,setType]=useState('Almuerzo'),[description,setDescription]=useState('');
 const [pickerMode,setPickerMode]=useState(null);
 const [profilePicker,setProfilePicker]=useState(null);
 const [badgePicker,setBadgePicker]=useState(false);
 const [equippedBadges,setEquippedBadges]=useState(()=>{try{const v=JSON.parse(settingRead('equipped_badges','[]'));return Array.isArray(v)?v.slice(0,3):[]}catch{return []}});
 const [reminderPicker,setReminderPicker]=useState(null);
 const [reminderTimePicker,setReminderTimePicker]=useState(null);
 const [beforeNotes,setBeforeNotes]=useState(''),[afterNotes,setAfterNotes]=useState(''),[beforeTags,setBeforeTags]=useState([]),[afterTags,setAfterTags]=useState([]),[beforeDismissed,setBeforeDismissed]=useState([]),[afterDismissed,setAfterDismissed]=useState([]);
 const [emotionMode,setEmotionMode]=useState(()=>getSettings()[emotionModeKey]||'both');
 const [showBefore,setShowBefore]=useState(false),[showAfter,setShowAfter]=useState(false);
 const [historyView,setHistoryView]=useState('quick'),[noteSearch,setNoteSearch]=useState(''),[noteFilter,setNoteFilter]=useState('Todas');
 const historyOpacity=useRef(new Animated.Value(1)).current;
 const historyTransitionId=useRef(0);
 const historyViewRef=useRef('quick');
 const [snackForm,setSnackForm]=useState(null),[historyWeek,setHistoryWeek]=useState(()=>firstDay(today())),[historyDay,setHistoryDay]=useState('');
 const switchHistoryView=(nextView)=>{
   if(nextView===historyViewRef.current)return;
   const id=++historyTransitionId.current;
   historyOpacity.stopAnimation();
   Animated.timing(historyOpacity,{toValue:0,duration:125,easing:Easing.out(Easing.quad),useNativeDriver:true}).start(({finished})=>{
     if(!finished||id!==historyTransitionId.current)return;
     historyViewRef.current=nextView;
     setHistoryView(nextView);
     // El cambio de contenido ocurre en el punto de menor opacidad.
     requestAnimationFrame(()=>{
       if(id!==historyTransitionId.current)return;
       Animated.timing(historyOpacity,{toValue:1,duration:220,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();
     });
   });
 };
 const historyRef=useRef([]);
 const tabRef=useRef('Inicio');
 const pickerRef=useRef({reminder:null,profile:null});
 const fade=useRef(new Animated.Value(1)).current;
 const offset=useRef(new Animated.Value(0)).current;
 const scrollRef=useRef(null);
 const scrollOffsetRef=useRef(0);
 const [keyboardVisible,setKeyboardVisible]=useState(false);
 const keyboardTopRef=useRef(null);
 const scrollFocusedInput=()=>{
  const input=TextInput.State.currentlyFocusedInput?.();
  if(!input||keyboardTopRef.current==null)return;
  // Medimos el campo real en pantalla, no su posición dentro del formulario.
  input.measureInWindow?.((_x,y,_w,h)=>{
   const safeBottom=keyboardTopRef.current-100;
   const overlap=y+h-safeBottom;
   if(overlap>0)scrollRef.current?.scrollTo({y:Math.max(0,scrollOffsetRef.current+overlap+45),animated:true});
  });
 };
 useEffect(()=>{
  const onShow=e=>{
   keyboardTopRef.current=e.endCoordinates?.screenY??null;
   setKeyboardVisible(true);
   // Dejamos que Android redimensione la vista antes de medir.
   setTimeout(scrollFocusedInput,160);
   setTimeout(scrollFocusedInput,420);
  };
  const onHide=()=>{keyboardTopRef.current=null;setKeyboardVisible(false)};
  const a=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow',onShow);
  const b=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide',onHide);
  return ()=>{a.remove();b.remove()};
 },[]);

 // Una única píldora animada se desliza por debajo de los cuatro botones.
 const navSlide=useRef(new Animated.Value(0)).current;
 const navWidth=useRef(new Animated.Value(0)).current;
 const navPositions=useRef({}).current;
 const [navMeasured,setNavMeasured]=useState(false);
 const activeNav=['Historial','Progreso','Ajustes','Naga'].includes(tab)?tab:'Inicio';
 useEffect(()=>{
  const target=navPositions[activeNav];
  if(!target)return;
  Animated.parallel([
   Animated.spring(navSlide,{toValue:target.x,speed:17,bounciness:5,useNativeDriver:false}),
   Animated.spring(navWidth,{toValue:target.width,speed:17,bounciness:5,useNativeDriver:false})
  ]).start();
 },[activeNav,navMeasured]);
 const measureNav=(name,event)=>{
  const {x,width}=event.nativeEvent.layout;
  const prev=navPositions[name];
  if(prev&&prev.x===x&&prev.width===width)return;
  navPositions[name]={x,width};
  if(name==='Inicio'&&!navMeasured){navSlide.setValue(x);navWidth.setValue(width);}
  if(Object.keys(navPositions).length===4)setNavMeasured(true);
 };
 useEffect(()=>{tabRef.current=tab;fade.setValue(0);offset.setValue(12);Animated.parallel([
  Animated.timing(fade,{toValue:1,duration:230,easing:Easing.out(Easing.cubic),useNativeDriver:true}),
  Animated.timing(offset,{toValue:0,duration:260,easing:Easing.out(Easing.cubic),useNativeDriver:true})
 ]).start();scrollRef.current?.scrollTo({y:0,animated:false});},[tab]);
 useEffect(()=>{pickerRef.current={reminder:reminderPicker,profile:profilePicker};},[reminderPicker,profilePicker]);
 useEffect(()=>{settingsPageRef.current=settingsPage;},[settingsPage]);
 useEffect(()=>{
  if(Platform.OS!=='android')return;
  const listener=BackHandler.addEventListener('hardwareBackPress',()=>{
   // Los Modal de React Native reciben primero el botón Atrás mediante onRequestClose.
   if(pickerRef.current.reminder){setReminderPicker(null);return true;}
   if(pickerRef.current.profile){setProfilePicker(null);return true;}
   if(tabRef.current==='Ajustes'&&settingsPageRef.current!=='menu'){settingsPageRef.current='menu';setSettingsPage('menu');return true;}
   if(historyRef.current.length){const previous=historyRef.current.pop();tabRef.current=previous;setTab(previous);return true;}
   if(tabRef.current!=='Inicio'){tabRef.current='Inicio';setTab('Inicio');return true;}
   return false; // En Inicio, Android puede cerrar la aplicación normalmente.
  });
  return ()=>listener.remove();
 },[]);
 const [beforeEmotion,setBeforeEmotion]=useState(null),[beforeHunger,setBeforeHunger]=useState(null),[afterEmotion,setAfterEmotion]=useState(null),[afterSatiety,setAfterSatiety]=useState(null);
 const reload=()=>setMeals(db.getAllSync('SELECT * FROM meals ORDER BY date DESC,time DESC,id DESC'));
 useEffect(()=>{reload();Notifications.getPermissionsAsync().then(p=>{setPermission(p.status);if(p.status==='granted')schedule(getSettings()).catch(console.warn)}).catch(console.warn)},[]);
  useEffect(()=>{
    const handleResponse=async response=>{
     if(!response)return;
     const action=response.actionIdentifier;
     const notificationId=response.notification?.request?.identifier;
     try{
      if(action==='REMIND_LATER'){
       await snoozeReminder();
      }else if(action==='REGISTER_MEAL'||(action===Notifications.DEFAULT_ACTION_IDENTIFIER&&response.notification?.request?.content?.data?.ataryReminder)){
       openForm(null);
      }else return;
      // Retiramos únicamente la notificación que el usuario acaba de responder.
      if(notificationId)await Notifications.dismissNotificationAsync(notificationId);
     }catch(error){console.warn('No se pudo completar la acción de la notificación',error)}
    };
   const subscription=Notifications.addNotificationResponseReceivedListener(handleResponse);
   Notifications.getLastNotificationResponseAsync().then(response=>{if(response){handleResponse(response);Notifications.clearLastNotificationResponseAsync?.().catch(console.warn)}}).catch(console.warn);
   return ()=>subscription.remove();
  },[]);
  function openPicker(mode){
   setPickerMode(mode);
  }
  function openReminderTime(field){
   setReminderTimePicker(field);
  }
 const waterToday=waterLogs.filter(x=>x.date===today()).reduce((sum,x)=>sum+x.amount,0);
 const activityDates=new Set([...meals.map(x=>x.date),...waterLogs.map(x=>x.date)]);
 const activityStreak=(()=>{let count=0;const d=new Date();if(!activityDates.has(today()))d.setDate(d.getDate()-1);while(count<10000){const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(!activityDates.has(key))break;count++;d.setDate(d.getDate()-1)}return count})();
 function addWater(amount){const n=Math.round(Number(amount));if(!Number.isFinite(n)||n<1||n>5000)return appAlert('Cantidad inválida','Ingresá una cantidad entre 1 y 5000 ml.');db.runSync('INSERT INTO water_logs(date,amount,createdAt) VALUES (?,?,?)',today(),n,new Date().toISOString());setWaterLogs(db.getAllSync('SELECT * FROM water_logs ORDER BY id DESC'))}
 function undoWater(){const last=waterLogs.find(x=>x.date===today());if(!last)return;db.runSync('DELETE FROM water_logs WHERE id=?',last.id);setWaterLogs(db.getAllSync('SELECT * FROM water_logs ORDER BY id DESC'))}
 function loadDraft(){try{const d=JSON.parse(settingRead('meal_draft'));if(!d)return;setDate(d.date||today());setTime(d.time||clock());setType(d.type||'Almuerzo');setDescription(d.description||'');setBeforeHunger(d.beforeHunger??null);setAfterSatiety(d.afterSatiety??null);setBeforeNotes(d.beforeNotes||'');setAfterNotes(d.afterNotes||'');setBeforeTags(d.beforeTags||[]);setAfterTags(d.afterTags||[]);setEditing(null);setDraftLoaded(true);navigate('Registrar')}catch{settingWrite('meal_draft','');setDraftAvailable(false)}}
 function discardDraft(){settingWrite('meal_draft','');setDraftAvailable(false);setDraftLoaded(false);reset()}
 useEffect(()=>{if(tab!=='Registrar'||editing!==null||!draftLoaded)return;const payload={date,time,type,description,beforeHunger,afterSatiety,beforeNotes,afterNotes,beforeTags,afterTags};if(!description.trim()&&!beforeNotes.trim()&&!afterNotes.trim()&&!beforeTags.length&&!afterTags.length&&beforeHunger==null&&afterSatiety==null)return;settingWrite('meal_draft',JSON.stringify(payload));setDraftAvailable(true)},[tab,editing,draftLoaded,date,time,type,description,beforeHunger,afterSatiety,beforeNotes,afterNotes,beforeTags,afterTags]);
 function reset(){setEditing(null);setDate(today());setTime(clock());setType('Almuerzo');setDescription('');setBeforeEmotion(null);setBeforeHunger(null);setAfterEmotion(null);setAfterSatiety(null);setBeforeNotes('');setAfterNotes('');setBeforeTags([]);setAfterTags([]);setBeforeDismissed([]);setAfterDismissed([]);setShowBefore(false);setShowAfter(false)}
 function editRecord(m){if(isSnack(m)){setSnackForm(m);return;}openForm(m);}
 function persistSnack({id,date,time,description,reasons,note,flavor,contexts,contextNote}){
  const json=JSON.stringify(reasons);
  if(id)db.runSync("UPDATE meals SET date=?,time=?,description=?,notes=?,snackReasons=?,snackFlavor=?,snackContexts=?,snackContextNote=? WHERE id=? AND type='Picoteo'",date,time,description,note,json,flavor,JSON.stringify(contexts),contextNote,id);
  else db.runSync("INSERT INTO meals(date,time,type,description,notes,snackReasons,snackFlavor,snackContexts,snackContextNote,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?)",date,time,'Picoteo',description,note,json,flavor,JSON.stringify(contexts),contextNote,new Date().toISOString());
  reload();setSnackForm(null);setHistoryWeek(firstDay(date));setHistoryDay(date);switchHistoryView('quick');navigate('Historial');notifySaved(id?'Picoteo actualizado':'Picoteo registrado');
 }

 function openForm(m){setDraftLoaded(!m);if(m){setEditing(m.id);setDate(m.date);setTime(m.time);setType(m.type);setDescription(m.description);setBeforeEmotion(m.beforeEmotion);setBeforeHunger(m.beforeHunger);setAfterEmotion(m.afterEmotion);setAfterSatiety(m.afterSatiety);setBeforeNotes(phaseNotes(m,'before'));setAfterNotes(phaseNotes(m,'after'));setBeforeTags(phaseTags(m,'before'));setAfterTags(phaseTags(m,'after'));setBeforeDismissed([]);setAfterDismissed([]);setShowBefore(Boolean(phaseNotes(m,'before')||phaseTags(m,'before').length||m.beforeHunger));setShowAfter(Boolean(phaseNotes(m,'after')||phaseTags(m,'after').length||m.afterSatiety))}else {if(draftAvailable){loadDraft();return;}reset()}navigate('Registrar')}
 async function saveMeal(){if(!description.trim())return appAlert('Falta la descripción','Escribí qué comiste.');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||parseTime(time)===null)return appAlert('Fecha u hora inválida','Usá AAAA-MM-DD y HH:MM.');
 const values=[date,time,type,description.trim(),beforeTags[0]||null,beforeHunger,afterTags[0]||null,afterSatiety,beforeNotes.trim(),afterNotes.trim(),JSON.stringify(beforeTags),JSON.stringify(afterTags)];
 if(editing)db.runSync('UPDATE meals SET date=?,time=?,type=?,description=?,beforeEmotion=?,beforeHunger=?,afterEmotion=?,afterSatiety=?,beforeNotes=?,afterNotes=?,beforeTags=?,afterTags=? WHERE id=?',...values,editing);
 else db.runSync('INSERT INTO meals(date,time,type,description,beforeEmotion,beforeHunger,afterEmotion,afterSatiety,beforeNotes,afterNotes,beforeTags,afterTags,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',...values,new Date().toISOString());
 settingWrite('meal_draft','');setDraftAvailable(false);setDraftLoaded(false);reload();reset();historyRef.current=[];tabRef.current='Inicio';setTab('Inicio');try{await schedule(settings,{suppressCurrentCycle:true})}catch(e){appAlert('Comida guardada','No se pudieron actualizar los recordatorios.')}
 }
 function remove(m){appAlert('Eliminar registro','¿Querés eliminar este registro?',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:()=>{db.runSync('DELETE FROM meals WHERE id=?',m.id);reload()}}])}
 async function enableNotifications(){try{const ok=await schedule(settings,{requestPermission:true});setPermission((await Notifications.getPermissionsAsync()).status);if(!ok)appAlert('Permiso pendiente','Podés activar las notificaciones desde los ajustes de Android.')}catch(e){appAlert('No se pudieron activar',String(e.message||e))}}
 function selectTheme(id){if(!THEMES[id])return;if(!themeUnlocked(id)){setLockedThemeInfo(id);return;}C={...THEMES[id]};styles=makeStyles();db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)','appearance_theme',id);setThemeId(id)}
 function selectPattern(id){if(id!=='ninguno')return;db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)','appearance_pattern',id);setPatternId(id)}
 function notifySaved(message){setToast(message);setTimeout(()=>setToast(''),3000)}
 async function applySettings(){if(parseTime(settings.start)===null||parseTime(settings.end)===null||settings.start===settings.end)return appAlert('Horarios inválidos','Usá HH:MM y dos horas distintas.');saveSettings(settings);try{const ok=await schedule(settings);notifySaved(ok?'Recordatorios actualizados':'Preferencias guardadas. Revisá el permiso de notificaciones.')}catch(e){notifySaved('Preferencias guardadas; no se pudieron actualizar los avisos')}}
 async function choosePhoto(){try{const perm=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!perm.granted)return appAlert('Permiso necesario','Para elegir una foto, permití el acceso a tus imágenes.');const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.35,base64:true});if(!result.canceled&&result.assets?.[0]){const asset=result.assets[0];const mime=asset.mimeType||'image/jpeg';const photo=asset.base64?`data:${mime};base64,${asset.base64}`:asset.uri;setProfile(prev=>({...prev,photo}));}}catch(e){appAlert('No se pudo elegir la foto',String(e.message||e))}}
 function persistProfile(){for(const k of ['age','weight','height']){const v=profile[k].trim().replace(',','.');if(v&&!/^\d+(\.\d+)?$/.test(v))return appAlert('Revisá los datos','Edad, peso y altura deben ser números positivos.');if(v&&Number(v)<=0)return appAlert('Revisá los datos','Ingresá valores mayores a cero.');if(k==='age'&&v&&Number(v)>120)return appAlert('Revisá la edad','Ingresá una edad válida.');if(k==='height'&&v&&Number(v)>300)return appAlert('Revisá la altura','Ingresá la altura en centímetros.');}const normalized={...profile,age:profile.age.trim(),weight:profile.weight.trim().replace(',','.'),height:profile.height.trim().replace(',','.'),name:profile.name.trim(),conditions:profile.conditions.trim()};saveProfile(normalized);setProfile(normalized);notifySaved('Perfil guardado en este dispositivo')}
 const todayMeals=meals.filter(m=>m.date===today()).sort((a,b)=>b.id-a.id),days=new Set(meals.map(m=>m.date)).size;
 const earnedBadges=ATARY_BADGES.filter(b=>b.test(meals,waterLogs));
 const earnedIds=new Set(earnedBadges.map(b=>b.id));
 const displayedBadges=equippedBadges.filter(id=>earnedIds.has(id)).slice(0,3);
 const toggleEquippedBadge=id=>{if(!earnedIds.has(id))return;const next=equippedBadges.includes(id)?equippedBadges.filter(x=>x!==id):[...equippedBadges.slice(-2),id];setEquippedBadges(next);settingWrite('equipped_badges',JSON.stringify(next));};
 const navigate=x=>{
  if(x==='Ajustes'&&tabRef.current!=='Ajustes')setSettingsPage('menu');
  if(x===tabRef.current)return;
  historyRef.current.push(tabRef.current);
  if(historyRef.current.length>20)historyRef.current.shift();
  tabRef.current=x;
  setTab(x);
 };
 const nagaName=(profile.name||'').trim().split(/\s+/)[0];
 const nagaGreeting=nagaName?`¡Hola, ${nagaName}!`:'¡Hola!';
 const nagaTourSteps=[
  {title:'¡Conozcamos Atary!',body:`${nagaGreeting} Soy Naga. Te acompaño a descubrir Atary. ¡Vamos a explorar juntos!`,target:'Inicio',button:'¡Vamos!',mood:'feliz'},
  {title:'Tu perfil',body:'¡Primera parada! Tocá el avatar iluminado, arriba a la derecha. Ahí vas a poder personalizar tu perfil.',target:'Inicio',focus:'avatar',mood:'curiosa'},
  {title:'Personalizá tu perfil',body:'Este espacio es tuyo. Podés agregar tu nombre, foto y otros datos opcionales. Deslizá hasta «Guardar mi perfil» y tocalo para conocerlo. Durante este paseo no se guardará nada.',target:'Perfil',focus:'guardarPerfil',mood:'tranquila',optional:true},
  {title:'¡A registrar!',body:'Volvamos a Inicio. Tocá «Registrar una comida» para conocer el formulario. ¡No hace falta guardar nada de prueba!',target:'Inicio',focus:'registrar',mood:'guinando'},
  {title:'Conocé el formulario',body:'Acá podés describir tus comidas y registrar emociones y hambre. Deslizá hasta encontrar «Guardar comida» y tocalo para conocerlo. ¡Durante el paseo no guardaremos ningún registro!',target:'Registrar',focus:'guardarComida',mood:'curiosa',optional:true},
  {title:'Registrá tu hidratación',body:'Este botón sirve para sumar 150 ml de agua. Tocá «+ 150 ml» para conocerlo: durante el paseo no agregaremos agua.',target:'Inicio',focus:'agua150',mood:'feliz',optional:true},
  {title:'Tu historial',body:'Tocá Historial en la barra inferior para consultar tus comidas y tus notas.',target:'Inicio',focus:'navHistorial',mood:'curiosa'},
  {title:'Tu progreso',body:'Ahora tocá Progreso. Ahí vas a ver estadísticas hechas con tus propios registros.',target:'Historial',focus:'navProgreso',mood:'tranquila'},
  {title:'Personalizá Atary',body:'Tocá Ajustes. Ahí podés elegir colores, recordatorios y repetir este recorrido.',target:'Progreso',focus:'navAjustes',mood:'guinando'},
  {title:'¡Acá estoy!',body:'Por último, tocá Naga en la barra inferior. Si tenés dudas sobre Atary, te espero en mi chat.',target:'Ajustes',focus:'navNaga',mood:'feliz'},
  {title:'¡Lo hiciste!',body:`${nagaName?`¡Muy bien, ${nagaName}!`:'¡Muy bien!'} Ya conocés Atary. Podés encontrarme acá siempre que necesites una mano. ♡`,target:'Naga',button:'Terminar',mood:'feliz'}
 ];
 const startNagaTour=()=>{setNagaStep(0);setNagaFocus(null);setNagaTour(true);navigate('Inicio');};
 const endNagaTour=()=>{setNagaTour(false);setNagaFocus(null);setNagaSeen(true);settingWrite('naga_tour_seen_v2','yes');};
 const advanceNagaTour=()=>{const next=nagaStep+1;if(next>=nagaTourSteps.length){endNagaTour();return;}setNagaFocus(null);setNagaStep(next);const target=nagaTourSteps[next].target;if(target!==tabRef.current)navigate(target);};
 const nagaTargetPressed=(key)=>{if(!nagaTour)return false;const step=nagaTourSteps[nagaStep];if(step?.focus===key){advanceNagaTour();return true;}return false;};
 useEffect(()=>{if(!nagaTour||showWelcome)return;const focus=nagaTourSteps[nagaStep]?.focus;if(!focus){setNagaFocus(null);return;}const id=setTimeout(()=>measureNagaTarget(focus),430);const interval=setInterval(()=>measureNagaTarget(focus),160);return()=>{clearTimeout(id);clearInterval(interval)}},[nagaTour,nagaStep,tab,showWelcome,settingsPage]);
 const nagaHelp=[
  {words:['perfil','nombre','foto','edad','peso','altura'],answer:'Tocá el avatar de la esquina superior derecha. Ahí podés editar tu nombre, foto y otros datos opcionales. Después elegí Guardar mi perfil.',target:'Perfil'},
  {words:['tema','color','apariencia','oscuro'],answer:'Entrá a Ajustes → Apariencia para elegir los colores de Atary.',target:'Ajustes',page:'appearance'},
  {words:['recordatorio','notificacion','aviso','horario'],answer:'Entrá a Ajustes → Notificaciones para cambiar los horarios y las preferencias de tus recordatorios.',target:'Ajustes',page:'notifications'},
  {words:['nota','historial','buscar'],answer:'Entrá a Historial. Ahí podés cambiar entre Comidas y Mis notas.',target:'Historial'},
  {words:['progreso','estadistica','grafico'],answer:'En Progreso podés consultar las estadísticas que se generan con tus registros.',target:'Progreso'},
  {words:['agua','hidratacion','vaso'],answer:'En Inicio, la tarjeta Mi hidratación te permite sumar 150 ml, 250 ml o una cantidad personalizada.',target:'Inicio'},
  {words:['racha','constancia','dias'],answer:'Mi constancia cuenta los días en los que registraste una comida o agua. La tarjeta está en Inicio.',target:'Inicio'},
  {words:['comida','registrar','almuerzo','desayuno','cena','borrador'],answer:'Desde Inicio tocá Registrar una comida. Si dejás un formulario sin terminar, podés retomarlo desde el borrador.',target:'Inicio'},
  {words:['tutorial','recorrido','tour'],answer:'Podés repetir el recorrido desde Ajustes o desde este chat.',target:'Ajustes'}
 ];
 const sendNaga=(raw)=>{
  const q=String(raw||'').trim();if(!q)return;
  const clean=normalizeWord(q);
  const hit=nagaHelp.find(h=>h.words.some(w=>clean.includes(normalizeWord(w))));
  const answer=hit?hit.answer:'Todavía no tengo una respuesta para eso. Puedo ayudarte con el perfil, comidas, hidratación, rachas, historial, progreso, temas y recordatorios.';
  setNagaChat(old=>[...old,{from:'user',text:q}]);
  setNagaQuestion('');
  setNagaTypingCount(n=>n+1);
  const delay=Math.min(1500,Math.max(650,answer.length*9));
  const timer=setTimeout(()=>{
   setNagaChat(old=>[...old,{from:'naga',text:answer,target:hit?.target,page:hit?.page}]);
   setNagaTypingCount(n=>Math.max(0,n-1));
   nagaChatTimers.current=nagaChatTimers.current.filter(t=>t!==timer);
  },delay);
  nagaChatTimers.current.push(timer);
 };
 const openNagaDestination=(message)=>{if(!message.target)return;navigate(message.target);if(message.page)setSettingsPage(message.page);};
 const goBack=()=>{
  if(tabRef.current==='Ajustes'&&settingsPageRef.current!=='menu'){settingsPageRef.current='menu';setSettingsPage('menu');return;}
  if(historyRef.current.length){const previous=historyRef.current.pop();tabRef.current=previous;setTab(previous);}
  else {tabRef.current='Inicio';setTab('Inicio');}
 };
 return <KeyboardFocusContext.Provider value={scrollFocusedInput}><SafeAreaProvider><View style={{flex:1,backgroundColor:C.bg}}><StatusBar hidden={showWelcome} style={C.dark?'light':'dark'} backgroundColor={showWelcome?C.bg:C.soft}/><SafeAreaView style={[styles.screen,{backgroundColor:C.soft}]} edges={['top']}><KeyboardAvoidingView style={{flex:1,backgroundColor:C.bg}} behavior={Platform.OS==='ios'?'padding':Platform.OS==='android'?'height':undefined}>{Platform.OS==='web'&&<Text style={{backgroundColor:C.soft,color:C.ink,textAlign:'center',fontSize:11,padding:3}}>PRUEBA LOCAL · DATOS FICTICIOS · AVISOS ANDROID NO DISPONIBLES EN WEB</Text>}
 {snackForm&&<AtarySnackForm key={snackForm.id||'new'} record={snackForm} onClose={()=>setSnackForm(null)} onSave={persistSnack}/>}
 <Modal visible={badgePicker} transparent animationType='fade' onRequestClose={()=>setBadgePicker(false)}><View style={{flex:1,backgroundColor:'#19132699',justifyContent:'center',padding:18}}><View style={{backgroundColor:C.white,borderRadius:24,padding:18,maxHeight:'82%',borderWidth:1,borderColor:C.border}}><View style={styles.between}><Text style={[styles.section,{fontSize:19}]}>Elegí tus insignias</Text><Pressable onPress={()=>setBadgePicker(false)} accessibilityLabel='Cerrar'><Icon name='close-circle-outline' size={28}/></Pressable></View><Text style={[styles.hint,{marginTop:7,marginBottom:14}]}>Podés exhibir hasta tres. Tocá una para equiparla o quitarla.</Text><ScrollView><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>{ATARY_BADGES.map(b=>{const owned=earnedIds.has(b.id),selected=equippedBadges.includes(b.id);return <Pressable key={b.id} disabled={!owned} onPress={()=>toggleEquippedBadge(b.id)} style={{width:'32%',alignItems:'center',paddingVertical:12,borderRadius:16,marginBottom:8,backgroundColor:selected?C.soft:'transparent',borderWidth:selected?1:0,borderColor:C.purple}}><AchievementMedal badge={b} unlocked={owned} size={66}/><Text style={{fontSize:11,color:C.ink,textAlign:'center',fontWeight:'700',marginTop:5}}>{b.title}</Text><Text style={{fontSize:10,color:selected?C.purple:C.muted,marginTop:4}}>{selected?'✓ En vitrina':owned?'Disponible':'Bloqueada'}</Text></Pressable>})}</View></ScrollView><Button label='Listo' icon='checkmark-outline' onPress={()=>setBadgePicker(false)}/></View></View></Modal>
 <View style={styles.header}><View style={styles.headerIdentity}><Image source={ATARY_LOGOS[themeId]||ATARY_LOGOS.lavanda} style={{width:58,height:48}} resizeMode="contain" accessibilityLabel="Logo de Atary: polilla violeta y letra A"/><View><Text style={styles.brand}>Atary</Text><Text style={styles.tagline}>Tu espacio personal</Text></View></View><View ref={r=>registerNagaTarget('avatar',r)} collapsable={false}><Pressable accessibilityRole='button' accessibilityLabel='Abrir mi perfil' onPress={()=>{navigate('Perfil');nagaTargetPressed('avatar')}} style={styles.profileButton}>{profile.photo?<Image source={{uri:profile.photo}} style={styles.profilePhoto}/>:<Icon name='person-outline' size={23}/>}</Pressable></View></View><View style={styles.headerAccent}><View style={styles.headerAccentFill}/></View><ScrollView ref={scrollRef} style={{flex:1,backgroundColor:'transparent'}} contentContainerStyle={[styles.content,{flexGrow:1},keyboardVisible&&{paddingBottom:240}]} keyboardShouldPersistTaps='handled' keyboardDismissMode='on-drag' onLayout={e=>{nagaScrollViewportHeight.current=e.nativeEvent.layout.height}} onScroll={e=>{scrollOffsetRef.current=e.nativeEvent.contentOffset.y;if(nagaTour){const focus=nagaTourSteps[nagaStep]?.focus;if(focus)measureNagaTarget(focus)}}} scrollEventThrottle={16}><Animated.View style={{opacity:fade,transform:[{translateY:offset}]}}>
 {tab==='Inicio'&&<><Text style={styles.title}>Tu día de hoy</Text><Text style={styles.subtitle}>{prettyDate(today())}</Text>
<View ref={r=>registerNagaTarget('registrar',r)} collapsable={false}><Button label='Registrar una comida' icon='add-circle-outline' onPress={()=>{openForm(null);nagaTargetPressed('registrar')}}/></View><Button label='Registrar picoteo' icon='nutrition-outline' outline onPress={()=>setSnackForm({})}/><View style={[styles.between,{marginTop:15,marginBottom:9}]}><Text style={styles.section}>Mis comidas</Text></View>{todayMeals.length?<TodayMealPreview key={todayMeals[0].id} m={todayMeals[0]} count={todayMeals.length} onEdit={()=>editRecord(todayMeals[0])}/>:<View style={[styles.empty,{marginBottom:22}]}><Icon name='restaurant-outline' size={36} color={C.purple}/><Text style={styles.emptyTitle}>Todavía no hay registros</Text><Text style={styles.emptyText}>Cuando anotes tu primera comida, aparecerá acá.</Text></View>}
 {draftAvailable&&<View style={[styles.panel,{marginTop:6,marginBottom:22}]}><View style={styles.between}><Text style={styles.section}>Registro pendiente</Text><Icon name='create-outline' color={C.purple} size={21}/></View><Text style={[styles.body,{marginTop:7}]}>Tenés una comida sin terminar. Podés continuar donde la dejaste.</Text><Button label='Continuar registro' icon='arrow-forward-outline' onPress={loadDraft}/><Pressable onPress={()=>appAlert('Descartar borrador','¿Querés eliminar el registro pendiente?',[{text:'Cancelar'},{text:'Descartar',style:'destructive',onPress:discardDraft}])} style={{alignSelf:'center',padding:8}}><Text style={styles.hint}>Descartar borrador</Text></Pressable></View>}
 <View style={[styles.panel,{marginTop:8,marginBottom:22}]}><View style={styles.between}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><Icon name='water-outline' color={accentColor()} size={23}/><Text style={styles.section}>Mi hidratación</Text></View><Text style={styles.counter}>{waterToday} ml</Text></View><Text style={[styles.hint,{marginTop:8}]}>Registro de agua de hoy · referencia orientativa {waterGoal} ml</Text><View style={{flexDirection:'row',gap:7,marginTop:9}}>{[1500,2000,2500].map(n=><Pressable key={n} onPress={()=>{setWaterGoal(n);settingWrite('water_goal',n)}} style={{paddingHorizontal:10,paddingVertical:6,borderRadius:14,backgroundColor:waterGoal===n?C.soft:C.white,borderWidth:1,borderColor:C.border}}><Text style={{fontSize:11,color:C.ink}}>{n} ml</Text></Pressable>)}</View><View style={{height:9,backgroundColor:C.soft,borderRadius:9,overflow:'hidden',marginTop:13,marginBottom:14}}><View style={{height:9,width:`${Math.min(100,waterToday/waterGoal*100)}%`,backgroundColor:accentColor(),borderRadius:9}}/></View><View style={{flexDirection:'row',gap:8}}>{[150,250].map(n=><View key={n} ref={r=>{if(n===150)registerNagaTarget('agua150',r)}} collapsable={false} style={{flex:1}}><Pressable onPress={()=>{if(n===150&&nagaTargetPressed('agua150'))return;addWater(n)}} style={({pressed})=>({backgroundColor:C.dark?({medianoche:'#B99AE6',bosque:'#8EB8AC',costa:'#DCA68C',flamenco:'#ECA6A0'}[themeId]||C.purple):C.ink,borderRadius:13,padding:12,alignItems:'center',opacity:pressed?0.72:1})}><Text style={{color:C.dark?({medianoche:'#191622',bosque:'#161D1B',costa:'#132F40',flamenco:'#304D5B'}[themeId]||'#161622'):'#FFFFFF',fontWeight:'700'}}>+ {n} ml</Text></Pressable></View>)}</View><View style={{flexDirection:'row',alignItems:'center',gap:8,marginTop:10}}><TextInput keyboardType='numeric' value={waterCustom} onChangeText={setWaterCustom} placeholder='ml' placeholderTextColor={C.muted} style={[styles.input,{flex:1}]}/><Pressable onPress={()=>addWater(waterCustom)} style={{backgroundColor:C.purple,borderRadius:13,padding:13}}><Icon name='add' color='#FFFFFF' size={20}/></Pressable><Pressable onPress={undoWater} accessibilityLabel='Deshacer último registro de agua de hoy' style={{padding:11}}><Icon name='arrow-undo-outline' color={C.purple} size={21}/></Pressable></View></View>
 <View style={[styles.panel,{marginBottom:22}]}><View style={styles.between}><View style={{flexDirection:'row',alignItems:'center',gap:9}}><Icon name='flame-outline' color={accentColor()} size={23}/><Text style={styles.section}>Mi constancia</Text></View><Text style={{fontSize:24,fontWeight:'800',color:accentColor()}}>{activityStreak} días</Text></View><Text style={[styles.body,{marginTop:8}]}>Tu racha cuenta los días en que registraste una comida o agua. Si hoy todavía no registraste, conservás la racha de ayer.</Text><Text style={[styles.hint,{marginTop:8}]}>Cada día cuenta una sola vez, sin importar cuántos registros hagas.</Text></View>
 <View style={styles.hero}><View style={styles.heroIcon}><Icon name='notifications-outline' size={24}/></View><View style={{flex:1}}><Text style={styles.heroTitle}>Tus recordatorios</Text><Text style={styles.heroSub}>{settings.enabled==='true'?`${settings.start} a ${settings.end} · cada ${settings.interval} horas`:'Están pausados'}</Text></View><Pressable onPress={()=>navigate('Ajustes')}><Icon name='chevron-forward' color={C.muted}/></Pressable></View></>}
 {tab==='Registrar'&&<><Pressable onPress={goBack} style={styles.back}><Icon name='arrow-back' size={18}/><Text style={styles.actionText}>Volver</Text></Pressable><Text style={styles.title}>{editing?'Editar comida':'Nueva comida'}</Text><Text style={styles.subtitle}>Registrá a tu ritmo. Podés completar lo demás después.</Text><View style={styles.panel}><Field label='¿Qué comiste?' value={description} onChangeText={setDescription} placeholder='Ej.: Milanesas con puré' multiline/><View style={styles.twoCols}><View style={{flex:1}}><Text style={styles.label}>Fecha</Text><Pressable accessibilityRole='button' accessibilityLabel='Elegir fecha de la comida' onPress={()=>openPicker('date')} style={styles.pickerButton}><Icon name='calendar-outline' size={19}/><Text style={styles.pickerValue}>{new Date(...date.split('-').map((n,i)=>i===1?Number(n)-1:Number(n))).toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric'})}</Text></Pressable></View><View style={{flex:.8}}><Text style={styles.label}>Hora</Text><Pressable accessibilityRole='button' accessibilityLabel='Elegir hora de la comida' onPress={()=>openPicker('time')} style={styles.pickerButton}><Icon name='time-outline' size={19}/><Text style={styles.pickerValue}>{time}</Text></Pressable></View></View><Text style={[styles.hint,{marginTop:9,marginBottom:14}]}>Se completan automáticamente. Tocá para cambiar.</Text><Text style={styles.label}>Tipo de comida</Text><View style={styles.wrap}>{types.map(([x,icon])=><Chip key={x} label={x} icon={icon} active={type===x} onPress={()=>setType(x)}/>)}</View></View><View style={styles.panel}><View style={styles.sectionHeader}><Icon name='heart-outline'/><Text style={styles.section}>Registro emocional</Text></View><Text style={styles.hint}>Abrí solamente el momento que quieras registrar. Podés dejar ambos sin completar.</Text><View style={[styles.wrap,{marginTop:13}]}>{[['tags','Etiquetas'],['notes','Notas'],['both','Ambas']].map(([v,label])=><Chip key={v} label={label} active={emotionMode===v} onPress={()=>{setEmotionMode(v);db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)',emotionModeKey,v)}}/>)}</View></View>
 <View style={styles.panel}><Pressable accessibilityRole='button' accessibilityLabel='Mostrar u ocultar antes de comer' onPress={()=>setShowBefore(v=>!v)} style={styles.phaseToggle}><View style={styles.phaseToggleLeft}><Icon name='sunny-outline' size={21}/><View style={{flex:1}}><Text style={styles.section}>Antes de comer</Text><Text style={styles.hint}>{showBefore?'Tocá para ocultar':beforeNotes.trim()||beforeTags.length||beforeHunger?'Registrado · tocá para editar':'Opcional · tocá para agregar'}</Text></View></View><Icon name={showBefore?'chevron-up-outline':'chevron-down-outline'} size={20}/></Pressable>{showBefore&&<View style={{marginTop:16}}><Rating label='Nivel de hambre' value={beforeHunger} onChange={setBeforeHunger} first='Nada de hambre' last='Mucha hambre'/><PhaseEmotion title='Emociones y notas' phase='before' mode={emotionMode} tags={beforeTags} setTags={setBeforeTags} note={beforeNotes} setNote={setBeforeNotes} dismissed={beforeDismissed} setDismissed={setBeforeDismissed}/></View>}</View>
 <View style={styles.panel}><Pressable accessibilityRole='button' accessibilityLabel='Mostrar u ocultar después de comer' onPress={()=>setShowAfter(v=>!v)} style={styles.phaseToggle}><View style={styles.phaseToggleLeft}><Icon name='moon-outline' size={21}/><View style={{flex:1}}><Text style={styles.section}>Después de comer</Text><Text style={styles.hint}>{showAfter?'Tocá para ocultar':afterNotes.trim()||afterTags.length||afterSatiety?'Registrado · tocá para editar':'Opcional · tocá para agregar'}</Text></View></View><Icon name={showAfter?'chevron-up-outline':'chevron-down-outline'} size={20}/></Pressable>{showAfter&&<View style={{marginTop:16}}><Rating label='Nivel de saciedad' value={afterSatiety} onChange={setAfterSatiety} first='Poca saciedad' last='Mucha saciedad'/><PhaseEmotion title='Emociones y notas' phase='after' mode={emotionMode} tags={afterTags} setTags={setAfterTags} note={afterNotes} setNote={setAfterNotes} dismissed={afterDismissed} setDismissed={setAfterDismissed}/></View>}</View>
 <View ref={r=>registerNagaTarget('guardarComida',r)} collapsable={false}><Button label={editing?'Guardar cambios':'Guardar comida'} icon='checkmark-circle-outline' onPress={()=>{if(nagaTargetPressed('guardarComida'))return;saveMeal()}}/></View></>}
 {tab==='Historial'&&<><Text style={styles.title}>Tu historial</Text><Text style={styles.subtitle}>Tus comidas y tus notas, en un mismo lugar.</Text>
 <View style={styles.historyTabs}>{[['quick','Vista rápida','calendar-outline'],['meals','Completo','restaurant-outline'],['notes','Mis notas','book-outline']].map(([v,label,icon])=><Pressable key={v} accessibilityRole='button' accessibilityState={{selected:historyView===v}} onPress={()=>switchHistoryView(v)} style={[styles.historyTab,{paddingHorizontal:6},historyView===v&&styles.historyTabActive]}><Icon name={icon} size={14} color={historyView===v?(C.nature?C.buttonInk:'#FFFFFF'):C.purple}/><Text style={{fontWeight:'700',color:historyView===v?secondaryText():C.purple}}>{label}</Text></Pressable>)}</View>
 <Animated.View style={{opacity:historyOpacity}}>
 {historyView==='quick'?<AtaryQuickHistory rows={meals} week={historyWeek} setWeek={setHistoryWeek} day={historyDay} setDay={setHistoryDay} onEdit={editRecord} onRemove={remove}/>:historyView==='meals'?(meals.length?meals.map((m,i)=><React.Fragment key={m.id}>{(i===0||meals[i-1].date!==m.date)&&<Text style={[styles.section,{marginTop:20,marginBottom:8}]}>{prettyDate(m.date)}</Text>}<MealCard m={m} onEdit={()=>editRecord(m)} onRemove={()=>remove(m)}/></React.Fragment>):<View style={styles.empty}><Icon name='calendar-outline' size={35}/><Text style={styles.emptyTitle}>Todavía no hay historial</Text></View>):<>
 <SmartInput style={[styles.input,{marginBottom:13}]} placeholder='Buscar palabras o emociones...' placeholderTextColor={C.muted} value={noteSearch} onChangeText={setNoteSearch}/>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:13}} contentContainerStyle={{gap:7}}>{['Todas',...emotions.map(e=>e[0])].map(e=><Chip key={e} label={e} active={noteFilter===e} onPress={()=>setNoteFilter(e)}/>)}</ScrollView>
 {(()=>{const filtered=meals.filter(m=>{const tags=[...phaseTags(m,'before'),...phaseTags(m,'after'),...readTags(m)];const allNotes=[phaseNotes(m,'before'),phaseNotes(m,'after'),m.notes||''];const detected=allNotes.flatMap(detectEmotions);const search=normalizeWord(noteSearch);return (allNotes.some(Boolean)||tags.length>0)&&(noteFilter==='Todas'||tags.includes(noteFilter)||detected.includes(noteFilter))&&(!search||normalizeWord([m.description,...allNotes,...tags].join(' ')).includes(search))});return filtered.length?filtered.map(m=><View key={m.id} style={styles.panel}><Text style={[styles.hint,{marginBottom:8}]}>{prettyDate(m.date)} · {m.time} · {m.type}</Text>{isSnack(m)&&!!snackMotives(m).length&&<Text style={styles.mealDetail}>Motivos · {snackMotives(m).join(', ')}</Text>}{isSnack(m)&&!!m.snackFlavor&&<Text style={styles.mealDetail}>Sabor · {m.snackFlavor}</Text>}{isSnack(m)&&(!!snackContexts(m).length||!!m.snackContextNote)&&<Text style={styles.mealDetail}>Contexto · {[...snackContexts(m),m.snackContextNote].filter(Boolean).join(' · ')}</Text>}<NotesPreview m={m}/><Pressable onPress={()=>openForm(m)} style={[styles.smallAction,{marginTop:12}]}><Icon name='pencil-outline' size={16}/><Text style={styles.actionText}>Editar registro</Text></Pressable></View>):<View style={styles.empty}><Icon name='book-outline' size={35}/><Text style={styles.emptyTitle}>No hay notas para mostrar</Text><Text style={styles.emptyText}>Probá otra búsqueda o agregá una nota a una comida.</Text></View>})()}
 </>}
 </Animated.View>
 </>}
 {tab==='Progreso'&&<><Text style={styles.title}>Tu progreso</Text><Text style={styles.subtitle}>Un registro de tus hábitos, sin exigencias.</Text><AtaryMonthlyGrid rows={meals}/><View style={styles.stats}><View style={styles.statCard}><Icon name='restaurant-outline'/><Text style={styles.statNumber}>{meals.length}</Text><Text style={styles.hint}>Comidas registradas</Text></View><View style={styles.statCard}><Icon name='calendar-outline'/><Text style={styles.statNumber}>{days}</Text><Text style={styles.hint}>Días con registros</Text></View></View><View style={styles.panel}><Text style={styles.section}>Hidratación</Text><Text style={[styles.body,{marginTop:8}]}>Hoy registraste {waterToday} ml de agua. Días con hidratación registrada: {new Set(waterLogs.map(x=>x.date)).size}.</Text></View><View style={styles.panel}><View style={styles.between}><Text style={styles.section}>Mis insignias</Text><Text style={styles.counter}>{earnedBadges.length} / {ATARY_BADGES.length}</Text></View><Text style={[styles.hint,{marginTop:6,marginBottom:15}]}>Pequeñas victorias que no se pierden. Tocá una medalla para conocerla.</Text><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'}}>{ATARY_BADGES.map(b=><Pressable key={b.id} onPress={()=>appAlert(b.title,earnedIds.has(b.id)?`¡Insignia desbloqueada!\n\n${b.desc}`:`Por descubrir\n\n${b.desc}`)} style={{width:'32%',alignItems:'center',marginBottom:18,paddingHorizontal:3}}><AchievementMedal badge={b} unlocked={earnedIds.has(b.id)} size={74}/><Text style={{fontSize:11,fontWeight:'700',color:C.ink,textAlign:'center',marginTop:5}}>{b.title}</Text><Text style={{fontSize:10,color:C.muted,textAlign:'center',marginTop:3}}>{earnedIds.has(b.id)?'Desbloqueada':'Por descubrir'}</Text></Pressable>)}</View><Button label='Elegir insignias para mi perfil' icon='ribbon-outline' onPress={()=>setBadgePicker(true)}/></View><View style={styles.panel}><Text style={styles.section}>Un paso a la vez</Text><Text style={styles.body}>Más adelante vas a poder consultar tendencias de hambre, saciedad y emociones, y sumar tus entrenamientos del gimnasio.</Text></View></>}
 {tab==='Perfil'&&<><Text style={styles.title}>Mi perfil</Text><Text style={styles.subtitle}>Un espacio para tus datos, a tu manera.</Text><View style={styles.profileCard}><Pressable onPress={choosePhoto} accessibilityRole='button' accessibilityLabel='Cambiar foto de perfil' style={styles.largeAvatar}>{profile.photo?<Image source={{uri:profile.photo}} style={styles.largeAvatarImage}/>:<Icon name='person-outline' size={37}/>}<View style={styles.cameraBubble}><Icon name='camera' size={14} color={primaryText()}/></View></Pressable><Text style={styles.profileTitle}>{profile.name.trim()||'Tu perfil'}</Text><Pressable onPress={choosePhoto}><Text style={styles.photoAction}>Elegir foto de perfil</Text></Pressable>{!!profile.photo&&<Pressable onPress={()=>setProfile(prev=>({...prev,photo:''}))}><Text style={styles.removePhoto}>Quitar foto</Text></Pressable>}</View><View style={styles.panel}><View style={styles.between}><Text style={styles.section}>Mi vitrina de insignias</Text><Text style={styles.counter}>{earnedBadges.length} obtenidas</Text></View><Text style={[styles.hint,{marginTop:7}]}>Elegí hasta tres medallas para decorar tu perfil.</Text><View style={{flexDirection:'row',justifyContent:'space-around',marginVertical:14}}>{[0,1,2].map(i=>{const b=ATARY_BADGES.find(x=>x.id===displayedBadges[i]);return <Pressable key={i} onPress={()=>setBadgePicker(true)} style={{alignItems:'center',width:'30%',minHeight:105,justifyContent:'center'}}>{b?<><AchievementMedal badge={b} size={76}/><Text style={{fontSize:11,color:C.ink,textAlign:'center',marginTop:4,fontWeight:'700'}}>{b.title}</Text></>:<View style={{width:74,height:82,borderWidth:1.5,borderStyle:'dashed',borderColor:C.border,borderRadius:20,alignItems:'center',justifyContent:'center'}}><Icon name='add' size={23} color={C.muted}/><Text style={{fontSize:10,color:C.muted}}>Elegir</Text></View>}</Pressable>})}</View><Button label='Personalizar vitrina' icon='ribbon-outline' onPress={()=>setBadgePicker(true)}/></View><View style={styles.panel}><View style={styles.sectionHeader}><Icon name='person-circle-outline'/><Text style={styles.section}>Datos personales</Text></View><Field label='Nombre' value={profile.name} onChangeText={v=>setProfile({...profile,name:v})} placeholder='¿Cómo te llamás?'/><View style={styles.twoCols}><View style={{flex:1}}><ProfileSelect label='Edad' value={profile.age} unit='años' onPress={()=>setProfilePicker('age')}/></View><View style={{flex:1}}><ProfileSelect label='Peso' value={profile.weight} unit='kg' onPress={()=>setProfilePicker('weight')}/></View></View><ProfileSelect label='Altura' value={profile.height} unit='cm' onPress={()=>setProfilePicker('height')}/><Text style={styles.label}>Condiciones de salud <Text style={styles.optional}>· opcional</Text></Text><SmartInput value={profile.conditions} onChangeText={v=>setProfile({...profile,conditions:v})} placeholder='Ej.: diabetes, alergias, etc.' placeholderTextColor={C.muted} multiline style={[styles.input,{minHeight:90,textAlignVertical:'top',marginBottom:12}]}/><Text style={styles.profilePrivacy}>Esta información es opcional y se guarda únicamente en este dispositivo. No se usa para dar recomendaciones médicas.</Text></View><View ref={r=>registerNagaTarget('guardarPerfil',r)} collapsable={false}><Button label='Guardar mi perfil' icon='checkmark-circle-outline' onPress={()=>{if(nagaTargetPressed('guardarPerfil'))return;persistProfile()}}/></View></>}
 {tab==='Naga'&&<><View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:18}}><Image source={NAGA_ART_THEMES[themeId]?.feliz||NAGA_ART_THEMES.lavanda.feliz} resizeMode='contain' style={{width:80,height:80}}/><View style={{flex:1}}><Text style={styles.title}>Naga</Text><Text style={styles.subtitle}>Tu guía de Atary · sin IA</Text></View></View><View style={styles.panel}><Text style={[styles.section,{marginBottom:8}]}>{nagaGreeting} 🦋</Text><Text style={styles.body}>¿Tenés alguna duda sobre Atary? Puedo ayudarte a encontrar sus funciones.</Text></View>{nagaChat.map((message,i)=><View key={i} style={{alignSelf:message.from==='user'?'flex-end':'flex-start',backgroundColor:message.from==='user'?C.soft:C.white,borderWidth:1,borderColor:C.border,borderRadius:18,padding:14,marginBottom:10,maxWidth:'92%'}}><Text style={{color:C.ink,lineHeight:21}}>{message.text}</Text>{message.from==='naga'&&message.target&&<Pressable accessibilityRole='button' onPress={()=>openNagaDestination(message)} style={{marginTop:12,alignSelf:'flex-start',padding:9,borderRadius:10,backgroundColor:C.purple}}><Text style={{color:primaryText(),fontWeight:'700'}}>Llevame allí</Text></Pressable>}</View>)}{nagaTypingCount>0&&<View style={{alignSelf:'flex-start',backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:18,paddingHorizontal:16,paddingVertical:10,marginBottom:10}}><Text style={{color:C.muted,fontSize:11,marginBottom:3}}>Naga está escribiendo</Text><NagaTypingIndicator color={C.purple}/></View>}<Text style={[styles.label,{marginTop:10}]}>Preguntas frecuentes</Text><View style={styles.wrap}>{['¿Cómo cambio el tema?','¿Dónde veo mis notas?','¿Cómo funciona mi racha?','¿Cómo edito mi perfil?'].map(q=><Chip key={q} label={q} onPress={()=>sendNaga(q)}/>)}</View><View style={{flexDirection:'row',alignItems:'center',gap:8,marginTop:15,marginBottom:12}}><TextInput value={nagaQuestion} onChangeText={setNagaQuestion} placeholder='Preguntale algo a Naga...' placeholderTextColor={C.muted} onSubmitEditing={()=>sendNaga(nagaQuestion)} style={[styles.input,{flex:1,marginBottom:0}]} returnKeyType='send'/><Pressable accessibilityRole='button' accessibilityLabel='Enviar pregunta' onPress={()=>sendNaga(nagaQuestion)} style={{backgroundColor:C.purple,padding:14,borderRadius:15}}><Icon name='send' color={primaryText()} size={20}/></Pressable></View><Button label='Repetir recorrido con Naga' icon='sparkles-outline' onPress={startNagaTour}/><Text style={styles.disclaimer}>Naga utiliza respuestas preparadas sobre Atary. No envía tus preguntas a servicios de IA.</Text></>}
 {tab==='Ajustes'&&settingsPage==='menu'&&<><Text style={styles.title}>Ajustes</Text><Text style={styles.subtitle}>Un espacio a tu manera.</Text>{[['notifications','notifications-outline','Notificaciones','Horarios, sonidos y recordatorios'],['profile','person-outline','Perfil','Tus datos personales'],['appearance','color-palette-outline','Apariencia','Temas y colores de Atary'],['data','server-outline','Datos y preferencias','Registro emocional y privacidad'],['about','information-circle-outline','Acerca de Atary','Información de la aplicación'],['naga','sparkles-outline','Recorrido con Naga','Volver a conocer las funciones de Atary']].map(([key,icon,title,desc])=><Pressable key={key} onPress={()=>key==='profile'?navigate('Perfil'):key==='naga'?startNagaTour():setSettingsPage(key)} style={[styles.panel,{flexDirection:'row',alignItems:'center',gap:13,paddingVertical:19}]}><View style={{backgroundColor:C.soft,padding:12,borderRadius:15}}><Icon name={icon} size={21} color={C.purple}/></View><View style={{flex:1}}><Text style={styles.section}>{title}</Text><Text style={[styles.hint,{marginTop:5}]}>{desc}</Text></View><Icon name='chevron-forward' color={C.muted} size={19}/></Pressable>)}</>}
 {tab==='Ajustes'&&settingsPage==='notifications'&&<><SettingsBack title='Notificaciones' onBack={()=>setSettingsPage('menu')}/>{permission!=='granted'&&<View style={styles.permissionCard}><Icon name='notifications-outline' size={28}/><Text style={styles.section}>¿Te ayudamos a recordar?</Text><Text style={styles.body}>Activá los avisos cuando quieras. Podés seguir registrando comidas sin ellos.</Text><Button label='Activar recordatorios' onPress={enableNotifications} icon='notifications-outline'/></View>}<View style={styles.panel}><View style={styles.sectionHeader}><Icon name='time-outline'/><Text style={styles.section}>Recordatorios</Text></View><Text style={styles.label}>Estado</Text><View style={styles.wrap}><Chip label='Activados' active={settings.enabled==='true'} onPress={()=>setSettings({...settings,enabled:'true'})}/><Chip label='Pausados' active={settings.enabled==='false'} onPress={()=>setSettings({...settings,enabled:'false'})}/></View><View style={styles.twoCols}>{[['start','Desde'],['end','Hasta']].map(([key,label])=><View key={key} style={{flex:1,marginBottom:16}}><Text style={styles.label}>{label}</Text><Pressable accessibilityRole='button' accessibilityLabel={`Elegir hora ${label.toLowerCase()}`} onPress={()=>openReminderTime(key)} style={styles.profileSelect}><View style={{flexDirection:'row',alignItems:'center',gap:8}}><Icon name='time-outline' size={18}/><Text style={styles.pickerValue}>{settings[key]}</Text></View><Icon name='chevron-down-outline' size={17}/></Pressable></View>)}</View>{[['interval','Frecuencia principal'],['follow','Seguimiento'],['max','Máximo de seguimientos']].map(([key,label])=><View key={key} style={{marginBottom:16}}><Text style={styles.label}>{label}</Text><Pressable accessibilityRole='button' accessibilityLabel={`Elegir ${label.toLowerCase()}`} onPress={()=>setReminderPicker(key)} style={styles.profileSelect}><Text style={styles.pickerValue}>{reminderOptions[key].find(x=>x.value===settings[key])?.label||settings[key]}</Text><Icon name='chevron-down-outline' size={18}/></Pressable></View>)}<Text style={styles.label}>Sonido de las notificaciones</Text><View style={styles.wrap}><Chip label='Con sonido' active={settings.notificationSound!=='silent'} onPress={()=>setSettings(prev=>({...prev,notificationSound:'default'}))}/><Chip label='Silenciosas' active={settings.notificationSound==='silent'} onPress={()=>setSettings(prev=>({...prev,notificationSound:'silent'}))}/></View><Text style={styles.label}>Vibración</Text><View style={styles.wrap}><Chip label='Activada' active={settings.notificationVibration!=='false'} onPress={()=>setSettings(prev=>({...prev,notificationVibration:'true'}))}/><Chip label='Desactivada' active={settings.notificationVibration==='false'} onPress={()=>setSettings(prev=>({...prev,notificationVibration:'false'}))}/></View><Text style={[styles.hint,{marginBottom:12}]}>En Android, el sonido y la vibración también pueden modificarse desde los canales de notificaciones del sistema.</Text><Button label='Guardar preferencias' onPress={applySettings} icon='checkmark-outline'/></View><Text style={styles.disclaimer}>Los avisos se programan para los próximos 30 días y se renuevan al abrir Atary. Los botones permiten registrar una comida o posponer el aviso. Para avisos indefinidos sin abrir la aplicación todavía hace falta una implementación nativa adicional.</Text></>}
 {tab==='Ajustes'&&settingsPage==='appearance'&&<>
 <SettingsBack title='Apariencia' onBack={()=>setSettingsPage('menu')}/>
 <Text style={styles.subtitle}>Personalizá tu espacio.</Text>
 <View style={[styles.between,{marginBottom:13}]}><Text style={styles.section}>Tema de color</Text><Text style={[styles.hint,{fontSize:11}]}>Elegí tu paleta</Text></View>
 <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:11,marginBottom:18}}>
 {Object.entries(THEMES).map(([id,t])=>{const locked=!themeUnlocked(id),selected=themeId===id;return <Pressable key={id} accessibilityRole='button' accessibilityLabel={`${t.name}${locked?', bloqueado':''}`} onPress={()=>selectTheme(id)} style={{width:'48.5%',backgroundColor:C.white,borderRadius:21,borderWidth:selected?2:1,borderColor:selected?C.purple:C.border,padding:9,opacity:locked?0.88:1}}>
  <View style={{height:76,backgroundColor:t.bg,borderRadius:14,overflow:'hidden',borderWidth:1,borderColor:t.border,padding:9}}>
   <View style={{height:11,width:'60%',backgroundColor:t.purple,borderRadius:9,marginBottom:8}}/>
   <View style={{flexDirection:'row',gap:6,flex:1}}>
    <View style={{flex:1,backgroundColor:t.white,borderRadius:8,borderWidth:1,borderColor:t.border,padding:5,justifyContent:'space-between'}}><View style={{width:'80%',height:5,backgroundColor:t.ink,opacity:0.3,borderRadius:4}}/><View style={{width:'55%',height:9,backgroundColor:t.accent,borderRadius:6}}/></View>
    <View style={{width:33,backgroundColor:t.soft,borderRadius:8,alignItems:'center',justifyContent:'center'}}><View style={{height:19,width:19,backgroundColor:t.purple,borderRadius:11}}/></View>
   </View>
  </View>
  <View style={{flexDirection:'row',alignItems:'center',marginTop:9,gap:5}}><Text numberOfLines={1} style={{color:C.ink,fontSize:12,fontWeight:'700',flex:1}}>{t.name}</Text>{locked?<Icon name='lock-closed-outline' size={14} color={C.muted}/>:selected?<Icon name='checkmark-circle' size={17} color={C.purple}/>:null}</View>
 </Pressable>})}
 </View>
 <Text style={[styles.hint,{marginBottom:13}]}>Los temas con candado se consiguen con tus registros. Tocá uno para ver tu progreso.</Text>
 <Text style={styles.disclaimer}>Los colores se guardan automáticamente en este dispositivo.</Text>
 </>}
 {tab==='Ajustes'&&settingsPage==='data'&&<><SettingsBack title='Datos y preferencias' onBack={()=>setSettingsPage('menu')}/><View style={styles.panel}><View style={styles.sectionHeader}><Icon name='heart-outline'/><Text style={styles.section}>Registro emocional</Text></View><Text style={[styles.body,{marginBottom:12}]}>Elegí cómo querés registrar tus emociones por defecto.</Text><View style={styles.wrap}>{[['tags','Etiquetas'],['notes','Notas'],['both','Ambas']].map(([v,label])=><Chip key={v} label={label} active={emotionMode===v} onPress={()=>{setEmotionMode(v);db.runSync('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)',emotionModeKey,v)}}/>)}</View></View><Text style={styles.disclaimer}>Tus comidas y preferencias se almacenan localmente en este dispositivo. No se eliminan al cambiar el tema.</Text></>}
 {tab==='Ajustes'&&settingsPage==='about'&&<><SettingsBack title='Acerca de Atary' onBack={()=>setSettingsPage('menu')}/><View style={[styles.panel,{alignItems:'center',gap:12,padding:25}]}><Icon name='sparkles-outline' size={36} color={C.purple}/><Text style={styles.title}>Atary</Text><Text style={[styles.body,{textAlign:'center'}]}>Tu espacio para registrar comidas y emociones, a tu ritmo.</Text></View></>}

 </Animated.View></ScrollView>{!keyboardVisible&&<View style={styles.navWrap}><View style={styles.nav}><Animated.View pointerEvents='none' style={[styles.navSlidingPill,{left:navSlide,width:navWidth}]}/>{[['Inicio','home-outline','home'],['Historial','calendar-outline','calendar'],['Naga','chatbubble-ellipses-outline','chatbubble-ellipses'],['Progreso','stats-chart-outline','stats-chart'],['Ajustes','settings-outline','settings']].map(([x,icon,active])=>{const selected=activeNav===x;return <Pressable key={x} ref={r=>registerNagaTarget('nav'+x,r)} onLayout={e=>measureNav(x,e)} onPress={()=>{navigate(x);nagaTargetPressed('nav'+x)}} accessibilityRole='button' accessibilityState={{selected}} style={styles.navItem}><Icon name={selected?active:icon} size={20} color={selected?navActiveInk():C.muted}/><Text style={[styles.navText,selected&&styles.navTextActive,selected&&{color:navActiveInk()}]}>{x}</Text></Pressable>})}</View></View>}
 {nagaTour&&!showWelcome&&!keyboardVisible&&<NagaTourOverlay
  step={nagaTourSteps[nagaStep]} stepIndex={nagaStep} totalSteps={nagaTourSteps.length}
  focus={nagaFocus} themeId={themeId} C={C} nagaFloat={nagaFloat}
  nagaArrowMotion={nagaArrowMotion} overlayRef={nagaOverlayRef}
  endTour={endNagaTour} advanceTour={advanceNagaTour} primaryText={primaryText()}
 />}

 {toast!==''&&<View pointerEvents='none' style={{position:'absolute',bottom:90,alignSelf:'center',backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:18,paddingHorizontal:19,paddingVertical:14,flexDirection:'row',alignItems:'center',gap:9,elevation:8,maxWidth:'90%'}}><Icon name='checkmark-circle' size={20} color={C.purple}/><Text style={{color:C.ink,fontWeight:'700',flexShrink:1}}>{toast}</Text></View>}
 <Modal visible={!!lockedThemeInfo} transparent animationType='fade' onRequestClose={()=>setLockedThemeInfo(null)}><View style={{flex:1,backgroundColor:'#17132288',justifyContent:'center',paddingHorizontal:23}}><View style={{backgroundColor:C.white,borderRadius:30,padding:22,borderWidth:1,borderColor:C.border,alignItems:'center'}}>
 <View style={{width:54,height:54,borderRadius:27,backgroundColor:C.soft,alignItems:'center',justifyContent:'center',marginBottom:12}}><Icon name='lock-closed-outline' size={25} color={C.purple}/></View>
 <Text style={{color:C.ink,fontSize:19,fontWeight:'800',textAlign:'center'}}>{THEMES[lockedThemeInfo]?.name||'Tema'} por descubrir</Text>
 <Text style={{color:C.muted,fontSize:13,textAlign:'center',lineHeight:20,marginTop:9}}>¡Naga tiene una recompensa para vos! 🦋</Text>
 <Text style={{color:C.ink,fontSize:14,textAlign:'center',lineHeight:21,marginTop:11}}>{THEME_REWARDS[lockedThemeInfo]?.label||''}</Text>
 {THEME_REWARDS[lockedThemeInfo]&&<View style={{width:'100%',marginTop:19,marginBottom:19}}><View style={{flexDirection:'row',justifyContent:'space-between',marginBottom:8}}><Text style={{color:C.muted,fontSize:12}}>Tu progreso</Text><Text style={{color:C.ink,fontSize:12,fontWeight:'700'}}>{Math.min(getRewardProgress(lockedThemeInfo),THEME_REWARDS[lockedThemeInfo].goal)} / {THEME_REWARDS[lockedThemeInfo].goal}</Text></View><View style={{height:9,backgroundColor:C.soft,borderRadius:20,overflow:'hidden'}}><View style={{height:'100%',borderRadius:20,backgroundColor:C.purple,width:`${Math.min(100,100*getRewardProgress(lockedThemeInfo)/THEME_REWARDS[lockedThemeInfo].goal)}%`}}/></View></View>}
 <Pressable onPress={()=>setLockedThemeInfo(null)} style={{width:'100%',borderRadius:999,backgroundColor:C.purple,paddingVertical:15,alignItems:'center'}}><Text style={{color:primaryText(),fontWeight:'800',fontSize:14}}>Entendido</Text></Pressable>
 </View></View></Modal>
 <ReminderPickerModal field={reminderPicker} value={reminderPicker?settings[reminderPicker]:''} onChoose={v=>{setSettings(prev=>({...prev,[reminderPicker]:v}));setReminderPicker(null)}} onClose={()=>setReminderPicker(null)}/>
 <AtaryTimeModal visible={!!reminderTimePicker} title='Horario de recordatorio' value={reminderTimePicker?settings[reminderTimePicker]:clock()} onChoose={v=>{const field=reminderTimePicker;setSettings(prev=>({...prev,[field]:v}));setReminderTimePicker(null)}} onClose={()=>setReminderTimePicker(null)}/>
 <ProfilePickerModal field={profilePicker} value={profilePicker?profile[profilePicker]:''} onChoose={v=>{setProfile(prev=>({...prev,[profilePicker]:v}));setProfilePicker(null)}} onClose={()=>setProfilePicker(null)}/>
 <AtaryDateModal visible={pickerMode==='date'} value={date} onChoose={v=>{setDate(v);setPickerMode(null)}} onClose={()=>setPickerMode(null)}/>
  <AtaryTimeModal visible={pickerMode==='time'} value={time} onChoose={v=>{setTime(v);setPickerMode(null)}} onClose={()=>setPickerMode(null)}/>
 </KeyboardAvoidingView></SafeAreaView><Modal visible={showWelcome} animationType='none' transparent={false} presentationStyle='fullScreen' statusBarTranslucent navigationBarTranslucent onRequestClose={()=>{}}><StatusBar hidden backgroundColor={C.bg}/><WelcomeSplash themeId={themeId} onFinish={()=>{setShowWelcome(false);if(!nagaSeen){setNagaTour(true);setNagaStep(0);}}}/></Modal></View></SafeAreaProvider></KeyboardFocusContext.Provider>
}
function makeStyles(){return StyleSheet.create({welcomeOverlay:{flex:1,width:'100%',height:'100%',backgroundColor:C.bg,alignItems:'center',justifyContent:'center'},welcomeCenter:{width:330,height:320,alignItems:'center',justifyContent:'center'},welcomeBrand:{fontSize:41,fontWeight:'800',color:C.purple,letterSpacing:-1},welcomeTagline:{fontSize:17,fontWeight:'600',color:C.ink,marginTop:9},welcomePhrase:{fontSize:16,fontWeight:'600',color:C.ink,marginTop:19,textAlign:'center',letterSpacing:.15,minHeight:25},
 phaseToggle:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',minHeight:46},
 phaseToggleLeft:{flexDirection:'row',alignItems:'center',gap:12,flex:1},historyTabs:{flexDirection:'row',padding:5,backgroundColor:accentWash(),borderRadius:30,marginBottom:15},historyTab:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,padding:12,borderRadius:26},historyTabActive:{backgroundColor:secondaryColor()},noteExcerpt:{fontSize:12,color:C.muted,lineHeight:19,marginBottom:8},noteFull:{fontSize:14,color:C.ink,lineHeight:22},noteTag:{backgroundColor:accentWash(),borderRadius:20,paddingVertical:6,paddingHorizontal:11},noteTagText:{color:C.purple,fontSize:11,fontWeight:'700'},suggestion:{flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:C.purple,borderRadius:25,backgroundColor:C.soft},suggestionText:{fontSize:12,color:C.purple,fontWeight:'700'},screen:{flex:1,backgroundColor:C.bg},header:{backgroundColor:accentWash(),paddingHorizontal:20,paddingTop:12,paddingBottom:13,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},headerWave:{position:'absolute',left:0,right:0,top:0,width:'100%',height:'100%',tintColor:C.purple,opacity:C.dark?0.38:0.34},headerIdentity:{flexDirection:'row',alignItems:'center',gap:17},mothLogo:{width:58,height:44},headerAccent:{height:3,backgroundColor:C.nature?C.purple:C.border},headerAccentFill:{width:86,height:3,backgroundColor:accentColor(),borderTopRightRadius:3,borderBottomRightRadius:3},brand:{fontSize:27,fontWeight:'800',letterSpacing:-.8,color:accentColor()},tagline:{fontSize:11,color:C.muted,marginTop:0},headerIcon:{width:40,height:40,borderRadius:14,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'},content:{padding:20,paddingBottom:38},title:{fontSize:26,fontWeight:'800',color:C.ink,letterSpacing:-.5},subtitle:{color:C.muted,marginTop:5,marginBottom:22,fontSize:13},hero:{backgroundColor:accentWash(),borderRadius:22,padding:18,flexDirection:'row',alignItems:'center',gap:12,marginBottom:16},heroIcon:{width:45,height:45,borderRadius:16,backgroundColor:C.nature?C.soft:C.white,alignItems:'center',justifyContent:'center'},heroTitle:{fontSize:15,fontWeight:'700',color:C.ink},heroSub:{fontSize:12,color:C.muted,marginTop:4},button:{backgroundColor:C.purple,borderRadius:16,minHeight:52,paddingHorizontal:18,paddingVertical:13,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,marginVertical:7},outlineButton:{backgroundColor:C.white,borderWidth:1,borderColor:C.purple},buttonText:{color:'#FFFFFF',fontSize:14,fontWeight:'700'},between:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},section:{fontSize:16,fontWeight:'750',color:C.ink},counter:{fontSize:12,color:C.nature?accentColor():C.muted,fontWeight:C.nature?'700':'400'},empty:{padding:34,alignItems:'center',backgroundColor:C.white,borderRadius:20,marginTop:12,gap:10},emptyTitle:{fontSize:15,fontWeight:'700',color:C.ink},emptyText:{fontSize:12,color:C.muted,textAlign:'center'},mealCard:{backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:20,padding:15,marginVertical:6,flexDirection:'row',gap:12},mealIcon:{backgroundColor:accentWash(),width:43,height:43,borderRadius:15,alignItems:'center',justifyContent:'center'},mealType:{fontSize:14,fontWeight:'750',color:C.ink},mealDesc:{fontSize:14,color:C.ink,marginTop:5,lineHeight:21},mealDetail:{fontSize:11,color:C.muted,marginTop:5},smallAction:{flexDirection:'row',alignItems:'center',gap:5,marginRight:16},actionText:{fontSize:12,color:C.purple,fontWeight:'600'},hint:{fontSize:11,color:C.muted},wrap:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:14},chip:{backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:24,paddingHorizontal:13,paddingVertical:10,flexDirection:'row',alignItems:'center',gap:5},chipActive:{backgroundColor:secondaryColor(),borderColor:secondaryColor()},chipText:{color:C.ink,fontSize:12,fontWeight:'600'},panel:{backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:22,padding:17,marginBottom:15},label:{fontSize:13,color:C.ink,fontWeight:'700',marginBottom:9},optional:{color:C.muted,fontWeight:'400'},input:{backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:13,padding:12,fontSize:14,color:C.ink},twoCols:{flexDirection:'row',gap:10},pickerButton:{minHeight:49,backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:13,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:9},pickerValue:{fontSize:14,fontWeight:'600',color:C.ink},sectionHeader:{flexDirection:'row',alignItems:'center',gap:9,marginBottom:19},ratingRow:{flexDirection:'row',gap:9},rating:{flex:1,height:44,borderRadius:13,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'},ratingActive:{backgroundColor:C.purple},back:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:14},stats:{flexDirection:'row',gap:12,marginBottom:14},statCard:{flex:1,backgroundColor:C.white,borderRadius:20,padding:19,gap:8,borderWidth:1,borderColor:C.border},statNumber:{fontSize:32,fontWeight:'800',color:accentColor()},body:{fontSize:13,color:C.muted,lineHeight:21},permissionCard:{backgroundColor:accentWash(),padding:18,borderRadius:20,marginBottom:15,gap:10},disclaimer:{color:C.muted,fontSize:11,lineHeight:18,marginBottom:12},profileButton:{width:44,height:44,borderRadius:22,backgroundColor:C.soft,borderWidth:1,borderColor:C.border,alignItems:'center',justifyContent:'center',overflow:'hidden'},profilePhoto:{width:'100%',height:'100%',borderRadius:22},profileCard:{backgroundColor:C.white,borderRadius:22,borderWidth:1,borderColor:C.border,alignItems:'center',padding:22,marginBottom:16,gap:7},largeAvatar:{width:96,height:96,borderRadius:48,backgroundColor:C.soft,alignItems:'center',justifyContent:'center',marginBottom:7},largeAvatarImage:{width:96,height:96,borderRadius:48},cameraBubble:{position:'absolute',right:0,bottom:0,width:27,height:27,borderRadius:14,backgroundColor:C.purple,alignItems:'center',justifyContent:'center',borderWidth:2,borderColor:C.white},profileTitle:{fontSize:20,fontWeight:'800',color:C.ink},photoAction:{color:C.purple,fontSize:13,fontWeight:'700'},removePhoto:{color:C.muted,fontSize:12},profilePrivacy:{fontSize:11,color:C.muted,lineHeight:17},navWrap:{paddingHorizontal:17,paddingTop:8,paddingBottom:Platform.OS==='android'?9:7,backgroundColor:C.bg},nav:{flexDirection:'row',backgroundColor:C.white,borderRadius:38,borderWidth:1,borderColor:C.border,padding:6,gap:3,elevation:0,shadowColor:'transparent',shadowOpacity:0,shadowRadius:0,shadowOffset:{width:0,height:0}},navItem:{flex:1,minHeight:52,borderRadius:30,alignItems:'center',justifyContent:'center',gap:3},navItemActive:{backgroundColor:C.purple},navSlidingPill:{position:'absolute',top:6,bottom:6,backgroundColor:secondaryColor(),borderRadius:30},navText:{fontSize:10,color:C.muted,fontWeight:'600'},navTextActive:{color:primaryText(),fontWeight:'800'},profileSelect:{minHeight:49,backgroundColor:C.white,borderWidth:1,borderColor:C.border,borderRadius:13,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},pickerOverlay:{flex:1,justifyContent:'flex-end'},pickerBackdrop:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(31,20,45,.36)'},pickerSheet:{backgroundColor:C.white,borderTopLeftRadius:28,borderTopRightRadius:28,paddingHorizontal:22,paddingTop:20,paddingBottom:25,maxHeight:'78%'},pickerTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},pickerTitle:{fontSize:21,fontWeight:'800',color:C.ink},pickerHelp:{fontSize:12,color:C.muted,marginTop:8,marginBottom:14},pickerList:{maxHeight:380},pickerOption:{minHeight:47,borderRadius:15,marginBottom:5,paddingHorizontal:17,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:C.soft},pickerOptionSelected:{backgroundColor:secondaryColor()},pickerOptionText:{fontSize:15,color:C.ink,fontWeight:'600'},pickerOptionTextSelected:{color:primaryText()},pickerClear:{alignItems:'center',paddingVertical:15},pickerClearText:{fontSize:13,color:C.purple,fontWeight:'700'},floatingOverlay:{flex:1,backgroundColor:'rgba(31,20,45,.39)',justifyContent:'center',paddingHorizontal:20,paddingVertical:55},floatingCard:{width:'100%',maxHeight:'80%',backgroundColor:C.white,borderRadius:32,paddingHorizontal:20,paddingTop:13,paddingBottom:19,borderWidth:1,borderColor:C.border,elevation:16,shadowColor:'#372149',shadowOpacity:.2,shadowRadius:22,shadowOffset:{width:0,height:10}},floatingHandle:{width:43,height:5,borderRadius:10,backgroundColor:C.border,alignSelf:'center',marginBottom:16},floatingClose:{width:36,height:36,borderRadius:18,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'},pickerOption:{minHeight:48,borderRadius:26,marginBottom:7,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:C.soft},pickerOptionSelected:{backgroundColor:secondaryColor()}});}
let styles=makeStyles();
