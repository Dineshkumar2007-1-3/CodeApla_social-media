// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State Management
let currentUser = null;
let allPosts = [];
let currentUserPosts = [];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  checkAuthentication();
  setupEventListeners();
  loadPosts();
});

// Authentication Functions
function checkAuthentication() {
  const token = localStorage.getItem('token');
  
  if (!token) {
    showAuthModal();
  } else {
    fetchCurrentUser();
  }
}

function normalizeUser(user) {
  if (!user) return user;
  if (!user.id && user._id) {
    user.id = user._id;
  }
  return user;
}

function getCurrentUserId() {
  return currentUser?.id || currentUser?._id;
}

function showAuthModal() {
  const modal = document.getElementById('authModal');
  modal.classList.remove('hidden');
  modal.classList.add('show');
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  modal.classList.add('hidden');
  modal.classList.remove('show');
}

async function fetchCurrentUser() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      currentUser = normalizeUser(await response.json());
      closeAuthModal();
    } else {
      localStorage.removeItem('token');
      showAuthModal();
    }
  } catch (error) {
    console.error('Error fetching current user:', error);
    showAuthModal();
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Auth Form Switches
  const switchToRegister = document.getElementById('switchToRegister');
  const switchToLogin = document.getElementById('switchToLogin');
  
  if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('loginForm').style.display = 'none';
      document.getElementById('registerForm').style.display = 'block';
    });
  }
  
  if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('registerForm').style.display = 'none';
      document.getElementById('loginForm').style.display = 'block';
    });
  }

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Register Form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // Post Form
  const postForm = document.getElementById('postForm');
  if (postForm) {
    postForm.addEventListener('submit', handleCreatePost);
  }

  // Logout Button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // Modal Close Buttons
  const closeButtons = document.querySelectorAll('.close');
  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').classList.add('hidden');
      e.target.closest('.modal').classList.remove('show');
    });
  });

  // Edit Profile Button
  const editProfileBtn = document.getElementById('editProfileBtn');
  if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
      document.getElementById('editProfileModal').classList.add('show');
      document.getElementById('editProfileModal').classList.remove('hidden');
    });
  }

  // Edit Profile Form
  const editProfileForm = document.getElementById('editProfileForm');
  if (editProfileForm) {
    editProfileForm.addEventListener('submit', handleEditProfile);
  }
}

// Authentication Handlers
async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('token', data.token);
      currentUser = normalizeUser(data.user);
      closeAuthModal();
      location.reload();
    } else {
      alert(data.message || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login error: ' + error.message);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  
  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('token', data.token);
      currentUser = normalizeUser(data.user);
      closeAuthModal();
      location.reload();
    } else {
      alert(data.message || 'Registration failed');
    }
  } catch (error) {
    console.error('Registration error:', error);
    alert('Registration error: ' + error.message);
  }
}

function handleLogout(e) {
  e.preventDefault();
  localStorage.removeItem('token');
  location.reload();
}

// Post Functions
async function handleCreatePost(e) {
  e.preventDefault();
  
  const content = document.getElementById('postContent').value;
  const image = document.getElementById('postImage').value;
  
  if (!content.trim()) {
    alert('Post content cannot be empty');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ content, image })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      document.getElementById('postForm').reset();
      loadPosts();
      alert('Post created successfully!');
    } else {
      alert(data.message || 'Failed to create post');
    }
  } catch (error) {
    console.error('Error creating post:', error);
    alert('Error creating post: ' + error.message);
  }
}

async function loadPosts() {
  try {
    const response = await fetch(`${API_BASE_URL}/posts`);
    const posts = await response.json();
    
    allPosts = posts;
    renderPosts(posts);
  } catch (error) {
    console.error('Error loading posts:', error);
    document.getElementById('postsFeed').innerHTML = '<div class="empty-state"><h3>Unable to load posts</h3></div>';
  }
}

function renderPosts(posts) {
  const postsFeed = document.getElementById('postsFeed');
  
  if (!posts || posts.length === 0) {
    postsFeed.innerHTML = '<div class="empty-state"><h3>No posts yet</h3></div>';
    return;
  }
  
  postsFeed.innerHTML = posts.map(post => createPostHTML(post)).join('');
  
  // Add event listeners to post actions
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const postId = e.target.dataset.postId;
      handleLikePost(postId, e.target);
    });
  });
  
  document.querySelectorAll('.comment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const postId = e.target.dataset.postId;
      toggleCommentForm(postId);
    });
  });
  
  document.querySelectorAll('.delete-post-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const postId = e.target.dataset.postId;
      if (confirm('Are you sure you want to delete this post?')) {
        handleDeletePost(postId);
      }
    });
  });
}

