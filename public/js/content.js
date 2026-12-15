// Upload content

    document.getElementById("contentForm").addEventListener("submit", async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        try {
            const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/updatecontent", {
                method: 'POST',
                body: formData
            });
            console.log("Response status:", response.status); // Debugging log
            const result = await response.text();
            console.log("Response text:", result); // Debugging log
            if (response.ok) {
                document.getElementById("contentmessageBox").innerHTML =
                    `<div class="alert alert-success">${result}</div>`;
            } else {
                document.getElementById("contentmessageBox").innerHTML =
                    `<div class="alert alert-danger">${result}</div>`;
            }
            setTimeout(() => {
                document.getElementById("contentmessageBox").innerHTML = "";
            }, 3000);
            // ✅ Activate Content link in sidebar
            document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
            document.querySelector('#sidebarMenu a[data-page="content"]').classList.add("active");
            document.querySelector('#createContentModal .btn-close').click();
            this.reset();
            loadContent();
                } catch (error) {
            console.error('Error uploading content:', error);
            document.getElementById("contentmessageBox").innerHTML =
                `<div class="alert alert-danger">❌ Error uploading content: ${error.message}</div>`;
                document.querySelector('#createContentModal .btn-close').click();
                this.reset();
                loadContent();
        }
    });

// Get Content

async function loadContent() {
    try {
        const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/content");
        const contents = await response.json();
        let output = "";
        contents.forEach(content => {
            output += `
               <div class="col-md-6 col-lg-4">
                <div class="card text-white position-relative overflow-hidden">
                    <img src="data:image/*;base64,${content.img}" class="card-img"alt="image">
                    <div class="card-img-overlay d-flex flex-column justify-content-end bg-dark bg-opacity-50">
                    <h5 class="card-title">${content.contentName}</h5>
                    <p class="card-text small">${content.contentData}</p>
                    <div class="mb-2">
                        <span class="badge bg-warning text-dark">${content.Category}</span>
                        <span class="badge bg-success">${content.status}</span>
                    </div>
                    <div class="d-flex gap-2">
                        <a href="#" class="btn btn-sm btn-outline-light">View</a>
                        <button class="btn btn-sm btn-primary" onclick="editProject('${content._id}')">
                        <i class="fa fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteContent('${content._id}')">
                        <i class="fa fa-trash"></i>
                        </button>
                    </div>
                    </div>
                </div>
                </div>
                
                `

            ;
        });
        const contentContainer = document.getElementById("contentContainer");
        contentContainer.innerHTML = output;
        setTimeout(() => {
            document.querySelectorAll('.content-card').forEach(card => {
                card.classList.add('visible');
            });
        }, 100);
    } catch (error) {
        console.error('Error fetching contents:', error);
        document.getElementById("contentContainer").innerHTML =
            `<div class="alert alert-danger">❌ Error fetching contents: ${error.message}</div>`;
    }
}

window.onload = loadContent;

// Delete Content
async function deleteContent(id) {
    if (!confirm("Are you sure you want to delete this content?")) return;
    try {
        const response = await fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/content/${id}`, {
            method: 'DELETE'
        });
        const result = await response.text();
        if (response.ok) {
            document.getElementById("contentmessageBox").innerHTML =
                `<div class="alert alert-success">${result}</div>`;
            loadContent();
        } else {
            document.getElementById("contentmessageBox").innerHTML =
                `<div class="alert alert-danger">${result}</div>`;
        }
        setTimeout(() => {
            document.getElementById("contentmessageBox").innerHTML = "";
        }, 3000);
    } catch (error) {
        console.error('Error deleting content:', error);
        document.getElementById("contentmessageBox").innerHTML =
            `<div class="alert alert-danger">❌ Error deleting content: ${error.message}</div>`;
    }
}


// Category filter for content

async function loadStatusCount() {
    const res = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/content/status-count");
    const data = await res.json();
  
    document.getElementById("allBtn").innerHTML =
      `All Content <span class="badge bg-primary ms-1">${data.all}</span>`;
  
    data.status.forEach(item => {
      if (item._id === "published") {
        document.getElementById("publishedBtn").innerHTML =
          `Published <span class="badge ms-1">${item.total}</span>`;
      }
      if (item._id === "draft") {
        document.getElementById("draftBtn").innerHTML =
          `Drafts <span class="badge text-dark ms-1">${item.total}</span>`;
      }
      if (item._id === "scheduled") {
        document.getElementById("scheduledBtn").innerHTML =
          `Scheduled <span class="badge ms-1">${item.total}</span>`;
      }
    });
  }
  
  loadStatusCount();
  