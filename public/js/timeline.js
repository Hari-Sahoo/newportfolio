async function loadTimeline() {
  const res = await fetch("http://localhost:5000/latest-activity");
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

    const date = new Date(item.time).toDateString();

    output += `
      <div class="timeline-card ${border} mb-3 p-3">
        <h5>
          ${title}
          <span class="badge bg-info ms-2">${badge}</span>
        </h5>

        <p>${description}</p>

        <p>
          <small class="text-muted">📅 ${date}</small>
        </p>

        <div>
          <button 
            class="btn btn-outline-primary btn-sm btn-circle"
            onclick="editEvent('${item._id}', '${item.type}')">
            ✏️
          </button>

          <button 
            class="btn btn-outline-danger btn-sm btn-circle"
            onclick="deleteEvent('${item._id}', '${item.type}')">
            🗑️
          </button>
        </div>
      </div>
    `;
  });

  document.getElementById("timelineList").innerHTML = output;
}

loadTimeline();
