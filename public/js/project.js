const projectForm = document.getElementById("projectForm");
  const projectList = document.getElementById("projectList");
  const modalTitle = document.getElementById("modalTitle");
  const editIndex = document.getElementById("editIndex");

  let projects = [];

  // Render Projects
  // function renderProjects() {
  //   projectList.innerHTML = "";
  //   projects.forEach((project, index) => {
  //     let statusClass = project.status === "Completed" ? "completed" : "in-progress";
  //     projectList.innerHTML += `
  //       <div class="col-md-4 mb-4 animate__animated animate__fadeIn">
  //         <div class="card project-card">
  //           <div class="position-relative">
  //             <img src="${project.image}" class="card-img-top" style="height:200px; object-fit:cover;">
  //             <span class="status-badge ${statusClass}">${project.status}</span>
  //           </div>
  //           <div class="card-body">
  //             <h5 class="card-title">${project.name}</h5>
  //             <div class="mb-2">
  //               ${project.tags.split(",").map(tag => `<span class="tag">${tag.trim()}</span>`).join("")}
  //             </div>
  //             <p><i class="fa fa-calendar"></i> ${project.date}</p>
  //             <div class="d-flex justify-content-between">
  //               <button class="btn btn-sm btn-outline-secondary" onclick="editProject(${index})"><i class="fa fa-edit"></i> Edit</button>
  //               <button class="btn btn-sm btn-outline-danger" onclick="deleteProject(${index})"><i class="fa fa-trash"></i> Delete</button>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     `;
  //   });
  // }

  // Add / Edit Project
  projectForm.addEventListener("submit", function(e) {
    e.preventDefault();

    let newProject = {
      title: document.getElementById("title").value,
      description: document.getElementById("description").value,
      tags: document.getElementById("tags").value,
      date: document.getElementById("date").value,
      image: document.getElementById("image").value || "https://via.placeholder.com/400x200",
      status: document.getElementById("status").value
    };

    if (editIndex.value) {
      projects[editIndex.value] = newProject;
      editIndex.value = "";
    } else {
      projects.push(newProject);
    }

    renderProjects();
    projectForm.reset();
    let modal = bootstrap.Modal.getInstance(document.getElementById("projectModal"));
    modal.hide();
  });

  // Edit Project
  // Maan lijiye aapka projects data 'projectsArray' naam ke variable mein hai
  function editProject(id) {
    // API se single project fetch karein
    fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/projects/${id}`)
        .then(res => {
            if (!res.ok) {
                throw new Error("Network response was not ok");
            }
            return res.json();
        })
        .then(project => {
            if (project) {
                console.log("Loaded project for editing:", project);
                // Form fields fill karein (Safe check ke saath)
                if(document.getElementById("edit_projectId")) document.getElementById("edit_projectId").value = project._id || "";
                if(document.getElementById("edit_name")) document.getElementById("edit_name").value = project.name || "";
                if(document.getElementById("edit_description")) document.getElementById("edit_description").value = project.description || "";                
                // Tags logic
                if(document.getElementById("edit_tags")) {
                    document.getElementById("edit_tags").value = Array.isArray(project.tags) ? project.tags.join(', ') : (project.tags || "");
                }
                // Date logic
                if (project.date && document.getElementById("edit_date")) {
                    try {
                        document.getElementById("edit_date").value = new Date(project.date).toISOString().split('T')[0];
                    } catch(e) { console.error("Date format error"); }
                }
                if(document.getElementById("edit_liveurl")) document.getElementById("edit_liveurl").value = project.liveurl || "";
                if(document.getElementById("edit_githuburl")) document.getElementById("edit_githuburl").value = project.githuburl || "";
                if(document.getElementById("edit_status")) document.getElementById("edit_status").value = project.status || "Completed";
                // Modal Title change
                const title = document.querySelector("#editprojectModal .modal-title");
                if(title) title.innerText = "Edit Project";
                // Modal show karein
                let modalElement = document.getElementById("editprojectModal");
                let modal = bootstrap.Modal.getOrCreateInstance(modalElement);
                modal.show();
            }
        })
        .catch(err => {
            // Sirf bade errors par alert dikhayega
            console.error("Error loading project details:", err);
            // Agar aap chahte hain ki baar-baar alert na aaye, toh ise console.log rakhein
        });
}

  // Delete Project
  function deleteProject(index) {
    if (confirm("Are you sure you want to delete this project?")) {
      projects.splice(index, 1);
      renderProjects();
    }
  }


// Upload Project

document.getElementById("projectForm").addEventListener("submit", async function(e) {
    e.preventDefault(); // stop reload

    const imageInput = document.getElementById("image"); // image input id
    const file = imageInput.files[0];

    // ✅ Image size check (200KB)
    if (file) {
        const maxSize = 200 * 1024; // 200KB

        if (file.size > maxSize) {
            alert("❌ Image size should be less than 200KB. Please choose a smaller image.");
            setTimeout(() => {
                document.getElementById("projectmessageBox").innerHTML = "";
            }, 3000);

            return; // form submit stop
        }
    }

    const id = document.getElementById("projectId").value;
    const formData = new FormData(this);

    try {
        const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/upload", {
            method: "POST",
            body: formData
        });

        console.log("Response status:", response.status);
        const result = await response.text();
        console.log("Response text:", result);

        if (response.ok) {
            document.getElementById("projectmessageBox").innerHTML =
                `<div class="alert alert-success">${result}</div>`;
        } else {
            throw new Error(result);
        }

        setTimeout(() => {
            document.getElementById("projectmessageBox").innerHTML = "";
        }, 3000);

        document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
        document.querySelector('#sidebarMenu a[data-page="projects"]').classList.add("active");

        document.querySelector('#projectModal .btn-close').click();
        this.reset();
        loadProjects();

    } catch (err) {
        console.error("Error:", err);
        document.getElementById("projectmessageBox").innerHTML =
            `<div class="alert alert-danger">❌ Error saving project: ${err.message}</div>`;

        document.querySelector('#projectModal .btn-close').click();
        this.reset();
        loadProjects();
    }
});
// Get Projects

// 📌 Fetch Projects & Show in Animated Cards
async function loadProjects() {
  try {
      const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/projects");
      const projects = await response.json();

      let output = "";
      projects.forEach((p, i) => {
          output += `
              <div class="col-md-4">
                  <div class="card shadow project-card" style="animation-delay:${i * 0.2}s">
                      <img src="data:image/png;base64,${p.img}" class="card-img-top" alt="Project Image" style="height: 150px; object-fit: cover;">
                      <div class="card-body">
                          <h5 class="card-title">${p.name}</h5>
                          <div class="card-footer d-flex justify-content-between p-2">
                          <a href="${p.githuburl}" target="_blank" class="btn btn-dark btn-sm me-2">GitHub</a>
                          <a href="${p.liveurl}" target="_blank" class="btn btn-success btn-sm">Live</a>
                                <button class="btn btn-sm btn-primary" onclick="editProject('${p._id}')" data-bs-toggle="modal" data-bs-target="#editprojectModal">
                                    <i class="fa fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="deleteProject('${p._id}')">
                                    <i class="fa fa-trash"></i> Delete
                                </button>
                            </div>
                      </div>
                  </div>
              </div>
          `;
      });
      const container = document.getElementById("projectsList");
      container.innerHTML = output;

      // Animation trigger
      setTimeout(() => {
          document.querySelectorAll(".project-card").forEach(card => {
              card.classList.add("show");
          });
      }, 100);

  } catch (err) {
      document.getElementById("projectsList").innerHTML =
          `<div class="alert alert-danger">❌ Failed to load projects</div>`;
  }
}

// 📌 Load on page start
window.onload = loadProjects;



// Delete Project

function deleteProject(id) {
  if (confirm("Are you sure you want to delete this project?")) {
      fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/projects/${id}`, { method: "DELETE" })
          .then(res => res.text())
          .then(msg => {
              alert(msg);
              loadProjects();
          })
          .catch(err => console.error("Delete error:", err));
  }
}

