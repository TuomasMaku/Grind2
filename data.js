export const DAYS = [
  {num:1,weekday:'Lundi',type:'push',title:'Push',tags:['Vélo'],duration:'75 min',intensity:'Haute',sections:[{title:'Push — Haut du corps',exercises:[{name:'Développé couché barre',sets:'4 × 6–8'},{name:'Développé incliné haltères',sets:'3 × 10'},{name:'Élévations latérales',sets:'4 × 12–15'},{name:'Développé militaire',sets:'3 × 8–10'},{name:'Pushdown triceps câble',sets:'3 × 12'},{name:'Dips lestés',sets:'3 × max'}]},{title:'Cardio — Vélo',exercises:[{name:'Échauffement',sets:'5 min facile'},{name:'Zone 2 continu',sets:'25–30 min'},{name:'Récupération',sets:'5 min'}]}],note:'Le vélo post-push est récupération active. Maintenir Z2.'},
  {num:2,weekday:'Mardi',type:'pull',title:'Pull',tags:['Run'],duration:'70 min',intensity:'Haute',sections:[{title:'Pull — Dos & Biceps',exercises:[{name:'Tractions lestées',sets:'4 × 6–8'},{name:'Rowing barre',sets:'4 × 8'},{name:'Tirage poitrine câble',sets:'3 × 10–12'},{name:'Face pull',sets:'3 × 15'},{name:'Curl barre',sets:'3 × 10'},{name:'Curl marteau',sets:'3 × 12'}]},{title:'Run — 5 km',exercises:[{name:'Échauffement marche',sets:'3 min'},{name:'Run pace modérée',sets:'5 km'},{name:'Cool-down + étirements',sets:'5 min'}]}],note:'Run post-pull. Pace confortable, pas de perf.'},
  {num:3,weekday:'Mercredi',type:'cardio',title:'Cardio léger',tags:['Core'],duration:'50 min',intensity:'Moyenne',sections:[{title:'Cardio léger',exercises:[{name:'Corde à sauter',sets:'3 × 3 min'},{name:'Escaliers / Stair climber',sets:'15 min Z2'},{name:'SkiErg ou Rameur',sets:'10 min Z2'}]},{title:'Core — Gainage',exercises:[{name:'Planche frontale',sets:'4 × 45–60 sec'},{name:'Planche latérale',sets:'3 × 30 sec /côté'},{name:'Ab wheel rollout',sets:'3 × 10'},{name:'Leg raises suspendu',sets:'3 × 12–15'},{name:'Russian twist lesté',sets:'3 × 20'}]}],note:'Journée de décharge. Cardio basse intensité, core prioritaire.'},
  {num:4,weekday:'Jeudi',type:'legs',title:'Jambes',tags:[],duration:'80 min',intensity:'Très haute',sections:[{title:'Jambes — Force & Volume',exercises:[{name:'Squat barre',sets:'5 × 5'},{name:'Leg press',sets:'4 × 10–12'},{name:'Romanian deadlift',sets:'4 × 8–10'},{name:'Fentes marchées haltères',sets:'3 × 10 /jambe'},{name:'Leg curl allongé',sets:'3 × 12'},{name:'Mollets debout',sets:'4 × 15–20'}]}],note:'Séance la plus lourde. Montée progressive avant les 5×5.'},
  {num:5,weekday:'Vendredi',type:'push',title:'Push',tags:['Vélo'],duration:'75 min',intensity:'Haute',sections:[{title:'Push — Variation',exercises:[{name:'Développé couché haltères',sets:'4 × 10'},{name:'Écarté câble incliné',sets:'3 × 12'},{name:'Développé Arnold',sets:'4 × 10'},{name:'Élévations frontales',sets:'3 × 12'},{name:'Extension triceps overhead',sets:'3 × 12'},{name:'Pompes lestées',sets:'3 × max'}]},{title:'Cardio — Vélo',exercises:[{name:'Zone 2 continu',sets:'30 min'}]}],note:'Push variation du J1 — préférer haltères. Vélo Z2.'},
  {num:6,weekday:'Samedi',type:'pull',title:'Pull',tags:['Vélo'],duration:'70 min',intensity:'Haute',sections:[{title:'Pull — Variation',exercises:[{name:'Tractions prise neutre',sets:'4 × 8'},{name:'Rowing unilatéral haltère',sets:'4 × 10/côté'},{name:'Tirage horizontal câble',sets:'3 × 12'},{name:'Shrugs haltères',sets:'3 × 15'},{name:'Curl incliné haltères',sets:'3 × 12'},{name:'Curl concentré',sets:'3 × 12'}]},{title:'Cardio — Vélo',exercises:[{name:'Zone 2 continu',sets:'25 min'}]}],note:'Gérer la fatigue accumulée. Vélo facultatif si jambes lourdes.'},
  {num:7,weekday:'Dimanche',type:'run',title:'Run long',tags:[],duration:'60–75 min',intensity:'Moyenne',sections:[{title:'Endurance — Run long',exercises:[{name:'Échauffement marche/trot',sets:'5 min'},{name:'Run continu Z2',sets:'45–60 min'},{name:'Cool-down marche',sets:'5 min'},{name:'Étirements dynamiques',sets:'10 min'}]}],note:'Allure conversationnelle. Distance secondaire, durée principale.'},
  {num:8,weekday:'Lundi',type:'rest',title:'Repos complet',tags:['Étirements'],duration:'20–30 min',intensity:'Faible',sections:[{title:'Récupération — Mobilité',exercises:[{name:'Hip flexors / pigeon',sets:'2 min /côté'},{name:'Ischio debout',sets:'2 min /jambe'},{name:'Thoracique foam roller',sets:'5 min'},{name:'Pecs contre mur',sets:'2 × 60 sec'},{name:'Rotation cervicales lentes',sets:'2 min'}]}],note:'Zéro intensité. Qualité de récupération = qualité du prochain cycle.'},
];

