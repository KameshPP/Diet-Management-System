import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './hooks/useAuth';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#0d1b2a',
              border: '1px solid #e8edf2',
              borderRadius: '12px',
              fontSize: '14px',
              boxShadow: '0 10px 30px rgba(10,22,40,0.1)',
            },
            success: {
              iconTheme: { primary: '#22a078', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#e05757', secondary: '#fff' },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
