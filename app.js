const PORT = 3000;

import 'dotenv/config';
import path from "path";
import express from "express";
import session from "express-session";
import MySQLSessionStore from "express-mysql-session";
import companyRoutes from './routes/companyRoutes.js';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { requireLogin, requireRole } from './middleware/auth.js';

const MySQLStore = MySQLSessionStore(session);
const sessionStore = new MySQLStore({}, pool);

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'views'));

app.use(express.static(path.join(import.meta.dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,          
    sameSite: 'lax',         
    maxAge: 1000 * 60 * 60  
  }
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash; 
  next();
});

app.use('/', authRoutes);
app.use('/student', studentRoutes);
app.use('/company', companyRoutes);
app.use('/admin/reports', reportRoutes);
app.use('/admin', requireRole('admin'), adminRoutes);


app.get('/', requireLogin, (req, res) => {
  if (req.session.user.role === 'admin') return res.redirect('/admin');
  res.render('home', { title: 'Home Page' });
});


app.use((req, res) => {
  res.status(404).render('error', { title: '404', message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Error', message: 'Something went wrong.' });
});

app.listen(PORT, () => {
    console.log("Server is running on port 3000");
});