export const CHALLENGES = [
  {icon:'💪',name:'Pompes',detail:'Prise large — poitrine au sol',target:100,step:10,color:'orange'},
  {icon:'🦵',name:'Squats',detail:'Sous les 90°, talon au sol, tempo lent',target:100,step:10,color:'accent'},
  {icon:'🔥',name:'Fentes',detail:'Alternées — genou arrière proche du sol',target:60,step:10,color:'green'},
  {icon:'⚡',name:'Abdos',detail:'Crunchs ou relevé de jambes',target:60,step:10,color:'blue'},
  {icon:'🎯',name:'Gainage (sec)',detail:'Planche — corps droit, respire',target:180,step:30,color:'pink'},
];

export const PHRASES = ['T\'es en train de devenir une machine','Même fatigué tu bosses','Personne ne va le faire à ta place','Chaque jour compte','Discipline > motivation','Le futur Thomas te remercie','Un set de plus que hier','Les excuses changent rien au résultat','Process > résultat','Bali se mérite'];

export const RANKS = [
  { name:'Rookie', imgIdx:0, min:0, max:3, color:'#a8ff78' },
  { name:'Soldier', imgIdx:1, min:4, max:14, color:'#e8ff47' },
  { name:'Warrior', imgIdx:2, min:15, max:29, color:'#ff6b35' },
  { name:'Beast', imgIdx:3, min:30, max:59, color:'#47c8ff' },
  { name:'Monster', imgIdx:4, min:60, max:999, color:'#ff47a3' },
];

export const SKIP_MESSAGES = [
  { title:'Ah ouais t\'es une zemel ?', sub:'Tu skip une séance ? Bali va pas se payer tout seul frérot.' },
  { title:'Sérieusement ?', sub:'T\'as même pas essayé. Le futur Thomas est déçu.' },
  { title:'Une zemel de compét', sub:'Même les jours de flemme on se présente. Mais bon...' },
  { title:'Ok le champion', sub:'Discipline > motivation tu disais. Apparemment non.' },
  { title:'Noted.', sub:'Séance skippée. La routine elle, elle skip pas.' },
];

export const HARDCORE_FAIL_MESSAGES = [
  { title:'T\'as craqué.', sub:'Streak reset. Recommence depuis zéro.\nLa discipline se construit dans la douleur.' },
  { title:'Raté.', sub:'Un jour de relâche = retour à zéro.\nC\'est le mode hardcore. T\'as choisi ça.' },
  { title:'Zemel.', sub:'Même pas une journée complète.\nStreak à zéro. On recommence.' },
  { title:'Pas assez.', sub:'100% ou rien. T\'as pas fini.\nStreak reset. Reviens quand t\'es prêt.' },
];

export const JOURS_SEMAINE = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
export const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
export const CIRC = 94;
