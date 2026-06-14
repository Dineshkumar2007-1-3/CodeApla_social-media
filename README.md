# Social Media App

A full-stack social media application built with Node.js/Express backend and vanilla JavaScript frontend.

## 📁 Project Structure

```
social-media-app/
├── backend/
│   ├── server.js              # Main server file
│   ├── package.json           # Backend dependencies
│   ├── .env.example           # Environment variables template
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── models/
│   │   ├── User.js           # User schema
│   │   ├── Post.js           # Post schema
│   │   └── Comment.js        # Comment schema
│   ├── routes/
│   │   ├── auth.js           # Authentication endpoints
│   │   ├── users.js          # User profile endpoints
│   │   ├── posts.js          # Post management endpoints
│   │   └── comments.js       # Comment management endpoints
│   └── middleware/
│       └── auth.js           # JWT authentication middleware
└── frontend/
    ├── index.html            # Home/Feed page
    ├── profile.html          # User profile page
    ├── styles.css            # Styling
    └── script.js             # Main JavaScript logic
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- A code editor (VS Code recommended)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB URI and other configurations:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/social-media-app
JWT_SECRET=your-super-secret-key
```

5. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Open the frontend folder in your file manager or code editor

2. For local development, you can use a simple HTTP server:
```bash
# Using Python 3
python -m http.server 3000

# Using Node.js (http-server package)
npx http-server -p 3000
```

The frontend will be available at `http://localhost:3000`

## 📋 Features

### Authentication
- User registration with email and password
- User login with JWT tokens
- Password hashing with bcryptjs
- Token-based session management

### User Profile
- View user profiles
- Edit profile information (bio, avatar, location)
- Follow/Unfollow users
- View followers and following lists
- User statistics (posts, followers, following)

### Posts
- Create new posts with text and images
- View feed with all posts
- Edit your own posts
- Delete your own posts
- Like/Unlike posts
- View like counts

### Comments
- Add comments to posts
- View comments on posts
- Edit your own comments
- Delete your own comments
- Like/Unlike comments

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Users
- `GET /api/users/:userId` - Get user profile
- `PUT /api/users/:userId` - Update user profile (requires auth)
- `POST /api/users/:userId/follow` - Follow user (requires auth)
- `POST /api/users/:userId/unfollow` - Unfollow user (requires auth)

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:postId` - Get specific post
- `POST /api/posts` - Create post (requires auth)
- `PUT /api/posts/:postId` - Update post (requires auth)
- `DELETE /api/posts/:postId` - Delete post (requires auth)
- `POST /api/posts/:postId/like` - Like post (requires auth)
- `POST /api/posts/:postId/unlike` - Unlike post (requires auth)

### Comments
- `GET /api/comments/post/:postId` - Get post comments
- `POST /api/comments` - Create comment (requires auth)
- `PUT /api/comments/:commentId` - Update comment (requires auth)
- `DELETE /api/comments/:commentId` - Delete comment (requires auth)
- `POST /api/comments/:commentId/like` - Like comment (requires auth)
- `POST /api/comments/:commentId/unlike` - Unlike comment (requires auth)

## 🔐 Authentication

The app uses JWT (JSON Web Tokens) for authentication. When a user logs in or registers, they receive a token that's stored in `localStorage`. This token is sent with every authenticated request in the `Authorization` header:

```
Authorization: Bearer <token>
```

## 🎨 UI/UX Features

- Responsive design (works on mobile, tablet, desktop)
- Dark-themed modern interface
- Real-time post loading
- Modal dialogs for authentication
- Edit profile functionality
- Follow/Unfollow buttons
- Like/Unlike interactions
- Comment system
- User suggestions sidebar

## 🛠️ Technologies Used

### Backend
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **CORS** - Cross-origin resource sharing

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with CSS Grid/Flexbox
- **Vanilla JavaScript** - No frameworks, pure JS
- **Fetch API** - HTTP requests
- **LocalStorage** - Client-side storage

## 📝 Usage Guide

### For Users

1. **Register/Login**: Open the app and create an account or login
2. **Create Posts**: Type your content in the "Create a Post" section
3. **Interact**: Like posts, add comments, follow users
4. **Profile**: Visit your profile to view your posts and edit your information
5. **Follow Users**: Click follow on suggested users or other profiles

### For Developers

1. Check `.env.example` for required environment variables
2. Database will be created automatically on first run
3. API is RESTful and can be tested with Postman or similar tools
4. Frontend code is organized with clear separation of concerns
5. All data is validated on both frontend and backend

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or the connection string is correct
- Check `.env` file for correct `MONGODB_URI`

### CORS Error
- Make sure both frontend and backend are running
- Check API_BASE_URL in `script.js` matches your backend URL
- Verify CORS is enabled in `server.js`

### Port Already in Use
- Change the PORT in `.env` to an available port
- Update the API_BASE_URL in frontend accordingly

### Token Issues
- Clear localStorage if you get unauthorized errors
- Re-login to get a fresh token

## 🚀 Deployment

### Backend (Heroku/Railway)
1. Create `.env` with production values
2. Set MongoDB Atlas connection string
3. Deploy using your hosting platform's CLI

### Frontend
1. Build production version
2. Deploy to Netlify, Vercel, or GitHub Pages
3. Update API_BASE_URL to production backend URL

## 📚 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [JWT Authentication Guide](https://jwt.io/)
- [RESTful API Best Practices](https://restfulapi.net/)

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Contributing

Feel free to fork this project and submit pull requests for any improvements.

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**Happy coding!** 🚀
