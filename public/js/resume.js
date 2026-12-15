// Upload resume file
document.getElementById("uploadForm").addEventListener("submit", async function(e) { // Normal function use karein
  e.preventDefault();

  const formData = new FormData(e.target);
  const messageBox = document.getElementById("messageBox");
  const form = e.target; // 'this' ki jagah form variable use karna zyada safe hai

  try {
      const res = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/upload-file", {
          method: "POST",
          body: formData
      });

      const result = await res.json();

      if (res.ok) {
          messageBox.innerHTML = `<div class="alert alert-success">${result.message}</div>`;
          
          // Sidebar active state update
          document.querySelectorAll("#sidebarMenu a").forEach(link => link.classList.remove("active"));
          const resumeLink = document.querySelector('#sidebarMenu a[data-target="resume"]');
          if(resumeLink) resumeLink.classList.add("active");

          // Modal band karne ke liye (ensure karein ID sahi hai)
          const closeBtn = document.querySelector('#experienceModal .btn-close');
          if(closeBtn) closeBtn.click();

          form.reset(); // Form clear karein
          loadResume(); // Resume viewer refresh karein
      } else {
          throw new Error(result.message || "Upload failed");
      }

  } catch (err) {
      console.error("Error details:", err);
      messageBox.innerHTML = `<div class="alert alert-danger">❌ Error: ${err.message}</div>`;
      
      // Error hone par bhi modal band karna hai toh:
      const closeBtn = document.querySelector('#experienceModal .btn-close');
      if(closeBtn) closeBtn.click();
      form.reset(); // Form clear karein
      loadResume(); // Resume viewer refresh karein
  } finally {
      // 3 seconds baad message gayab karein
      setTimeout(() => {
          if(messageBox) messageBox.innerHTML = "";
      }, 3000);
  }
});

//   Get all files

function loadResume() {
    const viewer = document.getElementById("resumeViewer");
    if (!viewer) return;
  
    // Cache busting ke liye timestamp add karein
    fetch(`https://hari-sahoo.netlify.app/.netlify/functions/server/resume?t=${new Date().getTime()}`)
      .then(res => {
        if (!res.ok) throw new Error("Resume not found");
        return res.blob();
      })
      .then(blob => {
        const url = URL.createObjectURL(blob);
        // iframe ka src set karein
        viewer.innerHTML = `
         <div class="d-flex flex-column h-100">
            <div class="mb-2 text-end">
                <button class="btn btn-danger btn-sm" onclick="deleteResume()">
                    <i class="fas fa-trash"></i> Delete Resume
                </button>
            </div>
            <iframe src="${url}" width="100%" height="500px" style="border:none"></iframe>
          </div>
        `;
      })
      .catch(err => {
        viewer.innerHTML = "<p class='text-center p-5'>Resume not available</p>";
        console.error(err);
      });
  }
  
  // Delete resume function

  async function deleteResume() {
    if (!confirm("Are you sure you want to delete the resume?")) return;
  
    const res = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/resume", {
      method: "DELETE"
    });
  
    const data = await res.json();
    alert(data.message);
    loadResume(); // Resume viewer ko refresh karein
  }
