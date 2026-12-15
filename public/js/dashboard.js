function triggerSidebar(target) {
  console.log("Trigger sidebar:", target);

  const sidebarLink = document.querySelector(
    '#sidebarMenu a[data-target="' + target + '"]'
  );

  if (sidebarLink) {
    sidebarLink.click(); // 🔥 SAME behaviour as sidebar click
  } else {
    console.error("Sidebar link not found for:", target);
  }
}


// Show Timeline on Dashboard Load

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = [
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 }
  ];

  for (let i of intervals) {
    const count = Math.floor(seconds / i.seconds);
    if (count >= 1) {
      return `${count} ${i.label}${count > 1 ? "s" : ""} ago`;
    }
  }
  return "just now";
}

function getIcon(type) {
  switch (type) {
    case "project": return "fa-code";
    case "content": return "fa-pen";
    case "vlog": return "fa-video";
    case "skills": return "fa-cogs";
    default: return "fa-clock";
  }
}

function getText(item) {
  if (item.type === "project") return `Updated project: ${item.title || "Project"}`;
  if (item.type === "content") return `Published content: ${item.title || "Content"}`;
  if (item.type === "vlog") return `Uploaded vlog: ${item.title || "Vlog"}`;
  if (item.type === "skills") return `Added skill: ${item.title || "Skills"}`;
  return "Activity updated";
}

fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/latest-activity")
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById("recentTimeline");
    
    if (!data || data.length === 0) {
      container.innerHTML = "<small class='text-muted'>No recent activity</small>";
      return;
    }

    // .slice(0, 10) takes only the first 10 items from the array
    const recentActivity = data.slice(0, 10);

    container.innerHTML = recentActivity.map(item => `
        <div class="recent-item mb-2">
          <i class="fa ${getIcon(item.type)} text-purple me-2"></i>
          ${getText(item)}
          <small class="text-muted ms-2">${timeAgo(item.time)}</small>
        </div>
      `).join(""); // Joins the array into one clean string
  })
  .catch(err => {
    console.error("Timeline error:", err);
    document.getElementById("recentTimeline").innerHTML =
      "<small class='text-danger'>Failed to load activity</small>";
  });

// Get Total data for Dashboard Cards

function timeAgo(date) {
  if (!date) return "No data yet";

  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = [
    { label: "month", seconds: 2592000 },
    { label: "week", seconds: 604800 },
    { label: "day", seconds: 86400 },
    { label: "hour", seconds: 3600 },
    { label: "minute", seconds: 60 }
  ];

  for (let i of intervals) {
    const count = Math.floor(seconds / i.seconds);
    if (count >= 1) {
      return `Last added ${count} ${i.label}${count > 1 ? "s" : ""} ago`;
    }
  }
  return "Just added";
}

function loadDashboardStats() {
  fetch("https://hari-sahoo.netlify.app/.netlify/functions/server/dashboard-counts")
    .then(res => res.json())
    .then(data => {

      document.getElementById("totalProjects").innerText = data.projects.total;
      document.getElementById("projectTime").innerText = timeAgo(data.projects.lastAdded);

      document.getElementById("totalContent").innerText = data.content.total;
      document.getElementById("contentTime").innerText = timeAgo(data.content.lastAdded);

      document.getElementById("totalSkills").innerText = data.skills.total;
      document.getElementById("skillTime").innerText = timeAgo(data.skills.lastAdded);

      document.getElementById("totalVlogs").innerText = data.vlogs.total;
      document.getElementById("vlogTime").innerText = timeAgo(data.vlogs.lastAdded);

    })
    .catch(err => console.error("Dashboard error:", err));
}

loadDashboardStats();

