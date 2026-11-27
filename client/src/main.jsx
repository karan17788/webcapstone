import React, { Component } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider, ThemeProvider } from './contexts';
import './styles.css';

class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('SprintFlow UI error', error);
  }

  render() {
    if (this.state.hasError) {
      return <main className="not-found error-screen"><span>500</span><h1>We hit a small snag.</h1><p>Your work is safe. Refresh the workspace and try again.</p><button className="button button-primary" onClick={() => window.location.reload()}>Refresh workspace</button></main>;
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppErrorBoundary><App /></AppErrorBoundary>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
