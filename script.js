const steps=[
["User opens website","User types the website address in the browser.",80,280],
["ALB receives request","Application Load Balancer receives traffic and spreads it to healthy Web servers.",350,160],
["Web Tier","Web EC2 with Nginx serves the frontend page. This is the only public tier.",590,160],
["App Tier","Backend App EC2 runs business logic and APIs in a private subnet.",590,310],
["Database Tier","RDS stores and returns data. Only the App tier can talk to the database.",610,460],
["Security Groups","Each tier allows traffic only from the tier above it. Database is never public.",350,460]];
let i=0,timer=null;const ol=document.getElementById('steps'),cap=document.getElementById('caption'),pkt=document.getElementById('packet');
steps.forEach((s,n)=>{const li=document.createElement('li');li.textContent=(n+1)+'. '+s[0];li.onclick=()=>show(n);ol.appendChild(li)});
function show(n){i=Math.max(0,Math.min(steps.length-1,n));document.querySelectorAll('.steps li').forEach((e,k)=>e.classList.toggle('active',k===i));document.querySelectorAll('.node').forEach(e=>e.classList.toggle('active',+e.dataset.step===i));cap.textContent=steps[i][1];pkt.setAttribute('cx',steps[i][2]);pkt.setAttribute('cy',steps[i][3])}
document.getElementById('next').onclick=()=>show(i+1);document.getElementById('prev').onclick=()=>show(i-1);
document.getElementById('play').onclick=e=>{if(timer){clearInterval(timer);timer=null;e.target.textContent='▶ Play journey';return}show(0);e.target.textContent='⏸ Pause';timer=setInterval(()=>{if(i>=steps.length-1){clearInterval(timer);timer=null;e.target.textContent='▶ Play journey'}else show(i+1)},1600)};
show(0);