
import React, { useEffect, useState } from 'react';
import axios from 'axios';
const API = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

function api(token){
  return axios.create({ baseURL: API, headers: token ? { Authorization: 'Bearer ' + token } : {} });
}

function Header({ currentUser, onNav, onLogout }){
  return (
    <header className="container" style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px'}}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <img src="/ektick-logo.png" alt="Ektick" className="logo" />
        <div>
          <h1 style={{margin:0}}>Ektick</h1>
          <div style={{fontSize:12,color:'#c0392b'}}>every vote counts!</div>
        </div>
      </div>
      <nav>
        <button onClick={()=>onNav('home')}>Home</button>
        {!currentUser && <><button onClick={()=>onNav('register')}>Register</button><button onClick={()=>onNav('login')}>Login</button><button onClick={()=>onNav('adminLogin')}>Admin</button></>}
        {currentUser && <><span style={{marginRight:8}}>Hi, {currentUser.name}</span><button onClick={onLogout}>Logout</button></>}
      </nav>
    </header>
  );
}

function Home({onNav}){
  return (
    <div className="container" style={{padding:24,textAlign:'center'}}>
      <h2>Welcome to Ektick</h2>
      <p>A demo online voting platform.</p>
      <div style={{display:'flex',justifyContent:'center',gap:8}}>
        <button onClick={()=>onNav('register')}>Register</button>
        <button onClick={()=>onNav('login')}>User Login</button>
      </div>
    </div>
  );
}

function Register({onRegister}){
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  return (
    <div className="container" style={{padding:24}}>
      <div className="card" style={{maxWidth:480,margin:'0 auto'}}>
        <h3>Register</h3>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <button onClick={()=>onRegister({name,email,password})}>Register</button>
      </div>
    </div>
  );
}

function Login({onLogin}){
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  return (
    <div className="container" style={{padding:24}}>
      <div className="card" style={{maxWidth:480,margin:'0 auto'}}>
        <h3>Login</h3>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <button onClick={()=>onLogin({email,password})}>Login</button>
      </div>
    </div>
  );
}

