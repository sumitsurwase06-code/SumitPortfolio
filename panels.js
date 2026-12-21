const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>'
const go=(id,title)=>'<button data-open="'+id+'">'+title+'</button>'
const list=items=>'<ul>'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
const chips=items=>'<div class="chips">'+items.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
const intro=()=>'<h2>'+profile.name+'</h2><strong>'+profile.title+'</strong><p>'+profile.intro+'</p>'
function AboutPanel(){
 return intro()+'<h3>What I’m learning</h3><p>'+profile.interests+' I’m exploring these topics through service booking, attendance and recipe discovery projects.</p><h3>Career objective</h3><p>'+profile.goal+'</p><p>I’m interested in backend and full-stack software development internships.</p><div class="actions">'+link(github,'GitHub')+go('Resume','View Résumé')+go('Contact','Contact Me')+'</div>'
}
function SkillsPanel(category='Programming languages'){
 const marks={Java:'♨',JavaScript:'JS',C:'C',SQL:'SQL',HTML5:'5',CSS3:'3','React.js':'⚛'}
 return '<div class="filters">'+Object.keys(skills).map(t=>'<button aria-pressed="'+(t===category)+'" data-filter="'+t+'">'+t+'</button>').join('')+'</div>'+skills[category].map(t=>'<article class="skill"><b aria-hidden="true">'+(marks[t]||t.slice(0,2))+'</b><div><strong>'+t+'</strong><p>'+roles[t]+'</p></div></article>').join('')
}
function StackPanel(){
 return '<div class="flow">Frontend ⇄ API ⇄ Database</div><p>Select a technology to explore its role.</p>'+Object.entries(layers).map(([label,items])=>'<section><h3>'+label+'</h3><div class="filters">'+items.map(t=>'<button data-tech="'+t+'" aria-pressed="false">'+t+'</button>').join('')+'</div><p aria-live="polite"></p></section>').join('')
}
const degree='Bachelor of Technology — Information Technology'
function EducationPanel(){
 return '<div class="timeline"><h3>Third year · Pre-final year</h3><strong>'+degree+'</strong>'+[profile.college,profile.cgpa&&'CGPA '+profile.cgpa,profile.graduation,profile.school].filter(Boolean).map(v=>'<p>'+esc(v)+'</p>').join('')+'<h3>Relevant coursework</h3>'+list([...skills['CS fundamentals'],'Software Engineering','Web Development'])+'<h3>Practical projects</h3><p>HomeFix brings together API design, access control and database management. BioScan-AI explores identity verification.</p>'+go('Projects','Explore projects')+'<h3>Technical learning</h3><p>'+profile.interests+'</p>'+(profile.certificates.length?'<h3>Certifications</h3>'+list(profile.certificates):'')+'</div>'
}
function ProjectDetails(p){
 return '<details><summary>Explore case study</summary><h4>Problem</h4><p>'+p.problem+'</p><h4>Solution</h4><p>'+p.solution+'</p><div class="flow">'+p.architecture+'</div><h4>'+(p.status?'Planned functionality':'Features')+'</h4>'+list(p.features)+(p.tech?'':'<p>Technology stack not listed.</p>')+(p.repo?link(p.repo,'View repository'):'')+(p.demo?link(p.demo,'Live demo'):'')+'</details>'
}
function ProjectsPanel(){
 return projects.map((p,i)=>'<article class="project"><small>0'+(i+1)+' / '+p.category+'</small><h2>'+p.name+'</h2>'+(p.status?'<strong>'+p.status+'</strong>':'')+(p.image?'<img loading="lazy" src="'+p.image+'" alt="Blender studio render">':'')+'<p>'+p.overview+'</p>'+chips(p.tech||[])+ProjectDetails(p)+'</article>').join('')
}
function GitHubPanel(){return link(github,github)}
function ResumePanel(){
 const file=esc(profile.pdf)
 return (file?'<iframe title="Résumé preview" src="'+file+'"></iframe><div class="actions"><a href="'+file+'">View Full Résumé</a><a download href="'+file+'">Download PDF</a>'+link(file,'Open in New Tab')+'</div>':'<small>Career summary</small>')+intro()+'<h3>Education</h3>'+degree+' · Third year'+Object.entries(skills).map(([t,values])=>'<h3>'+t+'</h3>'+chips(values)).join('')+'<h3>Projects</h3>'+'<ul>'+projects.map(p=>'<li><strong>'+esc(p.name)+'</strong> ? '+esc(p.overview)+'</li>').join('')+'</ul>' + link(github,'GitHub profile')
}
function ContactPanel(){
 return '<h2>Let’s Build Something Together.</h2><p>I’m interested in software development internships and collaborations on backend services and full-stack applications. </p><ol class="contacts"><li>Email<br><a href="mailto:'+esc(profile.email)+'">'+esc(profile.email)+'</a></li><li>Phone<br><a href="tel:'+esc(profile.phone)+'">'+esc(profile.phone)+'</a></li><li>LinkedIn<br>'+link(profile.linkedin,profile.linkedin.replace('https://',''))+'</li></ol>'+(profile.email?'<form id="draft"><label>Full Name<input required name="sender" minlength="2" pattern=".*\\S.*"></label><label>Email Address<input required type="email" name="email"></label><label>Subject<input required name="subject" maxlength="150"></label><label>Message<textarea required name="message"></textarea></label><button>Open email draft</button><p>Review and send the draft in your email app.</p></form>':'')
}
function LightingPanel(){
 const circles=Object.entries({Blue:'#3070ff',Green:'#16eb61',Red:'#ff2735'}).map(([label,color])=>'<button class="roomColor" data-room="'+color+'" aria-pressed="'+(settings.primary===color&&settings.secondary===color)+'" style="--fill:'+color+'">'+label+'</button>').join('')
 return '<div class="actions">'+circles+'</div>'+(live?'':'<p>Live lighting requires the 3D view.</p>')+'<div class="presets">'+Object.entries(presets).map(([name,[c]])=>'<button data-preset="'+name+'" style="--swatch:'+c+'">'+name+'</button>').join('')+'</div>'+Object.entries({primary:'Primary accent',secondary:'Secondary accent',intensity:'RGB intensity',strips:'LED strips',ambient:'Ambient light',monitors:'Monitor glow'}).map(([k,label])=>'<label>'+label+'<input data-light="'+k+'" type="'+(typeof settings[k]==='string'?'color':'range')+'" min="0" max="2" step=".05" value="'+settings[k]+'"></label>').join('')+'<button id="defaults">Reset to Default</button>'
}
function DayNightPanel(){
 return '<p>Choose natural daylight or neon lighting against the night skyline.</p>'+(live?'':'<p>The environment preview requires the 3D view.</p>')+'<div class="actions">'+['Dark','Light'].map((t,i)=>'<button data-day="'+i+'" aria-pressed="'+(settings.day===!!i)+'">'+t+'</button>').join('')+go('Lighting','Adjust lights')+'</div>'
}
const panels={About:AboutPanel,Skills:SkillsPanel,Stack:StackPanel,Projects:ProjectsPanel,Education:EducationPanel,GitHub:GitHubPanel,Resume:ResumePanel,Contact:ContactPanel,Lighting:LightingPanel,DayNight:DayNightPanel}
