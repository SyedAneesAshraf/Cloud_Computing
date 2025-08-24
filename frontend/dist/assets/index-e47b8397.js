(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))s(e);new MutationObserver(e=>{for(const r of e)if(r.type==="childList")for(const i of r.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&s(i)}).observe(document,{childList:!0,subtree:!0});function l(e){const r={};return e.integrity&&(r.integrity=e.integrity),e.referrerPolicy&&(r.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?r.credentials="include":e.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(e){if(e.ep)return;e.ep=!0;const r=l(e);fetch(e.href,r)}})();function a(){const t=document.createElement("div");return t.style.minHeight="100vh",t.style.display="flex",t.style.alignItems="center",t.style.justifyContent="center",t.style.backgroundColor="#f9fafb",t.style.fontFamily="Inter, sans-serif",t.innerHTML=`
    <div style="
      text-align: center;
      max-width: 600px;
      padding: 2rem;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    ">
      <h1 style="
        font-size: 2.5rem;
        font-weight: bold;
        color: #1f2937;
        margin-bottom: 1rem;
      ">
        🚀 ChronoLeap
      </h1>
      <p style="
        font-size: 1.25rem;
        color: #6b7280;
        margin-bottom: 2rem;
      ">
        Data Science Platform with Git-like Version Control
      </p>
      
      <div style="
        text-align: left;
        margin-bottom: 2rem;
        padding: 1.5rem;
        background-color: #f3f4f6;
        border-radius: 6px;
      ">
        <h2 style="
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1rem;
        ">
          ✨ Core Features
        </h2>
        <ul style="color: #4b5563; line-height: 1.6;">
          <li>📊 <strong>Dataset Version Control:</strong> Git-like commits, branches, and merging</li>
          <li>🔄 <strong>Data Transformations:</strong> Filter, sort, add/remove columns with history</li>
          <li>⏰ <strong>Time Travel:</strong> Navigate through dataset versions instantly</li>
          <li>👥 <strong>Real-time Collaboration:</strong> Multiple users working simultaneously</li>
          <li>📈 <strong>Data Visualization:</strong> Interactive charts and statistical analysis</li>
          <li>🔐 <strong>Enterprise Security:</strong> JWT auth, OAuth, role-based access</li>
        </ul>
      </div>

      <div style="
        text-align: left;
        margin-bottom: 2rem;
        padding: 1.5rem;
        background-color: #eff6ff;
        border-radius: 6px;
      ">
        <h2 style="
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1rem;
        ">
          🏗️ Architecture
        </h2>
        <ul style="color: #4b5563; line-height: 1.6;">
          <li>⚛️ <strong>Frontend:</strong> React 18 + TypeScript + Tailwind CSS</li>
          <li>🖥️ <strong>Backend:</strong> Node.js + Express + TypeScript</li>
          <li>🗄️ <strong>Database:</strong> PostgreSQL + Redis + S3</li>
          <li>🔄 <strong>Real-time:</strong> WebSockets for collaboration</li>
          <li>🐳 <strong>Deployment:</strong> Docker containers + Microservices</li>
        </ul>
      </div>

      <div style="display: flex; gap: 1rem; justify-content: center;">
        <button style="
          background-color: #3b82f6;
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          border: none;
          font-weight: 500;
          cursor: pointer;
        ">
          🚀 Get Started
        </button>
        <button style="
          background-color: #f3f4f6;
          color: #374151;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          border: none;
          font-weight: 500;
          cursor: pointer;
        ">
          📚 Documentation
        </button>
      </div>

      <p style="
        margin-top: 2rem;
        font-size: 0.875rem;
        color: #9ca3af;
      ">
        ChronoLeap - Making data science collaboration as easy as Git!<br>
        Complete project structure created with production-ready components.
      </p>
    </div>
  `,t}const n=document.getElementById("root");if(n){n.innerHTML="";const t=a();n.appendChild(t)}
//# sourceMappingURL=index-e47b8397.js.map