function createPostHTML(post) {
  const isLiked = currentUser && post.likes.some(like => like._id === currentUser.id);
  const isOwnPost = currentUser && post.author._id === currentUser.id;
  const authorAvatar = post.author?.profile?.avatar || post.author?.avatar || 'https://via.placeholder.com/50';
  const hasPostImage = post.image && post.image.trim().length > 0;
  
  return `
    <div class="post" data-post-id="${post._id}">
      <div class="post-header">
        <img src="${authorAvatar}" alt="Avatar" class="post-avatar" onerror="this.src='https://via.placeholder.com/50'">
        <div class="post-author-info">
          <div class="post-author-name">${post.author.username}</div>
          <div class="post-timestamp">${new Date(post.createdAt).toLocaleDateString()}</div>
        </div>
        ${isOwnPost ? `<button class="btn btn-small delete-post-btn" data-post-id="${post._id}">Delete</button>` : ''}
      </div>
      
      <div class="post-content">${post.content}</div>
      
      ${hasPostImage ? `<img src="${post.image}" alt="Post" class="post-image" onerror="this.src='https://via.placeholder.com/600x320'">` : ''}
      
      <div class="post-actions">
        <div class="post-action like-btn ${isLiked ? 'liked' : ''}" data-post-id="${post._id}">
          <span>${isLiked ? '❤️' : '🤍'}</span>
          <span class="post-action-count">${post.likes.length}</span>
        </div>
        <div class="post-action comment-btn" data-post-id="${post._id}">
          <span>💬</span>
          <span class="post-action-count">${post.comments.length}</span>
        </div>
      </div>
      
      <div id="comments-${post._id}" class="comments-section" style="display:none;">
        <!-- Comments will be loaded here -->
      </div>
    </div>
  `;
}

async function handleLikePost(postId, element) {
  const token = localStorage.getItem('token');
  const post = allPosts.find(p => p._id === postId);
  
  if (!post) return;
  
  const isLiked = post.likes.some(like => like._id === currentUser.id);
  const endpoint = isLiked ? 'unlike' : 'like';
  
  try {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}/${endpoint}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      loadPosts();
    }
  } catch (error) {
    console.error('Error liking post:', error);
  }
}

async function handleDeletePost(postId) {
  const token = localStorage.getItem('token');
  
  try {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      loadPosts();
      alert('Post deleted successfully');
    }
  } catch (error) {
    console.error('Error deleting post:', error);
    alert('Error deleting post');
  }
}

function toggleCommentForm(postId) {
  const commentsSection = document.getElementById(`comments-${postId}`);
  if (commentsSection.style.display === 'none') {
    loadComments(postId);
    commentsSection.style.display = 'block';
  } else {
    commentsSection.style.display = 'none';
  }
}

async function loadComments(postId) {
  try {
    const response = await fetch(`${API_BASE_URL}/comments/post/${postId}`);
    const comments = await response.json();
    
    const commentsSection = document.getElementById(`comments-${postId}`);
    commentsSection.innerHTML = `
      <form class="comment-form" data-post-id="${postId}">
        <input type="text" class="comment-input" placeholder="Add a comment..." required>
        <button type="submit" class="btn btn-small">Reply</button>
      </form>
      <div class="comments-list">
        ${comments.map(comment => `
          <div class="comment">
            <img src="${comment.author.profile?.avatar || 'https://via.placeholder.com/40'}" alt="Avatar" class="comment-avatar">
            <div class="comment-content">
              <div class="comment-author">${comment.author.username}</div>
              <div class="comment-text">${comment.content}</div>
              <div class="comment-actions">
                <span class="comment-action">Like (${comment.likes.length})</span>
                <span class="comment-action">Reply</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    // Add comment form listener
    commentsSection.querySelector('.comment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const content = e.target.querySelector('.comment-input').value;
      handleAddComment(postId, content);
    });
  } catch (error) {
    console.error('Error loading comments:', error);
  }
}

async function handleAddComment(postId, content) {
  const token = localStorage.getItem('token');
  
  try {
    const response = await fetch(`${API_BASE_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ post: postId, content })
    });
    
    if (response.ok) {
      loadComments(postId);
    }
  } catch (error) {
    console.error('Error adding comment:', error);
  }
}

// Profile Functions
async function loadUserProfile() {
  if (!currentUser) return;
  
  try {
    const userId = getCurrentUserId();
    const response = await fetch(`${API_BASE_URL}/users/${userId}`);
    const user = await response.json();
    
    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileBio').textContent = user.profile?.bio || 'No bio yet';
    document.getElementById('profileLocation').textContent = user.profile?.location || 'Location not set';
    document.getElementById('profileAvatar').src = user.profile?.avatar || 'https://via.placeholder.com/120';
    document.getElementById('followersCount').textContent = user.followers.length;
    document.getElementById('followingCount').textContent = user.following.length;
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

async function loadUserPosts() {
  if (!currentUser) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/posts`);
    const posts = await response.json();
    
    const userId = getCurrentUserId();
    const userPosts = posts.filter(post => post.author._id === userId);
    
    const userPostsFeed = document.getElementById('userPostsFeed');
    if (userPostsFeed) {
      if (userPosts.length === 0) {
        userPostsFeed.innerHTML = '<div class="empty-state"><h3>No posts yet</h3></div>';
      } else {
        userPostsFeed.innerHTML = userPosts.map(post => createPostHTML(post)).join('');
      }
    }
    
    document.getElementById('postsCount').textContent = userPosts.length;
  } catch (error) {
    console.error('Error loading user posts:', error);
  }
}

async function handleEditProfile(e) {
  e.preventDefault();
  
  const bio = document.getElementById('editBio').value;
  const avatar = document.getElementById('editAvatar').value;
  const location = document.getElementById('editLocation').value;
  
  try {
    const response = await fetch(`${API_BASE_URL}/users/${getCurrentUserId()}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ bio, avatar, location })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      document.getElementById('editProfileModal').classList.add('hidden');
      loadUserProfile();
      alert('Profile updated successfully!');
    } else {
      alert(data.message || 'Failed to update profile');
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    alert('Error updating profile: ' + error.message);
  }
}