function AdminLogin({onAdminLogin}){
  const [user,setUser]=useState(''); const [pass,setPass]=useState('');
  return (
    <div className="container" style={{padding:24}}>
      <div className="card" style={{maxWidth:480,margin:'0 auto'}}>
        <h3>Admin Login</h3>
        <input placeholder="username or email" value={user} onChange={e=>setUser(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <input type="password" placeholder="Password" value={pass} onChange={e=>setPass(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <button onClick={()=>onAdminLogin({user,pass})}>Login as Admin</button>
      </div>
    </div>
  );
}

function AdminDashboard({token}){
  const [candidates,setCandidates]=useState([]);
  const [title,setTitle]=useState(''); const [description,setDescription]=useState(''); const [selected,setSelected]=useState([]);
  const [allElections,setAllElections]=useState([]);
  useEffect(()=>{ fetchCandidates(); fetchElections(); },[]);

  async function fetchCandidates(){
    const res = await api(token).get('/candidates'); setCandidates(res.data.candidates || []);
  }
  async function addCandidate(name,party){ await api(token).post('/candidates',{name,party}); fetchCandidates(); }
  async function deleteCandidate(id){ await api(token).delete('/candidates/'+id); fetchCandidates(); }
  async function fetchElections(){ const res = await api(token).get('/elections'); setAllElections(res.data.elections || []); }
  async function createElection(){ if(!title || selected.length===0){alert('Provide title and pick candidates'); return;} await api(token).post('/elections',{title,description,candidateIds:selected}); setTitle(''); setDescription(''); setSelected([]); fetchElections(); }

  return (
    <div className="container" style={{padding:24}}>
      <h2>Admin Dashboard</h2>
      <div className="card" style={{marginBottom:12}}>
        <h4>Manage Candidates</h4>
        <CandidateList candidates={candidates} onAdd={addCandidate} onDelete={deleteCandidate} selected={selected} setSelected={setSelected} />
      </div>
      <div className="card">
        <h4>Create Election</h4>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <textarea placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} style={{width:'100%',padding:8,marginBottom:8}} />
        <div style={{marginBottom:8}}>Selected: {selected.length}</div>
        <button onClick={createElection}>Create Election</button>
      </div>
      <div style={{marginTop:12}} className="card">
        <h4>Elections</h4>
        {allElections.map(e=> (<div key={e.id} style={{borderTop:'1px solid #eee',paddingTop:8,marginTop:8}}><strong>{e.title}</strong><div>Status: {e.status}</div></div>))}
      </div>
    </div>
  );
}

function CandidateList({candidates,onAdd,onDelete,selected,setSelected}){
  const [name,setName]=useState(''); const [party,setParty]=useState('');
  return (
    <div>
      <div style={{display:'flex',gap:8,marginBottom:8}}>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Party" value={party} onChange={e=>setParty(e.target.value)} />
        <button onClick={()=>{ onAdd(name,party); setName(''); setParty(''); }}>Add</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {candidates.map(c=>(
          <div key={c.id} className="card" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div><div style={{fontWeight:600}}>{c.name}</div><div style={{fontSize:12}}>{c.party}</div></div>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              <button onClick={()=> setSelected(prev=> prev.includes(c.id) ? prev.filter(x=>x!==c.id) : [...prev,c.id])}>{selected.includes(c.id) ? '✓' : 'Pick'}</button>
              <button onClick={()=>onDelete(c.id)}>Del</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UserDashboard({token, currentUser}){
  const [elections,setElections]=useState([]);
  const [candidates,setCandidates]=useState([]);
  useEffect(()=>{ fetchElections(); fetchCandidates(); },[]);

  async function fetchElections(){ const res = await api(token).get('/elections'); setElections(res.data.elections || []); }
  async function fetchCandidates(){ const res = await api(token).get('/candidates'); setCandidates(res.data.candidates || []); }
  async function castVote(eid,cid){ await api(token).post('/elections/'+eid+'/vote',{candidateId:cid}); alert('Voted'); fetchElections(); }

  return (
    <div className="container" style={{padding:24}}>
      <h2>User Dashboard</h2>
      <div className="card">
        <h4>Active Elections</h4>
        {elections.filter(e=>e.status==='running').map(e=>(
          <div key={e.id} style={{borderTop:'1px solid #eee',paddingTop:8,marginTop:8}}>
            <strong>{e.title}</strong><div>{e.description}</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:8}}>
              {e.candidates.map(cid=>{
                const c = candidates.find(x=>x.id===cid) || {};
                return (<div key={cid} className="card"><div style={{fontWeight:600}}>{c.name}</div><div style={{fontSize:12}}>{c.party}</div><button onClick={()=>castVote(e.id,cid)}>Vote</button></div>)
              })}
            </div>
          </div>
        ))}
      </div>
      <div style={{marginTop:12}} className="card">
        <h4>Ended Elections & Results</h4>
        {elections.filter(e=>e.status==='ended').map(e=>(<div key={e.id} style={{borderTop:'1px solid #eee',paddingTop:8,marginTop:8}}><strong>{e.title}</strong><div>{e.description}</div></div>))}
      </div>
    </div>
  );
}

export default function App(){
  const [view,setView]=useState('home');
  const [token,setToken]=useState(localStorage.getItem('token')||null);
  const [currentUser,setCurrentUser]=useState(JSON.parse(localStorage.getItem('user')||'null'));

  useEffect(()=>{ localStorage.setItem('token', token || ''); localStorage.setItem('user', JSON.stringify(currentUser || null)); },[token,currentUser]);

  async function handleRegister(data){
    try{
      const res = await axios.post(API + '/auth/register', data);
      setToken(res.data.token); setCurrentUser(res.data.user); setView('userDashboard');
    }catch(e){ alert(e.response?.data?.error || 'Error'); }
  }
  async function handleLogin(data){
    try{ const res = await axios.post(API + '/auth/login', data); setToken(res.data.token); setCurrentUser(res.data.user); setView(res.data.user.isAdmin ? 'adminDashboard' : 'userDashboard'); }catch(e){ alert(e.response?.data?.error || 'Error'); }
  }
  async function handleAdminLogin({user,pass}){
    // try normal login first
    try{
      const res = await axios.post(API + '/auth/login', { email: user, password: pass });
      setToken(res.data.token); setCurrentUser(res.data.user); setView('adminDashboard'); return;
    }catch(e){}
    // fallback: if using username 'admin' with demo password, create token locally (not secure) - better to create admin in DB via migration
    if(user==='admin' && pass==='admin123'){
      alert('Please create an admin user via backend DB for production. For demo, create a user and set isAdmin in DB.');
    } else alert('Invalid admin credentials');
  }

  function logout(){ setToken(null); setCurrentUser(null); setView('home'); localStorage.removeItem('token'); localStorage.removeItem('user'); }

  return (
    <div>
      <Header currentUser={currentUser} onNav={setView} onLogout={logout} />
      {view==='home' && <Home onNav={setView} />}
      {view==='register' && <Register onRegister={handleRegister} />}
      {view==='login' && <Login onLogin={handleLogin} />}
      {view==='adminLogin' && <AdminLogin onAdminLogin={handleAdminLogin} />}
      {view==='adminDashboard' && token && <AdminDashboard token={token} />}
      {view==='userDashboard' && token && <UserDashboard token={token} currentUser={currentUser} />}
      <div style={{padding:16}} className="container"><small>Demo: backend API at http://localhost:4000</small></div>
    </div>
  );
}
