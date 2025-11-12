// Authentication System
const authSection = document.getElementById('authSection');
const teamSection = document.getElementById('teamSection');
const appSection = document.getElementById('appSection');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const continueToApp = document.getElementById('continueToApp');
const logoutBtn = document.getElementById('logoutBtn');

// Check if user is logged in
function checkAuth() {
  const currentUser = localStorage.getItem('currentUser');
  const hasSeenTeam = localStorage.getItem('hasSeenTeam');
  
  if (currentUser) {
    authSection.classList.add('hidden');
    if (hasSeenTeam) {
      appSection.classList.remove('hidden');
      initializeApp();
    } else {
      teamSection.classList.remove('hidden');
    }
  } else {
    authSection.classList.remove('hidden');
    teamSection.classList.add('hidden');
    appSection.classList.add('hidden');
  }
}

// Tab switching
function showTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
  
  event.target.classList.add('active');
  document.getElementById(tabName + 'Form').classList.add('active');
}

// Sign Up
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const userExists = users.find(user => user.email === email);
  
  if (userExists) {
    alert('User already exists! Please login.');
    return;
  }
  
  users.push({ name, email, password });
  localStorage.setItem('users', JSON.stringify(users));
  localStorage.setItem('currentUser', email);
  
  checkAuth();
});

// Login
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(user => user.email === email && user.password === password);
  
  if (user) {
    localStorage.setItem('currentUser', email);
    checkAuth();
  } else {
    alert('Invalid email or password!');
  }
});

// Continue to App
continueToApp.addEventListener('click', () => {
  localStorage.setItem('hasSeenTeam', 'true');
  teamSection.classList.add('hidden');
  appSection.classList.remove('hidden');
  initializeApp();
});

// Logout
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  localStorage.removeItem('hasSeenTeam');
  checkAuth();
});

// Initialize the main app
function initializeApp() {
  // Generate timetable rows (hours from 8am to 6pm)
  const timetableBody = document.getElementById("timetableBody");
  timetableBody.innerHTML = '';
  
  for (let hour = 8; hour <= 18; hour++) {
    const row = document.createElement("tr");
    const timeCell = document.createElement("td");
    timeCell.textContent = `${hour}:00`;
    row.appendChild(timeCell);

    // Empty cells for each weekday
    ["Monday","Tuesday","Wednesday","Thursday","Friday"].forEach(day => {
      const cell = document.createElement("td");
      cell.setAttribute("data-day", day);
      cell.setAttribute("data-hour", hour);
      row.appendChild(cell);
    });

    timetableBody.appendChild(row);
  }

  // Handle Class Timetable
  const classForm = document.getElementById("classForm");
  const currentUser = localStorage.getItem('currentUser');
  let classes = JSON.parse(localStorage.getItem(`classes_${currentUser}`)) || [];
  renderClasses();

  classForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const course = document.getElementById("course").value;
    const day = document.getElementById("day").value;
    const time = document.getElementById("time").value;
    const hour = parseInt(time.split(":")[0]);

    const newClass = { course, day, hour };
    classes.push(newClass);
    localStorage.setItem(`classes_${currentUser}`, JSON.stringify(classes));

    renderClasses();
    classForm.reset();
  });

  function renderClasses() {
    // Clear timetable cells
    document.querySelectorAll("#timetableBody td[data-day]").forEach(cell => {
      cell.textContent = "";
    });

    classes.forEach(c => {
      const cell = document.querySelector(
        `td[data-day='${c.day}'][data-hour='${c.hour}']`
      );
      if (cell) cell.textContent = c.course;
    });
  }

  // Handle Exam Countdown
  const examForm = document.getElementById("examForm");
  const examList = document.getElementById("examList");
  let exams = JSON.parse(localStorage.getItem(`exams_${currentUser}`)) || [];
  renderExams();

  examForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const exam = document.getElementById("exam").value;
    const examDate = new Date(document.getElementById("examDate").value);

    const newExam = { exam, examDate };
    exams.push(newExam);
    localStorage.setItem(`exams_${currentUser}`, JSON.stringify(exams));

    renderExams();
    examForm.reset();
  });

  function renderExams() {
    examList.innerHTML = "";
    exams.forEach((ex, index) => {
      const li = document.createElement("li");
      updateCountdown(li, ex.exam, new Date(ex.examDate));

      examList.appendChild(li);
      setInterval(() => updateCountdown(li, ex.exam, new Date(ex.examDate)), 1000);
    });
  }

  function updateCountdown(li, exam, examDate) {
    const now = new Date();
    const diff = examDate - now;
    if (diff <= 0) {
      li.textContent = `${exam} - Exam Day! 🎉`;
    } else {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      li.textContent = `${exam} - ${days}d ${hours}h ${minutes}m ${seconds}s left`;
    }
  }
}

// Initialize the application
checkAuth();