

document.getElementById("workForm").addEventListener("submit", async function(e) {
    e.preventDefault(); // stop reload

    // const id = document.getElementById("projectId").value;
  const formData = new FormData(this);

    try {
        const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/work", {    //changes to work
            method: "POST",
            body: formData
        });

        console.log("Response status:", response.status); // Debugging log
        const result = await response.text();
        console.log("Response text:", result); // Debugging log

        if (response.ok) {
          // Show success message
          document.getElementById("workmessageBox").innerHTML =
              `<div class="alert alert-success">${result}</div>`;
      } else {
          throw new Error(result);
      }
            
            setTimeout(() => {
              document.getElementById("workmessageBox").innerHTML = "";
            }, 3000);

        // ✅ Activate Projects link in sidebar
        document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
        document.querySelector('#sidebarMenu a[data-target="experience"]').classList.add("active");
        document.querySelector('#addExperienceModal .btn-close').click();
        this.reset();
        loadExperience();

    } catch (err) {
        console.error("Error:", err); // Debugging log
        document.getElementById("workmessageBox").innerHTML =
            `<div class="alert alert-danger">❌ Error saving project: ${err.message}</div>`;
            document.querySelector('#addExperienceModal .btn-close').click();
            this.reset();
            loadExperience();
    }
});

// Get Experience

async function loadExperience() {
    try {
        const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/work");
        const experience = await response.json();
        let output = "";

        // Date Format karne ke liye helper function
        const formatDate = (dateString) => {
            if (!dateString) return "Present";
            const date = new Date(dateString);
            // Ise aap "Dec 2025" ya "02/12/2025" mein badal sakte hain
            return date.toLocaleDateString('en-GB', {
                month: 'short',
                year: 'numeric'
            });
        };

        experience.forEach((exp) => {
            // Backend fields ke naam check karein (startDate vs start_date)
            const displayDate = `${formatDate(exp.startDate)} - ${formatDate(exp.endDate)}`;

            output += `
            <div class="experience-item d-flex justify-content-between align-items-start exp-card mb-3">
              <div class="data-wrapper">
                <div class="role-div">
                  <h5 class="fw-bold text-dark">${exp.role}</h5>
                </div>
                <div class="company-div">
                  <span class="badge bg-primary-soft text-primary">${exp.companyName || exp.company}</span>
                  <small class="text-muted ms-2">${displayDate}</small>
                </div>
                <div class="desc-div mt-2">
                  <p class="mb-0 text-secondary">${exp.description}</p>
                </div>
              </div>

              <div class="action-buttons">
                <button class="btn btn-edit me-2" data-bs-toggle="modal" data-bs-target="#editExperienceModal" onclick="openEditExperienceModal('${exp._id}')">✏️</button>
                <button class="btn btn-delete" data-bs-toggle="modal" data-bs-target="#deleteExperienceModal" onclick="deleteExperience('${exp._id}')">🗑️</button>
              </div>
            </div>
          `;
        });

        const container = document.getElementById("experienceContainer");
        if (container) {
            container.innerHTML = output;
            setTimeout(() => {
                document.querySelectorAll(".exp-card").forEach(card => {
                    card.classList.add("visible");
                });
            }, 100);
        }
    } catch (err) {
        const container = document.getElementById("experienceContainer");
        if (container) {
            container.innerHTML = `<div class="alert alert-danger">❌ Error loading experience: ${err.message}</div>`;
        }
    }
}

window.onload = loadExperience;
// Delete Experience

function deleteExperience(id) {
    if (confirm("Are you sure you want to delete this experience?")) {
        fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/work/${id}`, {
            method: "DELETE"
        })
        .then(response => {
            if (response.ok) {
                alert("✅ Experience Deleted Successfully!");
                loadExperience();
            } else {
                return response.text().then(text => { throw new Error(text) });
            }
        })
        .catch(err => {
            console.error("Error deleting experience:", err);
            alert(`❌ Error deleting experience: ${err.message}`);
        });
    }
}

// Edit Experience

async function openEditExperienceModal(id) {
    try {
        const response = await fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/work/${id}`);
        if (!response.ok) {
            throw new Error('Experience not found');
        }
        const exp = await response.json();

        document.getElementById("expId").value = exp._id;
        document.getElementById("companyName").value = exp.companyName;
        document.getElementById("role").value = exp.role;
        document.getElementById("startDate").value = new Date(exp.startDate).toISOString().split('T')[0];
        document.getElementById("endDate").value = exp.endDate ? new Date(exp.endDate).toISOString().split('T')[0] : '';
        document.getElementById("description").value = exp.description;

        let model = new bootstrap.Modal(document.getElementById('editExperienceModal'));
        model.show();
        new bootstrap.Modal(document.getElementById("editExperienceModal")).show();
    } catch (err) {
        console.error('Error fetching experience for edit:', err);
        alert(`❌ Error fetching experience: ${err.message}`);
    }
}