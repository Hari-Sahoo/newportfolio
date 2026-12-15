async function loadTimeline() {
  const res = await fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/latest-activity");
  const data = await res.json();

  let output = "";

  data.forEach(item => {

    // Common values
    let title = "";
    let description = "";
    let badge = "";
    let border = "";

    if (item.type === "project") {
      title = item.name;
      description = item.description;
      badge = "Project";
      border = "border-primary";
    }

    if (item.type === "content") {
      title = item.contentName;
      description = item.contentData;
      badge = "Content";
      border = "border-success";
    }

    if (item.type === "vlog") {
      title = item.vlogName;
      description = item.description;
      badge = "Vlog";
      border = "border-danger";
    }

    if (item.type === "skills") {
      title = item.skillName;
      description = item.skillDescription || "New skill added to portfolio";
      badge = "Skills";
      border = "border-warning";
    }

    const date = new Date(item.time).toDateString();

    output += `
      <div class="timeline-card ${border} mb-2 px-3 py-2 d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-3">
            <span class="badge bg-info">${badge}</span>
            <div>
                <strong>${title}</strong>
            </div>
        </div>
        <small class="text-muted">📅 ${date}</small>
      </div>
    `;
  });

  document.getElementById("timelineList").innerHTML = output;
}

loadTimeline();


// Load Career Timeline

async function loadCareer() {
  try {
    const res = await fetch(
      "https://hari-sahoo.netlify.app/.netlify/functions/server/work"
    );

    const data = await res.json();

    let output = "";

    const formatDate = (dateString) => {
      if (!dateString) return "Present";
      const date = new Date(dateString);
      // Ise aap "Dec 2025" ya "02/12/2025" mein badal sakte hain
      return date.toLocaleDateString('en-GB', {
          month: 'short',
          year: 'numeric'
      });
     };

    data.forEach(item => {
      const displayDate = `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`;
      output += `
         <div class="timeline-card border-primary mb-2 px-3 py-2 d-flex flex-column flex-md-row justify-content-between align-items-md-center">
            <div class="d-flex align-items-center gap-3 flex-wrap">
              <span class="badge bg-secondary">Career</span>
              <strong>${item.role}</strong>
              <span class="text-muted">${item.companyName}</span>
              <span class="text-muted">
                ${item.description || ""}
              </span>
            </div>
             <small class="text-muted mt-1 mt-md-0">
              📅 ${displayDate}
             </small>
          </div>      
      `;
    });

    document.getElementById("careertimeline").innerHTML = output;

  } catch (err) {
    console.error("Career Load Error:", err);
  }
}

loadCareer();
