import { useState, useEffect, useMemo } from "react";

const DOW=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const W=h=>Array(7).fill(h);
const toM=t=>{const[h,m]=t.split(":").map(Number);return h*60+m;};
function openNow(hrs){
  if(!hrs)return"?";
  const d=(new Date().getDay()+6)%7,h=hrs[d];
  if(!h)return"?";if(h==="C")return"closed";if(h==="24")return"open";
  const n=new Date().getHours()*60+new Date().getMinutes();
  return h.split(",").some(s=>{const[a,b]=s.split("-");return n>=toM(a)&&n<=toM(b)})?"open":"closed";
}
function fmtH(h){
  if(!h)return"Check locally";if(h==="C")return"Closed";if(h==="24")return"Always open";
  const f=t=>{const[hh,mm]=t.split(":").map(Number);return`${hh%12||12}${mm?":"+String(mm).padStart(2,"0"):""}${hh>=12?"pm":"am"}`;};
  return h.split(",").map(s=>{const[a,b]=s.split("-");return`${f(a)}–${f(b)}`;}).join(", ");
}
const gm=a=>`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a)}`;

const TH={
  malaga:  {p:"#B85C2A",bg:"#FAF6F1",lt:"#F0E0D0",dk:"#6B2A0E"},
  cordoba: {p:"#1B5E6E",bg:"#EEF7FA",lt:"#C8E8F2",dk:"#0D3340"},
  granada: {p:"#2D6A4F",bg:"#EEF7F1",lt:"#B8E0C8",dk:"#153D25"},
  marbella:{p:"#1A3A5C",bg:"#EEF3FA",lt:"#B8D0EE",dk:"#0D1F35"},
};
const RF={bg:"#120920",card:"#1E0E3A",bdr:"#7C3AED",txt:"#F3E8FF",mut:"#C4B5FD",acc:"#A78BFA",pb:"#2D1458"};
const SB={open:{bg:"#DCFCE7",tc:"#15803D",la:"Open now"},closed:{bg:"#FEE2E2",tc:"#B91C1C",la:"Closed"},"?":{bg:"#F3F4F6",tc:"#6B7280",la:"Check hours"}};
const CB={event:["#FEF3C7","#92400E"],must:["#FEE2E2","#991B1B"],food:["#F3E8FF","#6D28D9"],jp:["#DBEAFE","#1E40AF"],sy:["#FFF7ED","#C2410C"],walk:["#DCFCE7","#166534"],act:["#CCFBF1","#134E4A"],trip:["#EFF6FF","#1D4ED8"]};
const CI={event:"🎭",must:"⭐",food:"🍽️",jp:"🍣",sy:"🫒",walk:"🚶",act:"🎯",trip:"🚗"};
const CL={event:"Event",must:"Must-Visit",food:"Food",jp:"Japanese",sy:"Syrian",walk:"Walk",act:"Activity",trip:"Day Trip"};
const CITIES=[{id:"malaga",la:"Málaga",em:"🌊"},{id:"cordoba",la:"Córdoba",em:"🕌"},{id:"granada",la:"Granada",em:"❄️"},{id:"marbella",la:"Marbella",em:"⛵"}];
const CATS=[{id:"all",la:"All"},{id:"openNow",la:"Open Now",ic:"🟢"},{id:"event",la:"Events",ic:"🎭"},{id:"must",la:"Must-Visit",ic:"⭐"},{id:"food",la:"Food",ic:"🍽️"},{id:"jp",la:"Japanese",ic:"🍣"},{id:"sy",la:"Syrian",ic:"🫒"},{id:"walk",la:"Walks",ic:"🚶"},{id:"act",la:"Activities",ic:"🎯"},{id:"trip",la:"Day Trips",ic:"🚗"}];

const TL=[
  {yr:"750 AD",ic:"⚔️",ev:"Abbasid massacre in Damascus. One Umayyad prince escapes west."},
  {yr:"756 AD",ic:"👑",ev:"Abd al-Rahman I becomes Emir of Córdoba. Syrian civilisation reborn in Iberia."},
  {yr:"784 AD",ic:"🕌",ev:"Great Mosque of Córdoba built — modelled on the Umayyad Mosque of Damascus."},
  {yr:"936 AD",ic:"🏛️",ev:"Medina Azahara built as memory of his estate at Rusafa, northern Syria."},
  {yr:"1238 AD",ic:"🏰",ev:"Nasrid dynasty begins the Alhambra — the last great Umayyad monument."},
  {yr:"1492 AD",ic:"⚜️",ev:"Fall of Granada. End of Islamic rule. The 736-year Syrian thread closes."},
];

const MUSTS=[
  {name:"Alhambra — Nasrid Palaces",u:3,link:"https://www.alhambra-patronato.es",note:"Book months ahead. Sells out."},
  {name:"Sacromonte Flamenco",u:2,link:"https://www.cuevalostalrantos.com",note:"Book 2–3 weeks ahead."},
  {name:"Yaba Of — Marbella",u:2,link:null,note:"Call +34 655 88 00 00. Reservation-only."},
  {name:"Caminito del Rey",u:2,link:"https://www.caminodelrey.info",note:"Book 2–4 weeks ahead."},
  {name:"Picasso Museum",u:1,link:"https://www.museopicassomalaga.org",note:"Walk-ins often unavailable."},
  {name:"Nobu Marbella",u:1,link:"https://www.nobuhotels.com/marbella/dining/nobu-marbella/",note:"Book ahead, especially weekends."},
];
const TDAYS=[
  {date:"Tue Apr 22",city:"Málaga",col:"#B85C2A",items:["Arrive Málaga AGP ✈️","Evening stroll Calle Larios","El Pimpi wine bar (opens noon)"]},
  {date:"Wed Apr 23",city:"Málaga",col:"#B85C2A",items:["Picasso Museum (book ahead)","La Alcazaba (9am–6pm)","Centre Pompidou (not Tues ✓)","Soho Málaga street art walk"]},
  {date:"Thu Apr 24",city:"Córdoba",col:"#1B5E6E",items:["Drive to Córdoba (~2h)","Mezquita — free 8:30–9:30am","Medina Azahara (not Mon ✓)","Nocturnal Mezquita visit"]},
  {date:"Fri Apr 25",city:"Córdoba",col:"#1B5E6E",items:["Palacio de Viana (10am–7pm)","Calleja de las Flores","Casa Pepe for salmorejo","Tablao Arte y Sabores (9pm)"]},
  {date:"Sat Apr 26",city:"Granada",col:"#2D6A4F",items:["⚠️ Battle of Flowers (Córdoba) first","Drive to Granada (~2.5h)","Albaicín walk + Zambra caves 9:30pm"]},
  {date:"Sun Apr 27",city:"Granada",col:"#2D6A4F",items:["Alhambra + Nasrid Palaces (BOOKED)","Museum of Alhambra — FREE today","Generalife in bloom","Mirador San Nicolás at sunset"]},
  {date:"Mon Apr 28",city:"Marbella",col:"#1A3A5C",items:["Drive to Marbella (~1.5h)","Marbella Old Town (always open)","Puerto Banús sunset","Nobu Marbella (opens 7pm)"]},
  {date:"Tue Apr 29",city:"Marbella",col:"#1A3A5C",items:["Day trip: Ronda OR Tangier ferry","Fly home — Málaga AGP (~1h drive)"]},
];

