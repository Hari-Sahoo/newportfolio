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
    default: return "fa-clock";
  }
}

function getText(item) {
  if (item.type === "project") return `Updated project: ${item.title || "Project"}`;
  if (item.type === "content") return `Published content: ${item.title || "Content"}`;
  if (item.type === "vlog") return `Uploaded vlog: ${item.title || "Vlog"}`;
  return "Activity updated";
}

fetch("http://localhost:5000/latest-activity")
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById("recentTimeline");
    container.innerHTML = "";

    if (!data || data.length === 0) {
      container.innerHTML = "<small class='text-muted'>No recent activity</small>";
      return;
    }

    data.forEach(item => {
      container.innerHTML += `
        <div class="recent-item mb-2">
          <i class="fa ${getIcon(item.type)} text-purple me-2"></i>
          ${getText(item)}
          <small class="text-muted ms-2">${timeAgo(item.time)}</small>
        </div>
      `;
    });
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
  fetch("http://localhost:5000/dashboard-counts")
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

