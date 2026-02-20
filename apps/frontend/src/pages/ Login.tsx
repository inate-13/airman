import { useState } from 'react';
import api from '../api';

export default function Login({ onLogin }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

const login = async () => {
  const res = await api.post('/auth/login', {
    email,
    password,
  });

  localStorage.setItem('token', res.data.accessToken);
  onLogin();
};
  return (
    <div>
      <h2>Login</h2>
      <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" onChange={e => setPassword(e.target.value)} />
      <button onClick={login}>Login</button>
    </div>
  );
}