const V=[
  {id:"m1",city:"malaga",cat:"event",ft:0,rf:0,bk:"r",pr:"€€",hrs:W(null),name:"Málaga Theatre Festival",addr:"Teatro Cervantes, Málaga",note:"Apr 22–May 30",link:"https://www.teatrocervantes.es",desc:"43rd edition — 38 plays including 5 world premieres across two historic theatres."},
  {id:"m2",city:"malaga",cat:"event",ft:0,rf:0,bk:"n",pr:"€",hrs:W(null),name:"Mujeres Diosas Photography",addr:"CAC Málaga",note:"⚠️ Closes Apr 26",link:"https://grupopremiummalaga.com/en/malaga-cultural-agenda/",desc:"Major photography exhibition by Ricard Terré. Last days during your visit — do not miss."},
  {id:"m3",city:"malaga",cat:"must",ft:1,rf:1,bk:"y",pr:"€€",hrs:W("10:00-19:00").map((h,i)=>i===5?"10:00-18:00":h),name:"Picasso Museum Málaga",addr:"C. San Agustín 8, Málaga",link:"https://www.museopicassomalaga.org",desc:"The most visited museum in southern Spain. 150 works tracing Picasso's entire creative process.",rfn:"Essential for the architect — Picasso's birthplace, one of the finest small museums in Spain.",eye:"Study the route design — the circulation sequence is itself an architectural act, not a chronological list. Permanent and temporary exhibitions are curated as spatial arguments."},
  {id:"m4",city:"malaga",cat:"must",ft:1,rf:1,bk:"n",pr:"€",note:"Free Sundays",hrs:W("09:00-18:00"),name:"La Alcazaba",addr:"C. Alcazabilla 2, Málaga",link:"https://alcazabademalaga.com",desc:"Moorish fortress rising above the old town. One of the best-preserved Arab fortifications in Spain.",rfn:"Built in the Umayyad tradition — every horseshoe arch carries Syrian/Levantine DNA.",eye:"Umayyad 2:3 arch proportion throughout. The negative space between arches is designed form — not residual void. Count the registers of ornament against plain wall surfaces: 1:3 ratio."},
  {id:"m5",city:"malaga",cat:"must",ft:0,rf:0,bk:"n",pr:"€",note:"Free Sun after 2pm",hrs:W("09:00-18:00"),name:"Castillo de Gibralfaro",addr:"Camino Gibralfaro 11, Málaga",link:"https://www.malagaturismo.com/en/tourist-resources/detail/castillo-de-gibralfaro/232",desc:"Moorish hilltop castle with panoramic views. Connected to the Alcazaba by a rampart walkway."},
  {id:"m6",city:"malaga",cat:"must",ft:1,rf:1,bk:"r",pr:"€€",note:"Closed Tues · Free Sun 4pm+",hrs:W("09:30-20:00").map((h,i)=>i===1?"C":h),name:"Centre Pompidou Málaga",addr:"Muelle Uno, Málaga",link:"https://www.centrepompidou-malaga.eu",desc:"The only Pompidou Centre outside France. A striking glass cube at the port. Closed Tuesdays.",rfn:"Essential for the architect — the only Pompidou outside Paris.",eye:"Exposed structure as aesthetic — the same philosophy as Japanese sukiya carpentry. Study how the transparent structural grid reads against the harbour at changing light levels."},
  {id:"m7",city:"malaga",cat:"must",ft:0,rf:0,bk:"n",pr:"€€",note:"Free Mon–Sat 8:30–9am",hrs:W("10:00-18:00").map((h,i)=>i===6?"14:00-18:00":h),name:"Málaga Cathedral",addr:"C. Molina Lario 9, Málaga",link:"https://www.malagacatedral.com",desc:"16th-century Renaissance cathedral nicknamed the one-armed lady for its unfinished second tower."},
  {id:"m8",city:"malaga",cat:"must",ft:0,rf:1,bk:"n",pr:"€",note:"Closed Sundays",hrs:W("09:00-14:00").map((h,i)=>i===6?"C":h),name:"Mercado de Atarazanas",addr:"C. Atarazanas 10, Málaga",link:"https://www.mercadoatarazanas.com",desc:"Vibrant covered market with a 14th-century Moorish entrance — originally an Arabic shipyard.",rfn:"The entrance arch uses the same visual language as Syrian Umayyad ecclesiastical architecture.",eye:"Count the poly-lobed arch lobes — each overlay encodes a distinct Umayyad geometric proportion from the Levantine tradition. This arch was not decorative — it was structural identity."},
  {id:"m9",city:"malaga",cat:"walk",ft:0,rf:0,bk:"n",pr:"€",note:"Closed Mondays",hrs:W("09:30-20:30").map((h,i)=>i===0?"C":h),name:"La Concepción Botanical Gardens",addr:"Camino del Jardín Botánico 3, Málaga",link:"https://www.laconcepcion.malaga.eu",desc:"Beautiful gardens with a famous wrought-iron wisteria pergola. Spectacular in spring."},
  {id:"m10",city:"malaga",cat:"act",ft:0,rf:0,bk:"r",pr:"€€–€€€",hrs:W("09:00-00:00").map((h,i)=>i>=4&&i<=5?"09:00-02:00":h),name:"Hammam Al Ándalus Málaga",addr:"Plaza de los Mártires 5, Málaga",link:"https://malaga.hammamalandalus.com",desc:"Moorish Arab baths with hot, warm and cold pools. Open until 2am Fri–Sat."},
  {id:"m11",city:"malaga",cat:"trip",ft:1,rf:0,bk:"y",pr:"€€",note:"Book weeks ahead",hrs:W(null),name:"Caminito del Rey",addr:"El Caminito del Rey, Ardales, Málaga",link:"https://www.caminodelrey.info",desc:"Spain's most dramatic hike — a restored cliff pathway through the Málaga gorge. About 2 hours."},
  {id:"m12",city:"malaga",cat:"food",ft:1,rf:0,bk:"r",pr:"€€€",note:"Closed Mon & Sun",hrs:W("13:30-16:00,20:00-23:30").map((h,i)=>i===0||i===6?"C":h),name:"Óleo Mediterráneo",addr:"C. Casas de Campos 4, Málaga",link:"https://www.oleo.malaga.com",desc:"Mediterranean flavours with innovative sushi. Stunning riverside terrace adjacent to CAC Málaga."},
  {id:"m13",city:"malaga",cat:"food",ft:1,rf:0,bk:"r",pr:"€€",note:"Closed Mondays",hrs:W("13:00-15:30,19:30-23:30").map((h,i)=>i===0?"C":i===6?"19:30-23:30":h),name:"Tapeo de Cervantes",addr:"C. Cárcer 8, Málaga",link:"https://www.tapeomalaga.com",desc:"Excellent tapas and wines. One of the most consistently praised restaurants in the city."},
  {id:"m14",city:"malaga",cat:"food",ft:0,rf:0,bk:"y",pr:"€€€",note:"Closed Mon & Sun",hrs:W("12:30-00:00").map((h,i)=>i===0||i===6?"C":h),name:"Mi Niña Lola",addr:"C. Campos Elíseos, Málaga",link:null,desc:"Hidden gem near Gibralfaro. Michelin-trained staff, panoramic views, artistically plated tapas."},
  {id:"m15",city:"malaga",cat:"food",ft:1,rf:0,bk:"n",pr:"€€",hrs:W("12:00-01:00"),name:"El Pimpi",addr:"C. Granada 62, Málaga",link:"https://www.elpimpi.com",desc:"Málaga's most iconic wine bar in a beautiful historic mansion. Open daily until 1am."},
  {id:"m16",city:"malaga",cat:"food",ft:0,rf:0,bk:"n",pr:"€",hrs:W("12:00-01:00"),name:"Bar La Tranca",addr:"C. Carretería 92, Málaga",link:null,desc:"Legendary old-school bodega. Cheap local wine, flamenco décor, zero tourists."},
  {id:"m17",city:"malaga",cat:"food",ft:0,rf:0,bk:"n",pr:"€€",hrs:W("08:00-16:00"),name:"Brunchit",addr:"C. Trinidad Grund 6, Málaga",link:null,desc:"The first Bali-style brunch concept in Spain. Flexitarian, gluten-free-friendly. Daily 8am–4pm."},
  {id:"m18",city:"malaga",cat:"jp",ft:1,rf:1,bk:"y",pr:"€€€",hrs:W(null),phone:"+34652441209",name:"Rocío Tapas y Sushi",addr:"Av. Isaac Peral 27, Málaga",link:null,desc:"Run by sushi chef Masao Kikuchi, who cooked for the Emperor of Japan. Arguably the best Japanese in all of Spain.",rfn:"Chef Masao Kikuchi cooked for the Emperor of Japan — Japanese precision meets Andalusian terroir. A cultural encounter, not just a meal."},
  {id:"m19",city:"malaga",cat:"jp",ft:0,rf:0,bk:"r",pr:"€€",note:"Closed Tuesdays",hrs:W("13:30-16:00,19:00-23:30").map((h,i)=>i===1?"C":h),name:"Restaurante Haruki",addr:"Av. de Prías 4, Málaga-Este",link:null,desc:"Authentic Japanese. Tuna tataki, gyoza, uramaki, eel bao. Impeccable sushi presentation."},
  {id:"m20",city:"malaga",cat:"jp",ft:0,rf:0,bk:"n",pr:"€–€€",hrs:W(null),name:"Fideo Ramen",addr:"C. Barroso 17, Málaga",link:null,desc:"The only dedicated ramen restaurant in Málaga. Authentic experience since 2019."},
  {id:"m21",city:"malaga",cat:"sy",ft:1,rf:1,bk:"n",pr:"€",hrs:W(null),name:"Vegan La Siria",addr:"C. Ancha del Carmen 35, Málaga",link:"https://www.tripadvisor.com/Restaurant_Review-g187438-d14157719",desc:"Fantastic, authentic Syrian food unlike anything else in the city. The mutabal is particularly praised.",rfn:"Syrian food made with care and pride — a genuine home comfort in Andalusia."},
  {id:"m22",city:"malaga",cat:"sy",ft:0,rf:0,bk:"n",pr:"€€",note:"Closed Mon & Sun",hrs:W("12:00-16:00,19:00-23:30").map((h,i)=>i===0||i===6?"C":h),name:"Al-Yamal",addr:"C. Blasco de Garay 7, Málaga",link:null,desc:"The longest-established Maghrebine/Middle Eastern restaurant in the city, founded in 1983."},
  {id:"c1",city:"cordoba",cat:"event",ft:1,rf:0,bk:"n",pr:"Free",hrs:W(null),name:"Battle of the Flowers — FREE",addr:"Paseo de la Victoria, Córdoba",note:"📅 Sunday April 26",link:"https://www.spain.info/en/calendar/battle-flowers/",desc:"Córdoba's most spectacular spring event. Flower-covered floats and women in flamenco dress throwing petals to the crowd."},
  {id:"c2",city:"cordoba",cat:"event",ft:0,rf:0,bk:"n",pr:"€",hrs:W(null),note:"Best 10am–2pm",name:"Córdoba Patios — Pre-Festival",addr:"San Basilio, Córdoba",link:"https://www.turismodecordoba.org/events-and-festivals",desc:"Flowers in full bloom without the crowds. Your visit is the sweet spot before the official festival."},
  {id:"c3",city:"cordoba",cat:"must",ft:1,rf:1,bk:"r",pr:"€€",hrs:W(null),note:"Free Mon–Sat 8:30–9:30am",name:"Mezquita-Catedral de Córdoba",addr:"C. Cardenal Herrero 1, Córdoba",link:"https://www.mezquita-catedraldecordoba.es",desc:"One of the greatest buildings in the world. ~850 pillars with famous double-tiered horseshoe arches. Built by a Syrian exile in 784 AD.",rfn:"Abd al-Rahman I fled the Abbasid massacre of his family in Damascus and rebuilt his civilisation here. As a Syrian Christian you're standing in a building that was a Visigothic church, shared Christian-Muslim space, an Islamic mosque, and now a cathedral. Syrian history in one building.",eye:"Stand in the hypostyle hall facing inward — no vanishing point, pure infinite space. Mihrab: octagon-in-circle, 3-4-5 harmonic proportion. Red-white voussoirs = a Levantine masonry technique transplanted from Syria to Iberia."},
  {id:"c4",city:"cordoba",cat:"must",ft:1,rf:1,bk:"r",pr:"€ / Free EU",note:"Closed Mondays · Shuttle €3",hrs:["C","09:00-18:00","09:00-18:00","09:00-18:00","09:00-21:00","09:00-21:00","09:00-15:00"],name:"Medina Azahara",addr:"Ctra. Palma del Río km 5, Córdoba",link:"https://medinaazahara.org",desc:"Ruins of the 10th-century Umayyad caliphate city. Active excavation. Free for EU citizens. Shuttle bus from city.",rfn:"Built to evoke Abd al-Rahman's estate at Rusafa, northern Syria — the home he never saw again. For an architect from Syria, walking here is walking through a 1,200-year-old attempt to rebuild home from memory.",eye:"Threshold sequence: outer court, terrace, inner palace = Syrian palatial procession, a spatial memory. Pomegranate-vine-acanthus carvings = transplanted Levantine vocabulary carved into Spanish stone."},
  {id:"c5",city:"cordoba",cat:"must",ft:1,rf:0,bk:"r",pr:"€€",hrs:["10:00-15:00","10:00-19:00","10:00-19:00","10:00-19:00","10:00-19:00","10:00-19:00","10:00-15:00"],name:"Palacio de Viana",addr:"Plaza de Don Gome 2, Córdoba",link:"https://www.palaciodeviana.com",desc:"Renaissance palace with 12 distinct patios featuring fountains, mosaics, and meticulously arranged plants."},
  {id:"c6",city:"cordoba",cat:"must",ft:0,rf:0,bk:"n",pr:"€",hrs:W("10:00-19:00"),name:"Torre de la Calahorra",addr:"Puente Romano s/n, Córdoba",link:"https://www.torrecalahorra.es",desc:"14th-century tower with a museum on medieval life in Al-Andalus. Views over the Roman Bridge."},
  {id:"c7",city:"cordoba",cat:"walk",ft:0,rf:0,bk:"n",pr:"Free",hrs:W("24"),name:"Jewish Quarter & Calleja de las Flores",addr:"Judería, Córdoba",link:null,desc:"Ancient narrow lanes, the medieval Synagogue, and the Calleja de las Flores — Córdoba's most photographed spot."},
  {id:"c8",city:"cordoba",cat:"act",ft:1,rf:1,bk:"y",pr:"€€",hrs:W(null),name:"Nocturnal Mezquita Visit",addr:"C. Cardenal Herrero 1, Córdoba",link:"https://www.mezquita-catedraldecordoba.es",desc:"After-hours nighttime visit to the Great Mosque with audio guide. Utterly unmissable.",rfn:"Experience the Umayyad mosque — built by a Syrian exile to recreate his homeland — by candlelight.",eye:"Without crowds, the scale of the hypostyle hall becomes physically overwhelming. Notice how the columns were sourced from Roman and Visigothic buildings — the mosque is built from the bones of its predecessors."},
  {id:"c9",city:"cordoba",cat:"act",ft:0,rf:0,bk:"r",pr:"€€–€€€",hrs:W("09:00-23:00").map((h,i)=>i>=4&&i<=5?"09:00-01:00":h),name:"Hammam Al Andalus Córdoba",addr:"C. Corregidor Luis de la Cerda 51, Córdoba",link:"https://www.hammamcordoba.com",desc:"Restored Moorish baths. Open until 1am on weekends."},
  {id:"c10",city:"cordoba",cat:"act",ft:1,rf:0,bk:"y",pr:"€€€",note:"Closed Sundays",hrs:W("21:00-22:30").map((h,i)=>i===6?"C":h),name:"Tablao Arte y Sabores",addr:"C. Velázquez Bosco 10, Córdoba",link:"https://www.artesaborescordoba.com",desc:"Flamenco in a converted 10th-century Arabian Bath. Max ~30 audience. Dinner option."},
  {id:"c11",city:"cordoba",cat:"food",ft:1,rf:0,bk:"r",pr:"€€",hrs:W("13:00-16:00,19:30-23:00").map((h,i)=>i>=4&&i<=5?h.replace("23:00","23:30"):h),name:"Casa Pepe de la Judería",addr:"C. Romero 1, Córdoba",link:"https://www.casapepe1928.com",desc:"Córdoba institution since 1928. The place to try salmorejo — thick, creamy cold tomato soup."},
  {id:"c12",city:"cordoba",cat:"food",ft:0,rf:0,bk:"r",pr:"€€",note:"Closed Sundays",hrs:["20:00-23:00","12:30-16:00,20:00-23:00","12:30-16:00,20:00-23:00","12:30-16:00,20:00-23:00","12:30-16:00,20:00-23:00","12:30-16:00","C"],name:"Taberna Salinas",addr:"C. Tundidores 3, Córdoba",link:null,desc:"One of the oldest tabernas in Córdoba (est. 1879). Oxtail stew, jamón, excellent local wines."},
  {id:"g1",city:"granada",cat:"must",ft:1,rf:1,bk:"y",pr:"€€",note:"Book months ahead",hrs:W("08:30-18:00"),name:"Alhambra — Nasrid Palaces",addr:"C. Real de la Alhambra s/n, Granada",link:"https://www.alhambra-patronato.es",desc:"One of the greatest buildings in human history. Ornate arches, intricate stucco, the Courtyard of the Lions.",rfn:"The last great architectural expression of a civilisation that began in Damascus. ~10,000 Arabic inscriptions in classical Arabic carved into the walls. For a Syrian who reads Arabic, these walls speak.",eye:"Muqarnas = structural light diffusion, star perforations calibrated for specific sun angles. The 16-point tile geometry is mathematically identical to Japanese kumiko woodwork — both traditions reach infinity through repetition."},
  {id:"g2",city:"granada",cat:"must",ft:1,rf:1,bk:"y",pr:"Incl. Alhambra",hrs:W("08:30-18:00"),name:"Generalife Gardens",addr:"Alhambra, Granada",link:"https://www.alhambra-patronato.es",desc:"The royal summer retreat — pools, courtyards, flower borders. One of the world's great gardens.",rfn:"The Islamic garden-as-paradise shares a profound kinship with Japanese garden philosophy.",eye:"The acequia is the structural spine of the plan — water sound is designed, not incidental. Same principle as the roji path in a Japanese tea garden: the approach is the experience."},
  {id:"g3",city:"granada",cat:"walk",ft:1,rf:1,bk:"n",pr:"Free",hrs:W("24"),name:"Albaicín Quarter (UNESCO)",addr:"Albaicín, Granada",link:null,desc:"Best-preserved Hispano-Muslim neighbourhood in southern Spain.",rfn:"The Albaicín's morphology — narrow streets, whitewashed walls, courtyard houses — is structurally identical to the medina of Damascus and Aleppo.",eye:"Plot widths 6–8m = the Damascus courtyard house module. Blank exterior walls with inward-facing plans = identical to Japanese uchi/soto public/private spatial philosophy."},
  {id:"g4",city:"granada",cat:"walk",ft:1,rf:0,bk:"n",pr:"Free",hrs:W("24"),name:"Mirador de San Nicolás",addr:"Albaicín, Granada",link:null,desc:"Granada's most famous viewpoint. Alhambra panoramas with Sierra Nevada backdrop. Stunning at sunset."},
  {id:"g5",city:"granada",cat:"must",ft:0,rf:1,bk:"n",pr:"€",note:"Sun opens 3pm",hrs:W("10:00-18:15").map((h,i)=>i===6?"15:00-18:15":h),name:"Granada Cathedral",addr:"Pl. de las Pasiegas s/n, Granada",link:null,desc:"Spain's Renaissance masterpiece, built 1523–1704 on the site of Granada's former mosque.",rfn:"Built on the site of Granada's former mosque — the same layering of sacred spaces visible across every city in Andalusia."},
  {id:"g6",city:"granada",cat:"must",ft:0,rf:1,bk:"n",pr:"€",hrs:W(null),name:"Royal Chapel (Capilla Real)",addr:"C. Oficios s/n, Granada",link:"https://www.capillarealgranada.com",desc:"Houses the tombs of Ferdinand and Isabella, whose 1492 conquest ended Islamic rule in Spain.",rfn:"The Catholic Monarchs chose to be buried atop a mosque, incorporating Mudéjar (Islamic) craftsmanship. Syrian Christian and Spanish Catholic culture meet here in an unexpected and moving way."},
  {id:"g7",city:"granada",cat:"act",ft:1,rf:0,bk:"y",pr:"€€–€€€",note:"Book 2–3 weeks ahead",hrs:W(null),name:"Zambra Flamenco — Sacromonte",addr:"Sacromonte, Granada",link:"https://www.cuevalostalrantos.com",desc:"Intimate cave performances of the zambra style — raw, emotional flamenco. Only 30–50 seats."},
  {id:"g8",city:"granada",cat:"act",ft:0,rf:0,bk:"r",pr:"€€–€€€",hrs:W("09:30-00:00"),name:"Hammam Al Andalus Granada",addr:"C. Santa Ana 16, Granada",link:"https://granada.hammamalandalus.com",desc:"Restored 11th-century Arab baths with iconic star-shaped skylights. Open daily until midnight."},
  {id:"g9",city:"granada",cat:"act",ft:0,rf:1,bk:"n",pr:"Free Sundays",hrs:W("08:30-18:00"),name:"Museum of the Alhambra",addr:"Palacio de Carlos V, Granada",link:"https://www.alhambra.org/en/museum-alhambra.html",desc:"Seven halls of Nasrid art and Islamic decorative arts. Free Sundays.",rfn:"The Alhambra's tile patterns include quasi-crystalline geometries not described by Western maths until the 20th century — the same philosophical territory as Japanese geometric design."},
  {id:"g10",city:"granada",cat:"food",ft:1,rf:0,bk:"y",pr:"€€€",hrs:W("13:00-16:00,20:00-23:30"),name:"Carmen El Agua",addr:"Pcta. del Aljibe de Trillo 7, Albaicín, Granada",link:"https://www.carmendelagua.com",desc:"Refined dining near Mirador de San Nicolás with sweeping Alhambra views."},
  {id:"g11",city:"granada",cat:"food",ft:0,rf:0,bk:"r",pr:"€€",hrs:W("11:30-00:30"),name:"Bodega Castañeda",addr:"C. Almireceros 1, Granada",link:null,desc:"Historic bodega, open daily. Every drink comes with a free tapa — Granada tradition."},
  {id:"g12",city:"granada",cat:"jp",ft:1,rf:0,bk:"r",pr:"€€",hrs:W(null),name:"Miyuki",addr:"C. Mesones 50, Granada",link:"https://maps.google.com/?q=Miyuki+Restaurante+Granada",desc:"The most consistently recommended Japanese restaurant in Granada."},
  {id:"g13",city:"granada",cat:"sy",ft:1,rf:1,bk:"r",pr:"€",hrs:W("11:30-23:30"),name:"La Puerta de Syria",addr:"C. Elvira 56, Granada",link:"https://maps.google.com/?q=La+Puerta+de+Syria+Granada",desc:"Authentic Syrian cuisine — eat to the sound of water flowing from tiled basins and Arabic music.",rfn:"Authentic Syrian cuisine in Granada — a city whose name and symbol (the pomegranate) came from Syria."},
  {id:"mb1",city:"marbella",cat:"must",ft:1,rf:1,bk:"n",pr:"Free",hrs:W("24"),name:"Marbella Old Town (Casco Antiguo)",addr:"Casco Antiguo, Marbella",link:null,desc:"Cobblestone streets, whitewashed buildings, scented orange trees. Best explored in the evening.",rfn:"Contains Arab watchtower remnants and Moorish wall foundations. The Church was built on the ruins of a mosque — the pattern repeated across all of Andalusia.",eye:"Look for spolia — reused Roman stones — in the base courses of the Arab watchtower remnants. Archaeological layering made visibly legible in the masonry."},
  {id:"mb2",city:"marbella",cat:"must",ft:0,rf:0,bk:"n",pr:"Free",hrs:W("24"),name:"Puerto Banús Marina",addr:"Puerto Banús, Marbella",link:"https://www.puertobanus.es",desc:"One of the most prestigious ports in Spain. Upscale shops, restaurants, and gorgeous beaches."},
  {id:"mb3",city:"marbella",cat:"must",ft:0,rf:0,bk:"n",pr:"€",hrs:["10:00-14:00","10:00-14:00","10:00-14:00,17:00-20:00","10:00-14:00,17:00-20:00","10:00-14:00,17:00-20:00","11:00-14:00","11:00-14:00"],name:"Museo del Grabado Español",addr:"C. Hospital Bazán s/n, Marbella",link:"https://www.marbella.es/web/cultura/instalaciones-culturales/museo-del-grabado-espanol-contemporaneo.html",desc:"16th-century Renaissance building with 1,350+ works by Picasso, Dalí, Miró."},
  {id:"mb4",city:"marbella",cat:"trip",ft:1,rf:0,bk:"n",pr:"€",hrs:W(null),name:"Ronda Day Trip",addr:"Ronda, Málaga",link:"https://www.turismoderonda.es",desc:"A stunning hilltop city 45 minutes away. The Puente Nuevo bridge over El Tajo gorge is staggering."},
  {id:"mb5",city:"marbella",cat:"trip",ft:1,rf:0,bk:"r",pr:"€€",hrs:W(null),name:"Tangier, Morocco — Ferry Day Trip",addr:"Tarifa Ferry Terminal, Cádiz",link:"https://www.balearia.com/en/ferries/tarifa-tangier",desc:"Drive 30 min to Tarifa, 35 min ferry to North Africa — medina, souks, mint tea, tagine."},
  {id:"mb6",city:"marbella",cat:"trip",ft:0,rf:0,bk:"n",pr:"€",hrs:W(null),name:"Gibraltar Day Trip",addr:"Gibraltar",link:"https://www.visitgibraltar.gi",desc:"The Rock, Barbary macaques, wartime tunnels, British colonial culture."},
  {id:"mb7",city:"marbella",cat:"food",ft:1,rf:1,bk:"y",pr:"€€€€",hrs:W("19:00-02:00").map((h,i)=>i>=4&&i<=5?"19:00-03:00":h),name:"Nobu Marbella",addr:"Av. Bulevar Príncipe Alfonso de Hohenlohe, Marbella",link:"https://www.nobuhotels.com/marbella/dining/nobu-marbella/",desc:"The first Nobu in Spain. World-class Japanese-Peruvian fusion. Dinner only — opens 7pm.",rfn:"Nobu's story is cultural fusion — a Japanese sensibility at a Spanish resort. As an architect who holds multiple cultural identities, his intercultural story resonates beyond the food.",eye:"The Puente Romano resort itself is the most architecturally interesting site in Marbella — buildings dispersed through subtropical gardens, interior and exterior flowing into each other, paralleling Japanese spatial philosophy."},
  {id:"mb8",city:"marbella",cat:"jp",ft:0,rf:0,bk:"r",pr:"€€",hrs:W("12:00-16:30,19:00-23:30"),name:"Sakura Japanese Restaurant",addr:"Av. José Banús 5, Nueva Andalucía, Marbella",link:null,desc:"High-quality sushi at reasonable prices. Over 30 years of history. Open daily."},
  {id:"mb9",city:"marbella",cat:"jp",ft:0,rf:0,bk:"r",pr:"€€",note:"Mon dinner only",hrs:W("13:00-16:00,19:30-23:30").map((h,i)=>i===0?"19:30-23:30":h),name:"Kyoto Marbella",addr:"C/ Jacinto Benavente 5, Marbella",link:"https://maps.google.com/?q=Kyoto+Marbella",desc:"Authentic Japanese décor, warm intimate setting near the old town. Also serves ramen."},
  {id:"mb10",city:"marbella",cat:"sy",ft:1,rf:1,bk:"y",pr:"€",hrs:W(null),phone:"+34655880000",note:"Reservation-only: +34 655 88 00 00",name:"Yaba Of",addr:"C. Padre Enrique Cantos 2, Marbella",link:"https://www.tripadvisor.com/ShowUserReviews-g187439-d13833349",desc:"Syrian food of exceptional quality. Single chef-owner (Salma) attends every table personally. Reservation required.",rfn:"Syrian food made by Syrian hands, with Syrian recipes. That matters. Call +34 655 88 00 00 to reserve — do not show up without booking."},
  {id:"mb11",city:"marbella",cat:"sy",ft:0,rf:0,bk:"n",pr:"€",hrs:W(null),name:"Al-Sham",addr:"Av. Ricardo Soriano 40, Marbella",link:"https://www.letsgohalal.com/place/al-sham/",desc:"Syrian and Lebanese street food. Three Marbella locations. Falafel, hummus, mutabal, shawarma."},
];

