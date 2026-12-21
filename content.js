const profile={
 name:'Sumit Surwase', title:'Software Developer | Backend & Full-Stack Enthusiast',
 github:'sumitsurwase06-code',email:'sumitsurwase06@gmail.com',phone:'9987422414',linkedin:'https://www.linkedin.com/in/sumit-surwase-9a331734b',pdf:'',
 college:'',cgpa:'',graduation:'',school:'',certificates:[],
 intro:'I am a third-year B.Tech Information Technology student passionate about software development, backend engineering and building practical digital solutions. I enjoy developing scalable applications, designing REST APIs, working with databases and solving real-world problems through technology.',
 interests:'My interests include full-stack development, system design, artificial intelligence integration and data structures and algorithms.',
 goal:'To grow as a skilled software engineer by contributing to meaningful projects, solving complex technical problems and continuously improving my development and problem-solving abilities.'
}
const github='https://github.com/'+profile.github
// ID, display title, focus mesh, related object names, view direction, orthographic span
const sections=[
 ['About','About Me','SS seated gamer',/^(SS seated gamer|Developer_Avatar)/,[2.29,.604,.7],1.05],
 ['Projects','Projects','Glass.001',/^(Glass\.001|Bezel\.001|Shortcut|Caption|Eclipse|Task bar|Keyboard|Switch|Key inlays|Cap\.0(1[5-9]|[2-8]\d|9[0-4]))/,[-1.2,.44,1],1.15],
 ['Skills','Skills','Shelf.001',/^(Shelf|Spine|Lacquer|Cover|Foil|Pages|Journal|Album|Book|Divider|Character|POP)/,[.3,.19,1],2.05],
 ['Stack','Tech Stack','Glass',/^(Glass$|Bezel$|Notes|Code|Neon$)/,[.12,.22,1],1.04],
 ['Education','Education','Sea print',/^(Sea print|Ocean)/,[.35,.08,1],1.18],
 ['GitHub','GitHub','Glass.002',/^(Glass\.002|Bezel\.002|Neon\.001)/,[.14,.18,1],1.02],
 ['Resume','Résumé','Tablet',/^(Tablet|Pen display|Pen$)/,[.16,1,.52],.72],
 ['Contact','Contact','Foam',/^(Foam|Mic$|Boom|Shock mount|Joint|XLR)/,[1.65,.84,1],.78],
 ['Lighting','Lights','Chassis',/^(Chassis|Fan|Impeller|Hub|Tower|Tempered glass|GPU|DIMM|Addressable strip|Case glow|Light bar|LED diffuser|Edge glow|Rear neon|Lamp|Spot|Track|Console)/,[.55,.33,1],1.14],
 ['DayNight','Day / Night','Reflective glass',/^(Reflective glass|Sash|Roller|Hem|Cord|Rail)/,[1,.12,.12],2.04]
].map(([id,title,mesh,match,view,span])=>({id,title,mesh,match,view,span}))
const skills={
 'Programming languages':['Java','JavaScript','C','SQL'],
 'Frontend':['HTML5','CSS3','Bootstrap','React.js'],
 'Backend':['Node.js','Express.js','Spring Boot','RESTful APIs','JWT Authentication','Authentication and Authorization'],
 Databases:['MySQL','MongoDB','Mongoose'],
 'Developer tools':['Git','GitHub','Postman','VS Code','Antigravity','Docker'],
 'CS fundamentals':['Data Structures and Algorithms','Object-Oriented Programming','Database Management Systems','Computer Networks','Operating Systems']
}
const layers={
 Frontend:skills.Frontend.concat('JavaScript'),
 Backend:['Java','Spring Boot','Node.js','Express.js'],
 Database:['MySQL','MongoDB'],
 Security:['JWT','bcrypt','Authentication','Authorization','Role-based access control'],
 'Development and deployment':['Git','GitHub','Docker','Vercel','Render','TiDB Cloud'],
 '3D web':['Blender','Three.js','React Three Fiber','Drei','GLTF']
}
const roles={
 Java:'Models business rules and powers Spring Boot services.',JavaScript:'Connects user actions to data and page updates.',C:'Makes memory allocation and data structures explicit.',SQL:'Queries and updates relational data.',
 HTML5:'Structures content and forms.',CSS3:'Controls layouts and responsive visual states.',Bootstrap:'Provides reusable interface and grid patterns.','React.js':'Builds interactive views from components.',
 'Node.js':'Runs JavaScript on the server.','Express.js':'Routes requests through middleware to handlers.','Spring Boot':'Organizes API endpoints, services and persistence.','RESTful APIs':'Connect client workflows to server resources.','JWT Authentication':'Checks signed identity claims on API requests.','Authentication and Authorization':'Identifies users and checks what they may do.',
 MySQL:'Stores related records such as bookings and technicians.',MongoDB:'Stores document-shaped application data.',Mongoose:'Defines schemas and validation for MongoDB.',
 Git:'Tracks code changes across branches.',GitHub:'Hosts repositories and code reviews.',Postman:'Exercises API endpoints and request bodies.','VS Code':'Edits and debugs application code.',Antigravity:'Supports assisted coding workflows.',Docker:'Packages services with their runtime dependencies.',
 'Data Structures and Algorithms':'Organize data and reason about runtime costs.','Object-Oriented Programming':'Encapsulates state and behaviour in domain models.','Database Management Systems':'Covers schemas, transactions and indexes.','Computer Networks':'Explains how clients and services communicate.','Operating Systems':'Explores processes, memory and concurrency.',
 JWT:'Carries signed claims between client and API.',bcrypt:'Produces salted password hashes.',Authentication:'Checks identity at sign-in.',Authorization:'Controls access to actions and data.','Role-based access control':'Separates customer, technician and administrator permissions.',
 Vercel:'Hosts frontend builds.',Render:'Runs deployed web services.','TiDB Cloud':'Offers a managed SQL database.',Blender:'Models the room and rigs the gamer.','Three.js':'Renders the room, lighting and camera.','React Three Fiber':'Connects React components to the Three.js frame loop.',Drei:'Provides utilities for React-based 3D scenes.',GLTF:'Transfers meshes, materials, anchors and animations to the browser.'
}
const projects=[
 {name:'HomeFix',category:'Full-stack web application',overview:'A home-services marketplace connecting customers with technicians for maintenance and repairs.',problem:'Bookings, diagnosis, changes in price and payments need approval from different people.',solution:'Separate customer, technician and administrator workflows guide each booking through verification and payout.',features:['Customer registration and authentication','Service browsing and multi-step booking','Problem image uploads','Location and appointment scheduling','Technician selection','Job acceptance or rejection','Diagnosis and pricing','Customer approval of price revisions','Administrator verification','Revenue and payout management','Role-based access control'],tech:['Java','Spring Boot','React','Vite','MySQL','JWT','Docker','REST APIs'],architecture:'React / Vite → Spring Boot REST API → MySQL',repo:github+'/HomeFix'},
 {name:'SnapChef',category:'AI recipe recommendations',status:'In development',overview:'A recipe assistant designed to suggest meals from photographs of available ingredients.',problem:'Choosing a recipe often starts with figuring out what is already in the kitchen.',solution:'Let people review detected ingredients before matching recipes to their pantry.',features:['Ingredient image upload','AI ingredient recognition','Confirmation and editing','Recipe recommendations','Search and filtering','Ingredient-based cooking suggestions'],architecture:'Proposed flow · Photo → Ingredient review → Recipes'},
 {name:'BioScan-AI',category:'AI-based attendance management',overview:'A face-based attendance system for biometric identity verification.',problem:'Duplicate registrations and uncertain identities can make attendance records unreliable.',solution:'Combine administrator verification with liveness and face similarity checks.',features:['Student and administrator portals','Face registration','Administrative verification','Liveness detection','Face similarity matching','Duplicate registration prevention','Role-based access control','Authentication and audit logging'],architecture:'Registration → Verification → Attendance log'},
 {name:"Sumit’s Code Studio",category:'Interactive 3D web portfolio',overview:'A Blender-designed workspace that visitors can explore in the browser.',problem:'A project list alone gives little sense of the workspace behind it.',solution:'Connect objects in a gaming room to keyboard-accessible portfolio sections.',features:['Interactive room and animated developer','World-space labels and camera transitions','Responsive content panels','Custom RGB lighting','Day and night modes'],tech:['Blender','React.js','Three.js','React Three Fiber','GLTF'],image:'room.png',architecture:'Blender → GLB → Three.js scene → Portfolio panels'}
]
const presets={'Cyberpunk Purple':['#9944ff','#22d3ee'],'Electric Cyan':['#00daff','#446aff'],'Crimson Red':['#ff174f','#ff724a'],'Emerald Green':['#00dc84','#68ffe4'],'Warm Amber':['#ffa022','#ff623e'],'Ice White':['#edf7ff','#a5caff']}
const defaults={primary:'#9944ff',secondary:'#22d3ee',intensity:1,strips:1,ambient:1,monitors:1,day:false}
