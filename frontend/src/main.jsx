// main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';

// Styles
import '@fortawesome/fontawesome-free/css/all.min.css';
import './styles/globals.css';

// Main App Component
import App from './App';

// Render Application
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);