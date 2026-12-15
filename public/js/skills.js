
  // Add Skill
  
  document.getElementById("skillForm").addEventListener("submit", async function(e) {
    e.preventDefault();
    // const id = document.getElementById("skillId").value;
    const formData = new FormData(this);
     try {
      const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/addskill", {
        method: "POST",
        body: formData
      });
      console.log("Response status:", response.status);
      const result = await response.text();
      console.log("Response text:", result);
      if (response.ok) {
        document.getElementById("skillmessageBox").innerHTML = 
        `<div class="alert alert-success">${result}</div>`;
      } else {
        throw new Error(result);
      }
      setTimeout(() => {  
        document.getElementById("skillmessageBox").innerHTML = "";
      }, 3000);
      document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
          document.querySelector('#sidebarMenu a[data-page="skills"]').classList.add("active");
          document.querySelector('#skillModal .btn-close').click();
          this.reset();
          loadSkills();
      
     } catch (err) {
      console.error("Error:", err);
      document.getElementById("skillmessageBox").innerHTML = 
      `<div class="alert alert-danger">❌ Error adding skill: ${err.message}</div>`;
      document.querySelector('#skillModal .btn-close').click();
          this.reset();
          loadSkills();
     }
    });
// Get the Skills

async function loadSkills() {
 try {
  const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/skills");
  const skillsData = await response.json();

  let output = "";
  skillsData.forEach((s) => {
    output += `
           <div class="skill-category-card">
             <div class="skill-category-header">
               <div class="skill-grid">
                  <div class="skill-card">
                  <button class="btn-delete" onclick="deleteSkill('${s._id}')">&times;</button>
                    <div class="skill-top">
                      <h5>${s.skillCategory}</h5>
                       <span class="skill-name">${s.skillName}</span>
                       <span class="skill-years">${s.skillYears} years</span>
                     </div>
                     <div class="progress">
                     <div class="progress-bar frontend-bar" style="width:90%"></div>
                     </div>
                   <div class="skill-percent">${s.skillLevel}%</div>
                 </div>
                </div>
              </div>
            </div>
              `;
  });
  const container = document.getElementById("skillsContainer");
  container.innerHTML = output;
  setTimeout(() => {
    document.querySelectorAll(".skill-card").forEach(card => {
      card.classList.add("animate__fadeIn");
    });
  }, 100);
  
 } catch (error) {
  document.getElementById("skillmessageBox").innerHTML = 
  `<div class="alert alert-danger">❌ Error loading skills</div>`;
 }
}
window.onload = loadSkills;

  // Delete Skill
 function deleteSkill(id) {
    if (confirm("Are you sure you want to delete this skill?")) {
         fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/skills/${id}`, { method: "DELETE" })
              .then(res => res.text())
              .then(msg => {
                alert(msg);
                loadSkills();
              })
              .catch(err => console.error("Delete error:", err));
    }
     }
     