// ── components ────────────────────────────────────────────────────────────────
const Pill=({c,bg,tc,sm})=><span style={{fontSize:sm?10:11,fontWeight:600,color:tc,background:bg,padding:sm?"1px 7px":"2px 9px",borderRadius:20,whiteSpace:"nowrap"}}>{c}</span>;

function ThreadPanel({onDismiss}){
  return(
    <div style={{margin:"8px 12px",background:RF.card,border:`1.5px solid ${RF.bdr}`,borderRadius:16,padding:"14px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
        <span style={{fontSize:13,fontWeight:800,color:RF.acc,letterSpacing:.5}}>✦ THE THREAD</span>
        <button onClick={onDismiss} style={{background:"none",border:"none",color:RF.mut,cursor:"pointer",fontSize:18,padding:0}}>✕</button>
      </div>
      <p style={{fontSize:13,color:RF.txt,lineHeight:1.6,margin:"0 0 10px"}}>In 750 AD, one Syrian prince survived the Abbasid massacre of his family in Damascus and fled west. Everything you will see in Andalusia — the Mezquita, Medina Azahara, the Alhambra — is the consequence of that single act of survival. This mode traces that thread.</p>
      <p style={{fontSize:12,color:RF.mut,margin:0,lineHeight:1.5}}>Purple cards show venues with connections to Syrian history, Levantine architecture, or Japanese design parallels. Expand any card for your personal connection and architect's observations.</p>
    </div>
  );
}

function TimelinePanel(){
  return(
    <div style={{margin:"6px 12px 8px",background:RF.card,border:`1px solid ${RF.bdr}`,borderRadius:16,padding:"14px 16px",overflowX:"auto"}}>
      <div style={{fontSize:11,fontWeight:800,color:RF.acc,marginBottom:14,letterSpacing:.5}}>✦ THE SYRIAN THREAD · 750–1492 AD</div>
      <div style={{display:"flex",minWidth:"max-content",position:"relative",paddingBottom:8}}>
        <div style={{position:"absolute",top:21,left:40,right:40,height:2,background:RF.bdr}}/>
        {TL.map((t,i)=>(
          <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",minWidth:110,padding:"0 6px",zIndex:1}}>
            <div style={{fontSize:18,marginBottom:4}}>{t.ic}</div>
            <div style={{width:12,height:12,borderRadius:6,background:RF.acc,border:`2px solid ${RF.bg}`,marginBottom:6}}/>
            <div style={{fontSize:10,fontWeight:700,color:RF.acc,textAlign:"center",marginBottom:3}}>{t.yr}</div>
            <div style={{fontSize:10,color:RF.mut,textAlign:"center",lineHeight:1.4}}>{t.ev}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({v,saved,visited,rafifOn,expanded,onExpand,onSave,onVisit,city}){
  const th=TH[city]||TH.malaga;
  const st=openNow(v.hrs),ss=SB[st]||SB["?"];
  const[cbg,ctc]=CB[v.cat]||["#F3F4F6","#374151"];
  const isRf=rafifOn&&v.rf;
  const today=(new Date().getDay()+6)%7;
  const nc=isRf?RF.txt:"#1A100A",dc=isRf?RF.mut:"#6E5649";
  return(
    <div onClick={onExpand} style={{background:isRf?RF.card:th.bg,margin:"7px 12px",borderRadius:16,border:isRf?`1.5px solid ${RF.bdr}`:`1px solid ${th.lt}`,boxShadow:"0 1px 4px rgba(0,0,0,0.06)",overflow:"hidden",cursor:"pointer"}}>
      <div style={{padding:"11px 13px 0"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            <Pill c={`${CI[v.cat]||""} ${CL[v.cat]||v.cat}`} bg={cbg} tc={ctc}/>
            {isRf&&<Pill c="✦ Rafif" bg={RF.pb} tc={RF.acc}/>}
            {visited&&<Pill c="✓ Visited" bg={isRf?"#1A3020":"#DCFCE7"} tc={isRf?"#6EE7B7":"#15803D"}/>}
          </div>
          <div style={{display:"flex",gap:4}}>
            <button onClick={e=>{e.stopPropagation();onVisit();}} title="Mark visited" style={{background:"none",border:"none",cursor:"pointer",fontSize:17,padding:"0 2px",color:visited?(isRf?"#6EE7B7":"#15803D"):(isRf?RF.mut:"#D4C8BE")}}>✓</button>
            <button onClick={e=>{e.stopPropagation();onSave();}} title="Save" style={{background:"none",border:"none",cursor:"pointer",fontSize:20,padding:"0 2px",color:saved?(isRf?RF.acc:th.p):(isRf?RF.mut:"#D4C8BE")}}>{saved?"♥":"♡"}</button>
          </div>
        </div>
        <div style={{fontSize:16,fontWeight:700,color:nc,lineHeight:1.3,marginBottom:4}}>{v.name}</div>
        <div style={{fontSize:13,color:dc,lineHeight:1.5,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:expanded?99:2,WebkitBoxOrient:"vertical",marginBottom:8}}>{v.desc}</div>
      </div>
      <div style={{padding:"0 13px 10px",display:"flex",flexWrap:"wrap",gap:5}}>
        <Pill sm c={`${st==="open"?"🟢":st==="closed"?"🔴":"⚪"} ${ss.la}`} bg={ss.bg} tc={ss.tc}/>
        <Pill sm c={v.pr} bg={isRf?RF.pb:th.lt} tc={isRf?RF.acc:th.dk}/>
        {v.bk&&v.bk!=="n"&&<Pill sm c={v.bk==="y"?"📋 Book ahead":"👍 Recommended"} bg={isRf?RF.pb:th.lt} tc={isRf?RF.acc:th.dk}/>}
        {v.note&&<Pill sm c={v.note} bg={isRf?"#1F0A3A":"#FEF3C7"} tc={isRf?RF.acc:"#92400E"}/>}
      </div>
      {expanded&&(
        <div onClick={e=>e.stopPropagation()} style={{borderTop:`1px solid ${isRf?RF.bdr:th.lt}`,padding:"12px 13px"}}>
          <div style={{display:"flex",gap:6,marginBottom:12}}>
            <span style={{fontSize:14}}>📍</span>
            <span style={{fontSize:13,color:isRf?RF.mut:"#4A3728",flex:1}}>{v.addr}</span>
          </div>
          {isRf&&v.rfn&&(
            <div style={{background:RF.pb,border:`1px solid ${RF.bdr}`,borderRadius:10,padding:"10px 12px",marginBottom:10}}>
              <div style={{fontSize:11,fontWeight:700,color:RF.acc,marginBottom:4}}>✦ YOUR CONNECTION</div>
              <div style={{fontSize:13,color:RF.txt,lineHeight:1.5}}>{v.rfn}</div>
            </div>
          )}
          {isRf&&v.eye&&(
            <div style={{background:"#1A0E2E",border:"1px solid #4C1D95",borderRadius:10,padding:"10px 12px",marginBottom:10}}>
              <div style={{fontSize:11,fontWeight:700,color:"#C4B5FD",marginBottom:4}}>👁 ARCHITECT'S EYE</div>
              <div style={{fontSize:13,color:"#DDD6FE",lineHeight:1.5}}>{v.eye}</div>
            </div>
          )}
          <div style={{marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:isRf?RF.mut:"#6E5649",marginBottom:6,textTransform:"uppercase",letterSpacing:.5}}>Opening Hours</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3px 8px"}}>
              {DOW.map((d,i)=>{
                const isTd=i===today;
                return(
                  <div key={d} style={{display:"flex",justifyContent:"space-between",padding:"3px 6px",borderRadius:6,background:isTd?(isRf?RF.pb:th.lt):"transparent",border:isTd?`1px solid ${isRf?RF.bdr:th.p}`:"1px solid transparent"}}>
                    <span style={{fontSize:12,fontWeight:isTd?700:400,color:isTd?(isRf?RF.acc:th.p):(isRf?RF.mut:"#6E5649")}}>{d}</span>
                    <span style={{fontSize:12,fontWeight:isTd?600:400,color:isTd?(isRf?RF.txt:th.dk):(isRf?RF.txt:"#4A3728")}}>{fmtH(v.hrs?.[i])}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
            {v.link&&<a href={v.link} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{flex:1,minWidth:90,background:isRf?RF.bdr:th.p,color:"#FFF",borderRadius:10,padding:"10px",textAlign:"center",fontWeight:600,fontSize:13,textDecoration:"none"}}>Website →</a>}
            <a href={gm(v.addr)} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{flex:1,minWidth:90,background:isRf?"#1A2E50":"#EFF6FF",color:isRf?"#93C5FD":"#1D4ED8",borderRadius:10,padding:"10px",textAlign:"center",fontWeight:600,fontSize:13,textDecoration:"none"}}>📍 Directions</a>
            {v.phone&&<a href={`tel:${v.phone}`} onClick={e=>e.stopPropagation()} style={{flex:1,minWidth:90,background:isRf?"#1A2E1A":"#F0FDF4",color:isRf?"#86EFAC":"#15803D",borderRadius:10,padding:"10px",textAlign:"center",fontWeight:600,fontSize:13,textDecoration:"none"}}>📞 Call</a>}
          </div>
        </div>
      )}
    </div>
  );
}

function TodayTab({saved,visited,rafifOn,onSave,onVisit,exp,setExp}){
  const[openCity,setOpenCity]=useState(null);
  const now=new Date();
  const dow=(now.getDay()+6)%7;
  const dateStr=now.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
  const highlights=V.filter(v=>v.ft&&(openNow(v.hrs)==="open"||v.cat==="event")).slice(0,5);
  return(
    <div style={{paddingBottom:8}}>
      <div style={{padding:"12px 12px 8px"}}>
        <div style={{fontSize:22,fontWeight:800,color:rafifOn?RF.txt:"#1A100A"}}>Today</div>
        <div style={{fontSize:13,color:rafifOn?RF.mut:"#6E5649"}}>{dateStr}</div>
      </div>
      {highlights.length>0&&(
        <div>
          <div style={{padding:"0 12px 6px",fontSize:11,fontWeight:700,color:rafifOn?RF.acc:"#6E5649",letterSpacing:.5,textTransform:"uppercase"}}>✨ Highlights for today</div>
          {highlights.map(v=><Card key={v.id} v={v} saved={saved.has(v.id)} visited={visited.has(v.id)} rafifOn={rafifOn} expanded={exp===v.id} onExpand={()=>setExp(exp===v.id?null:v.id)} onSave={()=>onSave(v.id)} onVisit={()=>onVisit(v.id)} city={v.city}/>)}
        </div>
      )}
      <div style={{padding:"10px 12px 6px",fontSize:11,fontWeight:700,color:rafifOn?RF.acc:"#6E5649",letterSpacing:.5,textTransform:"uppercase"}}>Browse by city</div>
      {CITIES.map(c=>{
        const th=TH[c.id],isO=openCity===c.id;
        const cvs=V.filter(v=>v.city===c.id&&(openNow(v.hrs)==="open"||v.hrs[dow]!==null));
        return(
          <div key={c.id} style={{margin:"0 12px 8px",borderRadius:14,overflow:"hidden",border:`1px solid ${th.lt}`}}>
            <button onClick={()=>setOpenCity(isO?null:c.id)} style={{width:"100%",background:th.lt,border:"none",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",cursor:"pointer"}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:20}}>{c.em}</span>
                <span style={{fontWeight:700,fontSize:15,color:th.dk}}>{c.la}</span>
                <span style={{fontSize:12,color:th.p}}>{cvs.length} available</span>
              </div>
              <span style={{color:th.p,fontSize:14,display:"inline-block",transform:isO?"rotate(180deg)":"none",transition:"transform .2s"}}>▼</span>
            </button>
            {isO&&(cvs.length===0
              ?<div style={{padding:"20px",textAlign:"center",color:"#6E5649",fontSize:13}}>Nothing confirmed open right now — check individual venues.</div>
              :cvs.map(v=><Card key={v.id} v={v} saved={saved.has(v.id)} visited={visited.has(v.id)} rafifOn={rafifOn} expanded={exp===v.id} onExpand={()=>setExp(exp===v.id?null:v.id)} onSave={()=>onSave(v.id)} onVisit={()=>onVisit(v.id)} city={v.city}/>)
            )}
          </div>
        );
      })}
    </div>
  );
}

function TripTab(){
  return(
    <div style={{padding:"12px 0 20px"}}>
      <div style={{padding:"0 12px 12px"}}>
        <div style={{fontSize:22,fontWeight:800,color:"#1A100A"}}>Trip Plan</div>
        <div style={{fontSize:13,color:"#6E5649"}}>April 22–29, 2026 · Andalusia</div>
      </div>
      <div style={{margin:"0 12px 16px",background:"#FEF3C7",borderRadius:14,padding:"12px 14px",border:"1px solid #FDE68A"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#92400E",marginBottom:8}}>⚠️ Book These Now</div>
        {MUSTS.map((b,i)=>(
          <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
            <span style={{fontSize:12,fontWeight:800,color:b.u===3?"#DC2626":b.u===2?"#D97706":"#6B7280",minWidth:18}}>{"!".repeat(b.u)}</span>
            <div style={{flex:1}}>
              <div style={{fontSize:12,fontWeight:600,color:"#1A100A"}}>{b.name}</div>
              <div style={{fontSize:11,color:"#92400E"}}>{b.note}</div>
            </div>
            {b.link&&<a href={b.link} target="_blank" rel="noopener noreferrer" style={{fontSize:11,color:"#B85C2A",fontWeight:700,textDecoration:"none"}}>Book →</a>}
          </div>
        ))}
      </div>
      {TDAYS.map((d,i)=>(
        <div key={i} style={{margin:"0 12px 10px",background:"#FFF",borderRadius:14,border:"1px solid #EAE2D8",overflow:"hidden"}}>
          <div style={{background:d.col,padding:"8px 14px",display:"flex",gap:8,alignItems:"center"}}>
            <span style={{color:"white",fontWeight:700,fontSize:14}}>{d.date}</span>
            <span style={{color:"rgba(255,255,255,.75)",fontSize:12}}>{d.city}</span>
          </div>
          <div style={{padding:"10px 14px"}}>
            {d.items.map((item,j)=>(
              <div key={j} style={{fontSize:13,color:"#2C1810",marginBottom:4,display:"flex",gap:6}}>
                <span style={{color:"#B85C2A"}}>·</span><span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App(){
  const[city,setCity]=useState("malaga");
  const[cat,setCat]=useState("all");
  const[rafifOn,setRafifOn]=useState(false);
  const[saved,setSaved]=useState(new Set());
  const[visited,setVisited]=useState(new Set());
  const[exp,setExp]=useState(null);
  const[tab,setTab]=useState("browse");
  const[search,setSearch]=useState("");
  const[showThread,setShowThread]=useState(true);
  const[showTL,setShowTL]=useState(false);

  // ── localStorage (works on any hosted site) ──
  useEffect(()=>{
    try{
      const s=localStorage.getItem("sv3");
      if(s) setSaved(new Set(JSON.parse(s)));
      const vs=localStorage.getItem("vs3");
      if(vs) setVisited(new Set(JSON.parse(vs)));
    }catch{}
  },[]);

  const toggleSave=id=>{
    const nx=new Set(saved);nx.has(id)?nx.delete(id):nx.add(id);setSaved(nx);
    try{localStorage.setItem("sv3",JSON.stringify([...nx]));}catch{}
  };
  const toggleVisit=id=>{
    const nx=new Set(visited);nx.has(id)?nx.delete(id):nx.add(id);setVisited(nx);
    try{localStorage.setItem("vs3",JSON.stringify([...nx]));}catch{}
  };

  const th=TH[city]||TH.malaga;
  const appBg=rafifOn?RF.bg:th.bg;

  const venues=useMemo(()=>{
    if(tab==="saved") return V.filter(v=>saved.has(v.id));
    let vs=V.filter(v=>v.city===city);
    if(cat==="openNow") vs=vs.filter(v=>openNow(v.hrs)==="open");
    else if(cat!=="all") vs=vs.filter(v=>v.cat===cat);
    if(search.trim()){
      const q=search.toLowerCase();
      vs=vs.filter(v=>v.name.toLowerCase().includes(q)||v.desc.toLowerCase().includes(q)||(CL[v.cat]||"").toLowerCase().includes(q));
    }
    return vs;
  },[tab,city,cat,search,saved]);

  const surprise=()=>{
    const pool=V.filter(v=>v.city===city);
    if(!pool.length) return;
    const pick=pool[Math.floor(Math.random()*pool.length)];
    setCat("all");setSearch("");
    setTimeout(()=>setExp(pick.id),50);
  };

  const sk={position:"sticky",background:appBg,zIndex:90};

  return(
    <div style={{background:appBg,minHeight:"100vh",fontFamily:"system-ui,-apple-system,sans-serif",maxWidth:480,margin:"0 auto",paddingBottom:70,transition:"background .3s"}}>

      {/* Header */}
      <div style={{...sk,top:0,zIndex:100,borderBottom:`1px solid ${rafifOn?RF.bdr:th.lt}`,padding:"10px 14px 8px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:17,fontWeight:800,color:rafifOn?RF.txt:"#1A100A",letterSpacing:-.3}}>🌞 Andalusia '26</div>
          <div style={{fontSize:11,color:rafifOn?RF.mut:"#6E5649"}}>Apr 22–29 · Your personal trip guide</div>
        </div>
        <div style={{display:"flex",gap:6}}>
          <button onClick={surprise} title="Surprise me!" style={{background:rafifOn?RF.card:th.lt,color:rafifOn?RF.acc:th.p,border:"none",borderRadius:20,padding:"7px 10px",fontWeight:700,fontSize:13,cursor:"pointer"}}>🎲</button>
          <button onClick={()=>{setRafifOn(p=>!p);setShowThread(true);}} style={{background:rafifOn?"#6D28D9":th.lt,color:rafifOn?"#FFF":th.p,border:"none",borderRadius:20,padding:"7px 12px",fontWeight:700,fontSize:12,cursor:"pointer"}}>✦ Rafif</button>
        </div>
      </div>

      {/* Rafif panels */}
      {rafifOn&&showThread&&tab==="browse"&&<ThreadPanel onDismiss={()=>setShowThread(false)}/>}
      {rafifOn&&tab==="browse"&&(
        <div style={{textAlign:"right",padding:"4px 14px 0"}}>
          <button onClick={()=>setShowTL(p=>!p)} style={{background:"none",border:"none",color:RF.acc,fontSize:12,cursor:"pointer",fontWeight:600}}>
            {showTL?"▲ Hide":"▼ Show"} Syrian Timeline (750–1492)
          </button>
        </div>
      )}
      {rafifOn&&showTL&&tab==="browse"&&<TimelinePanel/>}

      {/* City tabs */}
      {tab==="browse"&&(
        <div style={{...sk,top:57,borderBottom:`1px solid ${rafifOn?RF.bdr:th.lt}`,display:"flex"}}>
          {CITIES.map(c=>(
            <button key={c.id} onClick={()=>{setCity(c.id);setCat("all");setExp(null);}} style={{flex:1,background:"none",border:"none",borderBottom:city===c.id?`2.5px solid ${TH[c.id].p}`:"2.5px solid transparent",padding:"7px 4px 5px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
              <span style={{fontSize:16}}>{c.em}</span>
              <span style={{fontSize:10,fontWeight:city===c.id?700:400,color:city===c.id?TH[c.id].p:(rafifOn?RF.mut:"#6E5649")}}>{c.la}</span>
            </button>
          ))}
        </div>
      )}

      {/* Search + category filters */}
      {tab==="browse"&&(
        <>
          <div style={{padding:"8px 12px 4px",background:appBg}}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search venues, cuisines, keywords…" style={{width:"100%",boxSizing:"border-box",padding:"9px 14px",borderRadius:24,border:`1px solid ${rafifOn?RF.bdr:th.lt}`,background:rafifOn?RF.card:th.lt,color:rafifOn?RF.txt:"#1A100A",fontSize:14,outline:"none"}}/>
          </div>
          <div style={{overflowX:"auto",scrollbarWidth:"none",background:appBg}}>
            <div style={{display:"flex",gap:6,padding:"4px 12px 8px",width:"max-content"}}>
              {CATS.map(c=>(
                <button key={c.id} onClick={()=>{setCat(c.id);setExp(null);}} style={{background:cat===c.id?(rafifOn?RF.bdr:th.p):(rafifOn?RF.card:th.lt),color:cat===c.id?"#FFF":(rafifOn?RF.mut:th.dk),border:"none",borderRadius:20,padding:"5px 11px",fontSize:12,fontWeight:600,cursor:"pointer",whiteSpace:"nowrap"}}>
                  {c.ic&&`${c.ic} `}{c.la}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Main content */}
      <div style={{paddingTop:4}}>
        {tab==="today"
          ?<TodayTab saved={saved} visited={visited} rafifOn={rafifOn} onSave={toggleSave} onVisit={toggleVisit} exp={exp} setExp={setExp}/>
          :tab==="trip"
          ?<TripTab/>
          :venues.length===0
          ?(
            <div style={{textAlign:"center",padding:"60px 20px"}}>
              <div style={{fontSize:40,marginBottom:12}}>{tab==="saved"?"🔖":"🔍"}</div>
              <div style={{fontSize:16,fontWeight:600,color:rafifOn?RF.txt:"#1A100A",marginBottom:6}}>{tab==="saved"?"No saved places yet":"Nothing found"}</div>
              <div style={{fontSize:13,color:rafifOn?RF.mut:"#6E5649"}}>{tab==="saved"?"Tap ♡ on any venue to save it":"Try a different filter or search"}</div>
            </div>
          )
          :venues.map(v=>(
            <Card key={v.id} v={v} saved={saved.has(v.id)} visited={visited.has(v.id)} rafifOn={rafifOn} expanded={exp===v.id} onExpand={()=>setExp(exp===v.id?null:v.id)} onSave={()=>toggleSave(v.id)} onVisit={()=>toggleVisit(v.id)} city={tab==="saved"?v.city:city}/>
          ))
        }
      </div>

      {/* Bottom nav */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:rafifOn?RF.card:"#FFF",borderTop:`1px solid ${rafifOn?RF.bdr:"#EAE2D8"}`,display:"flex",zIndex:200,boxShadow:"0 -2px 10px rgba(0,0,0,0.08)"}}>
        {[
          {id:"browse",ic:"🔍",la:"Browse"},
          {id:"today",ic:"📅",la:"Today"},
          {id:"trip",ic:"🗓️",la:"Trip Plan"},
          {id:"saved",ic:"🔖",la:saved.size?`Saved (${saved.size})`:"Saved"},
        ].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",padding:"7px 4px 10px",cursor:"pointer",gap:2}}>
            <span style={{fontSize:20}}>{t.ic}</span>
            <span style={{fontSize:10,fontWeight:tab===t.id?700:400,color:tab===t.id?(rafifOn?RF.acc:th.p):(rafifOn?RF.mut:"#6E5649")}}>{t.la}</span>
          </button>
        ))}
      </div>
    </div>
  );
}


