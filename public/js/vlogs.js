
  // Upload Vlog

  document.getElementById("vlogForm").addEventListener("submit",async function(e){
    e.preventDefault();

    const formData = new FormData(this);
    try {
      const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/vlogs", {
        method: "POST",
        body: formData
      });
      console.log("Response status:", response.status); // Debugging log
      const result = await response.text();
      console.log("Response text:", result); // Debugging log
      if (response.ok) {
        document.getElementById("vlogmessageBox").innerHTML =
          `<div class="alert alert-success">${result}</div>`;
        loadVlogs();
      } else {
        const errorText = await response.text();
        alert(`❌ Error uploading vlog: ${errorText}`);
      }
      setTimeout(() => {
        document.getElementById("vlogmessageBox").innerHTML = "";
      }, 3000);

      document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
          document.querySelector('#sidebarMenu a[data-page="vlogs"]').classList.add("active");
          document.querySelector('#addVlogModal .btn-close').click();
          this.reset();
          loadVlogs();
      
    } catch (error) {
      console.error("Error uploading vlog:", error);
      alert(`❌ Error uploading vlog: ${error.message}`);
      
    }
  });

  // Get Vlogs

  async function loadVlogs() {
    try {
      const response = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/vlogs");
      const vlogs = await response.json();
      let output = "";
      vlogs.forEach((vlog) => {
        output += `
        <div class="col-md-6 col-lg-4">
          <div class="card text-white position-relative overflow-hidden shadow-sm">
            <img src="data:image/*;base64,${vlog.thumbnail}" class="card-img" alt="Vlog Thumbnail">
            <div class="card-img-overlay d-flex flex-column justify-content-end bg-dark bg-opacity-50 backdrop-blur">
              <h5 class="card-title">${vlog.vlogName}</h5>
              <p class="card-text small">${vlog.description}</p>
              <p class="small mb-1">${vlog.tags}</p>
              <div class="d-flex justify-content-between small mb-2">
                <span>📅 ${vlog.uploadDate}</span>
                <span>👁️ 1,250</span>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-primary" >Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteVlog('${vlog._id}')">Delete</button>
              </div>
            </div>
          </div>
        </div>

        `;
      });
      document.getElementById("vlogsContainer").innerHTML = output;
    } catch (error) {
      console.error("Error loading vlogs:", error);
      document.getElementById("vlogsContainer").innerHTML = `<div class="alert alert-danger">❌ Error loading vlogs: ${error.message}</div>`;
    }
  }


  // Delete Vlog

  async function deleteVlog(id) {
    if (!confirm("Are you sure you want to delete this vlog?")) return;

    try {
      const response = await fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/vlogs/${id}`, {
        method: "DELETE"
      });
      const result = await response.text();
      if (response.ok) {
        alert(`✅ ${result}`);
        loadVlogs();
      } else {
        alert(`❌ Error deleting vlog: ${result}`);
      }
    } catch (error) {
      console.error("Error deleting vlog:", error);
      alert(`❌ Error deleting vlog: ${error.message}`);
    }
  }