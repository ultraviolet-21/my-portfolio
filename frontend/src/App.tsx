//import { useState } from 'react'
import './App.css'

// frontend/src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Home from '../pages/Home';
import Resume from '../pages/Resume';
import Projects from '../pages/Projects';
import Blog from '../pages/Blog';
import BlogPost from '../pages/BlogPost';
import Resources from '../pages/Resources';
import SocialMediaDesign from '../pages/SocialMediaDesign';

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-rose-300 text-white">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/social-media" element={<SocialMediaDesign />} />
            <Route path="/leetcode" element={<Resources />} />
          </Routes>
        </main>
        { <Footer /> }
      </div>
    </Router>
  );
}