// Update Edit Project

document.getElementById('editprojectForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const projectId = document.getElementById('edit_projectId').value;
    const formData = new FormData(this);
    const messageBox = document.getElementById("projectmessageBox");

    try {
        // API call to update the project
        const response = await fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/projects/${projectId}`, {
            method: 'PUT',
            body: formData
        });

        console.log("Response status:", response.status); // Debugging log
        const result = await response.text();
        console.log("Response text:", result); // Debugging log

        if (response.ok) {
            // ✅ Show success message
            messageBox.innerHTML = `<div class="alert alert-success">${result || "Project updated successfully!"}</div>`;
        } else {
            throw new Error(result || "Failed to update project");
        }

        // Message ko 3 second baad hide karna
        setTimeout(() => {
            messageBox.innerHTML = "";
        }, 3000);

        // ✅ UI Updates after success
        // Sidebar link activate karna
        document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
        const projectLink = document.querySelector('#sidebarMenu a[data-page="projects"]');
        if (projectLink) projectLink.classList.add("active");

        // Modal close karna
        const closeBtn = document.querySelector('#editprojectModal .btn-close');
        if (closeBtn) closeBtn.click();

        // Form reset aur list reload
        this.reset();
        loadProjects();

    } catch (err) {
        console.error("Error:", err); // Debugging log
        
        // ❌ Error message show karna
        messageBox.innerHTML = `<div class="alert alert-danger">❌ Error saving project: ${err.message}</div>`;
        
        // Error hone par bhi modal close aur reload (aapke logic ke hisaab se)
        const closeBtn = document.querySelector('#editprojectModal .btn-close');
        if (closeBtn) closeBtn.click();
        
        this.reset();
        loadProjects();
    }
});

// edit project function
