(() => {
const planner=document.getElementById("experience-planner");
const impact=document.getElementById("impact-estimator");
const get=(form,name)=>form.elements.namedItem(name).value;
const brief=()=>["Corporate experience enquiry","Experience: "+get(planner,"experience"),"Group: "+get(planner,"group"),"Goal: "+get(planner,"objective"),"Season: "+get(planner,"season"),"Format: "+get(planner,"format"),"Community support: "+get(planner,"support")].join("\n");
function go(experience,plan){const params=new URLSearchParams();params.set("experience",experience);params.set("plan",plan);location.href="contact.html?"+params.toString();}
function showPlan(){document.getElementById("planner-summary").textContent=[get(planner,"experience"),get(planner,"group"),get(planner,"objective"),get(planner,"season"),get(planner,"format"),get(planner,"support")].join(" · ");}
planner.addEventListener("change",showPlan);
planner.addEventListener("submit",e=>{e.preventDefault();if(planner.reportValidity())go(get(planner,"experience"),brief());});
showPlan();
function calc(){if(!impact.checkValidity()){document.getElementById("impact-total").value="—";document.getElementById("impact-math").textContent="Enter valid whole numbers.";return null;}const sessions=Number(get(impact,"sessions")),places=Number(get(impact,"places"));const total=sessions*places;document.getElementById("impact-total").value=String(total);document.getElementById("impact-math").textContent=sessions+" session"+(sessions===1?"":"s")+" × "+places+" places. Repeat attendees may attend more than once.";return {sessions,places,total};}
impact.addEventListener("input",calc);
impact.addEventListener("submit",e=>{e.preventDefault();const v=calc();if(v&&impact.reportValidity())go("Community give-back partnership","Community support enquiry. Illustrative scenario: "+v.sessions+" sessions × "+v.places+" places = "+v.total+" potential participant places. Please discuss actual delivery arrangements and funding; this is not a confirmed commitment.");});
calc();
})();