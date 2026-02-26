const usernameInput = document.getElementById("username-input");
const searchBtn = document.getElementById("search-btn");
const profileSection = document.getElementById("profile-section");
const errorMsg = document.getElementById("error-msg");

const avatarImg = document.getElementById("avatar");
const nameEl = document.getElementById("name");
const bioEl = document.getElementById("bio");
const locationEl = document.getElementById("location");
const reposEl = document.getElementById("repos");
const followersEl = document.getElementById("followers");
const followingEl = document.getElementById("following");
const reposList = document.getElementById("repos-list");
const sortSelect = document.getElementById("sort-select");
const themeToggle = document.getElementById("theme-toggle");

let currentRepos = [];

// Event Listeners
searchBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if(username) fetchGitHubUser(username);
});

sortSelect.addEventListener("change", () => {
  if(currentRepos.length > 0) displayRepos(currentRepos);
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// Fetch GitHub user info
async function fetchGitHubUser(username){
  errorMsg.classList.add("hidden");
  profileSection.classList.add("hidden");
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`)
    ]);

    if(!userRes.ok) throw new Error("User not found");

    const userData = await userRes.json();
    const reposData = await reposRes.json();

    displayProfile(userData);
    currentRepos = reposData;
    displayRepos(currentRepos);
  } catch(err){
    errorMsg.classList.remove("hidden");
    console.log(err);
  }
}

// Display profile info
function displayProfile(user){
  avatarImg.src = user.avatar_url;
  nameEl.textContent = user.name || user.login;
  bioEl.textContent = user.bio || "No bio available";
  locationEl.textContent = user.location ? `📍 ${user.location}` : "";
  reposEl.textContent = user.public_repos;
  followersEl.textContent = user.followers;
  followingEl.textContent = user.following;

  profileSection.classList.remove("hidden");
}

// Display repos
function displayRepos(repos){
  // Sorting
  const sortBy = sortSelect.value;
  let sorted = [...repos];

  if(sortBy === "stars") sorted.sort((a,b) => b.stargazers_count - a.stargazers_count);
  else if(sortBy === "forks") sorted.sort((a,b) => b.forks_count - a.forks_count);
  else if(sortBy === "name") sorted.sort((a,b) => a.name.localeCompare(b.name));

  reposList.innerHTML = "";

  sorted.forEach(repo => {
    const repoCard = document.createElement("div");
    repoCard.classList.add("repo-card");

    repoCard.innerHTML = `
      <h4><a href="${repo.html_url}" target="_blank">${repo.name}</a></h4>
      <p>${repo.description || "No description"}</p>
      <div class="repo-stats">
        <div>⭐ ${repo.stargazers_count}</div>
        <div>🍴 ${repo.forks_count}</div>
        <div>💻 ${repo.language || "Unknown"}</div>
      </div>
    `;

    reposList.appendChild(repoCard);
  });
}