function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* AI artık chatbot.js modülü tarafından yönetiliyor */

/* SURVEY */
const surveyQuestions=[
  "Bir arkadaşının fotoğrafını izinsiz paylaşıp alay ettin.",
  "Israrla mesaj atıyorsun ama cevap vermiyor.",
  "Birini grubun içinde küçük düşürdün."
];

let sIndex=0,sAnswers=[];
const qBox=document.getElementById("surveyQuestion");
qBox.innerText=surveyQuestions[sIndex];

function answerSurvey(val){
  sAnswers.push(val);sIndex++;
  if(sIndex<surveyQuestions.length){
    qBox.innerText=surveyQuestions[sIndex];
  }else{
    document.getElementById("survey").style.display="none";
    localStorage.setItem("anket",JSON.stringify(sAnswers));
  }
}

/* BG ANİMASYON */
const c=document.getElementById("bg"),ctx=c.getContext("2d");
let w,h,particles=[];
function resize(){w=c.width=innerWidth;h=c.height=innerHeight;}
window.onresize=resize;resize();
for(let i=0;i<120;i++)particles.push({x:Math.random()*w,y:Math.random()*h,vx:Math.random()-.5,vy:Math.random()-.5});
function animate(){
  ctx.clearRect(0,0,w,h);
  particles.forEach(p=>{
    p.x+=p.vx;p.y+=p.vy;
    if(p.x<0||p.x>w)p.vx*=-1;
    if(p.y<0||p.y>h)p.vy*=-1;
    ctx.fillStyle="#38bdf8";
    ctx.fillRect(p.x,p.y,2,2);
  });
  requestAnimationFrame(animate);
}
animate();
