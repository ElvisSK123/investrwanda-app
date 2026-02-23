import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

/**
 * Standard React 19 mounting procedure for InvestRwanda.
 */
const mountApplication = () => {
  const container = document.getElementById('root');

  if (!container) {
    console.error('Mount point not found: #root element is missing from the document.');
    return;
  }

  try {
    const root = ReactDOM.createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    console.error('Failed to render InvestRwanda application:', err);
  }
};

// Module scripts run after parsing, but safety first
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountApplication);
} else {
  mountApplication();
}
