const projectForm = document.getElementById("projectForm");
  const projectList = document.getElementById("projectList");
  const modalTitle = document.getElementById("modalTitle");
  const editIndex = document.getElementById("editIndex");

  let projects = [];

  // Render Projects
  function renderProjects() {
    projectList.innerHTML = "";
    projects.forEach((project, index) => {
      let statusClass = project.status === "Completed" ? "completed" : "in-progress";
      projectList.innerHTML += `
        <div class="col-md-4 mb-4 animate__animated animate__fadeIn">
          <div class="card project-card">
            <div class="position-relative">
              <img src="${project.image}" class="card-img-top" style="height:200px; object-fit:cover;">
              <span class="status-badge ${statusClass}">${project.status}</span>
            </div>
            <div class="card-body">
              <h5 class="card-title">${project.title}</h5>
              <p class="card-text">${project.description}</p>
              <div class="mb-2">
                ${project.tags.split(",").map(tag => `<span class="tag">${tag.trim()}</span>`).join("")}
              </div>
              <p><i class="fa fa-calendar"></i> ${project.date}</p>
              <div class="d-flex justify-content-between">
                <button class="btn btn-sm btn-outline-secondary" onclick="editProject(${index})"><i class="fa fa-edit"></i> Edit</button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteProject(${index})"><i class="fa fa-trash"></i> Delete</button>
              </div>
            </div>
          </div>
        </div>
      `;
    });
  }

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
  function editProject(index) {
    let project = projects[index];
    document.getElementById("title").value = project.title;
    document.getElementById("description").value = project.description;
    document.getElementById("tags").value = project.tags;
    document.getElementById("date").value = project.date;
    document.getElementById("image").value = project.image;
    document.getElementById("status").value = project.status;
    editIndex.value = index;
    modalTitle.textContent = "Edit Project";
    new bootstrap.Modal(document.getElementById("projectModal")).show();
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
  
      const id = document.getElementById("projectId").value;
    const formData = new FormData(this);
  
      try {
          const response = await fetch("http://localhost:5000/upload", {
              method: "POST",
              body: formData
          });

          console.log("Response status:", response.status); // Debugging log
          const result = await response.text();
          console.log("Response text:", result); // Debugging log
  
          if (response.ok) {
            // Show success message
            document.getElementById("messageBox").innerHTML =
                `<div class="alert alert-success">${result}</div>`;
        } else {
            throw new Error(result);
        }
              
              setTimeout(() => {
                document.getElementById("messageBox").innerHTML = "";
              }, 3000);
  
          // ✅ Activate Projects link in sidebar
          document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
          document.querySelector('#sidebarMenu a[data-target="projects"]').classList.add("active");
          document.querySelector('#projectModal .btn-close').click();
          this.reset();
          loadProjects();
  
      } catch (err) {
          console.error("Error:", err); // Debugging log
          document.getElementById("messageBox").innerHTML =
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
      const response = await fetch("http://localhost:5000/projects");
      const projects = await response.json();

      let output = "";
      projects.forEach((p, i) => {
          output += `
              <div class="col-md-4">
                  <div class="card shadow project-card" style="animation-delay:${i * 0.2}s">
                      <img src="data:image/png;base64,${p.img}" class="card-img-top" alt="Project Image" style="height: 150px; object-fit: cover;">
                      <div class="card-body">
                          <h5 class="card-title">${p.name}</h5>
                          <p class="card-text">${p.description}</p>
                          <div class="card-footer d-flex justify-content-between p-2">
                          <a href="${p.githuburl}" target="_blank" class="btn btn-dark btn-sm me-2">GitHub</a>
                          <a href="${p.liveurl}" target="_blank" class="btn btn-success btn-sm">Live</a>
                                <button class="btn btn-sm btn-primary" onclick="editProject('${p._id}')">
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
      fetch(`http://localhost:5000/projects/${id}`, { method: "DELETE" })
          .then(res => res.text())
          .then(msg => {
              alert(msg);
              loadProjects();
          })
          .catch(err => console.error("Delete error:", err));
  }
}

// Edit Project

function editProject(id) {
  fetch(`http://localhost:5000/projects/${id}`)
      .then(res => res.json())
      .then(project => {
        console.log("Loaded project for editing:", project); // Debugging log
          document.getElementById("projectId").value = project._id;
          document.getElementById("name").value = project.name;
          document.getElementById("projectDescription").value = project.description;
          document.querySelector("#projectModal .modal-title").innerText = "Edit Project";
        
          let modal = new bootstrap.Modal(document.getElementById("projectModal"));
          modal.show();
          new bootstrap.Modal(document.getElementById("projectModal")).show();
      })
      .catch(err => console.error("Error loading project:", err));
}

// edit project function
